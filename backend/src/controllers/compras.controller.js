const comprasService = require('../services/compras.service');


const crearCompra = async (req, res) => {

    try {

        const compra =
            await comprasService.crearCompra(req.body);


        res.status(201).json({

            mensaje: 'Compra registrada correctamente',

            compra
        });


    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'Ya existe una compra con esa serie y número'
            });
        }

        if (error.status) {

            return res.status(error.status).json({
                mensaje: error.message
            });
        }


        res.status(500).json({
            mensaje: 'Error al registrar la compra'
        });
    }
};

const obtenerCompras = async (req, res) => {

    try {

        const compras =
            await comprasService.obtenerCompras();

        res.json(compras);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener las compras'
        });
    }
};

const obtenerCompraPorId = async (req, res) => {

    try {

        const { id } = req.params;


        const compra =
            await comprasService.obtenerCompraPorId(id);


        if (!compra) {

            return res.status(404).json({
                mensaje: 'Compra no encontrada'
            });
        }


        res.json(compra);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener la compra'
        });
    }
};

const anularCompra = async (req, res) => {
    try {
        const { id } = req.params;

        const resultado = await comprasService.anularCompra(id);

        res.json({
            mensaje: 'Compra anulada correctamente',
            compra: resultado
        });

    } catch (error) {
        console.error(error);

        if (error.message === 'COMPRA_NO_ENCONTRADA') {
            return res.status(404).json({
                mensaje: 'Compra no encontrada'
            });
        }

        if (error.message === 'COMPRA_YA_ANULADA') {
            return res.status(400).json({
                mensaje: 'La compra ya está anulada'
            });
        }

        if (error.message === 'COMPRA_SIN_DETALLES') {
            return res.status(400).json({
                mensaje: 'La compra no tiene detalles'
            });
        }

        if (error.message === 'PRODUCTO_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'Uno de los productos de la compra no existe'
            });
        }

        if (error.message.startsWith('STOCK_INSUFICIENTE:')) {
            const producto = error.message.split(':')[1];

            return res.status(400).json({
                mensaje: `No hay suficiente stock para revertir el producto: ${producto}`
            });
        }

        res.status(500).json({
            mensaje: 'Error al anular la compra'
        });
    }
};


module.exports = {
    crearCompra,
    obtenerCompras,
    obtenerCompraPorId,
    anularCompra
};