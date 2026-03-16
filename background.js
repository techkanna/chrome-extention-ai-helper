chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "generateReply") {
    // We must return a promise or true for async response
    handleGenerateReply(request.context, request.prompt)
      .then(reply => sendResponse({ success: true, reply }))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true; // Keep the message channel open for the async response
  }
});

async function handleGenerateReply(pageContext, userPrompt) {
  // Retrieve the configured model from storage, defaulting to 'llama3'
  const { ollamaModel } = await chrome.storage.local.get({ ollamaModel: 'llama3' });

  const systemPrompt = `You are a helpful assistant that suggests context-aware replies.
  Here is the page content context:
  \"\"\"
  ${pageContext}
  \"\"\"
  Generate 3 distinct, high-quality reply suggestions based on the context and the user's input/intent. 
  Format your response as a valid JSON array of strings, for example: ["Option 1", "Option 2", "Option 3"].
  Only provide the JSON array, no other text.`;

  console.log("Generating 3 suggestions with model:", ollamaModel);

  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: ollamaModel,
        prompt: userPrompt,
        system: systemPrompt,
        stream: false,
        format: {
          type: "object",
          properties: {
            suggestions: {
              type: "array",
              items: { type: "string" },
              minItems: 3,
              maxItems: 3
            }
          },
          required: ["suggestions"]
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log("Ollama raw response:", data);
    
    let parsed;
    try {
      const jsonResponse = JSON.parse(data.response);
      parsed = jsonResponse.suggestions || [data.response.trim()];
    } catch (e) {
      console.warn("Schema parsing failed, using fallback:", e);
      parsed = [data.response.trim()];
    }

    console.log("Generated suggestions final:", parsed);
    return parsed;
  } catch (error) {
    console.error("Error communicating with Ollama:", error);
    throw new Error("Failed to connect to local Ollama at http://127.0.0.1:11434. Ensure it is running on port 11434.");
  }
}
