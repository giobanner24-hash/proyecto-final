const db = require('../config/database');

class Paciente {
    // Obtener todos los pacientes
    static async findAll() {
        const [rows] = await db.query('SELECT * FROM pacientes');
        return rows;
    }

    // Obtener paciente por NSS
    static async findByNSS(nss) {
        const [rows] = await db.query('SELECT * FROM pacientes WHERE nss = ?', [nss]);
        return rows[0];
    }

    // Crear nuevo paciente
    static async create(pacienteData) {
        const { nss, nombre, apellidos, fecha_nacimiento, telefono, email } = pacienteData;
        const [result] = await db.query(
            'INSERT INTO pacientes (nss, nombre, apellidos, fecha_nacimiento, telefono, email) VALUES (?, ?, ?, ?, ?, ?)',
            [nss, nombre, apellidos, fecha_nacimiento, telefono, email]
        );
        return result;
    }

    // 🔹 ACTUALIZAR paciente (NUEVO)
    static async update(nss, pacienteData) {
        const { nombre, apellidos, fecha_nacimiento, telefono, email } = pacienteData;
        const [result] = await db.query(
            'UPDATE pacientes SET nombre = ?, apellidos = ?, fecha_nacimiento = ?, telefono = ?, email = ? WHERE nss = ?',
            [nombre, apellidos, fecha_nacimiento, telefono, email, nss]
        );
        return result;
    }

    // 🔹 ELIMINAR paciente (NUEVO)
    static async delete(nss) {
        const [result] = await db.query('DELETE FROM pacientes WHERE nss = ?', [nss]);
        return result;
    }

    // Buscar pacientes por término
    static async search(termino) {
        const [rows] = await db.query(
            'SELECT * FROM pacientes WHERE nombre LIKE ? OR apellidos LIKE ? OR nss LIKE ?',
            [`%${termino}%`, `%${termino}%`, `%${termino}%`]
        );
        return rows;
    }
}

module.exports = Paciente;