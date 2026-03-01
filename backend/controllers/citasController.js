const Cita = require('../models/citas');
const Paciente = require('../models/Paciente');
const Doctor = require('../models/doctores');

// Obtener todas las citas
exports.obtenerCitas = async (req, res) => {
    try {
        console.log('📋 Obteniendo todas las citas');
        const citas = await Cita.findAll();
        console.log(`✅ ${citas.length} citas encontradas`);
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitas:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};

// Obtener cita por ID
exports.obtenerCitaPorId = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 Buscando cita con ID:', id);
        
        const cita = await Cita.findById(id);
        
        if (!cita) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }
        
        res.json(cita);
    } catch (error) {
        console.error('❌ Error en obtenerCitaPorId:', error);
        res.status(500).json({ message: 'Error al obtener cita', error: error.message });
    }
};

// Crear nueva cita
exports.crearCita = async (req, res) => {
    try {
        console.log('📥 Datos recibidos:', req.body);
        
        const { nss, numero_cedula, fecha, hora, estado } = req.body;
        
        // Validar campos requeridos
        if (!nss || !numero_cedula || !fecha || !hora) {
            return res.status(400).json({ 
                message: 'Faltan campos requeridos',
                required: ['nss', 'numero_cedula', 'fecha', 'hora']
            });
        }

        // Verificar si el paciente existe
        const paciente = await Paciente.findByNSS(nss);
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }

        // Verificar si el doctor existe
        const doctor = await Doctor.findByCedula(numero_cedula);
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor no encontrado' });
        }

        // Verificar disponibilidad del horario
        const disponible = await Cita.checkDisponibilidad(numero_cedula, fecha, hora);
        if (!disponible) {
            return res.status(400).json({ message: 'El horario no está disponible para este doctor' });
        }

        // Crear cita
        const result = await Cita.create({ nss, numero_cedula, fecha, hora, estado });
        
        console.log('✅ Cita creada exitosamente, ID:', result.insertId);
        res.status(201).json({ 
            message: 'Cita creada exitosamente',
            id_citas: result.insertId 
        });
        
    } catch (error) {
        console.error('❌ Error en crearCita:', error);
        res.status(500).json({ 
            message: 'Error al crear cita', 
            error: error.message 
        });
    }
};

// Actualizar cita
exports.actualizarCita = async (req, res) => {
    try {
        const { id } = req.params;
        const { nss, numero_cedula, fecha, hora, estado } = req.body;

        console.log('📝 Actualizando cita:', id);

        const citaExistente = await Cita.findById(id);
        if (!citaExistente) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }

        // Si cambia el horario, verificar disponibilidad
        if (fecha !== citaExistente.fecha || hora !== citaExistente.hora || numero_cedula !== citaExistente.numero_cedula) {
            const disponible = await Cita.checkDisponibilidad(numero_cedula, fecha, hora);
            if (!disponible) {
                return res.status(400).json({ message: 'El nuevo horario no está disponible' });
            }
        }

        await Cita.update(id, { nss, numero_cedula, fecha, hora, estado });
        
        console.log('✅ Cita actualizada:', id);
        res.json({ message: 'Cita actualizada exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarCita:', error);
        res.status(500).json({ message: 'Error al actualizar cita', error: error.message });
    }
};

// Actualizar estado de cita
exports.actualizarEstadoCita = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        console.log('📝 Actualizando estado de cita:', id, 'a', estado);

        const estadosValidos = ['pendiente', 'confirmada', 'cancelada', 'completada'];
        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({ message: 'Estado no válido' });
        }

        const citaExistente = await Cita.findById(id);
        if (!citaExistente) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }

        await Cita.updateEstado(id, estado);
        
        console.log('✅ Estado de cita actualizado:', id);
        res.json({ message: 'Estado actualizado exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarEstadoCita:', error);
        res.status(500).json({ message: 'Error al actualizar estado', error: error.message });
    }
};

// Eliminar cita
exports.eliminarCita = async (req, res) => {
    try {
        const { id } = req.params;

        console.log('🗑️ Eliminando cita:', id);

        const citaExistente = await Cita.findById(id);
        if (!citaExistente) {
            return res.status(404).json({ message: 'Cita no encontrada' });
        }

        await Cita.delete(id);
        
        console.log('✅ Cita eliminada:', id);
        res.json({ message: 'Cita eliminada exitosamente' });
    } catch (error) {
        console.error('❌ Error en eliminarCita:', error);
        res.status(500).json({ message: 'Error al eliminar cita', error: error.message });
    }
};

// Obtener citas por paciente
exports.obtenerCitasPorPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        console.log('🔍 Buscando citas del paciente:', nss);
        
        const citas = await Cita.findByPaciente(nss);
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitasPorPaciente:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};

// Obtener citas por doctor
exports.obtenerCitasPorDoctor = async (req, res) => {
    try {
        const { numero_cedula } = req.params;
        console.log('🔍 Buscando citas del doctor:', numero_cedula);
        
        const citas = await Cita.findByDoctor(numero_cedula);
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitasPorDoctor:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};

// Obtener citas por fecha
exports.obtenerCitasPorFecha = async (req, res) => {
    try {
        const { fecha } = req.params;
        console.log('🔍 Buscando citas para la fecha:', fecha);
        
        const citas = await Cita.findByDate(fecha);
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitasPorFecha:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};

// Obtener citas próximas
exports.obtenerCitasProximas = async (req, res) => {
    try {
        console.log('🔍 Buscando citas próximas');
        
        const citas = await Cita.getProximas();
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitasProximas:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};

// Verificar disponibilidad
exports.verificarDisponibilidad = async (req, res) => {
    try {
        const { numero_cedula, fecha, hora } = req.query;
        
        console.log('🔍 Verificando disponibilidad:', { numero_cedula, fecha, hora });
        
        const disponible = await Cita.checkDisponibilidad(numero_cedula, fecha, hora);
        
        res.json({ 
            disponible,
            message: disponible ? 'Horario disponible' : 'Horario no disponible'
        });
    } catch (error) {
        console.error('❌ Error en verificarDisponibilidad:', error);
        res.status(500).json({ message: 'Error al verificar disponibilidad', error: error.message });
    }
};