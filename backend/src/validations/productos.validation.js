const validarProducto = (req, res, next) => {

    const {
        codigo,
        nombre,
        categoria_id,
        precio_compra,
        precio_venta,
        stock_minimo
    } = req.body;

    if (!codigo || typeof codigo !== 'string' || codigo.trim() === '') {
        return res.status(400).json({
            mensaje: 'El código del producto es obligatorio'
        });
    }

    if (!nombre || typeof nombre !== 'string' || nombre.trim() === '') {
        return res.status(400).json({
            mensaje: 'El nombre del producto es obligatorio'
        });
    }

    if (
        categoria_id === undefined ||
        categoria_id === null ||
        !Number.isInteger(Number(categoria_id)) ||
        Number(categoria_id) <= 0
    ) {
        return res.status(400).json({
            mensaje: 'La categoría no es válida'
        });
    }

    if (
        precio_compra === undefined ||
        precio_compra === null ||
        isNaN(Number(precio_compra)) ||
        Number(precio_compra) < 0
    ) {
        return res.status(400).json({
            mensaje: 'El precio de compra no es válido'
        });
    }

    if (
        precio_venta === undefined ||
        precio_venta === null ||
        isNaN(Number(precio_venta)) ||
        Number(precio_venta) < 0
    ) {
        return res.status(400).json({
            mensaje: 'El precio de venta no es válido'
        });
    }

    if (
        stock_minimo !== undefined &&
        (
            isNaN(Number(stock_minimo)) ||
            Number(stock_minimo) < 0
        )
    ) {
        return res.status(400).json({
            mensaje: 'El stock mínimo no es válido'
        });
    }

    next();
};


module.exports = {
    validarProducto
};