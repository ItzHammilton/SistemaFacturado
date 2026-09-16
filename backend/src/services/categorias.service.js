const pool = require('../config/database');

const obtenerCategorias = async () => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            descripcion,
            estado
        FROM categorias
        WHERE estado = TRUE
        ORDER BY id DESC
    `);

    return rows;
};

const obtenerCategoriaPorId = async (id) => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            descripcion,
            estado
        FROM categorias
        WHERE id = ?
    `, [id]);

    return rows[0];
};

const crearCategoria = async (categoria) => {

    const {
        nombre,
        descripcion
    } = categoria;

    const [result] = await pool.query(`
        INSERT INTO categorias (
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

const actualizarCategoria = async (id, categoria) => {

    const {
        nombre,
        descripcion
    } = categoria;

    const [result] = await pool.query(`
        UPDATE categorias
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

const desactivarCategoria = async (id) => {

    const [result] = await pool.query(`
        UPDATE categorias
        SET estado = FALSE
        WHERE id = ?
    `, [id]);

    return result.affectedRows;
};


module.exports = {
    obtenerCategorias,
    obtenerCategoriaPorId,
    crearCategoria,
    actualizarCategoria,
    desactivarCategoria
};