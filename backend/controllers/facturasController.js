const Factura = require('../models/facturas');
const Paciente = require('../models/Paciente');

// Obtener todas las facturas
exports.obtenerFacturas = async (req, res) => {
    try {
        console.log('📋 Obteniendo todas las facturas');
        const facturas = await Factura.findAll();
        console.log(`✅ ${facturas.length} facturas encontradas`);
        res.json(facturas);
    } catch (error) {
        console.error('❌ Error en obtenerFacturas:', error);
        res.status(500).json({ message: 'Error al obtener facturas', error: error.message });
    }
};

// Obtener factura por ID
exports.obtenerFacturaPorId = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 Buscando factura con ID:', id);
        
        const factura = await Factura.findById(id);
        
        if (!factura) {
            return res.status(404).json({ message: 'Factura no encontrada' });
        }
        
        res.json(factura);
    } catch (error) {
        console.error('❌ Error en obtenerFacturaPorId:', error);
        res.status(500).json({ message: 'Error al obtener factura', error: error.message });
    }
};

// Obtener facturas por paciente
exports.obtenerFacturasPorPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        console.log('🔍 Buscando facturas del paciente:', nss);
        
        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }
        
        const facturas = await Factura.findByPaciente(nss);
        res.json(facturas);
    } catch (error) {
        console.error('❌ Error en obtenerFacturasPorPaciente:', error);
        res.status(500).json({ message: 'Error al obtener facturas', error: error.message });
    }
};

// Obtener facturas por estado
exports.obtenerFacturasPorEstado = async (req, res) => {
    try {
        const { estado } = req.params;
        console.log('🔍 Buscando facturas con estado:', estado);
        
        const estadosValidos = ['pagada', 'pendiente', 'vencida'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ message: 'Estado no válido' });
        }
        
        const facturas = await Factura.findByEstado(estado);
        res.json(facturas);
    } catch (error) {
        console.error('❌ Error en obtenerFacturasPorEstado:', error);
        res.status(500).json({ message: 'Error al obtener facturas', error: error.message });
    }
};

// Crear nueva factura
exports.crearFactura = async (req, res) => {
    try {
        console.log('📥 Datos recibidos:', req.body);
        
        const { nss, fecha, monto, estado } = req.body;
        
        // Validar campos requeridos
        if (!nss || !monto) {
            return res.status(400).json({ 
                message: 'Faltan campos requeridos',
                required: ['nss', 'monto']
            });
        }

        // Validar que el monto sea un número positivo
        if (isNaN(monto) || monto <= 0) {
            return res.status(400).json({ message: 'El monto debe ser un número positivo' });
        }

        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }

        // Crear factura
        const result = await Factura.create({ nss, fecha, monto, estado });
        
        console.log('✅ Factura creada exitosamente, ID:', result.insertId);
        res.status(201).json({ 
            message: 'Factura creada exitosamente',
            id: result.insertId 
        });
        
    } catch (error) {
        console.error('❌ Error en crearFactura:', error);
        res.status(500).json({ 
            message: 'Error al crear factura', 
            error: error.message 
        });
    }
};

// Actualizar factura
exports.actualizarFactura = async (req, res) => {
    try {
        const { id } = req.params;
        const { nss, fecha, monto, estado } = req.body;

        console.log('📝 Actualizando factura:', id);

        const facturaExistente = await Factura.findById(id);
        if (!facturaExistente) {
            return res.status(404).json({ message: 'Factura no encontrada' });
        }

        // Validar que el monto sea un número positivo
        if (monto && (isNaN(monto) || monto <= 0)) {
            return res.status(400).json({ message: 'El monto debe ser un número positivo' });
        }

        await Factura.update(id, { nss, fecha, monto, estado });
        
        console.log('✅ Factura actualizada:', id);
        res.json({ message: 'Factura actualizada exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarFactura:', error);
        res.status(500).json({ message: 'Error al actualizar factura', error: error.message });
    }
};

// Actualizar estado de factura
exports.actualizarEstadoFactura = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        console.log('📝 Actualizando estado de factura:', id, 'a', estado);

        const estadosValidos = ['pagada', 'pendiente', 'vencida'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ message: 'Estado no válido' });
        }

        const facturaExistente = await Factura.findById(id);
        if (!facturaExistente) {
            return res.status(404).json({ message: 'Factura no encontrada' });
        }

        await Factura.updateEstado(id, estado);
        
        console.log('✅ Estado de factura actualizado:', id);
        res.json({ message: 'Estado actualizado exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarEstadoFactura:', error);
        res.status(500).json({ message: 'Error al actualizar estado', error: error.message });
    }
};

// Eliminar factura
exports.eliminarFactura = async (req, res) => {
    try {
        const { id } = req.params;

        console.log('🗑️ Eliminando factura:', id);

        const facturaExistente = await Factura.findById(id);
        if (!facturaExistente) {
            return res.status(404).json({ message: 'Factura no encontrada' });
        }

        await Factura.delete(id);
        
        console.log('✅ Factura eliminada:', id);
        res.json({ message: 'Factura eliminada exitosamente' });
    } catch (error) {
        console.error('❌ Error en eliminarFactura:', error);
        res.status(500).json({ message: 'Error al eliminar factura', error: error.message });
    }
};

// Obtener facturas por rango de fechas
exports.obtenerFacturasPorRangoFechas = async (req, res) => {
    try {
        const { fechaInicio, fechaFin } = req.query;
        
        if (!fechaInicio || !fechaFin) {
            return res.status(400).json({ message: 'Se requieren fechaInicio y fechaFin' });
        }
        
        console.log('🔍 Buscando facturas entre:', fechaInicio, 'y', fechaFin);
        
        const facturas = await Factura.findByDateRange(fechaInicio, fechaFin);
        res.json(facturas);
    } catch (error) {
        console.error('❌ Error en obtenerFacturasPorRangoFechas:', error);
        res.status(500).json({ message: 'Error al obtener facturas', error: error.message });
    }
};

// Obtener estadísticas generales
exports.obtenerEstadisticas = async (req, res) => {
    try {
        console.log('📊 Obteniendo estadísticas de facturación');
        
        const estadisticas = await Factura.getEstadisticas();
        const resumenMensual = await Factura.getResumenMensual();
        const facturasVencidas = await Factura.getVencidas();
        
        res.json({
            estadisticas,
            resumenMensual,
            facturasVencidas: facturasVencidas.length
        });
    } catch (error) {
        console.error('❌ Error en obtenerEstadisticas:', error);
        res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
    }
};

// Obtener estadísticas por paciente
exports.obtenerEstadisticasPorPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        console.log('📊 Obteniendo estadísticas del paciente:', nss);
        
        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }
        
        const estadisticas = await Factura.getEstadisticasPorPaciente(nss);
        res.json(estadisticas);
    } catch (error) {
        console.error('❌ Error en obtenerEstadisticasPorPaciente:', error);
        res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
    }
};

// Obtener facturas vencidas
exports.obtenerFacturasVencidas = async (req, res) => {
    try {
        console.log('🔍 Obteniendo facturas vencidas');
        
        const facturas = await Factura.getVencidas();
        res.json(facturas);
    } catch (error) {
        console.error('❌ Error en obtenerFacturasVencidas:', error);
        res.status(500).json({ message: 'Error al obtener facturas vencidas', error: error.message });
    }
};