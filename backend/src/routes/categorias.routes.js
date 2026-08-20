const express = require('express');

const categoriasController = require('../controllers/categorias.controller');
const { validarCategoria } = require('../validations/categorias.validation');

const router = express.Router();

router.get('/', categoriasController.obtenerCategorias);
router.get('/:id', categoriasController.obtenerCategoriaPorId);
router.post('/', validarCategoria,categoriasController.crearCategoria);
router.put('/:id', validarCategoria,categoriasController.actualizarCategoria);
router.delete('/:id', categoriasController.desactivarCategoria);

module.exports = router;