const db = require('../config/database');

class Historial {
    // Obtener todos los registros del historial
    static async findAll() {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            ORDER BY h.fecha DESC
        `);
        return rows;
    }

    // Obtener historial por ID
    static async findById(id_historial) {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            WHERE h.id_historial = ?
        `, [id_historial]);
        return rows[0];
    }

    // Obtener historial por paciente (NSS)
    static async findByPaciente(nss) {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            WHERE h.nss = ?
            ORDER BY h.fecha DESC
        `, [nss]);
        return rows;
    }

    // Crear nuevo registro en el historial
    static async create(historialData) {
        const { nss, descripcion, receta, medicina, fecha } = historialData;
        
        // Si no se proporciona fecha, usar la fecha actual
        const fechaRegistro = fecha || new Date().toISOString().split('T')[0];
        
        const [result] = await db.query(
            'INSERT INTO historial (nss, descripcion, receta, medicina, fecha) VALUES (?, ?, ?, ?, ?)',
            [nss, descripcion || null, receta || null, medicina || null, fechaRegistro]
        );
        return result;
    }

    // Actualizar registro del historial
    static async update(id_historial, historialData) {
        const { descripcion, receta, medicina, fecha } = historialData;
        const [result] = await db.query(
            'UPDATE historial SET descripcion = ?, receta = ?, medicina = ?, fecha = ? WHERE id_historial = ?',
            [descripcion, receta, medicina, fecha, id_historial]
        );
        return result;
    }

    // Eliminar registro del historial
    static async delete(id_historial) {
        const [result] = await db.query('DELETE FROM historial WHERE id_historial = ?', [id_historial]);
        return result;
    }

    // Buscar en el historial por término (descripción, receta o medicina)
    static async search(termino) {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            WHERE h.descripcion LIKE ? 
               OR h.receta LIKE ? 
               OR h.medicina LIKE ?
               OR p.nombre LIKE ?
               OR p.apellidos LIKE ?
            ORDER BY h.fecha DESC
        `, [`%${termino}%`, `%${termino}%`, `%${termino}%`, `%${termino}%`, `%${termino}%`]);
        return rows;
    }

    // Obtener historial por rango de fechas
    static async findByDateRange(fechaInicio, fechaFin) {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            WHERE h.fecha BETWEEN ? AND ?
            ORDER BY h.fecha DESC
        `, [fechaInicio, fechaFin]);
        return rows;
    }

    // Obtener historial de un paciente por rango de fechas
    static async findByPacienteAndDateRange(nss, fechaInicio, fechaFin) {
        const [rows] = await db.query(`
            SELECT * FROM historial 
            WHERE nss = ? AND fecha BETWEEN ? AND ?
            ORDER BY fecha DESC
        `, [nss, fechaInicio, fechaFin]);
        return rows;
    }

    // Obtener últimos N registros del historial
    static async getLastRecords(limit = 10) {
        const [rows] = await db.query(`
            SELECT h.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM historial h
            JOIN pacientes p ON h.nss = p.nss
            ORDER BY h.fecha DESC
            LIMIT ?
        `, [limit]);
        return rows;
    }

    // Obtener estadísticas del historial por paciente
    static async getEstadisticasPorPaciente(nss) {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total_consultas,
                MIN(fecha) as primera_consulta,
                MAX(fecha) as ultima_consulta,
                COUNT(DISTINCT medicina) as medicamentos_recetados
            FROM historial 
            WHERE nss = ?
        `, [nss]);
        return rows[0];
    }
}

module.exports = Historial;