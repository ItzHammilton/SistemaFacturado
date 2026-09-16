const validarProveedor = (req, res, next) => {

    const {
        nombre,
        documento,
        telefono,
        correo,
        direccion
    } = req.body;

    if (
        !nombre ||
        typeof nombre !== 'string' ||
        nombre.trim() === ''
    ) {

        return res.status(400).json({
            mensaje: 'El nombre del proveedor es obligatorio'
        });
    }


    if (nombre.trim().length > 150) {

        return res.status(400).json({
            mensaje: 'El nombre del proveedor no puede superar los 150 caracteres'
        });
    }

    if (
        documento !== undefined &&
        documento !== null &&
        typeof documento !== 'string'
    ) {

        return res.status(400).json({
            mensaje: 'El documento no es válido'
        });
    }

    if (
        telefono !== undefined &&
        telefono !== null &&
        typeof telefono !== 'string'
    ) {

        return res.status(400).json({
            mensaje: 'El teléfono no es válido'
        });
    }

    if (
        correo !== undefined &&
        correo !== null &&
        correo !== ''
    ) {

        const correoValido =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!correoValido.test(correo)) {

            return res.status(400).json({
                mensaje: 'El correo electrónico no es válido'
            });
        }
    }

    if (
        direccion !== undefined &&
        direccion !== null &&
        typeof direccion !== 'string'
    ) {

        return res.status(400).json({
            mensaje: 'La dirección no es válida'
        });
    }


    next();
};


module.exports = {
    validarProveedor
};