const movimientosService = require('../services/movimientosInventario.service');


const obtenerMovimientos = async (req, res) => {
    try {
        const movimientos = await movimientosService.obtenerMovimientos();

        res.json(movimientos);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los movimientos de inventario'
        });
    }
};


const obtenerMovimientosPorProducto = async (req, res) => {
    try {
        const { producto_id } = req.params;

        const movimientos =
            await movimientosService.obtenerMovimientosPorProducto(producto_id);

        res.json(movimientos);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los movimientos del producto'
        });
    }
};


module.exports = {
    obtenerMovimientos,
    obtenerMovimientosPorProducto
};