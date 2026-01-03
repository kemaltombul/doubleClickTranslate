# Double Click Translater

![Extension Icon](assets/icons/icon128.png)

**Double Click Translater** is a lightweight Chrome Extension designed for language learners and power users. It provides instant translations for selected text and automatically builds a personal vocabulary list from your history.

## Key Features

- **Instant Translation**: Simply select any text on any webpage to see an immediate translation in a non-intrusive tooltip.
- **Vocabulary History**: Every unique word you translate is automatically saved to your local history.
- **Dictionary Word List**: Access your personal dictionary by clicking the extension icon. Words are sorted by how frequently you translate them, helping you identify what to study first.
- **Smart Saving**: The extension intelligently ignores "translations" that match the original text (like names or identical words), keeping your list clean.
- **Privacy First**: All your data is stored locally in your browser (`chrome.storage`). No history is sent to any external server.

## Installation

Since this extension is in developer mode (not on the Chrome Web Store), you can install it manually:

1.  **Download**: Clone this repository or download the ZIP file.
2.  **Open Extensions**: In Chrome, navigate to `chrome://extensions/`.
3.  **Developer Mode**: Toggle the **"Developer mode"** switch in the top right corner.
4.  **Load**: Click the **"Load unpacked"** button.
5.  **Select Folder**: Browse and select the folder containing this project (the folder with `manifest.json`).

## Usage

### translating
1.  Highlight any word or phrase on a webpage.
2.  A tooltip will appear below the selection with the translation.

### Managing Vocabulary
1.  Click the **puzzle piece** icon in your Chrome toolbar and select **Double Click Translater**.
2.  A popup list will appear showing all your saved words.
3.  **Review**: See how many times you've looked up a word.
4.  **Clear**: You can clear your entire history using the "Clear List" button if you want to start fresh.

## Privacy Policy
This extension uses Google Translate API for fetching translations. Your vocabulary history is stored entirely on your local machine using Chrome's Local Storage API. We do not collect, track, or sell your browsing data.

## Contributing
Contributions are welcome! If you have ideas for improvements, feel free to fork the repository and submit a pull request.
