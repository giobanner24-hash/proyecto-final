const express = require('express');
const router = express.Router();
const facturasController = require('../controllers/facturasController'); 

// Rutas para facturas
router.get('/', facturasController.obtenerFacturas);
router.get('/estadisticas', facturasController.obtenerEstadisticas);
router.get('/vencidas', facturasController.obtenerFacturasVencidas);
router.get('/rango', facturasController.obtenerFacturasPorRangoFechas);
router.get('/estado/:estado', facturasController.obtenerFacturasPorEstado);
router.get('/paciente/:nss', facturasController.obtenerFacturasPorPaciente);
router.get('/paciente/:nss/estadisticas', facturasController.obtenerEstadisticasPorPaciente);
router.get('/:id', facturasController.obtenerFacturaPorId);
router.post('/', facturasController.crearFactura);
router.put('/:id', facturasController.actualizarFactura);
router.patch('/:id/estado', facturasController.actualizarEstadoFactura);
router.delete('/:id', facturasController.eliminarFactura);

module.exports = router;