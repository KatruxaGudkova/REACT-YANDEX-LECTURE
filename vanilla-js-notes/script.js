class NotesManager {
    constructor() { 
        this.notes = [];
        this.tags = new Set();
        this.activeTag = null;

        this.titleInput = document.getElementById('noteTitle');
        this.contentInput = document.getElementById('noteContent');
        this.tagsInput = document.getElementById('noteTags');
        this.addButton = document.getElementById('addNoteBtn');
        this.notesList = document.getElementById('notesList');
        this.searchInput = document.getElementById('searchInput');
        this.tagsFilter = document.getElementById('tagsFilter');
        this.notesCount = document.getElementById('notesCount');

        this.addButton.addEventListener('click', () => this.addNote());
        this.searchInput.addEventListener('input', () => this.filterNotes());

        this.loadNotes();
        this.renderNotes();
    }

    loadNotes() { 
        const savedNotes = localStorage.getItem('notes');
        if (savedNotes) {
            this.notes = JSON.parse(savedNotes);
            this.updateTags();
            this.updateNotesCount();
        }
    }

    saveNotes() { 
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    updateTags() {
        this.tags = new Set();
        this.notes.forEach(note => {
            note.tags.forEach(tag => this.tags.add(tag));
        });
        this.renderTags();
    }

    updateNotesCount() {
        this.notesCount.textContent = this.notes.length;
    }

    addNote() { 
        const title = this.titleInput.value.trim();
        const content = this.contentInput.value.trim();
        const tags = this.tagsInput.value
            .split(',')
            .map((tag) => tag.trim())
            .filter((tag) => tag.length > 0);

        if (!title || !content) return;

        const note = {
            id: Date.now(),
            title,
            content,
            tags,
            createdAt: new Date().toISOString(),
        };
        this.notes.unshift(note);
        this.saveNotes();
        this.updateTags();
        this.renderNotes();
        this.updateNotesCount();
        this.clearForm();
    }

    deleteNote(id) {
        this.notes = this.notes.filter((note) => note.id !== id);
        this.saveNotes();
        this.updateTags();
        this.renderNotes();
        this.updateNotesCount();
    }

    clearForm() { 
        this.titleInput.value = '';
        this.contentInput.value = '';
        this.tagsInput.value = '';
    }

    filterNotes() { 
        const query = this.searchInput.value.trim().toLowerCase();
        let filtered = this.notes;

        if (query) {
            filtered = filtered.filter(note =>
                note.title.toLowerCase().includes(query) ||
                note.content.toLowerCase().includes(query) ||
                note.tags.some(tag => tag.toLowerCase().includes(query))
            );
        }

        if (this.activeTag) {
            filtered = filtered.filter(note => note.tags.includes(this.activeTag));
        }

        this.renderNotesList(filtered);
    }

    renderTags() {
        this.tagsFilter.innerHTML = '';
        this.tags.forEach(tag => {
            const tagEl = document.createElement('span');
            tagEl.className = 'tag' + (this.activeTag === tag ? ' tag-active' : '');
            tagEl.textContent = tag;
            tagEl.addEventListener('click', () => {
                this.activeTag = this.activeTag === tag ? null : tag;
                this.renderTags();
                this.filterNotes();
            });
            this.tagsFilter.appendChild(tagEl);
        });
    }

    renderNotesList(notes) { 
        this.notesList.innerHTML = '';
        notes.forEach((note) => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note';
            noteElement.innerHTML = `
            <div class="note-header"> 
                <h3 class="note-title">${note.title}</h3> 
                <button class="note-delete" data-id="${note.id}" title="Удалить"> 
                    <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg"> 
                        <path d="M9 3h6l1 1h4v2H4V4h4L9 3zm-4 5h14l-1 13H6L5 8zm5 2v9h1v-9h-1zm3 0v9h1v-9h-1z"/>
                    </svg> 
                </button>
            </div> 
            <p class="note-content">${note.content}</p> 
            <div class="note-tags">
                ${note.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
            </div>
            `;   
            
            noteElement.querySelector('.note-delete').addEventListener('click', (e) => {
                this.deleteNote(Number(e.target.closest('.note-delete').dataset.id));
            });

            this.notesList.appendChild(noteElement);
        });
    }

    renderNotes() { 
        this.renderNotesList(this.notes);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new NotesManager();
});