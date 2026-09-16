const express = require('express');
const router = express.Router();

const movimientosController = require('../controllers/movimientosInventario.controller');

router.get('/', movimientosController.obtenerMovimientos);
router.get('/producto/:producto_id', movimientosController.obtenerMovimientosPorProducto);


module.exports = router;