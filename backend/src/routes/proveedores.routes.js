const express = require('express');

const proveedoresController = require('../controllers/proveedores.controller');
const { validarProveedor } = require('../validations/proveedores.validation');

const router = express.Router();

router.get('/', proveedoresController.obtenerProveedores);
router.get('/:id', proveedoresController.obtenerProveedorPorId);
router.post('/', validarProveedor,proveedoresController.crearProveedor);
router.put('/:id', validarProveedor,proveedoresController.actualizarProveedor);
router.delete('/:id', proveedoresController.desactivarProveedor);

module.exports = router;