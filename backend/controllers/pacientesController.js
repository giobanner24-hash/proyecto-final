const Paciente = require('../models/Paciente');

// Obtener todos los pacientes
exports.obtenerPacientes = async (req, res) => {
    try {
        const pacientes = await Paciente.findAll();
        res.json(pacientes);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener pacientes', error: error.message });
    }
};

// Obtener paciente por NSS
exports.obtenerPacientePorNSS = async (req, res) => {
    try {
        const { nss } = req.params;
        const paciente = await Paciente.findByNSS(nss);
        
        if (!paciente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }
        
        res.json(paciente);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener paciente', error: error.message });
    }
};

// Crear paciente
exports.crearPaciente = async (req, res) => {
    try {
        const { nss, nombre, apellidos, fecha_nacimiento, telefono, email } = req.body;
        
        if (!nss || !nombre || !apellidos || !fecha_nacimiento) {
            return res.status(400).json({ message: 'Faltan campos requeridos' });
        }

        const existe = await Paciente.findByNSS(nss);
        if (existe) {
            return res.status(400).json({ message: 'El NSS ya existe' });
        }

        await Paciente.create({ nss, nombre, apellidos, fecha_nacimiento, telefono, email });
        res.status(201).json({ message: 'Paciente creado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error al crear paciente', error: error.message });
    }
};

// 🔹 ACTUALIZAR paciente
exports.actualizarPaciente = async (req, res) => {
    try {
        const { nss } = req.params;
        const { nombre, apellidos, fecha_nacimiento, telefono, email } = req.body;

        const pacienteExistente = await Paciente.findByNSS(nss);
        if (!pacienteExistente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }

        await Paciente.update(nss, { nombre, apellidos, fecha_nacimiento, telefono, email });
        res.json({ message: 'Paciente actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error al actualizar paciente', error: error.message });
    }
};

// 🔹 ELIMINAR paciente
exports.eliminarPaciente = async (req, res) => {
    try {
        const { nss } = req.params;

        const pacienteExistente = await Paciente.findByNSS(nss);
        if (!pacienteExistente) {
            return res.status(404).json({ message: 'Paciente no encontrado' });
        }

        await Paciente.delete(nss);
        res.json({ message: 'Paciente eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ message: 'Error al eliminar paciente', error: error.message });
    }
};

// Buscar pacientes
exports.buscarPacientes = async (req, res) => {
    try {
        const { termino } = req.query;
        const pacientes = await Paciente.search(termino);
        res.json(pacientes);
    } catch (error) {
        res.status(500).json({ message: 'Error al buscar pacientes', error: error.message });
    }
};