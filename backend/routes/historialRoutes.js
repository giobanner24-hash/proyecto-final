const express = require('express');
const router = express.Router();
const historialController = require('../controllers/historialController');

// Rutas para historial
router.get('/', historialController.obtenerHistorial);
router.get('/buscar', historialController.buscarHistorial);
router.get('/ultimos', historialController.obtenerUltimosRegistros);
router.get('/paciente/:nss', historialController.obtenerHistorialPorPaciente);
router.get('/paciente/:nss/estadisticas', historialController.obtenerEstadisticasPaciente);
router.get('/:id', historialController.obtenerHistorialPorId);
router.post('/', historialController.crearRegistro);
router.put('/:id', historialController.actualizarRegistro);
router.delete('/:id', historialController.eliminarRegistro);

module.exports = router;