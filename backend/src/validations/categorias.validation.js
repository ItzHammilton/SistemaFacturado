const validarCategoria = (req, res, next) => {

    const {
        nombre
    } = req.body;

    if (
        !nombre ||
        typeof nombre !== 'string' ||
        nombre.trim() === ''
    ) {

        return res.status(400).json({
            mensaje: 'El nombre de la categoría es obligatorio'
        });
    }

    if (nombre.trim().length > 100) {

        return res.status(400).json({
            mensaje: 'El nombre de la categoría no puede superar los 100 caracteres'
        });
    }


    next();
};


module.exports = {
    validarCategoria
};