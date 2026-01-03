// ==========================================
// 1. SETTINGS
// ==========================================
const STORAGE_KEY = 'my_vocab_history';

// ==========================================
// 2. CENTRAL SAVE FUNCTION (Chrome Storage)
// ==========================================
function saveWordToHistory(word) {
    const cleanWord = word.trim().toLowerCase();

    // chrome.storage is asynchronous. Get data first:
    chrome.storage.local.get([STORAGE_KEY], (result) => {
        let history = result[STORAGE_KEY] || {};

        if (history[cleanWord]) {
            history[cleanWord].count += 1;
            history[cleanWord].lastSeen = Date.now();
        } else {
            history[cleanWord] = {
                count: 1,
                word: word, // Original spelling
                firstSeen: Date.now(),
                lastSeen: Date.now()
            };
        }

        // Save updated list
        chrome.storage.local.set({ [STORAGE_KEY]: history }, () => {
            // Log removed
        });
    });
}

// ==========================================
// 3. LISTING FUNCTION
// ==========================================
window.toggleWordList = function () {

    // 1. Close if already open
    const existingModal = document.getElementById('my-wordlist-modal');
    if (existingModal) {
        existingModal.remove();
        return;
    }

    // 2. Fetch data from Chrome Storage
    chrome.storage.local.get([STORAGE_KEY], (result) => {
        const history = result[STORAGE_KEY] || {};
        const words = Object.values(history);

        // Sort by translation count
        words.sort((a, b) => b.count - a.count);

        // 3. Create HTML
        let listHtml = `
            <div class="wl-header">
                <span>My Vocabulary (${words.length})</span>
                <button id="wl-close-btn-id" class="wl-close-btn">✕</button>
            </div>
            <div class="wl-content">
        `;

        if (words.length === 0) {
            listHtml += `<div class="wl-empty">No words yet. Start translating on different sites!</div>`;
        } else {
            words.forEach((item, index) => {
                listHtml += `
                    <div class="wl-row">
                        <span class="wl-rank">#${index + 1}</span>
                        <span class="wl-word">${item.word}</span>
                        <span class="wl-count">${item.count}</span>
                    </div>
                `;
            });
        }

        listHtml += `</div>
            <div class="wl-footer">
                <button id="wl-clear-btn-id" class="wl-clear-btn">Clear List</button>
            </div>
        `;

        // 4. Render Modal
        const modal = document.createElement('div');
        modal.id = 'my-wordlist-modal';
        modal.innerHTML = listHtml;
        document.body.appendChild(modal);

        // Button Events
        document.getElementById('wl-close-btn-id').addEventListener('click', function () {
            document.getElementById('my-wordlist-modal').remove();
        });

        document.getElementById('wl-clear-btn-id').addEventListener('click', function () {
            if (confirm("Your entire word history will be deleted. Are you sure?")) {
                chrome.storage.local.remove(STORAGE_KEY, () => {
                    document.getElementById('my-wordlist-modal').remove();
                });
            }
        });
    });
};

// ==========================================
// 4. SELECTION AND TRANSLATION PROCESS
// ==========================================
document.addEventListener('mouseup', async function (event) {
    if (document.getElementById('my-wordlist-modal')) return;

    let selectedText = window.getSelection().toString().trim();

    if (selectedText.length > 0) {
        removeTooltip();
        showTooltip("...", event.pageX, event.pageY);

        try {
            const sourceLang = 'en';
            const targetLang = 'tr';
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&dt=bd&q=${encodeURI(selectedText)}`;
            const response = await fetch(url);
            const data = await response.json();

            let resultHtml = "";
            let mainTranslation = "";

            if (data[0]) {
                data[0].forEach(segment => {
                    if (segment[0]) mainTranslation += segment[0];
                });
            }

            resultHtml += `<div class="main-trans">${mainTranslation}</div>`;

            // Single word check
            const isSingleWord = selectedText.split(/\s+/).length === 1;

            if (isSingleWord) {
                // Save to central database
                if (mainTranslation.toLowerCase() !== selectedText.toLowerCase()) {
                    saveWordToHistory(selectedText);
                }

                if (data[1]) {
                    resultHtml += `<div class="dict-separator"></div>`;
                    data[1].forEach(typeGroup => {
                        const type = typeGroup[0];
                        const meanings = typeGroup[1].slice(0, 3).join(", ");
                        resultHtml += `
                            <div class="dict-row">
                                <span class="dict-badge">${type}</span>
                                <span class="dict-meanings">${meanings}</span>
                            </div>`;
                    });
                }
            }
            updateTooltipHTML(resultHtml);

        } catch (error) {
            console.error("Error:", error);
            updateTooltipHTML("Error.");
        }
    }
});

// ==========================================
// 5. TOOLTIP HELPERS
// ==========================================
document.addEventListener('mousedown', function (e) {
    const tooltip = document.getElementById('my-translator-tooltip');
    if (tooltip && !tooltip.contains(e.target)) {
        removeTooltip();
    }
});

function showTooltip(text, x, y) {
    const tooltip = document.createElement('div');
    tooltip.id = 'my-translator-tooltip';
    tooltip.innerHTML = text;
    let leftX = x;
    if (window.innerWidth - x < 320) leftX = window.innerWidth - 330;
    tooltip.style.left = `${leftX}px`;
    tooltip.style.top = `${y + 24}px`;
    document.body.appendChild(tooltip);
}

function updateTooltipHTML(html) {
    const tooltip = document.getElementById('my-translator-tooltip');
    if (tooltip) {
        tooltip.innerHTML = html;
        tooltip.classList.add('loaded');
    }
}

function removeTooltip() {
    const t = document.getElementById('my-translator-tooltip');
    if (t) t.remove();
}

// Listen for messages from Background.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === "toggle_word_list") {
        window.toggleWordList();
    }
});