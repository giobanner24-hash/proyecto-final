const Doctor = require('../models/doctores');

// Obtener todos los doctores
exports.obtenerDoctores = async (req, res) => {
    try {
        console.log('📋 Obteniendo todos los doctores');
        const doctores = await Doctor.findAll();
        console.log(`✅ ${doctores.length} doctores encontrados`);
        res.json(doctores);
    } catch (error) {
        console.error('❌ Error en obtenerDoctores:', error);
        res.status(500).json({ message: 'Error al obtener doctores', error: error.message });
    }
};

// Obtener doctor por cédula
exports.obtenerDoctorPorCedula = async (req, res) => {
    try {
        const { numero_cedula } = req.params;
        console.log('🔍 Buscando doctor con cédula:', numero_cedula);
        
        const doctor = await Doctor.findByCedula(numero_cedula);
        
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor no encontrado' });
        }
        
        res.json(doctor);
    } catch (error) {
        console.error('❌ Error en obtenerDoctorPorCedula:', error);
        res.status(500).json({ message: 'Error al obtener doctor', error: error.message });
    }
};

// Crear nuevo doctor
exports.crearDoctor = async (req, res) => {
    try {
        console.log('📥 Datos recibidos:', req.body);
        
        const { numero_cedula, nombre, apellidos, telefono, correo } = req.body;
        
        // Validar campos requeridos
        if (!numero_cedula || !nombre || !apellidos) {
            return res.status(400).json({ 
                message: 'Faltan campos requeridos',
                required: ['numero_cedula', 'nombre', 'apellidos']
            });
        }

        // Verificar si el doctor ya existe
        const existe = await Doctor.findByCedula(numero_cedula);
        if (existe) {
            return res.status(400).json({ message: 'El número de cédula ya existe' });
        }

        // Crear doctor
        await Doctor.create({ numero_cedula, nombre, apellidos, telefono, correo });
        
        console.log('✅ Doctor creado exitosamente:', numero_cedula);
        res.status(201).json({ 
            message: 'Doctor creado exitosamente',
            numero_cedula: numero_cedula 
        });
        
    } catch (error) {
        console.error('❌ Error en crearDoctor:', error);
        res.status(500).json({ 
            message: 'Error al crear doctor', 
            error: error.message 
        });
    }
};

// Actualizar doctor
exports.actualizarDoctor = async (req, res) => {
    try {
        const { numero_cedula } = req.params;
        const { nombre, apellidos, telefono, correo } = req.body;

        console.log('📝 Actualizando doctor:', numero_cedula);

        const doctorExistente = await Doctor.findByCedula(numero_cedula);
        if (!doctorExistente) {
            return res.status(404).json({ message: 'Doctor no encontrado' });
        }

        await Doctor.update(numero_cedula, { nombre, apellidos, telefono, correo });
        
        console.log('✅ Doctor actualizado:', numero_cedula);
        res.json({ message: 'Doctor actualizado exitosamente' });
    } catch (error) {
        console.error('❌ Error en actualizarDoctor:', error);
        res.status(500).json({ message: 'Error al actualizar doctor', error: error.message });
    }
};

// Eliminar doctor
exports.eliminarDoctor = async (req, res) => {
    try {
        const { numero_cedula } = req.params;

        console.log('🗑️ Eliminando doctor:', numero_cedula);

        const doctorExistente = await Doctor.findByCedula(numero_cedula);
        if (!doctorExistente) {
            return res.status(404).json({ message: 'Doctor no encontrado' });
        }

        await Doctor.delete(numero_cedula);
        
        console.log('✅ Doctor eliminado:', numero_cedula);
        res.json({ message: 'Doctor eliminado exitosamente' });
    } catch (error) {
        console.error('❌ Error en eliminarDoctor:', error);
        res.status(500).json({ message: 'Error al eliminar doctor', error: error.message });
    }
};

// Buscar doctores
exports.buscarDoctores = async (req, res) => {
    try {
        const { termino } = req.query;
        console.log('🔍 Buscando doctores con término:', termino);
        
        const doctores = await Doctor.search(termino || '');
        console.log(`✅ ${doctores.length} doctores encontrados`);
        
        res.json(doctores);
    } catch (error) {
        console.error('❌ Error en buscarDoctores:', error);
        res.status(500).json({ message: 'Error al buscar doctores', error: error.message });
    }
};

// Obtener citas de un doctor
exports.obtenerCitasDoctor = async (req, res) => {
    try {
        const { numero_cedula } = req.params;
        console.log('📅 Obteniendo citas del doctor:', numero_cedula);
        
        const citas = await Doctor.getCitas(numero_cedula);
        res.json(citas);
    } catch (error) {
        console.error('❌ Error en obtenerCitasDoctor:', error);
        res.status(500).json({ message: 'Error al obtener citas', error: error.message });
    }
};