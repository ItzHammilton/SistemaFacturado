const productosService = require('../services/productos.service');

const obtenerProductos = async (req, res) => {
    try {
        const productos = await productosService.obtenerProductos();

        res.json(productos);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener los productos'
        });
    }
};

const obtenerProductoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await productosService.obtenerProductoPorId(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        res.json(producto);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al obtener el producto'
        });
    }
};

const crearProducto = async (req, res) => {
    try {

        const categoriaExiste =
            await productosService.existeCategoria(
                req.body.categoria_id
            );

        if (!categoriaExiste) {
            return res.status(400).json({
                mensaje: 'La categoría seleccionada no existe'
            });
        }


        if (req.body.marca_id !== undefined && req.body.marca_id !== null) {

            const marcaExiste =
                await productosService.existeMarca(
                    req.body.marca_id
                );

            if (!marcaExiste) {
                return res.status(400).json({
                    mensaje: 'La marca seleccionada no existe'
                });
            }
        }


        const id = await productosService.crearProducto(req.body);

        res.status(201).json({
            mensaje: 'Producto creado correctamente',
            id
        });

    } catch (error) {
        console.error(error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                mensaje: 'Ya existe un producto con ese código'
            });
        }

        res.status(500).json({
            mensaje: 'Error al crear el producto'
        });
    }
};

const actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await productosService.obtenerProductoPorId(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        await productosService.actualizarProducto(id, req.body);

        res.json({
            mensaje: 'Producto actualizado correctamente'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al actualizar el producto'
        });
    }
};

const desactivarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await productosService.obtenerProductoPorId(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: 'Producto no encontrado'
            });
        }

        await productosService.desactivarProducto(id);

        res.json({
            mensaje: 'Producto desactivado correctamente'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: 'Error al desactivar el producto'
        });
    }
};

module.exports = {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    desactivarProducto
};