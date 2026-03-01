const db = require('../config/database');

class Factura {
    // Obtener todas las facturas
    static async findAll() {
        const [rows] = await db.query(`
            SELECT f.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM factura f
            JOIN pacientes p ON f.nss = p.nss
            ORDER BY f.fecha DESC
        `);
        return rows;  
    }

    // Obtener factura por ID
    static async findById(id) {
        const [rows] = await db.query(`
            SELECT f.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM factura f
            JOIN pacientes p ON f.nss = p.nss
            WHERE f.id = ?
        `, [id]);
        return rows[0];
    }

    // Obtener facturas por paciente (NSS)
    static async findByPaciente(nss) {
        const [rows] = await db.query(`
            SELECT * FROM factura 
            WHERE nss = ? 
            ORDER BY fecha DESC
        `, [nss]);
        return rows;
    }

    // Obtener facturas por estado
    static async findByEstado(estado) {
        const [rows] = await db.query(`
            SELECT f.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM factura f
            JOIN pacientes p ON f.nss = p.nss
            WHERE f.estado = ?
            ORDER BY f.fecha DESC
        `, [estado]);
        return rows;
    }

    // Crear nueva factura
    static async create(facturaData) {
        const { nss, fecha, monto, estado } = facturaData;
        
        // Si no se proporciona fecha, usar la fecha actual
        const fechaFactura = fecha || new Date().toISOString().split('T')[0];
        
        const [result] = await db.query(
            'INSERT INTO factura (nss, fecha, monto, estado) VALUES (?, ?, ?, ?)',
            [nss, fechaFactura, monto, estado || 'pendiente']
        );
        return result;
    }

    // Actualizar factura
    static async update(id, facturaData) {
        const { nss, fecha, monto, estado } = facturaData;
        const [result] = await db.query(
            'UPDATE factura SET nss = ?, fecha = ?, monto = ?, estado = ? WHERE id = ?',
            [nss, fecha, monto, estado, id]
        );
        return result;
    }

    // Actualizar solo el estado de la factura
    static async updateEstado(id, estado) {
        const [result] = await db.query(
            'UPDATE factura SET estado = ? WHERE id = ?',
            [estado, id]
        );
        return result;
    }

    // Eliminar factura
    static async delete(id) {
        const [result] = await db.query('DELETE FROM factura WHERE id = ?', [id]);
        return result;
    }

    // Obtener facturas por rango de fechas
    static async findByDateRange(fechaInicio, fechaFin) {
        const [rows] = await db.query(`
            SELECT f.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM factura f
            JOIN pacientes p ON f.nss = p.nss
            WHERE f.fecha BETWEEN ? AND ?
            ORDER BY f.fecha DESC
        `, [fechaInicio, fechaFin]);
        return rows;
    }

    // Obtener facturas de un paciente por rango de fechas
    static async findByPacienteAndDateRange(nss, fechaInicio, fechaFin) {
        const [rows] = await db.query(
            'SELECT * FROM factura WHERE nss = ? AND fecha BETWEEN ? AND ? ORDER BY fecha DESC',
            [nss, fechaInicio, fechaFin]
        );
        return rows;
    }

    // Obtener estadísticas de facturación
    static async getEstadisticas() {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total_facturas,
                SUM(CASE WHEN estado = 'pagada' THEN 1 ELSE 0 END) as facturas_pagadas,
                SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as facturas_pendientes,
                SUM(CASE WHEN estado = 'vencida' THEN 1 ELSE 0 END) as facturas_vencidas,
                SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END) as total_pagado,
                SUM(CASE WHEN estado != 'pagada' THEN monto ELSE 0 END) as total_pendiente,
                SUM(monto) as monto_total
            FROM factura
        `);
        return rows[0];
    }

    // Obtener estadísticas de facturación por paciente
    static async getEstadisticasPorPaciente(nss) {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total_facturas,
                SUM(CASE WHEN estado = 'pagada' THEN 1 ELSE 0 END) as facturas_pagadas,
                SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as facturas_pendientes,
                SUM(CASE WHEN estado = 'vencida' THEN 1 ELSE 0 END) as facturas_vencidas,
                SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END) as total_pagado,
                SUM(CASE WHEN estado != 'pagada' THEN monto ELSE 0 END) as total_pendiente,
                SUM(monto) as monto_total,
                MIN(fecha) as primera_factura,
                MAX(fecha) as ultima_factura
            FROM factura 
            WHERE nss = ?
        `, [nss]);
        return rows[0];
    }

    // Obtener facturas vencidas
    static async getVencidas() {
        const [rows] = await db.query(`
            SELECT f.*, 
                   p.nombre as paciente_nombre, 
                   p.apellidos as paciente_apellidos
            FROM factura f
            JOIN pacientes p ON f.nss = p.nss
            WHERE f.estado = 'vencida' OR (f.estado = 'pendiente' AND f.fecha < CURDATE())
            ORDER BY f.fecha ASC
        `);
        return rows;
    }

    // Obtener resumen de facturación por mes
    static async getResumenMensual() {
        const [rows] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                COUNT(*) as total_facturas,
                SUM(monto) as monto_total,
                SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END) as monto_pagado,
                SUM(CASE WHEN estado = 'pendiente' THEN monto ELSE 0 END) as monto_pendiente,
                SUM(CASE WHEN estado = 'vencida' THEN monto ELSE 0 END) as monto_vencido
            FROM factura
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
            ORDER BY mes DESC
        `);
        return rows;
    }
}

module.exports = Factura;