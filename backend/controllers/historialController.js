const Historial = require('../models/historial');
const Paciente = require('../models/Paciente');

// Obtener todo el historial
exports.obtenerHistorial = async (req, res) => {
    try {
        console.log('📋 Obteniendo todo el historial');
        const historial = await Historial.findAll();
        console.log(`✅ ${historial.length} registros encontrados`);
        res.json(historial);
    } catch (error) {
        console.error('❌ Error en obtenerHistorial:', error);
        res.status(500).json({ message: 'Error al obtener historial', error: error.message });
    }
};

// Obtener historial por ID
exports.obtenerHistorialPorId = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 Buscando registro con ID:', id);
        
        const registro = await Historial.findById(id);
        
        if (!registro) {
            return res.status(404).json({ message: 'Registro no encontrado' });
        }
        
        res.json(registro);
    } catch (error) {
        console.error('❌ Error en obtenerHistorialPorId:', error);
        res.status(500).json({ message: 'Error al obtener registro', error: error.message });
    }
};

// Obtener historial por paciente
exports.obtenerHistorialPorPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        console.log('🔍 Buscando historial del paciente:', nss);
        
        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }
        
        const historial = await Historial.findByPaciente(nss);
        res.json(historial);
    } catch (error) {
        console.error('❌ Error en obtenerHistorialPorPaciente:', error);
        res.status(500).json({ message: 'Error al obtener historial', error: error.message });
    }
};

// Crear nuevo registro en el historial
exports.crearRegistro = async (req, res) => {
    try {
        console.log('📥 Datos recibidos:', req.body);
        
        const { nss, descripcion, receta, medicina, fecha } = req.body;
        
        // Validar campos requeridos
        if (!nss) {
            return res.status(400).json({ 
                message: 'Faltan campos requeridos',
                required: ['nss']
            });
        }

        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }

        // Crear registro
        const result = await Historial.create({ nss, descripcion, receta, medicina, fecha });
        
        console.log('✅ Registro creado exitosamente, ID:', result.insertId);
        res.status(201).json({ 
            message: 'Registro creado exitosamente',
            id_historial: result.insertId 
        });
        
    } catch (error) {
        console.error('❌ Error en crearRegistro:', error);
        res.status(500).json({ 
            message: 'Error al crear registro', 
            error: error.message 
        });
    }
};

// Actualizar registro del historial
exports.actualizarRegistro = async (req, res) => {
    try {
        const { id } = req.params;
        const { descripcion, receta, medicina, fecha } = req.body;

        console.log('📝 Actualizando registro:', id);

        const registroExistente = await Historial.findById(id);
        if (!registroExistente) {
            return res.status(404).json({ message: 'Registro no encontrado' });
        }

        await Historial.update(id, { descripcion, receta, medicina, fecha });
        
        console.log('✅ Registro actualizado:', id);
        res.json({ message: 'Registro actualizado exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarRegistro:', error);
        res.status(500).json({ message: 'Error al actualizar registro', error: error.message });
    }
};

// Eliminar registro del historial
exports.eliminarRegistro = async (req, res) => {
    try {
        const { id } = req.params;

        console.log('🗑️ Eliminando registro:', id);

        const registroExistente = await Historial.findById(id);
        if (!registroExistente) {
            return res.status(404).json({ message: 'Registro no encontrado' });
        }

        await Historial.delete(id);
        
        console.log('✅ Registro eliminado:', id);
        res.json({ message: 'Registro eliminado exitosamente' });
    } catch (error) {
        console.error('❌ Error en eliminarRegistro:', error);
        res.status(500).json({ message: 'Error al eliminar registro', error: error.message });
    }
};

// Buscar en el historial
exports.buscarHistorial = async (req, res) => {
    try {
        const { termino } = req.query;
        console.log('🔍 Buscando en historial con término:', termino);
        
        const resultados = await Historial.search(termino || '');
        console.log(`✅ ${resultados.length} resultados encontrados`);
        
        res.json(resultados);
    } catch (error) {
        console.error('❌ Error en buscarHistorial:', error);
        res.status(500).json({ message: 'Error al buscar en historial', error: error.message });
    }
};

// Obtener últimos registros
exports.obtenerUltimosRegistros = async (req, res) => {
    try {
        const { limit } = req.query;
        const limite = parseInt(limit) || 10;
        
        console.log(`📋 Obteniendo últimos ${limite} registros`);
        const registros = await Historial.getLastRecords(limite);
        
        res.json(registros);
    } catch (error) {
        console.error('❌ Error en obtenerUltimosRegistros:', error);
        res.status(500).json({ message: 'Error al obtener registros', error: error.message });
    }
};

// Obtener estadísticas del historial de un paciente
exports.obtenerEstadisticasPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        console.log('📊 Obteniendo estadísticas del paciente:', nss);
        
        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }
        
        const estadisticas = await Historial.getEstadisticasPorPaciente(nss);
        res.json(estadisticas);
    } catch (error) {
        console.error('❌ Error en obtenerEstadisticasPaciente:', error);
        res.status(500).json({ message: 'Error al obtener estadísticas', error: error.message });
    }
};