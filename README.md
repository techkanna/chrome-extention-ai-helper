# Fix Sentence Chrome Extension

**Fix Sentence** is a context-aware Chrome extension that helps you generate high-quality reply suggestions using a local LLM via [Ollama](https://ollama.com/). It intelligently reads the content of the page you're on to provide relevant, polite, and professional suggestions for any input field.

## ✨ Key Features

-   **Context-Aware Suggestions**: Analyzes page content to suggest replies that actually make sense.
-   **Local LLM Integration**: Uses your local Ollama instance for privacy and speed (defaults to `llama3`).
-   **Smart Positioning**: A "Suggest Reply" button appears automatically near focused input fields, textareas, and content-editable elements.
-   **One-Click Insertion**: Click a suggestion to automatically insert it into the active field.
-   **Copy to Clipboard**: Fallback copy-to-clipboard functionality if automated insertion isn't supported on a specific site.
-   **Multi-Model Support**: Easily switch between different Ollama models via the extension popup.

## 🚀 Requirements

-   **Ollama**: You must have [Ollama](https://ollama.com/) installed and running locally.
-   **LLM Model**: Ensure you have the `llama3` model (or your preferred model) pulled:
    ```bash
    ollama pull llama3
    ```

## 🛠️ Installation

1.  **Clone or Download** this repository to your local machine.
2.  Open Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle in the top right).
4.  Click **Load unpacked** and select the extension folder.

## 📖 How to Use

1.  Navigate to any website with an input field (e.g., WhatsApp Web, Gmail, etc.).
2.  Click inside an input field or textarea.
3.  A **✨ Suggest Reply** button will appear near the field.
4.  (Optional) Type some starting text to guide the AI.
5.  Click the button and wait for 3 suggestions to appear.
6.  Click a suggestion to insert it, or use the **📋 Copy** button to copy it.

## ⚙️ Configuration

You can change the Ollama model used by the extension:
1.  Click the **Fix Sentence** icon in your Chrome toolbar.
2.  Enter the name of the model you want to use (e.g., `mistral`, `phi3`).
3.  Click **Save Settings**.

## 🔒 Privacy

The extension uses a local Ollama instance (`http://localhost:11434`). Your data stays on your machine and is only sent to your local LLM for generation.
