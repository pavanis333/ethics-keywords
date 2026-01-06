// State
let appState = [];
const STORAGE_KEY = 'ethics_lexicon_data_v1';

// DOM Elements
const wordsGrid = document.getElementById('wordsGrid');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');
const progressPercent = document.getElementById('progressPercent');
const progressRingCircle = document.querySelector('.progress-ring__circle');
const completedCountEl = document.getElementById('completedCount');
const totalCountEl = document.getElementById('totalCount');
const viewTitle = document.getElementById('viewTitle');
const emptyState = document.getElementById('emptyState');
const toast = document.getElementById('toast');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');

// Helper: Debounce
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

// Helper: Toast
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

// Initialization
function init() {
    // 1. Load saved data
    const savedRaw = localStorage.getItem(STORAGE_KEY);
    const savedMap = new Map();

    if (savedRaw) {
        try {
            const savedData = JSON.parse(savedRaw);
            savedData.forEach(item => savedMap.set(item.term, item));
        } catch (e) {
            console.error("Error parsing saved data", e);
        }
    }

    // 2. Merge with base words list (ethicsKeywords is global from words.js)
    // using base list allows us to add new words to words.js and have them appear
    if (typeof ethicsKeywords === 'undefined') {
        alert("Error: words.js not loaded!");
        return;
    }

    appState = ethicsKeywords.map(word => {
        const saved = savedMap.get(word);
        return {
            term: word,
            definition: saved?.definition || '',
            examples: saved?.examples || '',
            completed: saved?.completed || false
        };
    });

    // 3. Render
    updateStats();
    renderWords();

    // 4. Listeners
    setupEventListeners();
}

// Rendering
function renderWords() {
    const filterStatus = document.querySelector('.filter-btn.active').dataset.filter;
    const searchText = searchInput.value.toLowerCase();

    // Filter
    const filtered = appState.filter(item => {
        const matchesSearch = item.term.toLowerCase().includes(searchText);
        const matchesStatus =
            filterStatus === 'all' ? true :
                filterStatus === 'completed' ? item.completed :
                    !item.completed; // pending
        return matchesSearch && matchesStatus;
    });

    // Update Title
    viewTitle.textContent =
        searchText ? `Search results for "${searchInput.value}"` :
            filterStatus === 'all' ? 'All Keywords' :
                filterStatus === 'pending' ? 'To Do' : 'Completed';

    // Grid Content
    wordsGrid.innerHTML = '';

    if (filtered.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');
        // Use document fragment for performance
        const fragment = document.createDocumentFragment();

        filtered.forEach(item => {
            const card = document.createElement('div');
            card.className = `word-card ${item.completed ? 'completed' : ''}`;
            card.dataset.term = item.term;

            card.innerHTML = `
                <div class="word-header">
                    <h3 class="word-title">${item.term}</h3>
                    <div class="status-check" role="button" title="Mark as learned">
                        ${item.completed ?
                    '<svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>'
                    : ''}
                    </div>
                </div>
                <div class="input-group">
                    <label class="input-label">Definition</label>
                    <textarea class="styled-textarea" placeholder="Write the definition..." data-field="definition">${item.definition}</textarea>
                </div>
                <div class="input-group">
                    <label class="input-label">Examples</label>
                    <textarea class="styled-textarea sm" placeholder="Add examples, use cases..." data-field="examples">${item.examples}</textarea>
                </div>
            `;

            // Textarea listeners attached here or via delegation on grid?
            // Delegation is better for memory, but direct is easier for identifying 'item'.
            // Let's use event delegation on wordsGrid for simplicity in logic.

            fragment.appendChild(card);
        });
        wordsGrid.appendChild(fragment);
    }
}

function updateStats() {
    const total = appState.length;
    const completed = appState.filter(i => i.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    completedCountEl.textContent = completed;
    totalCountEl.textContent = total;
    progressPercent.textContent = `${percent}%`;

    // Circle circumference = 2 * pi * r (r=52) -> ~326.72
    const circumference = 2 * Math.PI * 52;
    progressRingCircle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percent / 100) * circumference;
    progressRingCircle.style.strokeDashoffset = offset;
}

// Event Listeners
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', debounce(() => {
        renderWords();
    }, 300));

    // Filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderWords();
        });
    });

    // Grid Delegation (Inputs & Toggles)
    wordsGrid.addEventListener('input', (e) => {
        if (e.target.classList.contains('styled-textarea')) {
            const card = e.target.closest('.word-card');
            const term = card.dataset.term;
            const field = e.target.dataset.field; // definition or examples

            updateItem(term, field, e.target.value);
        }
    });

    wordsGrid.addEventListener('click', (e) => {
        const checkBtn = e.target.closest('.status-check');
        if (checkBtn) {
            const card = checkBtn.closest('.word-card');
            const term = card.dataset.term;
            toggleComplete(term);
        }
    });

    // Export
    downloadBtn.addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "ethics_lexicon_data.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
        showToast("Export download started!");
    });

    // Reset
    clearBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to delete all definitions and reset progress?")) {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
        }
    });
}

// Data Logic
const saveToStorage = debounce(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    // Optional: showToast("Saved"); // Can be annoying if too frequent
}, 1000);

function updateItem(term, field, value) {
    const item = appState.find(i => i.term === term);
    if (item) {
        item[field] = value;
        // Auto-mark as completed if definition is non-empty? 
        // No, let user decide. Or maybe just save.
        saveToStorage();
    }
}

function toggleComplete(term) {
    const item = appState.find(i => i.term === term);
    if (item) {
        item.completed = !item.completed;
        saveToStorage();
        updateStats();

        // Re-render only this card or all? Re-rendering all is safest for filters but might lose focus.
        // If we just toggle class, it's smoother.
        // We only need to full re-render if filter is NOT 'all'.
        const currentFilter = document.querySelector('.filter-btn.active').dataset.filter;

        if (currentFilter === 'all') {
            // DOM update optimization
            const card = document.querySelector(`.word-card[data-term="${term.replace(/"/g, '\\"')}"]`);
            if (card) {
                card.classList.toggle('completed');
                const svg = item.completed ?
                    '<svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' : '';
                card.querySelector('.status-check').innerHTML = svg;
            }
        } else {
            renderWords();
        }

        if (item.completed) showToast("Marked as Completed");
    }
}

// Run
document.addEventListener('DOMContentLoaded', init);
