const express = require('express');

const productosController = require('../controllers/productos.controller');
const { validarProducto } = require('../validations/productos.validation');

const router = express.Router();

router.get('/', productosController.obtenerProductos);
router.get('/:id', productosController.obtenerProductoPorId);
router.post('/', validarProducto,productosController.crearProducto);
router.put('/:id', validarProducto,productosController.actualizarProducto);
router.delete('/:id', productosController.desactivarProducto);

module.exports = router;