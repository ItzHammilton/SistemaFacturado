const pool = require('../config/database');


const crearFactura = async (datos) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const {
            serie,
            numero,
            cliente_id,
            usuario_id,
            impuesto = 0,
            descuento = 0,
            metodo_pago = 'EFECTIVO',
            observaciones = null,
            detalles
        } = datos;


        // ==========================================
        // 1. Verificar que el cliente exista y esté activo
        // ==========================================

        const [clientes] = await connection.query(`
            SELECT
                id,
                nombre,
                estado
            FROM clientes
            WHERE id = ?
            FOR UPDATE
        `, [cliente_id]);


        if (clientes.length === 0) {
            throw new Error('CLIENTE_NO_ENCONTRADO');
        }


        const cliente = clientes[0];


        if (!cliente.estado) {
            throw new Error('CLIENTE_INACTIVO');
        }


        // ==========================================
        // 2. Verificar que existan los detalles
        // ==========================================

        if (!Array.isArray(detalles) || detalles.length === 0) {
            throw new Error('FACTURA_SIN_DETALLES');
        }


        // ==========================================
        // 3. Preparar los detalles
        // ==========================================

        const detallesProcesados = [];

        let subtotalFactura = 0;


        for (const detalle of detalles) {

            const productoId = detalle.producto_id;
            const cantidad = Number(detalle.cantidad);


            // ------------------------------
            // Validar cantidad
            // ------------------------------

            if (!Number.isFinite(cantidad) || cantidad <= 0) {
                throw new Error('CANTIDAD_INVALIDA');
            }


            // ------------------------------
            // Buscar producto y bloquearlo
            // ------------------------------

            const [productos] = await connection.query(`
                SELECT
                    id,
                    codigo,
                    nombre,
                    precio_venta,
                    stock,
                    estado
                FROM productos
                WHERE id = ?
                FOR UPDATE
            `, [productoId]);


            if (productos.length === 0) {
                throw new Error('PRODUCTO_NO_ENCONTRADO');
            }


            const producto = productos[0];


            // ------------------------------
            // Verificar producto activo
            // ------------------------------

            if (!producto.estado) {
                throw new Error(
                    `PRODUCTO_INACTIVO:${producto.nombre}`
                );
            }


            // ------------------------------
            // Verificar stock
            // ------------------------------

            const stockActual = Number(producto.stock);

            if (stockActual < cantidad) {
                throw new Error(
                    `STOCK_INSUFICIENTE:${producto.nombre}`
                );
            }


            // ------------------------------
            // Usar precio_venta de la BD
            // ------------------------------

            const precioUnitario =
                Number(producto.precio_venta);


            // ------------------------------
            // Descuento del detalle
            // ------------------------------

            const descuentoDetalle =
                Number(detalle.descuento || 0);


            if (
                !Number.isFinite(descuentoDetalle) ||
                descuentoDetalle < 0
            ) {
                throw new Error('DESCUENTO_INVALIDO');
            }


            // ------------------------------
            // Calcular subtotal del detalle
            // ------------------------------

            const subtotal =
                (cantidad * precioUnitario) -
                descuentoDetalle;


            if (subtotal < 0) {
                throw new Error('DESCUENTO_EXCEDE_SUBTOTAL');
            }


            detallesProcesados.push({
                producto_id: producto.id,
                cantidad,
                precio_unitario: precioUnitario,
                descuento: descuentoDetalle,
                subtotal,
                stock_anterior: stockActual,
                stock_nuevo: stockActual - cantidad
            });


            subtotalFactura += subtotal;
        }


        // ==========================================
        // 4. Validar descuento general
        // ==========================================

        const descuentoGeneral = Number(descuento || 0);

        if (
            !Number.isFinite(descuentoGeneral) ||
            descuentoGeneral < 0
        ) {
            throw new Error('DESCUENTO_INVALIDO');
        }


        if (descuentoGeneral > subtotalFactura) {
            throw new Error('DESCUENTO_EXCEDE_SUBTOTAL');
        }


        // ==========================================
        // 5. Validar impuesto
        // ==========================================

        const impuestoFactura = Number(impuesto || 0);

        if (
            !Number.isFinite(impuestoFactura) ||
            impuestoFactura < 0
        ) {
            throw new Error('IMPUESTO_INVALIDO');
        }


        // ==========================================
        // 6. Calcular total
        // ==========================================

        const baseImponible =
            subtotalFactura - descuentoGeneral;


        const total =
            baseImponible + impuestoFactura;


        // ==========================================
        // 7. Crear factura
        // ==========================================

        const [resultadoFactura] = await connection.query(`
            INSERT INTO facturas (
                serie,
                numero,
                cliente_id,
                usuario_id,
                subtotal,
                impuesto,
                descuento,
                total,
                metodo_pago,
                estado,
                observaciones
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'EMITIDA', ?)
        `, [
            serie,
            numero,
            cliente_id,
            usuario_id,
            subtotalFactura,
            impuestoFactura,
            descuentoGeneral,
            total,
            metodo_pago,
            observaciones
        ]);


        const facturaId = resultadoFactura.insertId;


        // ==========================================
        // 8. Crear detalles y actualizar stock
        // ==========================================

        for (const detalle of detallesProcesados) {

            // ------------------------------
            // Insertar detalle
            // ------------------------------

            await connection.query(`
                INSERT INTO detalle_factura (
                    factura_id,
                    producto_id,
                    cantidad,
                    precio_unitario,
                    descuento,
                    subtotal
                )
                VALUES (?, ?, ?, ?, ?, ?)
            `, [
                facturaId,
                detalle.producto_id,
                detalle.cantidad,
                detalle.precio_unitario,
                detalle.descuento,
                detalle.subtotal
            ]);


            // ------------------------------
            // Actualizar stock
            // ------------------------------

            await connection.query(`
                UPDATE productos
                SET stock = ?
                WHERE id = ?
            `, [
                detalle.stock_nuevo,
                detalle.producto_id
            ]);


            // ------------------------------
            // Registrar movimiento
            // ------------------------------

            await connection.query(`
                INSERT INTO movimientos_inventario (
                    producto_id,
                    usuario_id,
                    tipo,
                    cantidad,
                    stock_anterior,
                    stock_nuevo,
                    referencia_tipo,
                    referencia_id,
                    observaciones
                )
                VALUES (?, ?, 'VENTA', ?, ?, ?, 'FACTURA', ?, ?)
            `, [
                detalle.producto_id,
                usuario_id,
                detalle.cantidad,
                detalle.stock_anterior,
                detalle.stock_nuevo,
                facturaId,
                `Venta mediante factura ${facturaId}`
            ]);
        }


        // ==========================================
        // 9. Confirmar transacción
        // ==========================================

        await connection.commit();


        return {
            id: facturaId,
            serie,
            numero,
            cliente_id,
            subtotal: subtotalFactura,
            impuesto: impuestoFactura,
            descuento: descuentoGeneral,
            total,
            metodo_pago,
            estado: 'EMITIDA'
        };


    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();

    }
};

const obtenerFacturas = async () => {

    const [facturas] = await pool.query(`
        SELECT
            f.id,
            f.serie,
            f.numero,
            f.cliente_id,
            c.nombre AS cliente,
            f.usuario_id,
            f.fecha,
            f.subtotal,
            f.impuesto,
            f.descuento,
            f.total,
            f.metodo_pago,
            f.estado,
            f.observaciones,
            f.creado_en
        FROM facturas f
        INNER JOIN clientes c
            ON f.cliente_id = c.id
        ORDER BY f.id DESC
    `);

    return facturas;
};


const obtenerFacturaPorId = async (facturaId) => {

    // ==========================================
    // Obtener encabezado de la factura
    // ==========================================

    const [facturas] = await pool.query(`
        SELECT
            f.id,
            f.serie,
            f.numero,
            f.cliente_id,
            c.nombre AS cliente,
            c.documento AS cliente_documento,
            f.usuario_id,
            f.fecha,
            f.subtotal,
            f.impuesto,
            f.descuento,
            f.total,
            f.metodo_pago,
            f.estado,
            f.observaciones,
            f.creado_en
        FROM facturas f
        INNER JOIN clientes c
            ON f.cliente_id = c.id
        WHERE f.id = ?
    `, [facturaId]);


    if (facturas.length === 0) {
        throw new Error('FACTURA_NO_ENCONTRADA');
    }


    const factura = facturas[0];


    // ==========================================
    // Obtener detalles
    // ==========================================

    const [detalles] = await pool.query(`
        SELECT
            df.id,
            df.producto_id,
            p.codigo,
            p.nombre AS producto,
            df.cantidad,
            df.precio_unitario,
            df.descuento,
            df.subtotal
        FROM detalle_factura df
        INNER JOIN productos p
            ON df.producto_id = p.id
        WHERE df.factura_id = ?
        ORDER BY df.id ASC
    `, [facturaId]);


    factura.detalles = detalles;


    return factura;
};

const anularFactura = async (facturaId) => {

    const connection = await pool.getConnection();

    try {

        await connection.beginTransaction();


        // ==========================================
        // 1. Obtener factura y bloquearla
        // ==========================================

        const [facturas] = await connection.query(`
            SELECT
                id,
                usuario_id,
                estado
            FROM facturas
            WHERE id = ?
            FOR UPDATE
        `, [facturaId]);


        if (facturas.length === 0) {
            throw new Error('FACTURA_NO_ENCONTRADA');
        }


        const factura = facturas[0];


        // ==========================================
        // 2. Verificar estado
        // ==========================================

        if (factura.estado !== 'EMITIDA') {
            throw new Error('FACTURA_YA_ANULADA');
        }


        // ==========================================
        // 3. Obtener detalles
        // ==========================================

        const [detalles] = await connection.query(`
            SELECT
                id,
                producto_id,
                cantidad
            FROM detalle_factura
            WHERE factura_id = ?
            ORDER BY id ASC
        `, [facturaId]);


        if (detalles.length === 0) {
            throw new Error('FACTURA_SIN_DETALLES');
        }


        // ==========================================
        // 4. Procesar cada producto
        // ==========================================

        for (const detalle of detalles) {

            const [productos] = await connection.query(`
                SELECT
                    id,
                    nombre,
                    stock
                FROM productos
                WHERE id = ?
                FOR UPDATE
            `, [detalle.producto_id]);


            if (productos.length === 0) {
                throw new Error('PRODUCTO_NO_ENCONTRADO');
            }


            const producto = productos[0];


            const stockAnterior =
                Number(producto.stock);


            const stockNuevo =
                stockAnterior + Number(detalle.cantidad);


            // ==========================================
            // 5. Actualizar stock
            // ==========================================

            await connection.query(`
                UPDATE productos
                SET stock = ?
                WHERE id = ?
            `, [
                stockNuevo,
                detalle.producto_id
            ]);


            // ==========================================
            // 6. Registrar movimiento
            // ==========================================

            await connection.query(`
                INSERT INTO movimientos_inventario (
                    producto_id,
                    usuario_id,
                    tipo,
                    cantidad,
                    stock_anterior,
                    stock_nuevo,
                    referencia_tipo,
                    referencia_id,
                    observaciones
                )
                VALUES (?, ?, 'AJUSTE_ENTRADA', ?, ?, ?, 'FACTURA', ?, ?)
            `, [
                detalle.producto_id,
                factura.usuario_id,
                detalle.cantidad,
                stockAnterior,
                stockNuevo,
                factura.id,
                `Anulación de factura ${factura.id}`
            ]);
        }


        // ==========================================
        // 7. Cambiar estado de la factura
        // ==========================================

        await connection.query(`
            UPDATE facturas
            SET estado = 'ANULADA'
            WHERE id = ?
        `, [facturaId]);


        // ==========================================
        // 8. Confirmar transacción
        // ==========================================

        await connection.commit();


        return {
            id: factura.id,
            estado: 'ANULADA'
        };


    } catch (error) {

        await connection.rollback();

        throw error;

    } finally {

        connection.release();

    }
};


module.exports = {
    crearFactura,
    obtenerFacturas,
    obtenerFacturaPorId,
    anularFactura
};