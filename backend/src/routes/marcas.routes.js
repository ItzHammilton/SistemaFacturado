const express = require('express');

const marcasController =
    require('../controllers/marcas.controller');

const {
    validarMarca
} = require('../validations/marcas.validation');

const router = express.Router();


// GET todas
router.get(
    '/',
    marcasController.obtenerMarcas
);


// GET una
router.get(
    '/:id',
    marcasController.obtenerMarcaPorId
);


// POST
router.post(
    '/',
    validarMarca,
    marcasController.crearMarca
);


// PUT
router.put(
    '/:id',
    validarMarca,
    marcasController.actualizarMarca
);


// DELETE
router.delete(
    '/:id',
    marcasController.desactivarMarca
);


module.exports = router;