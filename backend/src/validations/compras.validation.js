const validarCompra = (req, res, next) => {

    const {
        serie,
        numero,
        proveedor_id,
        usuario_id,
        impuesto = 0,
        descuento = 0,
        detalles
    } = req.body;

    if (
        !serie ||
        typeof serie !== 'string' ||
        serie.trim() === ''
    ) {
        return res.status(400).json({
            mensaje: 'La serie de la compra es obligatoria'
        });
    }

    if (
        !Number.isInteger(Number(numero)) ||
        Number(numero) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El número de compra no es válido'
        });
    }

    if (
        !Number.isInteger(Number(proveedor_id)) ||
        Number(proveedor_id) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El proveedor no es válido'
        });
    }

    if (
        !Number.isInteger(Number(usuario_id)) ||
        Number(usuario_id) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'El usuario no es válido'
        });
    }

    if (
        isNaN(Number(impuesto)) ||
        Number(impuesto) < 0
    ) {
        return res.status(400).json({
            mensaje: 'El impuesto no es válido'
        });
    }

    if (
        isNaN(Number(descuento)) ||
        Number(descuento) < 0
    ) {
        return res.status(400).json({
            mensaje: 'El descuento no es válido'
        });
    }

    if (
        !Array.isArray(detalles) ||
        detalles.length === 0
    ) {
        return res.status(400).json({
            mensaje: 'La compra debe contener al menos un producto'
        });
    }

    for (const detalle of detalles) {

        if (
            !Number.isInteger(Number(detalle.producto_id)) ||
            Number(detalle.producto_id) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'Uno de los productos no es válido'
            });
        }

        if (
            isNaN(Number(detalle.cantidad)) ||
            Number(detalle.cantidad) <= 0
        ) {
            return res.status(400).json({
                mensaje: 'La cantidad de los productos debe ser mayor que cero'
            });
        }

        if (
            isNaN(Number(detalle.precio_unitario)) ||
            Number(detalle.precio_unitario) < 0
        ) {
            return res.status(400).json({
                mensaje: 'El precio de compra no es válido'
            });
        }
    }


    next();
};


module.exports = {
    validarCompra
};