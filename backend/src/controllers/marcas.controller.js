const marcasService = require('../services/marcas.service');


// ==========================================
// OBTENER TODAS
// ==========================================

const obtenerMarcas = async (req, res) => {

    try {

        const marcas =
            await marcasService.obtenerMarcas();

        res.json(marcas);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener las marcas'
        });
    }
};


// ==========================================
// OBTENER POR ID
// ==========================================

const obtenerMarcaPorId = async (req, res) => {

    try {

        const { id } = req.params;

        const marca =
            await marcasService.obtenerMarcaPorId(id);

        if (!marca) {

            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        res.json(marca);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener la marca'
        });
    }
};


// ==========================================
// CREAR
// ==========================================

const crearMarca = async (req, res) => {

    try {

        const id =
            await marcasService.crearMarca(req.body);

        res.status(201).json({
            mensaje: 'Marca creada correctamente',
            id
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'Ya existe una marca con ese nombre'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear la marca'
        });
    }
};


// ==========================================
// ACTUALIZAR
// ==========================================

const actualizarMarca = async (req, res) => {

    try {

        const { id } = req.params;

        const marca =
            await marcasService.obtenerMarcaPorId(id);

        if (!marca) {

            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        await marcasService.actualizarMarca(
            id,
            req.body
        );

        res.json({
            mensaje: 'Marca actualizada correctamente'
        });

    } catch (error) {

        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {

            return res.status(400).json({
                mensaje: 'Ya existe una marca con ese nombre'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar la marca'
        });
    }
};


// ==========================================
// DESACTIVAR
// ==========================================

const desactivarMarca = async (req, res) => {

    try {

        const { id } = req.params;

        const marca =
            await marcasService.obtenerMarcaPorId(id);

        if (!marca) {

            return res.status(404).json({
                mensaje: 'Marca no encontrada'
            });
        }

        await marcasService.desactivarMarca(id);

        res.json({
            mensaje: 'Marca desactivada correctamente'
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            mensaje: 'Error al desactivar la marca'
        });
    }
};


module.exports = {
    obtenerMarcas,
    obtenerMarcaPorId,
    crearMarca,
    actualizarMarca,
    desactivarMarca
};