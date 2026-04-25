const loginForm = document.getElementById('login-form');
const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');
const loginError = document.getElementById('login-error');
const loggedUserInput = document.getElementById('logged-user');

const taskForm = document.getElementById('task-form');
const tasksTableBody = document.querySelector('#tasks-table tbody');
const taskError = document.getElementById('task-error');

const CREDENCIALES_VALIDAS = {
    usuario: "admin",
    password: "123"
};
loginForm.addEventListener('submit', function(event) {
    event.preventDefault();

    const userVal = document.getElementById('username').value;
    const passVal = document.getElementById('password').value;

    if (userVal === CREDENCIALES_VALIDAS.usuario && passVal === CREDENCIALES_VALIDAS.password) {
        
        loginSection.style.display = 'none';
        appSection.style.display = 'block';
        
        loggedUserInput.value = userVal;
    } else {
        
        loginError.textContent = "Error de autenticación: Usuario o contraseña incorrectos.";
    }
});

function limpiarFormulario() {
    taskForm.reset();
    document.getElementById('taskStatus').value = "Por hacer"; 
    taskError.textContent = ""; 
}

function registrarTarea(event, callbackLimpieza) {
    event.preventDefault();

    try {
        const id = document.getElementById('taskId').value;
        const projectId = document.getElementById('projectId').value;
        const title = document.getElementById('taskTitle').value;
        const client = document.getElementById('clientName').value;
        const date = document.getElementById('startDate').value;
        const desc = document.getElementById('taskDesc').value;
        const status = document.getElementById('taskStatus').value;
        const initialComments = document.getElementById('taskComments').value; 

        if (!id || !projectId || !title || !client || !date || !desc) {
            taskError.textContent = "Por favor, completa todos los campos obligatorios.";
            return; 
        }

        if (isNaN(id) || isNaN(projectId)) {
            taskError.textContent = "El ID de la tarea y el ID del proyecto deben ser números.";
            return;
        }

        const newRow = document.createElement('tr');
        
        newRow.dataset.comments = initialComments;
        
        newRow.innerHTML = `
            <td>${id}</td>
            <td>${projectId}</td>
            <td>${title}</td>
            <td>${client}</td>
            <td>${date}</td>
            <td>${desc}</td>
            <td><strong>${status}</strong></td>
        `;

        tasksTableBody.appendChild(newRow);
        callbackLimpieza();
        
        document.getElementById('filterStatus').dispatchEvent(new Event('change'));

    } catch (error) {
        taskError.textContent = "Error al registrar: " + error.message;
    }
}

taskForm.addEventListener('submit', function(event) {
    registrarTarea(event, limpiarFormulario);
});

let currentRowToEdit = null;
const editSection = document.getElementById('edit-section');
const editForm = document.getElementById('edit-form');
const btnCancelEdit = document.getElementById('btnCancelEdit');

tasksTableBody.addEventListener('dblclick', function(event) {
    try {
        const target = event.target;
        const row = target.closest('tr');
        if (!row) return;

        currentRowToEdit = row;
        editSection.style.display = 'block';
        
        document.getElementById('editTaskId').value = row.cells[0].textContent;
        document.getElementById('editHistoricalComments').value = row.dataset.comments || '';
        document.getElementById('editNewComment').value = '';
        
        const currentStatus = row.cells[6].textContent.trim();
        const statusDropdown = document.getElementById('editStatus');
        
        let optionExists = Array.from(statusDropdown.options).some(opt => opt.value === currentStatus);
        if (optionExists) {
            statusDropdown.value = currentStatus;
        }

    } catch (error) {
        console.error("Error al seleccionar fila:", error.message);
    }
});

editForm.addEventListener('submit', function(event) {
    event.preventDefault();
    try {
        if (!currentRowToEdit) return;

        const newStatus = document.getElementById('editStatus').value;
        const newCommentInput = document.getElementById('editNewComment').value.trim();
        let historicalComments = currentRowToEdit.dataset.comments || '';

        if (newCommentInput !== '') {
            const today = new Date();
            const dateString = today.toLocaleDateString() + ' ' + today.toLocaleTimeString();
            const appendedComment = `\n[${dateString}] ${newCommentInput}`;
            historicalComments = historicalComments.trim() + appendedComment;
        }

        currentRowToEdit.cells[6].innerHTML = `<strong>${newStatus}</strong>`;
        currentRowToEdit.dataset.comments = historicalComments.trim();

        editSection.style.display = 'none';
        currentRowToEdit = null;

        document.getElementById('filterStatus').dispatchEvent(new Event('change'));

    } catch (error) {
        console.error("Error al actualizar tarea:", error.message);
    }
});

btnCancelEdit.addEventListener('click', function() {
    editSection.style.display = 'none';
    currentRowToEdit = null;
});

document.getElementById('filterStatus').addEventListener('change', function(event) {
    try {
        const filterValue = event.target.value;
        const rows = tasksTableBody.getElementsByTagName('tr');
        
        for (let row of rows) {
            const statusCell = row.cells[6].textContent.trim();
            if (filterValue === 'Todos' || statusCell === filterValue) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        }
    } catch (error) {
        console.error("Error al aplicar filtro:", error.message);
    }
});