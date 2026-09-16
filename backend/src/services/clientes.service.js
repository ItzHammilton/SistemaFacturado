const pool = require('../config/database');

const obtenerClientes = async () => {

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
        FROM clientes
        WHERE estado = TRUE
        ORDER BY id DESC
    `);

    return rows;
};

const obtenerClientePorId = async (id) => {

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
        FROM clientes
        WHERE id = ?
    `, [id]);

    return rows[0];
};

const crearCliente = async (cliente) => {

    const {
        nombre,
        documento,
        telefono,
        correo,
        direccion
    } = cliente;

    const [result] = await pool.query(`
        INSERT INTO clientes (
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

const actualizarCliente = async (id, cliente) => {

    const {
        nombre,
        documento,
        telefono,
        correo,
        direccion
    } = cliente;

    const [result] = await pool.query(`
        UPDATE clientes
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

const desactivarCliente = async (id) => {

    const [result] = await pool.query(`
        UPDATE clientes
        SET estado = FALSE
        WHERE id = ?
    `, [id]);

    return result.affectedRows;
};


module.exports = {
    obtenerClientes,
    obtenerClientePorId,
    crearCliente,
    actualizarCliente,
    desactivarCliente
};