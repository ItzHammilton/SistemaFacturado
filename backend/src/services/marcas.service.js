const pool = require('../config/database');

const obtenerMarcas = async () => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            descripcion,
            estado
        FROM marcas
        WHERE estado = TRUE
        ORDER BY id DESC
    `);

    return rows;
};

const obtenerMarcaPorId = async (id) => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            descripcion,
            estado
        FROM marcas
        WHERE id = ?
    `, [id]);

    return rows[0];
};

const crearMarca = async (marca) => {

    const {
        nombre,
        descripcion
    } = marca;

    const [result] = await pool.query(`
        INSERT INTO marcas (
            nombre,
            descripcion
        )
        VALUES (?, ?)
    `, [
        nombre,
        descripcion || null
    ]);

    return result.insertId;
};

const actualizarMarca = async (id, marca) => {

    const {
        nombre,
        descripcion
    } = marca;

    const [result] = await pool.query(`
        UPDATE marcas
        SET
            nombre = ?,
            descripcion = ?
        WHERE id = ?
    `, [
        nombre,
        descripcion || null,
        id
    ]);

    return result.affectedRows;
};

const desactivarMarca = async (id) => {

    const [result] = await pool.query(`
        UPDATE marcas
        SET estado = FALSE
        WHERE id = ?
    `, [id]);

    return result.affectedRows;
};


module.exports = {
    obtenerMarcas,
    obtenerMarcaPorId,
    crearMarca,
    actualizarMarca,
    desactivarMarca
};