const categoriasService = require('../services/categorias.service');


// ==========================================
// OBTENER TODAS
// ==========================================

const obtenerCategorias = async (req, res) => {

    try {

        const categorias =
            await categoriasService.obtenerCategorias();

        res.json(categorias);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener las categorías'
        });
    }
};


// ==========================================
// OBTENER POR ID
// ==========================================

const obtenerCategoriaPorId = async (req, res) => {

    try {

        const { id } = req.params;

        const categoria =
            await categoriasService.obtenerCategoriaPorId(id);

        if (!categoria) {

            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        res.json(categoria);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener la categoría'
        });
    }
};


// ==========================================
// CREAR
// ==========================================

const crearCategoria = async (req, res) => {

    try {

        const id =
            await categoriasService.crearCategoria(req.body);

        res.status(201).json({
            mensaje: 'Categoría creada correctamente',
            id
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'Ya existe una categoría con ese nombre'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear la categoría'
        });
    }
};


// ==========================================
// ACTUALIZAR
// ==========================================

const actualizarCategoria = async (req, res) => {

    try {

        const { id } = req.params;

        const categoria =
            await categoriasService.obtenerCategoriaPorId(id);

        if (!categoria) {

            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        await categoriasService.actualizarCategoria(
            id,
            req.body
        );

        res.json({
            mensaje: 'Categoría actualizada correctamente'
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'Ya existe una categoría con ese nombre'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar la categoría'
        });
    }
};


// ==========================================
// DESACTIVAR
// ==========================================

const desactivarCategoria = async (req, res) => {

    try {

        const { id } = req.params;

        const categoria =
            await categoriasService.obtenerCategoriaPorId(id);

        if (!categoria) {

            return res.status(404).json({
                mensaje: 'Categoría no encontrada'
            });
        }

        await categoriasService.desactivarCategoria(id);

        res.json({
            mensaje: 'Categoría desactivada correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al desactivar la categoría'
        });
    }
};


module.exports = {
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    desactivarCategoria
};