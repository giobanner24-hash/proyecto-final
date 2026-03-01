const API_URL = 'http://localhost:3000/api';
console.log('🚀 doctores.js cargado');

// Variable para controlar el modo edición
let modoEdicion = false;
let cedulaOriginal = null;

// Probar conexión al iniciar
fetch(`${API_URL}/health`)
    .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
    })
    .then(data => {
        console.log('✅ Conexión exitosa al backend:', data);
        cargarDoctores();
    })
    .catch(err => {
        console.error('❌ Error de conexión al backend:', err);
        const errorMsg = 'No se puede conectar al backend. Asegúrate que está corriendo en http://localhost:3000';
        alert(errorMsg);
        
        const tbody = document.getElementById('lista-doctores');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: red;">
                ⚠️ ${errorMsg}
            </td></tr>`;
        }
    });

// Configurar formulario cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM cargado');
    const form = document.getElementById('form-doctor');
    if (form) {
        form.addEventListener('submit', guardarDoctor);
        console.log('✅ Formulario configurado');
        
        // Botón de limpiar
        const resetBtn = form.querySelector('button[type="reset"]');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                modoEdicion = false;
                cedulaOriginal = null;
                document.getElementById('numero_cedula').readOnly = false;
                document.querySelector('#form-doctor button[type="submit"]').innerHTML = '<span>💾</span> guardar doctor';
            });
        }
    } else {
        console.error('❌ No se encontró el formulario con id "form-doctor"');
    }
});

async function guardarDoctor(e) {
    e.preventDefault();
    console.log('📤 Guardando doctor...');
    
    // Obtener valores del formulario
    const numero_cedula = document.getElementById('numero_cedula').value;
    const nombre = document.getElementById('nombre').value;
    const apellidos = document.getElementById('apellidos').value;
    const especialidad = document.getElementById('especialidad').value;
    const telefono = document.getElementById('telefono').value || '';
    const correo = document.getElementById('correo').value || '';
    
    // Validar campos requeridos
    if (!numero_cedula || !nombre || !apellidos || !especialidad) {
        alert('❌ Cédula, nombre, apellidos y especialidad son obligatorios');
        return;
    }

    // Mapear especialidad a su formato con emoji para mostrar
    const especialidadMap = {
        'cardiologia': '❤️ Cardiología',
        'pediatria': '🧸 Pediatría',
        'dermatologia': '🧴 Dermatología',
        'ginecologia': '🌸 Ginecología',
        'traumatologia': '🦴 Traumatología',
        'neurologia': '🧠 Neurología',
        'oftalmologia': '👁️ Oftalmología',
        'odontologia': '🦷 Odontología',
        'psiquiatria': '🧘 Psiquiatría',
        'medicina_general': '🏥 Medicina General'
    };
    
    // Crear objeto doctor con el valor de especialidad (guardamos el código, no el emoji)
    const doctorData = {
        numero_cedula: numero_cedula,
        nombre: nombre,
        apellidos: apellidos,
        especialidad: especialidad, // Guardamos el valor del select (ej: "cardiologia")
        especialidad_texto: especialidadMap[especialidad] || especialidad, // Para mostrar
        telefono: telefono,
        correo: correo
    };

    console.log('📦 Datos a enviar:', doctorData);

    try {
        let response;
        let url = `${API_URL}/doctores`;
        let method = 'POST';
        
        // Si estamos en modo edición, usar PUT
        if (modoEdicion && cedulaOriginal) {
            url = `${API_URL}/doctores/${cedulaOriginal}`;
            method = 'PUT';
            console.log(`📝 Modo edición: actualizando doctor ${cedulaOriginal}`);
        }
        
        response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(doctorData)
        });
        
        const data = await response.json();
        console.log('📥 Respuesta del servidor:', data);
        
        if (response.ok) {
            alert(`✅ Doctor ${modoEdicion ? 'actualizado' : 'guardado'} exitosamente`);
            
            // Resetear formulario y modo edición
            document.getElementById('form-doctor').reset();
            modoEdicion = false;
            cedulaOriginal = null;
            document.getElementById('numero_cedula').readOnly = false;
            
            const submitBtn = document.querySelector('#form-doctor button[type="submit"]');
            submitBtn.innerHTML = '<span>💾</span> guardar doctor';
            
            cargarDoctores();
        } else {
            // Si es error de cédula duplicada pero estamos en edición, mostrar mensaje más claro
            if (data.message && data.message.includes('ya existe') && modoEdicion) {
                alert('⚠️ No se puede actualizar: la cédula pertenece a otro doctor');
            } else {
                alert('❌ Error: ' + (data.message || `Error al ${modoEdicion ? 'actualizar' : 'guardar'}`));
            }
        }
    } catch (error) {
        console.error('❌ Error en guardarDoctor:', error);
        alert('❌ Error de conexión con el servidor');
    }
}

async function cargarDoctores() {
    console.log('📋 Cargando doctores...');
    const tbody = document.getElementById('lista-doctores');
    if (!tbody) {
        console.error('❌ No se encontró elemento con id "lista-doctores"');
        return;
    }

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">⏳ Cargando doctores...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/doctores`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const doctores = await response.json();
        console.log(`✅ ${doctores.length} doctores cargados`);
        mostrarDoctores(doctores);
        
        const contador = document.getElementById('total-doctores');
        if (contador) contador.textContent = doctores.length;
    } catch (error) {
        console.error('❌ Error cargando doctores:', error);
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: red;">
            ❌ Error al cargar doctores: ${error.message}
        </td></tr>`;
    }
}

async function buscarDoctores() {
    const termino = document.getElementById('buscar-doctor')?.value?.trim();
    
    if (!termino) {
        cargarDoctores();
        return;
    }

    console.log(`🔍 Buscando doctores con término: "${termino}"`);
    const tbody = document.getElementById('lista-doctores');
    if (!tbody) return;

    tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">⏳ Buscando...</td></tr>';

    try {
        const response = await fetch(`${API_URL}/doctores/buscar?termino=${encodeURIComponent(termino)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const doctores = await response.json();
        console.log(`✅ ${doctores.length} doctores encontrados`);
        mostrarDoctores(doctores);
        
        const contador = document.getElementById('total-doctores');
        if (contador) contador.textContent = doctores.length;
    } catch (error) {
        console.error('❌ Error en búsqueda:', error);
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: red;">
            ❌ Error en la búsqueda
        </td></tr>`;
    }
}

function formatearEspecialidad(especialidad) {
    if (!especialidad) return 'No especificada';
    
    const especialidades = {
        'cardiologia': '❤️ Cardiología',
        'pediatria': '🧸 Pediatría',
        'dermatologia': '🧴 Dermatología',
        'ginecologia': '🌸 Ginecología',
        'traumatologia': '🦴 Traumatología',
        'neurologia': '🧠 Neurología',
        'oftalmologia': '👁️ Oftalmología',
        'odontologia': '🦷 Odontología',
        'psiquiatria': '🧘 Psiquiatría',
        'medicina_general': '🏥 Medicina General'
    };
    
    // Si ya viene formateado con emoji, devolverlo directamente
    if (typeof especialidad === 'string') {
        if (especialidad.includes('❤️') || especialidad.includes('🧸') || 
            especialidad.includes('🧴') || especialidad.includes('🌸') ||
            especialidad.includes('🦴') || especialidad.includes('🧠') ||
            especialidad.includes('👁️') || especialidad.includes('🦷') ||
            especialidad.includes('🧘') || especialidad.includes('🏥')) {
            return especialidad;
        }
        
        // Si es el código, devolver el formateado
        return especialidades[especialidad] || especialidad;
    }
    
    return 'No especificada';
}

function mostrarDoctores(doctores) {
    const tbody = document.getElementById('lista-doctores');
    if (!tbody) return;

    if (!doctores || doctores.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">📭 No hay doctores registrados</td></tr>';
        return;
    }

    tbody.innerHTML = doctores.map(doctor => {
        // Debug: mostrar qué especialidad viene del backend
        console.log('Doctor:', doctor.numero_cedula, 'Especialidad:', doctor.especialidad);
        
        return `
        <tr>
            <td>${doctor.numero_cedula || ''}</td>
            <td>${doctor.nombre || ''}</td>
            <td>${doctor.apellidos || ''}</td>
            <td><span class="badge-especialidad">${formatearEspecialidad(doctor.especialidad)}</span></td>
            <td>${doctor.telefono || '-'}</td>
            <td>${doctor.correo || '-'}</td>
            <td>
                <button class="btn-accion" onclick="editarDoctor('${doctor.numero_cedula}')" title="Editar">✏️</button>
                <button class="btn-accion" onclick="eliminarDoctor('${doctor.numero_cedula}')" title="Eliminar">🗑️</button>
                <button class="btn-accion" onclick="verCitas('${doctor.numero_cedula}')" title="Ver citas">📅</button>
            </td>
        </tr>
    `}).join('');
}

// Funciones globales
window.cargarDoctores = cargarDoctores;
window.buscarDoctores = buscarDoctores;

window.editarDoctor = async function(numero_cedula) {
    console.log(`✏️ Editando doctor: ${numero_cedula}`);
    
    try {
        const response = await fetch(`${API_URL}/doctores/${numero_cedula}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const doctor = await response.json();
        console.log('📥 Datos del doctor para editar:', doctor);
        
        // Llenar el formulario
        document.getElementById('numero_cedula').value = doctor.numero_cedula;
        document.getElementById('nombre').value = doctor.nombre;
        document.getElementById('apellidos').value = doctor.apellidos;
        document.getElementById('telefono').value = doctor.telefono || '';
        document.getElementById('correo').value = doctor.correo || '';
        
        // Manejar la especialidad - asegurar que se seleccione correctamente
        const selectEspecialidad = document.getElementById('especialidad');
        let especialidadValue = doctor.especialidad || '';
        
        console.log('Valor especialidad recibido:', especialidadValue);
        
        // Si el valor viene con emoji, extraer el código
        if (especialidadValue.includes('❤️')) especialidadValue = 'cardiologia';
        else if (especialidadValue.includes('🧸')) especialidadValue = 'pediatria';
        else if (especialidadValue.includes('🧴')) especialidadValue = 'dermatologia';
        else if (especialidadValue.includes('🌸')) especialidadValue = 'ginecologia';
        else if (especialidadValue.includes('🦴')) especialidadValue = 'traumatologia';
        else if (especialidadValue.includes('🧠')) especialidadValue = 'neurologia';
        else if (especialidadValue.includes('👁️')) especialidadValue = 'oftalmologia';
        else if (especialidadValue.includes('🦷')) especialidadValue = 'odontologia';
        else if (especialidadValue.includes('🧘')) especialidadValue = 'psiquiatria';
        else if (especialidadValue.includes('🏥')) especialidadValue = 'medicina_general';
        
        // Asignar el valor al select
        selectEspecialidad.value = especialidadValue;
        console.log('Valor asignado al select:', selectEspecialidad.value);
        
        // Configurar modo edición
        modoEdicion = true;
        cedulaOriginal = doctor.numero_cedula;
        document.getElementById('numero_cedula').readOnly = true;
        
        const submitBtn = document.querySelector('#form-doctor button[type="submit"]');
        submitBtn.innerHTML = '<span>🔄</span> actualizar doctor';
        
    } catch (error) {
        console.error('❌ Error al editar:', error);
        alert('Error al cargar datos del doctor: ' + error.message);
    }
};

window.eliminarDoctor = async function(numero_cedula) {
    if (!confirm('¿Está seguro de eliminar este doctor?')) return;

    console.log(`🗑️ Eliminando doctor: ${numero_cedula}`);
    
    try {
        const response = await fetch(`${API_URL}/doctores/${numero_cedula}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('✅ Doctor eliminado');
            cargarDoctores();
        } else {
            const data = await response.json();
            alert('❌ Error: ' + (data.message || 'Error al eliminar'));
        }
    } catch (error) {
        console.error('❌ Error al eliminar:', error);
        alert('Error al eliminar: ' + error.message);
    }
};

window.verCitas = function(numero_cedula) {
    alert('Función de ver citas en desarrollo - Cédula: ' + numero_cedula);
};

console.log('🏁 Script de doctores inicializado');