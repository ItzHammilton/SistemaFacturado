const pool = require('../config/database');


const crearCompra = async (datosCompra) => {

    const connection = await pool.getConnection();

    try {


        // INICIAR TRANSACCIÓN

        await connection.beginTransaction();


        const {
            serie,
            numero,
            proveedor_id,
            usuario_id,
            impuesto = 0,
            descuento = 0,
            observaciones,
            detalles
        } = datosCompra;



        // VERIFICAR PROVEEDOR


        const [proveedores] = await connection.query(`
            SELECT id
            FROM proveedores
            WHERE id = ?
            AND estado = TRUE
        `, [proveedor_id]);

        if (proveedores.length === 0) {

            const error = new Error(
                'El proveedor seleccionado no existe o está inactivo'
            );

            error.status = 400;

            throw error;
        }



        // VERIFICAR USUARIO


        const [usuarios] = await connection.query(`
            SELECT id
            FROM usuarios
            WHERE id = ?
            AND estado = TRUE
        `, [usuario_id]);

        if (usuarios.length === 0) {

            const error = new Error(
                'El usuario seleccionado no existe o está inactivo'
            );

            error.status = 400;

            throw error;
        }



        // VALIDAR PRODUCTOS Y CALCULAR SUBTOTAL


        let subtotal = 0;

        const productosCompra = [];


        for (const detalle of detalles) {

            const [productos] = await connection.query(`
                SELECT
                    id,
                    nombre,
                    stock
                FROM productos
                WHERE id = ?
                AND estado = TRUE
                FOR UPDATE
            `, [
                detalle.producto_id
            ]);


            if (productos.length === 0) {

                const error = new Error(
                    `El producto con ID ${detalle.producto_id} no existe o está inactivo`
                );

                error.status = 400;

                throw error;
            }


            const producto = productos[0];

            const cantidad =
                Number(detalle.cantidad);

            const precioUnitario =
                Number(detalle.precio_unitario);

            const subtotalDetalle =
                cantidad * precioUnitario;


            subtotal += subtotalDetalle;


            productosCompra.push({
                producto,
                cantidad,
                precioUnitario,
                subtotalDetalle
            });
        }



        // CALCULAR TOTAL


        const impuestoNumero =
            Number(impuesto);

        const descuentoNumero =
            Number(descuento);


        if (descuentoNumero > subtotal + impuestoNumero) {

            const error = new Error(
                'El descuento no puede ser mayor que el total de la compra'
            );

            error.status = 400;

            throw error;
        }


        const total =
            subtotal +
            impuestoNumero -
            descuentoNumero;



        // CREAR COMPRA


        const [resultadoCompra] =
            await connection.query(`
                INSERT INTO compras (
                    serie,
                    numero,
                    proveedor_id,
                    usuario_id,
                    subtotal,
                    impuesto,
                    descuento,
                    total,
                    observaciones
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                serie.trim(),
                numero,
                proveedor_id,
                usuario_id,
                subtotal,
                impuestoNumero,
                descuentoNumero,
                total,
                observaciones || null
            ]);


        const compraId =
            resultadoCompra.insertId;



        // PROCESAR DETALLES


        for (const item of productosCompra) {

            const {
                producto,
                cantidad,
                precioUnitario,
                subtotalDetalle
            } = item;



            // GUARDAR DETALLE


            await connection.query(`
                INSERT INTO detalle_compra (
                    compra_id,
                    producto_id,
                    cantidad,
                    precio_unitario,
                    descuento,
                    subtotal
                )
                VALUES (?, ?, ?, ?, 0, ?)
            `, [
                compraId,
                producto.id,
                cantidad,
                precioUnitario,
                subtotalDetalle
            ]);



            // CALCULAR NUEVO STOCK


            const stockAnterior =
                Number(producto.stock);

            const stockNuevo =
                stockAnterior + cantidad;



            // ACTUALIZAR PRODUCTO


            await connection.query(`
                UPDATE productos
                SET
                    stock = ?,
                    precio_compra = ?
                WHERE id = ?
            `, [
                stockNuevo,
                precioUnitario,
                producto.id
            ]);



            // MOVIMIENTO DE INVENTARIO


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
                VALUES (?, ?, 'COMPRA', ?, ?, ?, 'COMPRA', ?, ?)
            `, [
                producto.id,
                usuario_id,
                cantidad,
                stockAnterior,
                stockNuevo,
                compraId,
                `Entrada por compra ${serie}-${numero}`
            ]);
        }



        // CONFIRMAR TRANSACCIÓN


        await connection.commit();


        return {
            id: compraId,
            serie,
            numero,
            subtotal,
            impuesto: impuestoNumero,
            descuento: descuentoNumero,
            total
        };


    } catch (error) {


        // DESHACER TODO


        await connection.rollback();

        throw error;


    } finally {

        connection.release();
    }
};

const obtenerCompras = async () => {

    const [rows] = await pool.query(`
        SELECT
            c.id,
            c.serie,
            c.numero,
            c.fecha,
            c.subtotal,
            c.impuesto,
            c.descuento,
            c.total,
            c.estado,
            c.observaciones,

            p.id AS proveedor_id,
            p.nombre AS proveedor,

            u.id AS usuario_id,
            u.nombre AS usuario

        FROM compras c

        INNER JOIN proveedores p
            ON c.proveedor_id = p.id

        INNER JOIN usuarios u
            ON c.usuario_id = u.id

        ORDER BY c.fecha DESC, c.id DESC
    `);

    return rows;
};

const obtenerCompraPorId = async (id) => {

    const [compras] = await pool.query(`
        SELECT
            c.id,
            c.serie,
            c.numero,
            c.fecha,
            c.subtotal,
            c.impuesto,
            c.descuento,
            c.total,
            c.estado,
            c.observaciones,

            p.id AS proveedor_id,
            p.nombre AS proveedor,
            p.documento AS proveedor_documento,

            u.id AS usuario_id,
            u.nombre AS usuario

        FROM compras c

        INNER JOIN proveedores p
            ON c.proveedor_id = p.id

        INNER JOIN usuarios u
            ON c.usuario_id = u.id

        WHERE c.id = ?
    `, [id]);


    if (compras.length === 0) {
        return null;
    }


    const compra = compras[0];


    const [detalles] = await pool.query(`
        SELECT
            dc.id,
            dc.producto_id,

            p.codigo,
            p.nombre AS producto,

            dc.cantidad,
            dc.precio_unitario,
            dc.descuento,
            dc.subtotal

        FROM detalle_compra dc

        INNER JOIN productos p
            ON dc.producto_id = p.id

        WHERE dc.compra_id = ?

        ORDER BY dc.id ASC
    `, [id]);


    compra.detalles = detalles;


    return compra;
};

const anularCompra = async (compraId) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Obtener la compra y bloquearla
        const [compras] = await connection.query(`
            SELECT
                id,
                proveedor_id,
                usuario_id,
                estado
            FROM compras
            WHERE id = ?
            FOR UPDATE
        `, [compraId]);

        if (compras.length === 0) {
            throw new Error('COMPRA_NO_ENCONTRADA');
        }

        const compra = compras[0];

        // 2. Verificar que la compra todavía esté completada
        if (compra.estado !== 'COMPLETADA') {
            throw new Error('COMPRA_YA_ANULADA');
        }

        // 3. Obtener los detalles de la compra
        const [detalles] = await connection.query(`
            SELECT
                id,
                producto_id,
                cantidad
            FROM detalle_compra
            WHERE compra_id = ?
            ORDER BY id ASC
        `, [compraId]);

        if (detalles.length === 0) {
            throw new Error('COMPRA_SIN_DETALLES');
        }

        // 4. Procesar cada producto
        for (const detalle of detalles) {

            // Bloqueamos el producto para evitar
            // modificaciones simultáneas del stock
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

            // 5. Verificar que haya suficiente stock
            if (Number(producto.stock) < Number(detalle.cantidad)) {
                throw new Error(
                    `STOCK_INSUFICIENTE:${producto.nombre}`
                );
            }

            const stockAnterior = Number(producto.stock);
            const stockNuevo =
                stockAnterior - Number(detalle.cantidad);

            // 6. Restar la cantidad comprada
            await connection.query(`
                UPDATE productos
                SET stock = ?
                WHERE id = ?
            `, [
                stockNuevo,
                detalle.producto_id
            ]);

            // 7. Registrar movimiento de inventario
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
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                detalle.producto_id,
                compra.usuario_id,
                'AJUSTE_SALIDA',
                detalle.cantidad,
                stockAnterior,
                stockNuevo,
                'COMPRA',
                compra.id,
                `Anulación de compra ${compra.id}`
            ]);
        }

        // 8. Cambiar estado de la compra
        await connection.query(`
            UPDATE compras
            SET estado = 'ANULADA'
            WHERE id = ?
        `, [compraId]);

        // 9. Confirmar toda la operación
        await connection.commit();

        return {
            id: compra.id,
            estado: 'ANULADA'
        };

    } catch (error) {

        // Si algo falla, deshacemos absolutamente todo
        await connection.rollback();

        throw error;

    } finally {
        connection.release();
    }
};


module.exports = {
    crearCompra,
    obtenerCompras,
    obtenerCompraPorId,
    anularCompra
};