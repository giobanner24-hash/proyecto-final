const db = require('../config/database');

class Cita {
    // Obtener todas las citas
    static async findAll() {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos,
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            ORDER BY c.fecha DESC, c.hora DESC
        `);
        return rows;
    }

    // Obtener cita por ID
    static async findById(id_citas) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos,
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            WHERE c.id_citas = ?
        `, [id_citas]);
        return rows[0];
    }

    // Crear nueva cita
    static async create(citaData) {
        const { nss, numero_cedula, fecha, hora, estado } = citaData;
        
        const [result] = await db.query(
            'INSERT INTO citas (nss, numero_cedula, fecha, hora, estado) VALUES (?, ?, ?, ?, ?)',
            [nss, numero_cedula, fecha, hora, estado || 'pendiente']
        );
        return result;
    }

    // Actualizar cita
    static async update(id_citas, citaData) {
        const { nss, numero_cedula, fecha, hora, estado } = citaData;
        const [result] = await db.query(
            'UPDATE citas SET nss = ?, numero_cedula = ?, fecha = ?, hora = ?, estado = ? WHERE id_citas = ?',
            [nss, numero_cedula, fecha, hora, estado, id_citas]
        );
        return result;
    }

    // Actualizar solo el estado de la cita
    static async updateEstado(id_citas, estado) {
        const [result] = await db.query(
            'UPDATE citas SET estado = ? WHERE id_citas = ?',
            [estado, id_citas]
        );
        return result;
    }

    // Eliminar cita
    static async delete(id_citas) {
        const [result] = await db.query('DELETE FROM citas WHERE id_citas = ?', [id_citas]);
        return result;
    }

    // Obtener citas por paciente
    static async findByPaciente(nss) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            WHERE c.nss = ?
            ORDER BY c.fecha DESC, c.hora DESC
        `, [nss]);
        return rows;
    }

    // Obtener citas por doctor
    static async findByDoctor(numero_cedula) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            WHERE c.numero_cedula = ?
            ORDER BY c.fecha DESC, c.hora DESC
        `, [numero_cedula]);
        return rows;
    }

    // Obtener citas por fecha
    static async findByDate(fecha) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos,
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            WHERE c.fecha = ?
            ORDER BY c.hora ASC
        `, [fecha]);
        return rows;
    }

    // Obtener citas por estado
    static async findByEstado(estado) {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos,
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            WHERE c.estado = ?
            ORDER BY c.fecha DESC, c.hora DESC
        `, [estado]);
        return rows;
    }

    // Verificar disponibilidad de horario para un doctor en una fecha específica
    static async checkDisponibilidad(numero_cedula, fecha, hora) {
        const [rows] = await db.query(
            'SELECT * FROM citas WHERE numero_cedula = ? AND fecha = ? AND hora = ? AND estado != "cancelada"',
            [numero_cedula, fecha, hora]
        );
        return rows.length === 0; // true si está disponible
    }

    // Obtener citas próximas (de hoy en adelante)
    static async getProximas() {
        const [rows] = await db.query(`
            SELECT c.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos,
                   d.nombre as doctor_nombre, 
                   d.apellidos as doctor_apellidos
            FROM citas c
            JOIN pacientes p ON c.nss = p.nss
            JOIN doctores d ON c.numero_cedula = d.numero_cedula
            WHERE c.fecha >= CURDATE() AND c.estado != 'cancelada'
            ORDER BY c.fecha ASC, c.hora ASC
        `);
        return rows;
    }
}

module.exports = Cita;