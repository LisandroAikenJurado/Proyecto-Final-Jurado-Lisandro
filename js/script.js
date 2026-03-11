// ==========================================
// 1. Declaración de Variables y Clases
// ==========================================
const formTurnos = document.getElementById('form-turnos');
const selectServicio = document.getElementById('servicio');
const listaTurnosDiv = document.getElementById('lista-turnos');

let turnosAgendados = JSON.parse(localStorage.getItem('turnos')) || [];
let serviciosDisponibles = [];

class Turno {
    constructor(nombre, servicioId, nombreServicio, fecha, hora) {
        this.id = Date.now(); // Nos sirve como identificador único para poder borrarlo luego
        this.nombre = nombre;
        this.servicioId = servicioId;
        this.nombreServicio = nombreServicio;
        this.fecha = fecha;
        this.hora = hora;
    }
}

// ==========================================
// 2. Simulación de Base de Datos y Lógica
// ==========================================

const baseDeDatosJSON = `[
  { "id": 1, "nombre": "Consulta General", "duracion": "30 min", "precio": 5000 },
  { "id": 2, "nombre": "Odontología", "duracion": "45 min", "precio": 8000 },
  { "id": 3, "nombre": "Kinesiología", "duracion": "60 min", "precio": 6500 }
]`;

function simularFetch() {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const datosParseados = JSON.parse(baseDeDatosJSON);
            resolve(datosParseados);
        }, 1000); 
    });
}

async function cargarServicios() {
    try {
        serviciosDisponibles = await simularFetch();
        renderizarSelectServicios();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron cargar los servicios.' });
    }
}

function renderizarSelectServicios() {
    selectServicio.innerHTML = '<option value="" disabled selected>Seleccione un servicio...</option>';
    serviciosDisponibles.forEach(servicio => {
        const option = document.createElement('option');
        option.value = servicio.id;
        option.textContent = `${servicio.nombre} - $${servicio.precio} (${servicio.duracion})`;
        selectServicio.appendChild(option);
    });
}

function renderizarTurnosAgendados() {
    listaTurnosDiv.innerHTML = ''; 

    if (turnosAgendados.length === 0) {
        listaTurnosDiv.innerHTML = '<p>No hay turnos agendados aún.</p>';
        return;
    }

    turnosAgendados.forEach(turno => {
        const div = document.createElement('div');
        div.className = 'turno-card';
        // Agregamos el botón de cancelar que llama a la función pasándole el ID del turno
        div.innerHTML = `
            <div>
                <strong>Paciente:</strong> ${turno.nombre} <br>
                <strong>Servicio:</strong> ${turno.nombreServicio} <br>
                <strong>Fecha:</strong> ${turno.fecha} a las ${turno.hora}hs
            </div>
            <button class="btn-cancelar" onclick="cancelarTurno(${turno.id})">Cancelar Turno</button>
        `;
        listaTurnosDiv.appendChild(div);
    });
}

function guardarEnLocalStorage() {
    localStorage.setItem('turnos', JSON.stringify(turnosAgendados));
}

// ==========================================
// 3. Función para Cancelar Turno 
// ==========================================
function cancelarTurno(id) {
    // 1. Preguntamos al usuario si está seguro
    Swal.fire({
        title: '¿Estás seguro?',
        text: "Estás por cancelar este turno.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, cancelar',
        cancelButtonText: 'Volver'
    }).then((result) => {
        // 2. Si el usuario hace clic en "Sí, cancelar"
        if (result.isConfirmed) {
            // Filtramos el array para quedarnos con todos los turnos MENOS el que tiene este id
            turnosAgendados = turnosAgendados.filter(turno => turno.id !== id);
            
            // Guardamos el nuevo array en LocalStorage
            guardarEnLocalStorage();
            
            // Volvemos a pintar los turnos en la pantalla
            renderizarTurnosAgendados();

            // 3. Mostramos la alerta de éxito que pediste
            Swal.fire(
                '¡Cancelado!',
                'Su turno se canceló con éxito.',
                'success'
            );
        }
    });
}

// ==========================================
// 4. Captura de Eventos 
// ==========================================

formTurnos.addEventListener('submit', (e) => {
    e.preventDefault(); 

    const nombre = document.getElementById('nombre').value;
    const servicioId = parseInt(selectServicio.value);
    const fecha = document.getElementById('fecha').value;
    const hora = document.getElementById('hora').value;

    const servicioSeleccionado = serviciosDisponibles.find(s => s.id === servicioId);

    if (!servicioSeleccionado || !fecha) {
        Swal.fire({ icon: 'warning', title: 'Atención', text: 'Por favor selecciona un servicio y fecha válidos.' });
        return;
    }

    const nuevoTurno = new Turno(nombre, servicioId, servicioSeleccionado.nombre, fecha, hora);
    turnosAgendados.push(nuevoTurno);

    guardarEnLocalStorage();
    renderizarTurnosAgendados();
    formTurnos.reset(); // Limpia el formulario
    
    Swal.fire({
        icon: 'success',
        title: '¡Turno Confirmado!',
        text: `Tu turno para ${servicioSeleccionado.nombre} ha sido agendado el ${fecha} a las ${hora}.`,
        confirmButtonText: 'Excelente'
    });
});

// ==========================================
// 5. Inicialización
// ==========================================
cargarServicios();
renderizarTurnosAgendados();