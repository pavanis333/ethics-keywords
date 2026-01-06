# Ethics Lexicon App

A creative, interactive dashboard for UPSC Ethics preparation.

## Dictionary Features
- **Flashcard-style Interface**: Clean, focused cards for every keyword.
- **Progress Tracking**: Visual circle chart showing your mastery.
- **Filters**: Quickly toggle between "To Do" and "Done".
- **Search**: Instant filtering by keyword.
- **Export**: Save your hard work as a JSON file.

## How to Run
### Option 1: Simple Open
Double-click `index.html` to open in your browser.
*Note: Some browsers might restrict LocalStorage (saving features) on file:// URLs.*

### Option 2: Local Server (Recommended)
For the best experience, run a simple local server in this directory:

1. Open Terminal in this folder.
2. Run:
   ```bash
   python3 -m http.server
   ```
3. Open `http://localhost:8000` in your browser.

## Data Persistence
Your definitions are saved automatically to your browser's Local Storage. 
Regularly use the **Export Data** button to backup your definitions!
