let activeElement = null;
let suggestButton = null;
let container = null;

// Initialize the floating button
function createSuggestButton() {
  const btn = document.createElement("button");
  btn.id = "fix-sentence-suggest-btn";
  btn.innerText = "✨ Suggest Reply";
  btn.style.display = "none";

  btn.addEventListener("click", handleSuggestClick);
  document.body.appendChild(btn);
  return btn;
}

function showButton(rect) {
  if (!suggestButton) suggestButton = createSuggestButton();

  // Position the button near the input element
  suggestButton.style.top = `${rect.top + window.scrollY - 30}px`;
  suggestButton.style.left = `${rect.right + window.scrollX - 120}px`;
  suggestButton.style.display = "block";
}

function hideButton() {
  if (suggestButton) suggestButton.style.display = "none";
  if (container) container.style.display = "none";
}

// Track when a text area or contenteditable is focused
document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (
    el.tagName === "TEXTAREA" ||
    (el.tagName === "INPUT" && el.type === "text") ||
    el.isContentEditable
  ) {
    activeElement = el;
    const rect = el.getBoundingClientRect();
    showButton(rect);
  }
});

// Optionally hide elements when clicking outside
document.addEventListener("mousedown", (e) => {
  if (
    (suggestButton && e.target === suggestButton) ||
    (container && container.contains(e.target)) ||
    e.target === activeElement
  ) {
    return;
  }

  // Delay hide to allow button click to register
  setTimeout(() => {
    if (document.activeElement !== activeElement) {
      hideButton();
      // activeElement = null; // Don't clear activeElement immediately so container clicks work
    }
  }, 200);
});

async function handleSuggestClick(e) {
  e.preventDefault();
  if (!activeElement) return;

  const originalText = suggestButton.innerText;
  suggestButton.innerText = "⏳ Generating...";
  suggestButton.disabled = true;

  try {
    let userPrompt = "";
    if (activeElement.tagName === "TEXTAREA" || activeElement.tagName === "INPUT") {
      userPrompt = activeElement.value;
    } else if (activeElement.isContentEditable) {
      userPrompt = activeElement.innerText;
    }

    if (!userPrompt || userPrompt.trim() === "") {
      userPrompt = "Suggest a relevant, polite reply based on the page context.";
    } else {
      userPrompt = `Please enhance or complete this reply: "${userPrompt}"`;
    }

    const pageContext = document.body.innerText.substring(0, 3000);

    chrome.runtime.sendMessage(
      { action: "generateReply", context: pageContext, prompt: userPrompt },
      (response) => {
        suggestButton.innerText = originalText;
        suggestButton.disabled = false;

        console.log("Received response from background:", response);

        if (chrome.runtime.lastError) {
          alert("Error: " + chrome.runtime.lastError.message);
          return;
        }

        if (response && response.success) {
          const suggestions = response.reply;
          if (Array.isArray(suggestions)) {
            showSuggestions(suggestions);
          } else {
            console.error("Expected array of suggestions but got:", suggestions);
            showSuggestions([String(suggestions)]); // Fallback
          }
        } else {
          alert("Ollama Error: " + (response.error || "Unknown Error"));
        }
      }
    );
  } catch (err) {
    console.error(err);
    suggestButton.innerText = originalText;
    suggestButton.disabled = false;
  }
}

function showSuggestions(options) {
  if (!container) {
    container = document.createElement("div");
    container.id = "fix-sentence-container";
    document.body.appendChild(container);
  }

  const rect = activeElement.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const containerHeight = options.length * 60 + 20; // Rough estimate

  // Position intelligently: show above if no space below
  if (spaceBelow < containerHeight && rect.top > containerHeight) {
    container.style.top = `${rect.top + window.scrollY - containerHeight - 10}px`;
  } else {
    container.style.top = `${rect.bottom + window.scrollY + 10}px`;
  }

  container.style.left = `${rect.left + window.scrollX}px`;
  container.style.display = "flex";

  console.log("Showing container at:", container.style.top, container.style.left);

  container.innerHTML = "";
  options.forEach(text => {
    const div = document.createElement("div");
    div.className = "fix-sentence-option";

    const textSpan = document.createElement("span");
    textSpan.innerText = text;
    div.appendChild(textSpan);

    const footer = document.createElement("div");
    footer.className = "fix-sentence-option-footer";

    const copyBtn = document.createElement("button");
    copyBtn.className = "fix-sentence-copy-btn";
    copyBtn.innerText = "📋 Copy";
    copyBtn.onclick = (e) => {
      e.stopPropagation();
      navigator.clipboard.writeText(text);
      copyBtn.innerText = "✅ Copied!";
      setTimeout(() => copyBtn.innerText = "📋 Copy", 2000);
    };

    footer.appendChild(copyBtn);
    div.appendChild(footer);

    div.onclick = () => {
      insertText(text);
      container.style.display = "none";
    };

    container.appendChild(div);
  });
}

function insertText(text) {
  if (!activeElement) return;

  console.log("Inserting reply into active element:", text);

  if (activeElement.tagName === "TEXTAREA" || (activeElement.tagName === "INPUT" && activeElement.type === "text")) {
    activeElement.value = text;
    activeElement.dispatchEvent(new Event('input', { bubbles: true }));
    activeElement.dispatchEvent(new Event('change', { bubbles: true }));
  } else if (activeElement.isContentEditable) {
    activeElement.focus();

    setTimeout(() => {
      try {
        const selection = window.getSelection();
        selection.removeAllRanges();
        document.execCommand('selectAll', false, null);

        if (!document.execCommand('insertText', false, text)) {
          console.log("execCommand failed, using innerText + clipboard");
          activeElement.innerText = text;
          navigator.clipboard.writeText(text);
        }
      } catch (e) {
        console.warn("Insertion failed, fallback to clipboard:", e);
        navigator.clipboard.writeText(text);
      }

      activeElement.dispatchEvent(new Event('input', { bubbles: true }));
      activeElement.dispatchEvent(new Event('change', { bubbles: true }));
    }, 50);
  }
}
