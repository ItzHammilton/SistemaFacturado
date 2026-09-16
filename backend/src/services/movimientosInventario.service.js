const pool = require('../config/database');


const obtenerMovimientos = async () => {
    const [rows] = await pool.query(`
        SELECT
            mi.id,
            mi.producto_id,
            p.codigo,
            p.nombre AS producto,

            mi.usuario_id,
            u.nombre AS usuario,

            mi.tipo,
            mi.cantidad,
            mi.stock_anterior,
            mi.stock_nuevo,

            mi.referencia_tipo,
            mi.referencia_id,
            mi.observaciones,
            mi.creado_en

        FROM movimientos_inventario mi

        INNER JOIN productos p
            ON mi.producto_id = p.id

        INNER JOIN usuarios u
            ON mi.usuario_id = u.id

        ORDER BY mi.creado_en DESC, mi.id DESC
    `);

    return rows;
};


const obtenerMovimientosPorProducto = async (productoId) => {
    const [rows] = await pool.query(`
        SELECT
            mi.id,
            mi.producto_id,
            p.codigo,
            p.nombre AS producto,

            mi.usuario_id,
            u.nombre AS usuario,

            mi.tipo,
            mi.cantidad,
            mi.stock_anterior,
            mi.stock_nuevo,

            mi.referencia_tipo,
            mi.referencia_id,
            mi.observaciones,
            mi.creado_en

        FROM movimientos_inventario mi

        INNER JOIN productos p
            ON mi.producto_id = p.id

        INNER JOIN usuarios u
            ON mi.usuario_id = u.id

        WHERE mi.producto_id = ?

        ORDER BY mi.creado_en DESC, mi.id DESC
    `, [productoId]);

    return rows;
};


module.exports = {
    obtenerMovimientos,
    obtenerMovimientosPorProducto
};