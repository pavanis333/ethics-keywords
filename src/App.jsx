import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Download, Trash2, Search, Sun, Moon } from 'lucide-react';
import WordCard from './components/WordCard';
import { ethicsKeywords } from './data/words';

const STORAGE_KEY = 'ethics_lexicon_data_v1';
const THEME_KEY = 'ethics_lexicon_theme_v1';

function App() {
  const [words, setWords] = useState([]);
  const [filter, setFilter] = useState('all'); // all, pending, completed
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem(THEME_KEY) === 'dark';
  });

  // Theme Effect
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDarkMode]);

  // Load initial data
  useEffect(() => {
    const savedRaw = localStorage.getItem(STORAGE_KEY);
    let savedMap = new Map();

    if (savedRaw) {
      try {
        const savedData = JSON.parse(savedRaw);
        savedData.forEach(item => savedMap.set(item.term, item));
      } catch (e) {
        console.error("Error parsing saved data", e);
      }
    }

    const initialData = ethicsKeywords.map(term => {
      const saved = savedMap.get(term);
      return {
        term,
        definition: saved?.definition || '',
        examples: saved?.examples || '',
        completed: saved?.completed || false
      };
    });

    setWords(initialData);
  }, []);

  // Save to LocalStorage with Debounce
  useEffect(() => {
    if (words.length === 0) return;

    const handler = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(words));
      // console.log('Saved');
    }, 1000);

    return () => clearTimeout(handler);
  }, [words]);

  // Handlers
  const handleUpdate = useCallback((term, field, value) => {
    setWords(prev => prev.map(w => w.term === term ? { ...w, [field]: value } : w));
  }, []);

  const handleToggle = useCallback((term) => {
    setWords(prev => {
      const newWords = prev.map(w => {
        if (w.term === term) {
          const newState = !w.completed;
          showToast(newState ? "Marked as Completed" : "Marked as Pending");
          return { ...w, completed: newState };
        }
        return w;
      });
      return newWords;
    });
  }, []);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to delete all definitions and reset progress?")) {
      localStorage.removeItem(STORAGE_KEY);
      // Reload default state
      const initialData = ethicsKeywords.map(term => ({
        term,
        definition: '',
        examples: '',
        completed: false
      }));
      setWords(initialData);
      showToast("All data reset");
    }
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(words, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "ethics_lexicon_data.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    showToast("Export download started!");
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  // Derived State
  const filteredWords = useMemo(() => {
    return words.filter(w => {
      const matchesSearch = w.term.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'all'
        ? true
        : filter === 'completed' ? w.completed : !w.completed;
      return matchesSearch && matchesFilter;
    });
  }, [words, filter, search]);

  const stats = useMemo(() => {
    const total = words.length;
    const completed = words.filter(w => w.completed).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percent };
  }, [words]);

  // Progress Ring logic
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.percent / 100) * circumference;

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <h1>Ethics<span>Lexicon</span></h1>
          <p className="subtitle">UPSC Enrichment Tool</p>
        </div>

        <div className="stats-panel">
          <div className="progress-ring-container">
            <svg className="progress-ring" viewBox="0 0 120 120">
              <circle
                className="progress-ring__circle-bg"
                stroke={isDarkMode ? "#334155" : "#e2e8f0"}
                strokeWidth="10"
                fill="transparent"
                r={radius}
                cx="60"
                cy="60"
              />
              <circle
                className="progress-ring__circle"
                stroke="#6366f1"
                strokeWidth="10"
                fill="transparent"
                r={radius}
                cx="60"
                cy="60"
                style={{ strokeDasharray: `${circumference} ${circumference}`, strokeDashoffset }}
              />
            </svg>
            <div className="progress-text">
              <span>{stats.percent}%</span>
            </div>
          </div>
          <div className="stats-details">
            <p><strong>{stats.completed}</strong> of {stats.total} words defined</p>
          </div>
        </div>

        <div className="filters">
          <label>Filter View</label>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All Words
            </button>
            <button
              className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
              onClick={() => setFilter('pending')}
            >
              To Do
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Done
            </button>
          </div>
        </div>

        <div className="search-box">
          <Search className="search-icon" />
          <input
            type="text"
            placeholder="Find a keyword..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="actions">
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="action-btn secondary"
          >
            {isDarkMode ? <Sun className="btn-icon" /> : <Moon className="btn-icon" />}
            {isDarkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button onClick={handleExport} className="action-btn secondary">
            <Download className="btn-icon" />
            Export JSON
          </button>
          <button onClick={handleReset} className="action-btn danger">
            <Trash2 className="btn-icon" />
            Reset All
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="content-header">
          <h2>
            {search ? `Search results for "${search}"` :
              filter === 'all' ? 'All Keywords' :
                filter === 'pending' ? 'To Do' : 'Completed'}
          </h2>
        </header>

        <div className="words-grid">
          {filteredWords.map((item) => (
            <WordCard
              key={item.term}
              term={item.term}
              definition={item.definition}
              examples={item.examples}
              completed={item.completed}
              onUpdate={handleUpdate}
              onToggle={handleToggle}
            />
          ))}
        </div>

        {filteredWords.length === 0 && (
          <div className="empty-state">
            <img
              src="https://cdni.iconscout.com/illustration/premium/thumb/searching-concept-illustration-download-in-svg-png-gif-file-formats--magnifying-glass-search-bar-data-not-found-business-marketing-pack-people-illustrations-6450373.png"
              alt="No results"
              className="empty-img"
            />
            <h3>No keywords found</h3>
            <p>Try adjusting your search or filters.</p>
          </div>
        )}
      </main>

      <div className={`toast ${toast ? 'show' : ''}`}>
        {toast}
      </div>
    </div>
  );
}

export default App;
