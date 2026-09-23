const express = require('express');
const cors = require('cors');
require('dotenv').config();

const productosRoutes = require('./routes/productos.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const marcasRoutes = require('./routes/marcas.routes');
const proveedoresRoutes = require('./routes/proveedores.routes');
const clientesRoutes = require('./routes/clientes.routes');
const comprasRoutes = require('./routes/compras.routes');
const movimientosInventarioRoutes = require('./routes/movimientosInventario.routes');
const facturasRoutes = require('./routes/facturas.routes');


const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({
        mensaje: 'API del sistema de inventario funcionando'
    });
});

app.use('/api/productos', productosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/marcas', marcasRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/compras', comprasRoutes);
app.use('/api/movimientos-inventario', movimientosInventarioRoutes);
app.use('/api/facturas', facturasRoutes);



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});