const express = require('express');


const comprasController = require('../controllers/compras.controller');
const { validarCompra } = require('../validations/compras.validation');


const router = express.Router();

router.get('/', comprasController.obtenerCompras);
router.put('/:id/anular', comprasController.anularCompra);
router.get('/:id', comprasController.obtenerCompraPorId);
router.post('/', validarCompra,comprasController.crearCompra);


module.exports = router;