const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pacientesRoutes = require('./routes/pacientesRoutes');
const doctoresRoutes = require('./routes/doctoresRoutes');
const citasRoutes = require('./routes/citasRoutes');
const historialRoutes = require('./routes/historialRoutes');
const facturasRoutes = require('./routes/facturasRoutes'); 

const app = express();
const PORT = process.env.PORT || 3000;

// CORS más permisivo para desarrollo
app.use(cors({
    origin: '*', // Permitir cualquier origen en desarrollo
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept']
}));

app.use(express.json());

// Ruta de prueba
app.get('/api/health', (req, res) => {
    res.json({ message: '✅ Servidor funcionando correctamente' });
});

app.use('/api/pacientes', pacientesRoutes);
app.use('/api/doctores', doctoresRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/historial', historialRoutes); 
app.use('/api/facturas', facturasRoutes);

app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});