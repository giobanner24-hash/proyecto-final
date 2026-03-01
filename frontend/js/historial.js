const API_URL = 'http://localhost:3000/api';
console.log('🚀 historial.js cargado');

// Configurar fecha actual por defecto
const hoy = new Date().toISOString().split('T')[0];

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('fecha')) {
        document.getElementById('fecha').value = hoy;
    }
    cargarHistorial();
    cargarPacientes();
    cargarPacientesEstadisticas();
    configurarFormulario();
});

function configurarFormulario() {
    const form = document.getElementById('form-historial');
    if (form) {
        form.addEventListener('submit', guardarRegistro);
    }
}

// Cargar pacientes para el select del formulario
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

// Cargar pacientes para el select de estadísticas
async function cargarPacientesEstadisticas() {
    try {
        const response = await fetch(`${API_URL}/pacientes`);
        const pacientes = await response.json();
        
        const select = document.getElementById('nss-estadisticas');
        if (!select) return;
        
        select.innerHTML = '<option value="">Seleccione un paciente</option>';
        pacientes.forEach(p => {
            select.innerHTML += `<option value="${p.nss}">${p.nss} - ${p.nombre} ${p.apellidos}</option>`;
        });
    } catch (error) {
        console.error('Error cargando pacientes para estadísticas:', error);
    }
}

async function guardarRegistro(e) {
    e.preventDefault();
    
    const registro = {
        nss: document.getElementById('nss').value,
        fecha: document.getElementById('fecha').value || hoy,
        descripcion: document.getElementById('descripcion').value,
        receta: document.getElementById('receta').value,
        medicina: document.getElementById('medicina').value
    };

    if (!registro.nss) {
        alert('❌ Debe seleccionar un paciente');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/historial`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registro)
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Registro guardado exitosamente');
            document.getElementById('form-historial').reset();
            document.getElementById('fecha').value = hoy;
            cargarHistorial();
        } else {
            alert('❌ Error: ' + (data.message || 'Error al guardar'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al conectar con el servidor');
    }
}

async function cargarHistorial() {
    const tbody = document.getElementById('lista-historial');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Cargando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/historial`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const historial = await response.json();
        mostrarHistorial(historial);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">❌ Error al cargar historial</td></tr>';
    }
}

async function buscarHistorial() {
    const termino = document.getElementById('buscar-historial')?.value;
    
    if (!termino) {
        cargarHistorial();
        return;
    }

    const tbody = document.getElementById('lista-historial');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/historial/buscar?termino=${encodeURIComponent(termino)}`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const resultados = await response.json();
        mostrarHistorial(resultados);
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error en la búsqueda');
    }
}

async function verEstadisticas() {
    const nss = document.getElementById('nss-estadisticas').value;
    
    if (!nss) {
        alert('Seleccione un paciente');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/historial/paciente/${nss}/estadisticas`);
        const stats = await response.json();
        
        const container = document.getElementById('estadisticas-container');
        const content = document.getElementById('estadisticas-content');
        
        content.innerHTML = `
            <p><strong>Total de consultas:</strong> ${stats.total_consultas || 0}</p>
            <p><strong>Primera consulta:</strong> ${stats.primera_consulta || 'N/A'}</p>
            <p><strong>Última consulta:</strong> ${stats.ultima_consulta || 'N/A'}</p>
            <p><strong>Medicamentos recetados:</strong> ${stats.medicamentos_recetados || 0}</p>
        `;
        
        container.style.display = 'block';
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar estadísticas');
    }
}

function mostrarHistorial(registros) {
    const tbody = document.getElementById('lista-historial');
    if (!tbody) return;

    if (registros.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">📭 No hay registros en el historial</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    
    registros.forEach(reg => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${reg.id_historial || ''}</td>
            <td>${reg.paciente_nombre || ''} ${reg.paciente_apellidos || ''}</td>
            <td>${reg.fecha || ''}</td>
            <td>${(reg.descripcion || '').substring(0, 50)}${reg.descripcion && reg.descripcion.length > 50 ? '...' : ''}</td>
            <td>${(reg.receta || '').substring(0, 50)}${reg.receta && reg.receta.length > 50 ? '...' : ''}</td>
            <td>${reg.medicina || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editarRegistro(${reg.id_historial})">✏️ Editar</button>
                <button class="btn-delete" onclick="eliminarRegistro(${reg.id_historial})">🗑️ Eliminar</button>
                <button class="btn-view" onclick="verDetalle(${reg.id_historial})">👁️ Ver</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Funciones globales
window.cargarHistorial = cargarHistorial;
window.buscarHistorial = buscarHistorial;
window.verEstadisticas = verEstadisticas;

window.editarRegistro = async function(id) {
    try {
        const response = await fetch(`${API_URL}/historial/${id}`);
        const registro = await response.json();
        
        // Cargar pacientes si es necesario
        await cargarPacientes();
        
        document.getElementById('nss').value = registro.nss;
        document.getElementById('fecha').value = registro.fecha;
        document.getElementById('descripcion').value = registro.descripcion || '';
        document.getElementById('receta').value = registro.receta || '';
        document.getElementById('medicina').value = registro.medicina || '';
        
        document.querySelector('#form-historial button[type="submit"]').textContent = 'Actualizar Registro';
        document.getElementById('form-historial').dataset.editId = id;
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar datos del registro');
    }
};

window.eliminarRegistro = async function(id) {
    if (!confirm('¿Está seguro de eliminar este registro del historial?')) return;

    try {
        const response = await fetch(`${API_URL}/historial/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('✅ Registro eliminado');
            cargarHistorial();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar');
    }
};

window.verDetalle = async function(id) {
    try {
        const response = await fetch(`${API_URL}/historial/${id}`);
        const registro = await response.json();
        
        const detalle = `
            ID: ${registro.id_historial}
            Paciente: ${registro.paciente_nombre} ${registro.paciente_apellidos}
            Fecha: ${registro.fecha}
            
            DESCRIPCIÓN:
            ${registro.descripcion || 'Sin descripción'}
            
            RECETA:
            ${registro.receta || 'Sin receta'}
            
            MEDICAMENTOS:
            ${registro.medicina || 'No se recetaron medicamentos'}
        `;
        
        alert(detalle);
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar detalle');
    }
};