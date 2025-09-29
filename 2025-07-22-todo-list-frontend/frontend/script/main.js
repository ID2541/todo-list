const baseUrl = 'http://127.0.0.1:8001/api';
let currentListId = null;
let currentView = 'active'; // 'active' o 'archived'

// Elementi del DOM
const taskselector = document.getElementById('list-selector');
const addListForm = document.getElementById('add-list-form');
const listNameInput = document.getElementById('list-name-input');

const form = document.getElementById('todo-form');
const input = document.getElementById('note-input');
const list = document.getElementById('todo-list');
const deleteCompletedBtn = document.getElementById('delete-completed-btn');

const btnActive = document.getElementById('btn-active');
const btnArchived = document.getElementById('btn-archived');
const archiveToggleBtn = document.getElementById('archive-toggle-btn');

// Funzione per caricare le liste attive o archiviate
async function loadtasks(selectedId = null) {
    try {
        let endpoint = currentView === 'active' ? '/tasks' : '/tasks/archived';
        const res = await fetch(baseUrl + endpoint);
        const json = await res.json();

        const tasks = json.data || json;

        taskselector.innerHTML = '';

        tasks.forEach(l => {
            const option = document.createElement('option');
            option.value = l.id;
            option.textContent = l.name;
            option.dataset.isArchived = l.is_archived ? "true" : "false"; // <-- dataset aggiornato
            taskselector.appendChild(option);
        });

        if (tasks.length > 0) {
            currentListId = selectedId && tasks.some(t => t.id == selectedId) ? selectedId : tasks[0].id;
            taskselector.value = currentListId;

            const currentTask = tasks.find(t => t.id == currentListId);

            loadNotes(currentListId);
            updateArchiveButton(currentTask?.is_archived ?? false);  // fallback a false
            deleteCompletedBtn.disabled = (currentView === 'archived');
            addListForm.style.display = currentView === 'active' ? '' : 'none'; // Disabilita creazione lista in archivio
            form.style.display = currentView === 'active' ? '' : 'none';       // Disabilita aggiunta note in archivio
        } else {
            currentListId = null;
            list.innerHTML = '';
            updateArchiveButton(null);
            deleteCompletedBtn.disabled = true;
            addListForm.style.display = currentView === 'active' ? '' : 'none';
            form.style.display = currentView === 'active' ? '' : 'none';
        }
    } catch (err) {
        console.error('Errore caricando liste:', err);
    }
}

// Carica le note per una lista specifica
async function loadNotes(listId) {
    try {
        const res = await fetch(`${baseUrl}/tasks/${listId}/notes`);
        const json = await res.json();
        const notes = json.data || json; // estrai l'array di note da 'data' o usa json se è già un array
        list.innerHTML = '';

        if (Array.isArray(notes)) {
            notes.forEach(note => {
                const li = document.createElement('li');

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.checked = note.completed === 1;

                const span = document.createElement('span');
                span.textContent = note.text;
                if (note.completed === 1) span.classList.add('completed');

                checkbox.addEventListener('change', async () => {
                    try {
                        await fetch(`${baseUrl}/notes/${note.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ completed: checkbox.checked ? 1 : 0 }),
                        });
                        span.classList.toggle('completed', checkbox.checked);
                    } catch (err) {
                        console.error('Errore aggiornando completamento:', err);
                    }
                });

                const editButton = document.createElement('button');
                editButton.textContent = 'Modifica';
                editButton.disabled = currentView === 'archived'; // Disabilita modifica note in archivio
                editButton.addEventListener('click', () => editNote(note.id, span));

                const deleteButton = document.createElement('button');
                deleteButton.textContent = 'Rimuovi';
                deleteButton.disabled = currentView === 'archived'; // Disabilita rimozione note in archivio
                deleteButton.addEventListener('click', async () => {
                    try {
                        await fetch(`${baseUrl}/notes/${note.id}`, { method: 'DELETE' });
                        li.remove();
                    } catch (err) {
                        console.error('Errore rimuovendo nota:', err);
                    }
                });

                li.appendChild(checkbox);
                li.appendChild(span);
                li.appendChild(editButton);
                li.appendChild(deleteButton);
                list.appendChild(li);
            });
        } else {
            console.warn('Il formato delle note ricevute non è un array:', notes);
        }
    } catch (err) {
        console.error('Errore caricando note:', err);
    }
}



// Aggiorna testo e stato del bottone Archivia/Disarchivia
function updateArchiveButton(isArchived) {
    const archived = isArchived === true || isArchived === "true" || isArchived === 1 || isArchived === "1";

    if (archived) {
        archiveToggleBtn.textContent = 'Disarchivia lista';
        archiveToggleBtn.disabled = false;
    } else if (!archived) {
        archiveToggleBtn.textContent = 'Archivia lista';
        archiveToggleBtn.disabled = false;
    } else {
        archiveToggleBtn.textContent = '';
        archiveToggleBtn.disabled = true;
    }
}


// Gestione cambio lista
taskselector.addEventListener('change', e => {
    currentListId = e.target.value;
    const selectedOption = taskselector.selectedOptions[0];
    updateArchiveButton(selectedOption?.dataset.isArchived === "true");
    loadNotes(currentListId);
});

// Click sul bottone Archivia/Disarchivia
archiveToggleBtn.addEventListener('click', async () => {
    if (!currentListId) return;
    try {
        const isCurrentlyArchived = archiveToggleBtn.textContent.includes('Disarchivia');
        const method = 'PATCH';
        const url = `${baseUrl}/tasks/${currentListId}/${isCurrentlyArchived ? 'unarchive' : 'archive'}`;

        const res = await fetch(url, { method });
        if (!res.ok) throw new Error('Errore aggiornando stato archivio');

        await loadtasks(currentListId); // Ricarica e seleziona la stessa lista aggiornata
    } catch (err) {
        alert(err.message);
        console.error(err);
    }
});

// Gestione switch vista Liste Attive / Archiviate
btnActive.addEventListener('click', () => {
    if (currentView === 'active') return;
    currentView = 'active';
    btnActive.classList.add('active');
    btnArchived.classList.remove('active');
    loadtasks();
});
btnArchived.addEventListener('click', () => {
    if (currentView === 'archived') return;
    currentView = 'archived';
    btnArchived.classList.add('active');
    btnActive.classList.remove('active');
    loadtasks();
});

// Aggiunta nota
form.addEventListener('submit', async e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || !currentListId) return;

    try {
        await fetch(`${baseUrl}/tasks/${currentListId}/notes`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text }),
        });
        input.value = '';
        loadNotes(currentListId);
    } catch (err) {
        console.error('Errore aggiungendo nota:', err);
    }
});

// Crea nuova lista (solo in vista attiva)
addListForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (currentView !== 'active') return;
    const name = listNameInput.value.trim();
    if (!name) return;

    try {
        const res = await fetch(`${baseUrl}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name }),
        });
        if (!res.ok) throw new Error('Errore creando lista');
        const created = await res.json();

        listNameInput.value = '';
        await loadtasks(created.data?.id || null);
    } catch (err) {
        console.error('Errore aggiungendo lista:', err);
    }
});

// Elimina completate nella lista corrente (solo vista attiva)
deleteCompletedBtn.addEventListener('click', async () => {
    if (!currentListId || currentView !== 'active') return;
    try {
        await fetch(`${baseUrl}/tasks/${currentListId}/notes/completed`, {
            method: 'DELETE'
        });
        loadNotes(currentListId);
    } catch (err) {
        console.error('Errore eliminando note completate:', err);
    }
});

// Modifica nota disabilitata in archivio
function editNote(id, spanElement) {
    if (currentView === 'archived') return;

    const li = spanElement.parentElement;
    const currentText = spanElement.textContent;
    const input = document.createElement('input');
    input.type = 'text';
    input.value = currentText;

    const saveButton = document.createElement('button');
    saveButton.textContent = 'Salva';

    const cancelButton = document.createElement('button');
    cancelButton.textContent = 'Annulla';

    function restore() {
        input.replaceWith(spanElement);
        saveButton.remove();
        cancelButton.remove();
    }

    saveButton.addEventListener('click', async () => {
        const newText = input.value.trim();
        if (!newText) return;
        try {
            await fetch(`${baseUrl}/notes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: newText }),
            });
            spanElement.textContent = newText;
            restore();
        } catch (err) {
            console.error('Errore salvando modifica:', err);
        }
    });

    cancelButton.addEventListener('click', restore);

    input.addEventListener('keydown', e => {
        if (e.key === 'Escape') restore();
        else if (e.key === 'Enter') saveButton.click();
    });

    spanElement.replaceWith(input);
    li.appendChild(saveButton);
    li.appendChild(cancelButton);
    input.focus();
}

// Rimozione di una lista

const deleteBtn = document.getElementById('delete-list-btn');
const modal = document.getElementById('delete-modal');
const modalSelector = document.getElementById('modal-list-selector');
const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
const cancelDeleteBtn = document.getElementById('cancel-delete-btn');

deleteBtn.addEventListener('click', () => {
    modalSelector.innerHTML = '';

    Array.from(taskselector.options).forEach(opt => {
        if (opt.textContent !== 'Default') {
            const option = document.createElement('option');
            option.value = opt.value;
            option.textContent = opt.textContent;
            modalSelector.appendChild(option);
        }
    });

    confirmDeleteBtn.disabled = modalSelector.options.length === 0;

    modal.classList.remove('hidden');
});

cancelDeleteBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
});

modalSelector.addEventListener('change', () => {
    confirmDeleteBtn.disabled = !modalSelector.value;
});

confirmDeleteBtn.addEventListener('click', async () => {
    const listToDeleteId = modalSelector.value;
    const listToDeleteName = modalSelector.options[modalSelector.selectedIndex].textContent;

    if (!listToDeleteId) return;

    if (confirm(`Sei sicuro di voler eliminare la lista "${listToDeleteName}"?`)) {
        try {
            const res = await fetch(`${baseUrl}/tasks/${listToDeleteId}`, {
                method: 'DELETE',
            });
            if (!res.ok) throw new Error('Errore eliminando lista');

            alert(`Lista "${listToDeleteName}" eliminata.`);

            const optionToRemove = taskselector.querySelector(`option[value="${listToDeleteId}"]`);
            if (optionToRemove) optionToRemove.remove();

            modalSelector.querySelector(`option[value="${listToDeleteId}"]`)?.remove();

            confirmDeleteBtn.disabled = modalSelector.options.length === 0;

            if (currentListId === listToDeleteId) {
                if (taskselector.options.length > 0) {
                    currentListId = taskselector.options[0].value;
                    taskselector.value = currentListId;
                    loadNotes(currentListId);
                    updateArchiveButton(taskselector.selectedOptions[0]?.dataset.isArchived === "true");
                } else {
                    currentListId = null;
                    list.innerHTML = '';
                    updateArchiveButton(null);
                }
            }

            modal.classList.add('hidden');
        } catch (err) {
            alert(err.message);
        }
    }
});

// Avvia tutto al caricamento
loadtasks();
