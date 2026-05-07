// --- Modal (Login Popup) Logic ---
const loginBtn = document.getElementById('open-login-btn');
const loginModal = document.getElementById('login-modal');
const closeModal = document.getElementById('close-modal');

if (loginBtn && loginModal && closeModal) {
  loginBtn.addEventListener('click', () => { loginModal.classList.remove('hidden'); });
  closeModal.addEventListener('click', () => { loginModal.classList.add('hidden'); });
  window.addEventListener('click', (e) => { if (e.target === loginModal) { loginModal.classList.add('hidden'); } });
}


// --- ADVANCED AI CHATBOT LOGIC (Powered by Gemini) ---
const chatbotToggle = document.getElementById('chatbot-toggle');
const chatbotWindow = document.getElementById('chatbot-window');
const closeChat = document.getElementById('close-chat');
const chatInput = document.getElementById('chat-input');
const sendChat = document.getElementById('send-chat');
const chatBody = document.getElementById('chat-body');

// IMPORTANT: For production hide keys on a backend. Keep empty in public repo.
const GEMINI_API_KEY = '';

if (chatbotToggle && chatbotWindow && closeChat && chatInput && sendChat && chatBody) {
  // Toggle Chat Window
  chatbotToggle.addEventListener('click', () => {
      chatbotWindow.classList.remove('hidden');
      chatbotToggle.style.display = 'none';
  });

  closeChat.addEventListener('click', () => {
      chatbotWindow.classList.add('hidden');
      chatbotToggle.style.display = 'block';
  });

  // Function to call the Gemini API (frontend demo only)
  async function fetchGeminiResponse(userText) {
    if (!GEMINI_API_KEY) {
      console.warn('GEMINI_API_KEY not set. Skipping external call.');
      return "AI assistant is disabled in this demo (no API key).";
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const systemInstruction = `You are a friendly, helpful pharmacy assistant for the website 'Medxylo'.\nThe user will ask you about symptoms or medicines.\nRule 1: Give helpful, concise information about Over-The-Counter (OTC) medicines, supplements, or general health tips.\nRule 2: NEVER ask the user if they have a prescription.\nRule 3: Keep your responses short (under 3 sentences).\nRule 4: Always add a brief disclaimer that you are an AI, not a doctor, if they ask about serious illnesses.`;

    const requestBody = {
        contents: [
            { role: "user", parts: [{ text: systemInstruction + "\n\nUser says: " + userText }] }
        ]
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestBody)
        });

        const data = await response.json();

        if (data.candidates && data.candidates.length > 0) {
            return data.candidates[0].content.parts[0].text;
        } else {
            return "I'm having a little trouble connecting right now. Could you try again?";
        }
    } catch (error) {
        console.error("Error fetching Gemini response:", error);
        return "Oops! My system is offline at the moment.";
    }
  }

  // Handle sending messages
  async function handleSendMessage() {
      const text = chatInput.value.trim();
      if (text === '') return;

      appendMessage(text, 'user');
      chatInput.value = '';

      // Typing indicator
      const typingIndicator = document.createElement('div');
      typingIndicator.classList.add('message', 'bot');
      typingIndicator.id = 'typing-indicator';
      typingIndicator.innerHTML = '<i class="fa-solid fa-ellipsis"></i>';
      chatBody.appendChild(typingIndicator);
      chatBody.scrollTop = chatBody.scrollHeight;

      const botResponse = await fetchGeminiResponse(text);

      const indicator = document.getElementById('typing-indicator');
      if (indicator) indicator.remove();
      appendMessage(botResponse, 'bot');
  }

  function appendMessage(text, sender) {
      const msgDiv = document.createElement('div');
      msgDiv.classList.add('message', sender);
      const formattedText = (text || '').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      msgDiv.innerHTML = formattedText;
      chatBody.appendChild(msgDiv);
      chatBody.scrollTop = chatBody.scrollHeight;
  }

  sendChat.addEventListener('click', handleSendMessage);
  chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSendMessage(); });
}

// --- JWT Decoder Helper Function ---
function decodeJwtResponse(token) {
    if (!token) return {};
    let base64Url = token.split('.')[1];
    if (!base64Url) return {};
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    try {
        let jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        return JSON.parse(jsonPayload);
    } catch (err) {
        console.error('Failed to decode JWT:', err);
        return {};
    }
}

// --- Updated Google Authentication Logic ---
function handleCredentialResponse(response) {
    const responsePayload = decodeJwtResponse(response?.credential);

    const loginModalEl = document.getElementById('login-modal');
    if (loginModalEl) loginModalEl.classList.add('hidden');

    const openLoginBtn = document.getElementById('open-login-btn');
    if (openLoginBtn) openLoginBtn.style.display = 'none';

    const userProfile = document.getElementById('user-profile');
    const userAvatar = document.getElementById('user-avatar');
    if (userAvatar && responsePayload.picture) userAvatar.src = responsePayload.picture;
    if (userProfile) userProfile.style.display = 'flex';
}

// --- Sign Out Logic ---
const signOutBtn = document.getElementById('sign-out-btn');
if (signOutBtn) {
  signOutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const userProfile = document.getElementById('user-profile');
      const userAvatar = document.getElementById('user-avatar');
      const openLoginBtn = document.getElementById('open-login-btn');

      if (userProfile) userProfile.style.display = 'none';
      if (userAvatar) userAvatar.src = '';
      if (openLoginBtn) openLoginBtn.style.display = 'block';

      alert("You have been successfully signed out.");
  });
}

// --- Order History Modal Logic ---
const ordersModal = document.getElementById('orders-modal');
const closeOrdersModal = document.getElementById('close-orders-modal');
const viewOrdersBtn = document.getElementById('view-orders-btn');

if (ordersModal && closeOrdersModal && viewOrdersBtn) {
  viewOrdersBtn.addEventListener('click', (e) => { e.preventDefault(); ordersModal.classList.remove('hidden'); });
  closeOrdersModal.addEventListener('click', () => { ordersModal.classList.add('hidden'); });
  window.addEventListener('click', (e) => { if (e.target === ordersModal) ordersModal.classList.add('hidden'); });
}
