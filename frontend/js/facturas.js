const API_URL = 'http://localhost:3000/api';
console.log('🚀 facturas.js cargado');

// Configurar fecha actual por defecto
const hoy = new Date().toISOString().split('T')[0];

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('fecha')) {
        document.getElementById('fecha').value = hoy;
    }
    cargarFacturas();
    cargarPacientes();
    cargarEstadisticas();
    configurarFormulario();
});

function configurarFormulario() {
    const form = document.getElementById('form-factura');
    if (form) {
        form.addEventListener('submit', guardarFactura);
    }
}

// Cargar pacientes para los selects
async function cargarPacientes() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const pacientes = await response.json();
        
        // Select para formulario
        const selectForm = document.getElementById('nss');
        if (selectForm) {
            selectForm.innerHTML = '<option value="">Seleccione un paciente</option>';
            pacientes.forEach(p => {
                selectForm.innerHTML += `<option value="${p.nss}">${p.nss} - ${p.nombre} ${p.apellidos}</option>`;
            });
        }
        
        // Select para filtro
        const selectFiltro = document.getElementById('filtro-paciente');
        if (selectFiltro) {
            selectFiltro.innerHTML = '<option value="">Todos los pacientes</option>';
            pacientes.forEach(p => {
                selectFiltro.innerHTML += `<option value="${p.nss}">${p.nss} - ${p.nombre} ${p.apellidos}</option>`;
            });
        }
    } catch (error) {
        console.error('Error cargando pacientes:', error);
    }
}

async function cargarEstadisticas() {
    try {
        const response = await fetch(`${API_URL}/facturas/estadisticas`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Estadísticas:', data);
        
        document.getElementById('stats-total').textContent = data.estadisticas?.total_facturas || 0;
        document.getElementById('stats-pagado').textContent = `$${parseFloat(data.estadisticas?.total_pagado || 0).toFixed(2)}`;
        document.getElementById('stats-pendiente').textContent = `$${parseFloat(data.estadisticas?.total_pendiente || 0).toFixed(2)}`;
        document.getElementById('stats-vencidas').textContent = data.facturasVencidas || 0;
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
        document.getElementById('stats-total').textContent = '0';
        document.getElementById('stats-pagado').textContent = '$0.00';
        document.getElementById('stats-pendiente').textContent = '$0.00';
        document.getElementById('stats-vencidas').textContent = '0';
    }
}

async function guardarFactura(e) {
    e.preventDefault();
    
    const factura = {
        nss: document.getElementById('nss').value,
        fecha: document.getElementById('fecha').value || hoy,
        monto: parseFloat(document.getElementById('monto').value),
        estado: document.getElementById('estado').value
    };

    console.log('Guardando factura:', factura);

    if (!factura.nss) {
        alert('❌ Debe seleccionar un paciente');
        return;
    }

    if (factura.monto <= 0) {
        alert('❌ El monto debe ser mayor a 0');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/facturas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(factura)
        });

        const data = await response.json();
        console.log('Respuesta:', response.status, data);

        if (response.ok) {
            alert('✅ Factura guardada exitosamente');
            document.getElementById('form-factura').reset();
            document.getElementById('fecha').value = hoy;
            cargarFacturas();
            cargarEstadisticas();
        } else {
            alert('❌ Error: ' + (data.message || 'Error al guardar'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al conectar con el servidor');
    }
}

async function cargarFacturas() {
    const tbody = document.getElementById('lista-facturas');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Cargando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/facturas`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const facturas = await response.json();
        mostrarFacturas(facturas);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">❌ Error al cargar facturas</td></tr>';
    }
}

async function cargarVencidas() {
    const tbody = document.getElementById('lista-facturas');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Cargando facturas vencidas...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/facturas/vencidas`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const facturas = await response.json();
        mostrarFacturas(facturas);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: red;">❌ Error al cargar facturas</td></tr>';
    }
}

async function filtrarPorEstado() {
    const estado = document.getElementById('filtro-estado').value;
    
    if (!estado) {
        cargarFacturas();
        return;
    }

    const tbody = document.getElementById('lista-facturas');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/facturas/estado/${estado}`);
        const facturas = await response.json();
        mostrarFacturas(facturas);
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error en el filtro');
    }
}

async function filtrarPorPaciente() {
    const nss = document.getElementById('filtro-paciente').value;
    
    if (!nss) {
        cargarFacturas();
        return;
    }

    const tbody = document.getElementById('lista-facturas');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/facturas/paciente/${nss}`);
        const facturas = await response.json();
        mostrarFacturas(facturas);
        
        // Cargar estadísticas del paciente
        const statsResponse = await fetch(`${API_URL}/facturas/paciente/${nss}/estadisticas`);
        const stats = await statsResponse.json();
        
        alert(`📊 Estadísticas del paciente:\n
Total facturas: ${stats.total_facturas || 0}
Pagado: $${parseFloat(stats.total_pagado || 0).toFixed(2)}
Pendiente: $${parseFloat(stats.total_pendiente || 0).toFixed(2)}
Vencidas: ${stats.facturas_vencidas || 0}`);
        
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error en el filtro');
    }
}

async function filtrarPorRangoFechas() {
    const fechaInicio = document.getElementById('fecha-inicio').value;
    const fechaFin = document.getElementById('fecha-fin').value;
    
    if (!fechaInicio || !fechaFin) {
        alert('Seleccione ambas fechas');
        return;
    }

    const tbody = document.getElementById('lista-facturas');
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/facturas/rango?fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`);
        const facturas = await response.json();
        mostrarFacturas(facturas);
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error en el filtro');
    }
}

function mostrarFacturas(facturas) {
    const tbody = document.getElementById('lista-facturas');
    if (!tbody) return;

    if (facturas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">📭 No hay facturas</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    
    facturas.forEach(factura => {
        const estadoClass = getEstadoClass(factura.estado);
        const montoFormateado = `$${parseFloat(factura.monto || 0).toFixed(2)}`;
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${factura.id || ''}</td>
            <td>${factura.paciente_nombre || ''} ${factura.paciente_apellidos || ''}</td>
            <td>${factura.fecha || ''}</td>
            <td style="text-align: right; font-weight: bold;">${montoFormateado}</td>
            <td><span class="estado-badge ${estadoClass}">${factura.estado || ''}</span></td>
            <td>
                <button class="btn-edit" onclick="editarFactura(${factura.id})">✏️ Editar</button>
                <button class="btn-delete" onclick="eliminarFactura(${factura.id})">🗑️ Eliminar</button>
                <button class="btn-view" onclick="cambiarEstadoFactura(${factura.id}, 'pagada')">✅ Pagar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function getEstadoClass(estado) {
    switch(estado) {
        case 'pagada': return 'estado-confirmada';
        case 'pendiente': return 'estado-pendiente';
        case 'vencida': return 'estado-cancelada';
        default: return '';
    }
}

// Funciones globales
window.cargarFacturas = cargarFacturas;
window.cargarVencidas = cargarVencidas;
window.filtrarPorEstado = filtrarPorEstado;
window.filtrarPorPaciente = filtrarPorPaciente;
window.filtrarPorRangoFechas = filtrarPorRangoFechas;

window.editarFactura = async function(id) {
    try {
        const response = await fetch(`${API_URL}/facturas/${id}`);
        const factura = await response.json();
        
        await cargarPacientes();
        
        document.getElementById('nss').value = factura.nss;
        document.getElementById('fecha').value = factura.fecha;
        document.getElementById('monto').value = factura.monto;
        document.getElementById('estado').value = factura.estado;
        
        document.querySelector('#form-factura button[type="submit"]').textContent = 'Actualizar Factura';
        document.getElementById('form-factura').dataset.editId = id;
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar datos de la factura');
    }
};

window.eliminarFactura = async function(id) {
    if (!confirm('¿Está seguro de eliminar esta factura?')) return;

    try {
        const response = await fetch(`${API_URL}/facturas/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('✅ Factura eliminada');
            cargarFacturas();
            cargarEstadisticas();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar');
    }
};

window.cambiarEstadoFactura = async function(id, nuevoEstado) {
    if (!confirm(`¿Marcar factura como ${nuevoEstado}?`)) return;

    try {
        const response = await fetch(`${API_URL}/facturas/${id}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (response.ok) {
            alert(`✅ Factura marcada como ${nuevoEstado}`);
            cargarFacturas();
            cargarEstadisticas();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al actualizar estado');
    }
};