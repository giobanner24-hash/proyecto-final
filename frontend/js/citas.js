const API_URL = 'http://localhost:3000/api';
console.log('🚀 citas.js cargado');


const hoy = new Date().toISOString().split('T')[0];
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('fecha')) {
        document.getElementById('fecha').min = hoy;
    }
    cargarCitas();
    cargarPacientes();
    cargarDoctores();
    configurarFormulario();
});

function configurarFormulario() {
    const form = document.getElementById('form-cita');
    if (form) {
        form.addEventListener('submit', guardarCita);
    }
}

// Cargar pacientes para el select
async function cargarPacientes() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const pacientes = await response.json();
        
        const select = document.getElementById('nss');
        if (!select) return;
        
        select.innerHTML = '<option value="">Seleccione un paciente</option>';
        pacientes.forEach(p => {
            select.innerHTML += `<option value="${p.nss}">${p.nss} - ${p.nombre} ${p.apellidos}</option>`;
        });
    } catch (error) {
        console.error('Error cargando pacientes:', error);
    }
}

// Cargar doctores para el select
async function cargarDoctores() {
    try {
        const response = await fetch(`${API_URL}/doctores`);
        const doctores = await response.json();
        
        const select = document.getElementById('numero_cedula');
        if (!select) return;
        
        select.innerHTML = '<option value="">Seleccione un doctor</option>';
        doctores.forEach(d => {
            select.innerHTML += `<option value="${d.numero_cedula}">${d.numero_cedula} - ${d.nombre} ${d.apellidos}</option>`;
        });
    } catch (error) {
        console.error('Error cargando doctores:', error);
    }
}

async function guardarCita(e) {
    e.preventDefault();
    
    const cita = {
        nss: document.getElementById('nss').value,
        numero_cedula: document.getElementById('numero_cedula').value,
        fecha: document.getElementById('fecha').value,
        hora: document.getElementById('hora').value,
        estado: document.getElementById('estado').value
    };

    
    try {
        const checkUrl = `${API_URL}/citas/disponibilidad?numero_cedula=${cita.numero_cedula}&fecha=${cita.fecha}&hora=${cita.hora}`;
        const checkResponse = await fetch(checkUrl);
        const checkData = await checkResponse.json();
        
        if (!checkData.disponible) {
            alert('❌ El horario seleccionado no está disponible para este doctor');
            return;
        }
    } catch (error) {
        console.error('Error verificando disponibilidad:', error);
    }

    try {
        const response = await fetch(`${API_URL}/citas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(cita)
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Cita guardada exitosamente');
            document.getElementById('form-cita').reset();
            cargarCitas();
        } else {
            alert('❌ Error: ' + (data.message || 'Error al guardar'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al conectar con el servidor');
    }
}

async function cargarCitas() {
    const tbody = document.getElementById('lista-citas');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Cargando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/citas`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const citas = await response.json();
        mostrarCitas(citas);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">❌ Error al cargar citas</td></tr>';
    }
}

async function cargarCitasProximas() {
    const tbody = document.getElementById('lista-citas');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Cargando citas próximas...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/citas/proximas`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const citas = await response.json();
        mostrarCitas(citas);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">❌ Error al cargar citas</td></tr>';
    }
}

async function filtrarPorFecha() {
    const fecha = document.getElementById('filtro-fecha').value;
    if (!fecha) {
        alert('Seleccione una fecha');
        return;
    }

    const tbody = document.getElementById('lista-citas');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/citas/fecha/${fecha}`);
        const citas = await response.json();
        mostrarCitas(citas);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al filtrar por fecha');
    }
}

async function filtrarPorEstado() {
    const estado = document.getElementById('filtro-estado').value;
    
    if (!estado) {
        cargarCitas();
        return;
    }

    const tbody = document.getElementById('lista-citas');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/citas?estado=${estado}`);
        const citas = await response.json();
        mostrarCitas(citas);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al filtrar por estado');
    }
}

function mostrarCitas(citas) {
    const tbody = document.getElementById('lista-citas');
    if (!tbody) return;

    if (citas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">📭 No hay citas registradas</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    
    citas.forEach(cita => {
        const estadoClass = getEstadoClass(cita.estado);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cita.id_citas || ''}</td>
            <td>${cita.paciente_nombre || ''} ${cita.paciente_apellidos || ''}</td>
            <td>${cita.doctor_nombre || ''} ${cita.doctor_apellidos || ''}</td>
            <td>${cita.fecha || ''}</td>
            <td>${cita.hora || ''}</td>
            <td><span class="estado-badge ${estadoClass}">${cita.estado || ''}</span></td>
            <td>
                <button class="btn-edit" onclick="editarCita(${cita.id_citas})">✏️ Editar</button>
                <button class="btn-delete" onclick="eliminarCita(${cita.id_citas})">🗑️ Eliminar</button>
                <button class="btn-view" onclick="cambiarEstado('${cita.id_citas}', 'completada')">✅ Completar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function getEstadoClass(estado) {
    switch(estado) {
        case 'pendiente': return 'estado-pendiente';
        case 'confirmada': return 'estado-confirmada';
        case 'cancelada': return 'estado-cancelada';
        case 'completada': return 'estado-completada';
        default: return '';
    }
}

async function cambiarEstado(id, nuevoEstado) {
    if (!confirm(`¿Está seguro de marcar esta cita como ${nuevoEstado}?`)) return;

    try {
        const response = await fetch(`${API_URL}/citas/${id}/estado`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (response.ok) {
            alert(`✅ Cita marcada como ${nuevoEstado}`);
            cargarCitas();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al actualizar estado');
    }
}

// Funciones globales
window.cargarCitas = cargarCitas;
window.cargarCitasProximas = cargarCitasProximas;
window.filtrarPorFecha = filtrarPorFecha;
window.filtrarPorEstado = filtrarPorEstado;
window.cambiarEstado = cambiarEstado;

window.editarCita = async function(id) {
    try {
        const response = await fetch(`${API_URL}/citas/${id}`);
        const cita = await response.json();
        
        // Cargar pacientes y doctores si no están cargados
        await cargarPacientes();
        await cargarDoctores();
        
        document.getElementById('nss').value = cita.nss;
        document.getElementById('numero_cedula').value = cita.numero_cedula;
        document.getElementById('fecha').value = cita.fecha;
        document.getElementById('hora').value = cita.hora;
        document.getElementById('estado').value = cita.estado;
        
        document.querySelector('#form-cita button[type="submit"]').textContent = 'Actualizar Cita';
        
        // Guardar ID para actualizar
        document.getElementById('form-cita').dataset.editId = id;
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar datos de la cita');
    }
};

window.eliminarCita = async function(id) {
    if (!confirm('¿Está seguro de eliminar esta cita?')) return;

    try {
        const response = await fetch(`${API_URL}/citas/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('✅ Cita eliminada');
            cargarCitas();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar');
    }
};