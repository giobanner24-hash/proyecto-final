const express = require('express');
const router = express.Router();
const pacientesController = require('../controllers/pacientesController');

// Rutas para pacientes
router.get('/', pacientesController.obtenerPacientes);                    
router.get('/buscar', pacientesController.buscarPacientes);              
router.get('/:nss', pacientesController.obtenerPacientePorNSS);          
router.post('/', pacientesController.crearPaciente);                     
router.put('/:nss', pacientesController.actualizarPaciente);             
router.delete('/:nss', pacientesController.eliminarPaciente);            

module.exports = router;