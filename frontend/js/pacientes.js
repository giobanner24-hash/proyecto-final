const API_URL = 'http://localhost:3000/api';

// Cargar pacientes cuando la página se cargue
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        cargarPacientes();
        configurarFormulario();
    });
} else {
    cargarPacientes();
    configurarFormulario();
}

function configurarFormulario() {
    const form = document.getElementById('form-paciente');
    if (form) {
        // Eliminar event listener anterior si existe
        const nuevoForm = form.cloneNode(true);
        form.parentNode.replaceChild(nuevoForm, form);
        
        nuevoForm.addEventListener('submit', guardarPaciente);
    }
}

async function guardarPaciente(e) {
    e.preventDefault();
    
    const paciente = {
        nss: document.getElementById('nss').value,
        nombre: document.getElementById('nombre').value,
        apellidos: document.getElementById('apellidos').value,
        fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
        telefono: document.getElementById('telefono').value,
        email: document.getElementById('email').value
    };

    // Validar campos requeridos
    if (!paciente.nss || !paciente.nombre || !paciente.apellidos || !paciente.fecha_nacimiento) {
        alert('❌ Por favor complete todos los campos requeridos');
        return;
    }

    // Verificar si es edición o creación
    const editId = document.getElementById('form-paciente').dataset.editId;
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `${API_URL}/pacientes/${editId}` : `${API_URL}/pacientes`;

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(paciente)
        });

        const data = await response.json();

        if (response.ok) {
            alert(`✅ Paciente ${editId ? 'actualizado' : 'guardado'} exitosamente`);
            document.getElementById('form-paciente').reset();
            document.getElementById('form-paciente').dataset.editId = '';
            document.querySelector('#form-paciente button[type="submit"]').textContent = '💾 Guardar Paciente';
            document.getElementById('nss').readOnly = false;
            cargarPacientes();
        } else {
            alert('❌ Error: ' + (data.message || 'Error al guardar'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error al conectar con el servidor');
    }
}

async function cargarPacientes() {
    const tbody = document.getElementById('lista-pacientes');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Cargando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/pacientes`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const pacientes = await response.json();
        mostrarPacientes(pacientes);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">❌ Error al cargar pacientes</td></tr>';
    }
}

async function buscarPacientes() {
    const termino = document.getElementById('buscar-paciente')?.value;
    
    if (!termino) {
        cargarPacientes();
        return;
    }

    const tbody = document.getElementById('lista-pacientes');
    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/pacientes/buscar?termino=${encodeURIComponent(termino)}`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const pacientes = await response.json();
        mostrarPacientes(pacientes);
    } catch (error) {
        console.error('Error:', error);
        alert('❌ Error en la búsqueda');
    }
}

function mostrarPacientes(pacientes) {
    const tbody = document.getElementById('lista-pacientes');
    if (!tbody) return;

    if (pacientes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">📭 No hay pacientes registrados</td></tr>';
        return;
    }

    tbody.innerHTML = '';
    
    pacientes.forEach(paciente => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${paciente.nss || ''}</td>
            <td>${paciente.nombre || ''}</td>
            <td>${paciente.apellidos || ''}</td>
            <td>${paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toLocaleDateString() : ''}</td>
            <td>${paciente.telefono || '-'}</td>
            <td>${paciente.email || '-'}</td>
            <td>
                <button class="btn-edit" onclick="editarPaciente('${paciente.nss}')">✏️ Editar</button>
                <button class="btn-delete" onclick="eliminarPaciente('${paciente.nss}')">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Función para editar paciente
window.editarPaciente = async function(nss) {
    try {
        console.log('Editando paciente:', nss);
        const response = await fetch(`${API_URL}/pacientes/${nss}`);
        
        if (!response.ok) {
            throw new Error('Error al cargar paciente');
        }
        
        const paciente = await response.json();
        
        // Llenar el formulario con los datos del paciente
        document.getElementById('nss').value = paciente.nss;
        document.getElementById('nombre').value = paciente.nombre;
        document.getElementById('apellidos').value = paciente.apellidos;
        document.getElementById('fecha_nacimiento').value = paciente.fecha_nacimiento.split('T')[0];
        document.getElementById('telefono').value = paciente.telefono || '';
        document.getElementById('email').value = paciente.email || '';
        
        // Cambiar el texto del botón de guardar
        document.querySelector('#form-paciente button[type="submit"]').textContent = '✏️ Actualizar Paciente';
        
        // Guardar el NSS original para la actualización
        document.getElementById('form-paciente').dataset.editId = nss;
        
        // Hacer el campo NSS de solo lectura
        document.getElementById('nss').readOnly = true;
        
        // Hacer scroll hacia el formulario
        document.getElementById('form-paciente').scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar datos del paciente');
    }
};

// Función para eliminar paciente
window.eliminarPaciente = async function(nss) {
    if (!confirm('⚠️ ¿Está seguro de eliminar este paciente?\nEsta acción eliminará también todas sus citas, historial y facturas.')) return;

    try {
        console.log('Eliminando paciente:', nss);
        const response = await fetch(`${API_URL}/pacientes/${nss}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ Paciente eliminado exitosamente');
            cargarPacientes();
            
            // Limpiar formulario si estaba editando este paciente
            if (document.getElementById('form-paciente').dataset.editId === nss) {
                document.getElementById('form-paciente').reset();
                document.getElementById('form-paciente').dataset.editId = '';
                document.querySelector('#form-paciente button[type="submit"]').textContent = '💾 Guardar Paciente';
                document.getElementById('nss').readOnly = false;
            }
        } else {
            alert('❌ Error: ' + (data.message || 'Error al eliminar'));
        }
    } catch (error) { 
        console.error('Error:', error);
        alert('Error al eliminar paciente');
    }
};

// Función para cancelar edición (opcional)
window.cancelarEdicion = function() {
    document.getElementById('form-paciente').reset();
    document.getElementById('form-paciente').dataset.editId = '';
    document.querySelector('#form-paciente button[type="submit"]').textContent = '💾 Guardar Paciente';
    document.getElementById('nss').readOnly = false;
};

// Hacer funciones globales
window.cargarPacientes = cargarPacientes;
window.buscarPacientes = buscarPacientes;