const db = require('../config/database');

class Doctor {  
    // Obtener todos los doctores
    static async findAll() {
        const [rows] = await db.query('SELECT * FROM doctores');
        return rows;
    }

    // Obtener doctor por número de cédula
    static async findByCedula(numero_cedula) {
        const [rows] = await db.query('SELECT * FROM doctores WHERE numero_cedula = ?', [numero_cedula]);
        return rows[0];
    }

    // Crear nuevo doctor
    static async create(doctorData) {
        const { numero_cedula, nombre, apellidos, telefono, correo } = doctorData;
        
        const [result] = await db.query(
            'INSERT INTO doctores (numero_cedula, nombre, apellidos, telefono, correo) VALUES (?, ?, ?, ?, ?)',
            [numero_cedula, nombre, apellidos, telefono || null, correo || null]
        );
        return result;
    }

    // Actualizar doctor
    static async update(numero_cedula, doctorData) {
        const { nombre, apellidos, telefono, correo } = doctorData;
        const [result] = await db.query(
            'UPDATE doctores SET nombre = ?, apellidos = ?, telefono = ?, correo = ? WHERE numero_cedula = ?',
            [nombre, apellidos, telefono, correo, numero_cedula]
        );
        return result;
    }

    // Eliminar doctor
    static async delete(numero_cedula) {
        const [result] = await db.query('DELETE FROM doctores WHERE numero_cedula = ?', [numero_cedula]);
        return result;
    }

    // Buscar doctores
    static async search(termino) {
        const [rows] = await db.query(
            'SELECT * FROM doctores WHERE nombre LIKE ? OR apellidos LIKE ? OR numero_cedula LIKE ?',
            [`%${termino}%`, `%${termino}%`, `%${termino}%`]
        );
        return rows;
    }

    // Obtener citas de un doctor
    static async getCitas(numero_cedula) {
        const [rows] = await db.query(
            `SELECT c.*, p.nombre as paciente_nombre, p.apellidos as paciente_apellidos 
             FROM citas c 
             JOIN pacientes p ON c.nss = p.nss 
             WHERE c.numero_cedula = ? 
             ORDER BY c.fecha DESC, c.hora DESC`,
            [numero_cedula]
        );
        return rows;
    }
}

module.exports = Doctor;