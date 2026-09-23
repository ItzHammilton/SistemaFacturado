const facturasService = require('../services/facturas.service');


const crearFactura = async (req, res) => {
    try {

        const factura = await facturasService.crearFactura(req.body);

        res.status(201).json({
            mensaje: 'Factura creada correctamente',
            factura
        });

    } catch (error) {

        console.error(error);


        // ==========================================
        // Cliente no encontrado
        // ==========================================

        if (error.message === 'CLIENTE_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }


        // ==========================================
        // Cliente inactivo
        // ==========================================

        if (error.message === 'CLIENTE_INACTIVO') {
            return res.status(400).json({
                mensaje: 'El cliente está inactivo'
            });
        }


        // ==========================================
        // Factura sin detalles
        // ==========================================

        if (error.message === 'FACTURA_SIN_DETALLES') {
            return res.status(400).json({
                mensaje: 'La factura debe tener al menos un producto'
            });
        }


        // ==========================================
        // Producto no encontrado
        // ==========================================

        if (error.message === 'PRODUCTO_NO_ENCONTRADO') {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }


        // ==========================================
        // Producto inactivo
        // ==========================================

        if (error.message.startsWith('PRODUCTO_INACTIVO:')) {

            const producto =
                error.message.split(':')[1];

            return res.status(400).json({
                mensaje: `El producto está inactivo: ${producto}`
            });
        }


        // ==========================================
        // Stock insuficiente
        // ==========================================

        if (error.message.startsWith('STOCK_INSUFICIENTE:')) {

            const producto =
                error.message.split(':')[1];

            return res.status(400).json({
                mensaje: `Stock insuficiente para el producto: ${producto}`
            });
        }


        // ==========================================
        // Cantidad inválida
        // ==========================================

        if (error.message === 'CANTIDAD_INVALIDA') {
            return res.status(400).json({
                mensaje: 'La cantidad debe ser mayor que 0'
            });
        }


        // ==========================================
        // Descuento inválido
        // ==========================================

        if (error.message === 'DESCUENTO_INVALIDO') {
            return res.status(400).json({
                mensaje: 'El descuento no es válido'
            });
        }


        // ==========================================
        // Descuento mayor al subtotal
        // ==========================================

        if (error.message === 'DESCUENTO_EXCEDE_SUBTOTAL') {
            return res.status(400).json({
                mensaje: 'El descuento no puede superar el subtotal'
            });
        }


        // ==========================================
        // Impuesto inválido
        // ==========================================

        if (error.message === 'IMPUESTO_INVALIDO') {
            return res.status(400).json({
                mensaje: 'El impuesto no es válido'
            });
        }


        // ==========================================
        // Error general
        // ==========================================

        res.status(500).json({
            mensaje: 'Error al crear la factura'
        });
    }
};

const obtenerFacturas = async (req, res) => {

    try {

        const facturas =
            await facturasService.obtenerFacturas();

        res.json({
            facturas
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener las facturas'
        });
    }
};


const obtenerFacturaPorId = async (req, res) => {

    try {

        const { id } = req.params;

        const factura =
            await facturasService.obtenerFacturaPorId(id);

        res.json({
            factura
        });

    } catch (error) {

        console.error(error);

        if (error.message === 'FACTURA_NO_ENCONTRADA') {

            return res.status(404).json({
                mensaje: 'Factura no encontrada'
            });

        }

        res.status(500).json({
            mensaje: 'Error al obtener la factura'
        });
    }
};

const anularFactura = async (req, res) => {

    try {

        const { id } = req.params;

        const factura =
            await facturasService.anularFactura(id);


        res.json({
            mensaje: 'Factura anulada correctamente',
            factura
        });


    } catch (error) {

        console.error(error);


        if (error.message === 'FACTURA_NO_ENCONTRADA') {

            return res.status(404).json({
                mensaje: 'Factura no encontrada'
            });

        }


        if (error.message === 'FACTURA_YA_ANULADA') {

            return res.status(400).json({
                mensaje: 'La factura ya está anulada'
            });

        }


        if (error.message === 'FACTURA_SIN_DETALLES') {

            return res.status(400).json({
                mensaje: 'La factura no tiene detalles'
            });

        }


        if (error.message === 'PRODUCTO_NO_ENCONTRADO') {

            return res.status(404).json({
                mensaje: 'Uno de los productos de la factura no existe'
            });

        }


        res.status(500).json({
            mensaje: 'Error al anular la factura'
        });
    }
};


module.exports = {
    crearFactura,
    obtenerFacturas,
    obtenerFacturaPorId,
    anularFactura
};