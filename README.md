# Ethics Lexicon App (React Version)

A creative, interactive dashboard for UPSC Ethics preparation, built with React and Vite.

## Dictionary Features
- **Flashcard-style Interface**: Clean, focused cards for every keyword.
- **Progress Tracking**: Visual circle chart showing your mastery.
- **Filters**: Quickly toggle between "To Do" and "Done".
- **Search**: Instant filtering by keyword.
- **Export**: Save your hard work as a JSON file.
- **Auto-Save**: Changes persist via Local Storage.

## How to Run

1. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Start Dev Server**:
   ```bash
   npm run dev
   ```
   Open the link provided (usually http://localhost:5173).

3. **Build for Production**:
   ```bash
   npm run build
   ```

## Development
- `src/data/words.js`: The central list of keywords.
- `src/App.jsx`: Main application logic.
- `src/components/WordCard.jsx`: Individual card component.
