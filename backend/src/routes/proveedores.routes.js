const express = require('express');

const proveedoresController =
    require('../controllers/proveedores.controller');

const {
    validarProveedor
} = require('../validations/proveedores.validation');

const router = express.Router();


// GET todas
router.get(
    '/',
    proveedoresController.obtenerProveedores
);


// GET una
router.get(
    '/:id',
    proveedoresController.obtenerProveedorPorId
);


// POST
router.post(
    '/',
    validarProveedor,
    proveedoresController.crearProveedor
);


// PUT
router.put(
    '/:id',
    validarProveedor,
    proveedoresController.actualizarProveedor
);


// DELETE
router.delete(
    '/:id',
    proveedoresController.desactivarProveedor
);


module.exports = router;