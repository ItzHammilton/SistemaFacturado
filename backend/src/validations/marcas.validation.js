const validarMarca = (req, res, next) => {

    const {
        nombre
    } = req.body;


    // ==========================================
    // NOMBRE OBLIGATORIO
    // ==========================================

    if (
        !nombre ||
        typeof nombre !== 'string' ||
        nombre.trim() === ''
    ) {

        return res.status(400).json({
            mensaje: 'El nombre de la marca es obligatorio'
        });
    }


    // ==========================================
    // LONGITUD
    // ==========================================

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