const pool = require('../config/database');


// ==========================================
// OBTENER TODAS LAS CATEGORÍAS
// ==========================================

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


// ==========================================
// OBTENER CATEGORÍA POR ID
// ==========================================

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


// ==========================================
// CREAR CATEGORÍA
// ==========================================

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


// ==========================================
// ACTUALIZAR CATEGORÍA
// ==========================================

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


// ==========================================
// DESACTIVAR CATEGORÍA
// ==========================================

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