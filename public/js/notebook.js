const noteEditor = document.getElementById('note-editor');
const noteTitle = document.getElementById('note-title');
const notesList = document.getElementById('notes-list');
const noteCount = document.getElementById('note-count');
const saveStatus = document.getElementById('save-status');
const photoInput = document.getElementById('photo-input');
const API_URL = '/api/notebook';
let notes = [];
let subjects = [];
let activeNote = null;
let saveTimer;

const urlParams = new URLSearchParams(window.location.search);
const noteId = urlParams.get("note");

// Function to display save status messages
function showSaveStatus(message = 'Saved', isError = false) {
    saveStatus.innerHTML = '<i class="bi ' + (isError ? 'bi-exclamation-triangle' : 'bi-cloud-check') + '"></i> ' + message;
    saveStatus.classList.toggle('text-emerald-600', !isError);
    saveStatus.classList.toggle('text-red-600', isError);
}

// Function to schedule saving the current note after a delay
function scheduleSave() {
    showSaveStatus('Saving …');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveCurrentNote, 30000);
}

// Function to render notes grouped by subject
function renderNotesList() {
    notesList.innerHTML = '';
    const filterSubjectId = document.getElementById('notes-subject-filter').value;
    const visibleNotes = notes.filter(note => !filterSubjectId || String(note.subject_id) === filterSubjectId);
    noteCount.textContent = visibleNotes.length;

    const subjectNames = new Map(subjects.map(subject => [String(subject.id), subject.name]));
    const groups = new Map();
    // Group notes by subject ID
    visibleNotes.forEach(note => {
        const subjectId = String(note.subject_id);
        if (!groups.has(subjectId)) groups.set(subjectId, []);
        groups.get(subjectId).push(note);
    });

    [...groups.entries()]
        // Sort subjects by name and render notes for each subject
        .sort((a, b) => (subjectNames.get(a[0]) || '').localeCompare(subjectNames.get(b[0]) || '', 'sl'))
        // Sort subjects by name and render notes for each subject
        .forEach(([subjectId, subjectNotes]) => {
            // Create subject heading
            const heading = document.createElement('h3');
            heading.className = 'px-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-500';
            heading.textContent = subjectNames.get(subjectId) || 'Unknown subject';
            notesList.appendChild(heading);

            // Create materials container
            const materialsContainer = document.createElement('div');
            materialsContainer.id = `materials-${subjectId}`;
            materialsContainer.className = 'space-y-2 mb-3';
            notesList.appendChild(materialsContainer);

            // Load materials for this subject
            loadedStudyMaterials.add(subjectId);
            loadAllStudyMaterials(subjectId);

            // Sort notes by updated_at in descending order and render them
            subjectNotes
                // Sort notes by updated_at in descending order
                .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
                // Style each note button based on whether it is the active note
                .forEach(note => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.dataset.noteId = note.id;
                    button.className = 'rounded-xl border p-3 text-left transition ' + (Number(activeNote?.id) === Number(note.id) ? 'border-blue-300 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50');
                    const title = document.createElement('strong');
                    title.className = 'block truncate text-sm text-slate-900';
                    title.textContent = note.title;
                    const meta = document.createElement('span');
                    meta.className = 'mt-1 block text-xs text-slate-500';
                    meta.textContent = new Date(note.updated_at).toLocaleDateString('sl-SI', { day: 'numeric', month: 'short' });
                    button.append(title, meta);
                    notesList.appendChild(button);
                });
        });
}

// Function to fetch and display all exams for the current user
const loadedStudyMaterials = new Set();
function loadAllStudyMaterials(subjectId) {
    $.ajax({
        url: `/api/subjects/${encodeURIComponent(subjectId)}/materials`,
        method: 'GET',
        dataType: 'json',

        success: function (response) {
            if (!response.success) {
                showSaveStatus(response.error || 'Error loading materials.', true);
                return;
            }

            // Find the container after the AJAX response arrives
            const container = document.getElementById(`materials-${subjectId}`);

            if (!container) return;

            container.innerHTML = '';

            if (!response.data || response.data.length === 0) return;

            [...response.data]
                .sort((a, b) => a.original_name.localeCompare(b.original_name, 'sl'))
                .forEach(material => {
                    const button = document.createElement('button');
                    button.type = 'button';
                    button.className = 'w-full rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-blue-200 hover:bg-slate-50';

                    const title = document.createElement('strong');
                    title.className = 'block truncate text-sm text-slate-900';
                    title.textContent = material.original_name;

                    const meta = document.createElement('span');
                    meta.className = 'mt-1 block text-xs text-slate-500';
                    meta.textContent = new Date(material.created_at).toLocaleDateString('sl-SI', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                    });

                    button.append(title, meta);

                    button.addEventListener('click', () => {
                        if (material.file_type.startsWith('image/')) {
                            drawStudyMaterialInCanvas(subjectId, material);
                        } else {
                            showErrorModal('Only image files can be displayed in the canvas.');
                        }
                    });

                    container.appendChild(button);
                });
        },

        error: function () {
            showSaveStatus('Error loading study materials.', true);
            loadedStudyMaterials.delete(String(subjectId));
        }
    });
}

// Function to load a specific note into the editor
function loadNote(note) {
    if (typeof note === 'string' || typeof note === 'number') {
        $.ajax({
            url: `${API_URL}/${note}`,
            method: 'GET',
            dataType: 'json',
            success: function (response) {
                if (!response.success) {
                    showSaveStatus(response.error || 'Error occurred while loading the note.', true);
                    return;
                }
                loadNote(response.data);
                return;
            }
        });
        return;
    }

    // If the note is not found, return early
    if (!note) return;
    activeNote = note;

    document.getElementById('study-material-preview').classList.add('hidden');
    noteEditor.classList.remove('hidden');

    noteTitle.value = note.title;
    noteEditor.innerHTML = note.content || '';
    $('#subjectSelect').val(note.subject_id);
    // Update the active note button in the sidebar
    renderNotesList();
}

// Function to load the notebook data and subjects from the server
function loadNotebook() {
    $.when(
        $.ajax({ url: API_URL, method: 'GET', dataType: 'json' }),
        $.ajax({ url: '/api/subjects/', method: 'GET', dataType: 'json' })
    ).done(function (notesResult, subjectsResult) {
        const notesResponse = notesResult[0];
        const subjectsResponse = subjectsResult[0];
        if (notesResponse.success === false || subjectsResponse.success === false) {
            showSaveStatus(notesResponse.error || subjectsResponse.error || 'Error occurred while loading notebook data.', true);
            return;
        }

        notes = Array.isArray(notesResponse.data) ? notesResponse.data : [];
        subjects = Array.isArray(subjectsResponse.subjects) ? subjectsResponse.subjects : [];
        subjects.sort((a, b) => a.name.localeCompare(b.name, 'sl'));

        const subjectSelect = document.getElementById('subjectSelect');
        const subjectFilter = document.getElementById('notes-subject-filter');
        subjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject.id;
            option.textContent = subject.name;
            subjectSelect.appendChild(option);

            const filterOption = option.cloneNode(true);
            subjectFilter.appendChild(filterOption);
        });

        renderNotesList();
        const requestedNote = notes.find(note => Number(note.id) === Number(noteId));
        if (requestedNote) loadNote(requestedNote);
        else if (noteId) loadNote(noteId);
        else if (notes[0]) loadNote(notes[0]);
        else showSaveStatus('Create new note', false);
    }).fail(function (xhr) {
        showSaveStatus(xhr.responseJSON?.error || 'Error occurred while loading notebook data.', true);
    });
}

// Function to save the current note to the server
function saveCurrentNote() {
    if (!activeNote) return;
    clearTimeout(saveTimer);
    // Prepare the payload with the note title, content, and selected subject ID
    const payload = { title: noteTitle.value.trim() || 'Nov zapisek', content: noteEditor.innerHTML || '<p><br></p>', subject_id: $('#subjectSelect').val() };
    showSaveStatus('Saving …');
    return $.ajax({
        url: `${API_URL}/${activeNote.id}`,
        method: 'PATCH',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify(payload),
        success: function (response) {
            if (!response.success) {
                showSaveStatus(response.error || 'Error occurred while saving the note.', true);
                return;
            }
            const saved = response.data;
            activeNote = saved;
            // Update the notes array with the saved note
            notes = notes.map(note => note.id === saved.id ? saved : note);
            noteTitle.value = saved.title;
            renderNotesList();
            showSaveStatus();
        }
    });
}

// Function to draw the selected study material image in the canvas
function drawStudyMaterialInCanvas(subjectId, material) {
    const imageUrl = `/api/subjects/${encodeURIComponent(subjectId)}/materials/${encodeURIComponent(material.id)}/preview`;

    // Hide the note editor
    noteEditor.classList.add('hidden');

    // Display the study material separately
    const preview = document.getElementById('study-material-preview');
    const image = document.getElementById('study-material-image');

    image.src = imageUrl;
    preview.classList.remove('hidden');
}

// Event listeners for toolbar buttons and inputs
document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('mousedown', event => {
    event.preventDefault();
    noteEditor.focus();
    document.execCommand(button.dataset.command, false);
    scheduleSave();
}));
// Event listeners for font name and size changes
document.getElementById('font-name').addEventListener('change', event => { noteEditor.focus(); document.execCommand('fontName', false, event.target.value); scheduleSave(); });
document.getElementById('font-size').addEventListener('change', event => { noteEditor.focus(); document.execCommand('fontSize', false, event.target.value); scheduleSave(); });

// Event listener for selecting a note from the sidebar
notesList.addEventListener('click', async event => {
    // If the clicked element is not a note button or if it's the currently active note, return early
    const button = event.target.closest('[data-note-id]');
    const noteId = Number(button?.dataset.noteId);
    if (!button || noteId === Number(activeNote?.id)) return;
    const note = notes.find(note => Number(note.id) === noteId);
    if (!note) return;
    await saveCurrentNote();
    loadNote(note);
});

// Event listener for creating a new note
document.getElementById('new-note').addEventListener('click', async () => {
    await saveCurrentNote();
    const selectedSubjectId = document.getElementById('notes-subject-filter').value;
    const subject = subjects.find(item => String(item.id) === selectedSubjectId) || subjects[0];
    if (!subject) {
        showSaveStatus('First, create a subject', true);
        return;
    }

    $.ajax({
        url: API_URL,
        method: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify({ subject_id: subject.id, title: 'New note', content: '<p><br></p>' }),
        success: function (response) {
            if (!response.success) {
                showSaveStatus(response.error || 'Error occurred while creating a new note.', true);
                return;
            }
            const note = response.data;
            notes.push(note);
            loadNote(note);
            noteTitle.select();
        }
    });
});

// Event listeners for note editor and title input changes to schedule saving
noteEditor.addEventListener('input', scheduleSave);
noteTitle.addEventListener('input', scheduleSave);
document.getElementById('save-note').addEventListener('click', saveCurrentNote);
document.getElementById('notes-subject-filter').addEventListener('change', changeSubject);

function changeSubject() {
    renderNotesList();
}

loadNotebook();

// Function to remove all HTML tags except <p> and <br>
function removeAllHTMLTagsExceptPAndBr(html) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const elements = tempDiv.querySelectorAll('*');
    elements.forEach(el => {
        if (el.tagName !== 'P' && el.tagName !== 'BR') {
            el.replaceWith(...el.childNodes);
        }
    });
    return tempDiv.innerHTML;
}

// Function to generate a quiz based on the current note
function setGenerationLoading(iconId, isLoading) {
    const icon = document.getElementById(iconId);
    const button = icon?.closest('button');
    if (!icon || !button) return;

    if (!icon.dataset.idleClass) icon.dataset.idleClass = icon.className;
    icon.className = isLoading
        ? 'bi bi-arrow-repeat mr-1 notebook-spinner'
        : icon.dataset.idleClass;
    button.disabled = isLoading;
    button.setAttribute('aria-busy', String(isLoading));
    button.classList.toggle('cursor-wait', isLoading);
}

function generateQuiz() {
    if (!activeNote) {
        showErrorModal('Save or select a note before generating a quiz.');
        return;
    }

    const topic = removeAllHTMLTagsExceptPAndBr(noteEditor.innerHTML);
    const difficulty = 'medium';
    const questionCount = 10;

    setGenerationLoading('quiz-icon', true);
    $.ajax({
        url: '/api/quiz',
        method: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify({
            subject_id: $('#subjectSelect').val(),
            note_id: activeNote.id,
            title: noteTitle.value.trim() || 'New note',
            topic: topic,
            difficulty: difficulty,
            number_of_questions: questionCount
        }),
        success: function (response) {
            if (!response.success) {
                showSaveStatus(response.error || 'Error occurred while generating the quiz.', true);
                return;
            }
            const newQuiz = response.newQuiz;
            showSaveStatus('Quiz generated successfully', false);
        },
        error: function () {
            showSaveStatus('Error occurred while generating the quiz.', true);
        },
        complete: function () {
            setGenerationLoading('quiz-icon', false);
        }
    });
}

function generateConnections() {
    const noteContent = removeAllHTMLTagsExceptPAndBr(noteEditor.innerHTML);
    if (!activeNote) {
        showErrorModal('Save or select a note before generating connections.');
        return;
    }

    setGenerationLoading('connections-icon', true);
    $.ajax({
        url: '/api/notebook/generate-connections',
        method: 'POST',
        contentType: 'application/json',
        dataType: 'json',
        data: JSON.stringify({ noteContent, title: noteTitle.value.trim() || 'New note', id: activeNote.id }),
        success: function (response) {
            if (!response.success) {
                showErrorModal(response.error || 'Error occurred while generating note connections.');
                return;
            }
            
            showSaveStatus('Connections generated successfully', false);
        },
        error: function () {
            showErrorModal('Error occurred while generating note connections.');
        },
        complete: function () {
            setGenerationLoading('connections-icon', false);
        }
    });
}