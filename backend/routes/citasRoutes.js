const express = require('express');
const router = express.Router();
const citasController = require('../controllers/citasController');

// Rutas para citas
router.get('/', citasController.obtenerCitas);
router.get('/proximas', citasController.obtenerCitasProximas);
router.get('/disponibilidad', citasController.verificarDisponibilidad);
router.get('/paciente/:nss', citasController.obtenerCitasPorPaciente);
router.get('/doctor/:numero_cedula', citasController.obtenerCitasPorDoctor);
router.get('/fecha/:fecha', citasController.obtenerCitasPorFecha);
router.get('/:id', citasController.obtenerCitaPorId);
router.post('/', citasController.crearCita);
router.put('/:id', citasController.actualizarCita);
router.patch('/:id/estado', citasController.actualizarEstadoCita);
router.delete('/:id', citasController.eliminarCita);

module.exports = router;