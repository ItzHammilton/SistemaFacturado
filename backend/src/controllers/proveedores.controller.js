const proveedoresService =
    require('../services/proveedores.service');


// ==========================================
// OBTENER TODOS
// ==========================================

const obtenerProveedores = async (req, res) => {

    try {

        const proveedores =
            await proveedoresService.obtenerProveedores();

        res.json(proveedores);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los proveedores'
        });
    }
};


// ==========================================
// OBTENER POR ID
// ==========================================

const obtenerProveedorPorId = async (req, res) => {

    try {

        const { id } = req.params;

        const proveedor =
            await proveedoresService.obtenerProveedorPorId(id);

        if (!proveedor) {

            return res.status(404).json({
                mensaje: 'Proveedor no encontrado'
            });
        }

        res.json(proveedor);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener el proveedor'
        });
    }
};


// ==========================================
// CREAR
// ==========================================

const crearProveedor = async (req, res) => {

    try {

        const id =
            await proveedoresService.crearProveedor(req.body);

        res.status(201).json({
            mensaje: 'Proveedor creado correctamente',
            id
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'El documento del proveedor ya existe'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear el proveedor'
        });
    }
};


// ==========================================
// ACTUALIZAR
// ==========================================

const actualizarProveedor = async (req, res) => {

    try {

        const { id } = req.params;

        const proveedor =
            await proveedoresService.obtenerProveedorPorId(id);

        if (!proveedor) {

            return res.status(404).json({
                mensaje: 'Proveedor no encontrado'
            });
        }

        await proveedoresService.actualizarProveedor(
            id,
            req.body
        );

        res.json({
            mensaje: 'Proveedor actualizado correctamente'
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'El documento del proveedor ya existe'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar el proveedor'
        });
    }
};


// ==========================================
// DESACTIVAR
// ==========================================

const desactivarProveedor = async (req, res) => {

    try {

        const { id } = req.params;

        const proveedor =
            await proveedoresService.obtenerProveedorPorId(id);

        if (!proveedor) {

            return res.status(404).json({
                mensaje: 'Proveedor no encontrado'
            });
        }

        await proveedoresService.desactivarProveedor(id);

        res.json({
            mensaje: 'Proveedor desactivado correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al desactivar el proveedor'
        });
    }
};


module.exports = {
    obtenerProveedores,
    obtenerProveedorPorId,
    crearProveedor,
    actualizarProveedor,
    desactivarProveedor
};