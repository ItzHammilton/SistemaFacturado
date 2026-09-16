const express = require('express');

const marcasController = require('../controllers/marcas.controller');
const { validarMarca } = require('../validations/marcas.validation');

const router = express.Router();

router.get('/', marcasController.obtenerMarcas);
router.get('/:id', marcasController.obtenerMarcaPorId);
router.post('/', validarMarca,marcasController.crearMarca);
router.put('/:id', validarMarca,marcasController.actualizarMarca);
router.delete('/:id', marcasController.desactivarMarca);


module.exports = router;