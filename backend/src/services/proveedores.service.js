const pool = require('../config/database');

const obtenerProveedores = async () => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            documento,
            telefono,
            correo,
            direccion,
            estado,
            creado_en,
            actualizado_en
        FROM proveedores
        WHERE estado = TRUE
        ORDER BY id DESC
    `);

    return rows;
};

const obtenerProveedorPorId = async (id) => {

    const [rows] = await pool.query(`
        SELECT
            id,
            nombre,
            documento,
            telefono,
            correo,
            direccion,
            estado,
            creado_en,
            actualizado_en
        FROM proveedores
        WHERE id = ?
    `, [id]);

    return rows[0];
};

const crearProveedor = async (proveedor) => {

    const {
        nombre,
        documento,
        telefono,
        correo,
        direccion
    } = proveedor;

    const [result] = await pool.query(`
        INSERT INTO proveedores (
            nombre,
            documento,
            telefono,
            correo,
            direccion
        )
        VALUES (?, ?, ?, ?, ?)
    `, [
        nombre,
        documento || null,
        telefono || null,
        correo || null,
        direccion || null
    ]);

    return result.insertId;
};

const actualizarProveedor = async (id, proveedor) => {

    const {
        nombre,
        documento,
        telefono,
        correo,
        direccion
    } = proveedor;

    const [result] = await pool.query(`
        UPDATE proveedores
        SET
            nombre = ?,
            documento = ?,
            telefono = ?,
            correo = ?,
            direccion = ?
        WHERE id = ?
    `, [
        nombre,
        documento || null,
        telefono || null,
        correo || null,
        direccion || null,
        id
    ]);

    return result.affectedRows;
};

const desactivarProveedor = async (id) => {

    const [result] = await pool.query(`
        UPDATE proveedores
        SET estado = FALSE
        WHERE id = ?
    `, [id]);

    return result.affectedRows;
};


module.exports = {
    obtenerProveedores,
    obtenerProveedorPorId,
    crearProveedor,
    actualizarProveedor,
    desactivarProveedor
};