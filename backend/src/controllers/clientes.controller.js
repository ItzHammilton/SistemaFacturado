const clientesService = require('../services/clientes.service');

const obtenerClientes = async (req, res) => {

    try {

        const clientes =
            await clientesService.obtenerClientes();

        res.json(clientes);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los clientes'
        });
    }
};

const obtenerClientePorId = async (req, res) => {

    try {

        const { id } = req.params;

        const cliente =
            await clientesService.obtenerClientePorId(id);

        if (!cliente) {

            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        res.json(cliente);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener el cliente'
        });
    }
};

const crearCliente = async (req, res) => {

    try {

        const id =
            await clientesService.crearCliente(req.body);

        res.status(201).json({
            mensaje: 'Cliente creado correctamente',
            id
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'El documento del cliente ya existe'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear el cliente'
        });
    }
};

const actualizarCliente = async (req, res) => {

    try {

        const { id } = req.params;

        const cliente =
            await clientesService.obtenerClientePorId(id);

        if (!cliente) {

            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        await clientesService.actualizarCliente(
            id,
            req.body
        );

        res.json({
            mensaje: 'Cliente actualizado correctamente'
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'El documento del cliente ya existe'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el cliente'
        });
    }
};

const desactivarCliente = async (req, res) => {

    try {

        const { id } = req.params;

        const cliente =
            await clientesService.obtenerClientePorId(id);

        if (!cliente) {

            return res.status(404).json({
                mensaje: 'Cliente no encontrado'
            });
        }

        await clientesService.desactivarCliente(id);

        res.json({
            mensaje: 'Cliente desactivado correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al desactivar el cliente'
        });
    }
};


module.exports = {
    obtenerClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    desactivarCliente
};