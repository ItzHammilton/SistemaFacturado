const validarMarca = (req, res, next) => {

    const {
        nombre
    } = req.body;

    if (
        !nombre ||
        typeof nombre !== 'string' ||
        nombre.trim() === ''
    ) {

        return res.status(400).json({
            mensaje: 'El nombre de la marca es obligatorio'
        });
    }

    if (nombre.trim().length > 100) {

        return res.status(400).json({
            mensaje: 'El nombre de la marca no puede superar los 100 caracteres'
        });
    }


    next();
};


module.exports = {
    validarMarca
};