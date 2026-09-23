const express = require('express');

const router = express.Router();

const facturasController = require('../controllers/facturas.controller');

const { validarFactura } = require('../validations/facturas.validation');

router.get('/', facturasController.obtenerFacturas);
router.post('/', validarFactura,facturasController.crearFactura);
router.put('/:id/anular', facturasController.anularFactura);
router.get('/:id', facturasController.obtenerFacturaPorId);

module.exports = router;