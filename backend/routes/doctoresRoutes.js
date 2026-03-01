const express = require('express');
const router = express.Router();
const doctoresController = require('../controllers/doctoresController');

// Rutas para doctores
router.get('/', doctoresController.obtenerDoctores);
router.get('/buscar', doctoresController.buscarDoctores);
router.get('/:numero_cedula', doctoresController.obtenerDoctorPorCedula);
router.get('/:numero_cedula/citas', doctoresController.obtenerCitasDoctor);
router.post('/', doctoresController.crearDoctor);
router.put('/:numero_cedula', doctoresController.actualizarDoctor);
router.delete('/:numero_cedula', doctoresController.eliminarDoctor);

module.exports = router;

