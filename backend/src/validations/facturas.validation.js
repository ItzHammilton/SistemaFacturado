const validarFactura = (req, res, next) => {

    const {
        serie,
        numero,
        cliente_id,
        usuario_id,
        impuesto,
        descuento,
        metodo_pago,
        observaciones,
        detalles
    } = req.body;


    // ==========================================
    // Serie
    // ==========================================

    if (
        typeof serie !== 'string' ||
        serie.trim() === ''
    ) {
        return res.status(400).json({
            mensaje: 'La serie es obligatoria'
        });
    }


    if (serie.trim().length > 20) {
        return res.status(400).json({
            mensaje: 'La serie no puede superar los 20 caracteres'
        });
    }


    // ==========================================
    // Número
    // ==========================================

    if (
        numero === undefined ||
        numero === null ||
        !Number.isInteger(Number(numero)) ||
        Number(numero) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El número de factura debe ser un entero mayor que 0'
        });
    }


    // ==========================================
    // Cliente
    // ==========================================

    if (
        cliente_id === undefined ||
        cliente_id === null ||
        !Number.isInteger(Number(cliente_id)) ||
        Number(cliente_id) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El cliente_id debe ser un entero mayor que 0'
        });
    }


    // ==========================================
    // Usuario
    // ==========================================

    if (
        usuario_id === undefined ||
        usuario_id === null ||
        !Number.isInteger(Number(usuario_id)) ||
        Number(usuario_id) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El usuario_id debe ser un entero mayor que 0'
        });
    }


    // ==========================================
    // Impuesto
    // ==========================================

    if (
        impuesto !== undefined &&
        (
            !Number.isFinite(Number(impuesto)) ||
            Number(impuesto) < 0
        )
    ) {
        return res.status(400).json({
            mensaje: 'El impuesto debe ser un número mayor o igual a 0'
        });
    }


    // ==========================================
    // Descuento general
    // ==========================================

    if (
        descuento !== undefined &&
        (
            !Number.isFinite(Number(descuento)) ||
            Number(descuento) < 0
        )
    ) {
        return res.status(400).json({
            mensaje: 'El descuento debe ser un número mayor o igual a 0'
        });
    }


    // ==========================================
    // Método de pago
    // ==========================================

    const metodosPago = [
        'EFECTIVO',
        'TARJETA',
        'TRANSFERENCIA',
        'OTRO'
    ];


    if (
        metodo_pago !== undefined &&
        !metodosPago.includes(metodo_pago)
    ) {
        return res.status(400).json({
            mensaje: 'Método de pago inválido'
        });
    }


    // ==========================================
    // Observaciones
    // ==========================================

    if (
        observaciones !== undefined &&
        observaciones !== null &&
        (
            typeof observaciones !== 'string' ||
            observaciones.length > 255
        )
    ) {
        return res.status(400).json({
            mensaje: 'Las observaciones no pueden superar los 255 caracteres'
        });
    }


    // ==========================================
    // Detalles
    // ==========================================

    if (
        !Array.isArray(detalles) ||
        detalles.length === 0
    ) {
        return res.status(400).json({
            mensaje: 'La factura debe contener al menos un producto'
        });
    }


    // ==========================================
    // Validar cada detalle
    // ==========================================

    for (const detalle of detalles) {

        if (
            detalle.producto_id === undefined ||
            detalle.producto_id === null ||
            !Number.isInteger(Number(detalle.producto_id)) ||
            Number(detalle.producto_id) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Cada detalle debe tener un producto_id válido'
            });
        }


        if (
            detalle.cantidad === undefined ||
            detalle.cantidad === null ||
            !Number.isFinite(Number(detalle.cantidad)) ||
            Number(detalle.cantidad) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser mayor que 0'
            });
        }


        if (
            detalle.descuento !== undefined &&
            (
                !Number.isFinite(Number(detalle.descuento)) ||
                Number(detalle.descuento) < 0
            )
        ) {
            return res.status(400).json({
                mensaje: 'El descuento del detalle debe ser mayor o igual a 0'
            });
        }
    }


    next();
};


module.exports = {
    validarFactura
};