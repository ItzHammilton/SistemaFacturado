const express = require('express');

const clientesController = require('../controllers/clientes.controller');
const { validarCliente } = require('../validations/clientes.validation');

const router = express.Router();

router.get('/', clientesController.obtenerClientes);
router.get('/:id', clientesController.obtenerClientePorId);
router.post('/', validarCliente,clientesController.crearCliente);
router.put('/:id', validarCliente,clientesController.actualizarCliente);
router.delete('/:id', clientesController.desactivarCliente);

module.exports = router;