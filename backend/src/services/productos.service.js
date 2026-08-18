const pool = require('../config/database');

const obtenerProductos = async () => {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.codigo,
            p.nombre,
            p.descripcion,
            p.precio_compra,
            p.precio_venta,
            p.stock,
            p.stock_minimo,
            p.estado,
            c.nombre AS categoria,
            m.nombre AS marca
        FROM productos p
        INNER JOIN categorias c
            ON p.categoria_id = c.id
        LEFT JOIN marcas m
            ON p.marca_id = m.id
        WHERE p.estado = TRUE
        ORDER BY p.id DESC
    `);

    return rows;
};

const obtenerProductoPorId = async (id) => {
    const [rows] = await pool.query(`
        SELECT
            p.id,
            p.codigo,
            p.nombre,
            p.descripcion,
            p.categoria_id,
            p.marca_id,
            p.precio_compra,
            p.precio_venta,
            p.stock,
            p.stock_minimo,
            p.estado,
            c.nombre AS categoria,
            m.nombre AS marca
        FROM productos p
        INNER JOIN categorias c
            ON p.categoria_id = c.id
        LEFT JOIN marcas m
            ON p.marca_id = m.id
        WHERE p.id = ?
    `, [id]);

    return rows[0];
};

const existeCategoria = async (categoriaId) => {
    const [rows] = await pool.query(
        `
        SELECT id
        FROM categorias
        WHERE id = ?
        AND estado = TRUE
        `,
        [categoriaId]
    );

    return rows.length > 0;
};

const existeMarca = async (marcaId) => {
    const [rows] = await pool.query(
        `
        SELECT id
        FROM marcas
        WHERE id = ?
        AND estado = TRUE
        `,
        [marcaId]
    );

    return rows.length > 0;
};

const crearProducto = async (producto) => {
    const {
        codigo,
        nombre,
        descripcion,
        categoria_id,
        marca_id,
        precio_compra,
        precio_venta,
        stock_minimo
    } = producto;

    const [result] = await pool.query(`
        INSERT INTO productos (
            codigo,
            nombre,
            descripcion,
            categoria_id,
            marca_id,
            precio_compra,
            precio_venta,
            stock,
            stock_minimo
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
    `, [
        codigo,
        nombre,
        descripcion || null,
        categoria_id,
        marca_id || null,
        precio_compra,
        precio_venta,
        stock_minimo || 0
    ]);

    return result.insertId;
};

const actualizarProducto = async (id, producto) => {
    const {
        codigo,
        nombre,
        descripcion,
        categoria_id,
        marca_id,
        precio_compra,
        precio_venta,
        stock_minimo
    } = producto;

    const [result] = await pool.query(`
        UPDATE productos
        SET
            codigo = ?,
            nombre = ?,
            descripcion = ?,
            categoria_id = ?,
            marca_id = ?,
            precio_compra = ?,
            precio_venta = ?,
            stock_minimo = ?
        WHERE id = ?
    `, [
        codigo,
        nombre,
        descripcion || null,
        categoria_id,
        marca_id || null,
        precio_compra,
        precio_venta,
        stock_minimo,
        id
    ]);

    return result.affectedRows;
};

const desactivarProducto = async (id) => {
    const [result] = await pool.query(`
        UPDATE productos
        SET estado = FALSE
        WHERE id = ?
    `, [id]);

    return result.affectedRows;
};

module.exports = {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    desactivarProducto,
    existeCategoria,
    existeMarca
};