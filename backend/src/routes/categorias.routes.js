const express = require('express');

const categoriasController =
    require('../controllers/categorias.controller');

const {
    validarCategoria
} = require('../validations/categorias.validation');

const router = express.Router();


// GET todas
router.get(
    '/',
    categoriasController.obtenerCategorias
);


// GET una
router.get(
    '/:id',
    categoriasController.obtenerCategoriaPorId
);


// POST
router.post(
    '/',
    validarCategoria,
    categoriasController.crearCategoria
);


// PUT
router.put(
    '/:id',
    validarCategoria,
    categoriasController.actualizarCategoria
);


// DELETE
router.delete(
    '/:id',
    categoriasController.desactivarCategoria
);


module.exports = router;