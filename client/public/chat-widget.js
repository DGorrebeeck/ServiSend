/**
 * ServiSend Chat Widget
 * Embed on any business website:
 *   <script src="https://your-domain.com/chat-widget.js"
 *           data-slug="my-business"
 *           data-color="#2563EB"
 *           data-api="https://api.servisend.com">
 *   </script>
 */
(function () {
  const script = document.currentScript;
  const SLUG = script.getAttribute("data-slug") || "";
  const COLOR = script.getAttribute("data-color") || "#2563EB";
  const API = (script.getAttribute("data-api") || "http://localhost:8000").replace(/\/$/, "");
  const ENDPOINT = `${API}/api/v1/chat/${SLUG}`;

  // ─── i18n ──────────────────────────────────────────────────────────────────
  const lang = (navigator.language || "en").startsWith("es") ? "es" : "en";
  const i18n = {
    en: {
      bubble_title: "Chat with us",
      placeholder: "Type a message…",
      send: "Send",
      greeting: "Hi! How can we help you today?",
      error: "Sorry, something went wrong. Please try again.",
      booking: "✅ We've received your request and will be in touch shortly!",
    },
    es: {
      bubble_title: "Chatea con nosotros",
      placeholder: "Escribe un mensaje…",
      send: "Enviar",
      greeting: "¡Hola! ¿En qué podemos ayudarte hoy?",
      error: "Lo sentimos, algo salió mal. Por favor intenta de nuevo.",
      booking: "✅ ¡Hemos recibido tu solicitud y nos pondremos en contacto pronto!",
    },
  };
  const t = i18n[lang];

  // ─── State ─────────────────────────────────────────────────────────────────
  let history = [];
  let open = false;
  let thinking = false;

  // ─── Styles ────────────────────────────────────────────────────────────────
  const style = document.createElement("style");
  style.textContent = `
    #ss-widget * { box-sizing: border-box; font-family: system-ui, sans-serif; }
    #ss-bubble {
      position: fixed; bottom: 24px; right: 24px; z-index: 9999;
      width: 56px; height: 56px; border-radius: 50%;
      background: ${COLOR}; cursor: pointer; border: none;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 16px rgba(0,0,0,0.2);
      transition: transform 0.2s;
    }
    #ss-bubble:hover { transform: scale(1.08); }
    #ss-bubble svg { width: 28px; height: 28px; fill: #fff; }
    #ss-window {
      position: fixed; bottom: 92px; right: 24px; z-index: 9999;
      width: 340px; max-width: calc(100vw - 32px);
      background: #fff; border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      display: flex; flex-direction: column; overflow: hidden;
      transition: opacity 0.2s, transform 0.2s;
    }
    #ss-window.ss-hidden { opacity: 0; pointer-events: none; transform: translateY(8px); }
    #ss-header {
      background: ${COLOR}; color: #fff;
      padding: 14px 16px; font-weight: 600; font-size: 15px;
      display: flex; align-items: center; gap: 10px;
    }
    #ss-header svg { width: 20px; height: 20px; fill: #fff; flex-shrink: 0; }
    #ss-messages {
      flex: 1; overflow-y: auto; padding: 16px 12px;
      display: flex; flex-direction: column; gap: 10px;
      max-height: 340px; min-height: 180px;
    }
    .ss-msg {
      max-width: 82%; padding: 10px 14px; border-radius: 14px;
      font-size: 14px; line-height: 1.45; word-break: break-word;
    }
    .ss-msg.ss-bot {
      background: #f1f5f9; color: #1e293b; align-self: flex-start;
      border-bottom-left-radius: 4px;
    }
    .ss-msg.ss-user {
      background: ${COLOR}; color: #fff; align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .ss-msg.ss-system {
      background: #ecfdf5; color: #065f46; align-self: center;
      font-size: 13px; text-align: center; border-radius: 8px;
    }
    .ss-thinking span {
      display: inline-block; width: 6px; height: 6px;
      background: #94a3b8; border-radius: 50%; margin: 0 2px;
      animation: ss-bounce 1.2s infinite;
    }
    .ss-thinking span:nth-child(2) { animation-delay: 0.2s; }
    .ss-thinking span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes ss-bounce {
      0%, 80%, 100% { transform: translateY(0); }
      40%           { transform: translateY(-6px); }
    }
    #ss-footer { padding: 10px 12px; border-top: 1px solid #e2e8f0; display: flex; gap: 8px; }
    #ss-input {
      flex: 1; border: 1px solid #cbd5e1; border-radius: 8px;
      padding: 8px 12px; font-size: 14px; outline: none;
      resize: none; height: 38px; line-height: 1.4;
    }
    #ss-input:focus { border-color: ${COLOR}; }
    #ss-send {
      background: ${COLOR}; color: #fff; border: none;
      border-radius: 8px; padding: 0 14px; cursor: pointer;
      font-size: 14px; font-weight: 600; white-space: nowrap;
    }
    #ss-send:disabled { opacity: 0.5; cursor: default; }
  `;
  document.head.appendChild(style);

  // ─── DOM ───────────────────────────────────────────────────────────────────
  const root = document.createElement("div");
  root.id = "ss-widget";
  root.innerHTML = `
    <button id="ss-bubble" aria-label="${t.bubble_title}">
      <svg viewBox="0 0 24 24"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></svg>
    </button>
    <div id="ss-window" class="ss-hidden">
      <div id="ss-header">
        <svg viewBox="0 0 24 24"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></svg>
        ${t.bubble_title}
      </div>
      <div id="ss-messages"></div>
      <div id="ss-footer">
        <input id="ss-input" type="text" placeholder="${t.placeholder}" autocomplete="off" />
        <button id="ss-send">${t.send}</button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const bubble = document.getElementById("ss-bubble");
  const win = document.getElementById("ss-window");
  const messages = document.getElementById("ss-messages");
  const input = document.getElementById("ss-input");
  const sendBtn = document.getElementById("ss-send");

  // ─── Helpers ───────────────────────────────────────────────────────────────
  function addMessage(text, type) {
    const div = document.createElement("div");
    div.className = `ss-msg ss-${type}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showThinking() {
    const div = document.createElement("div");
    div.className = "ss-msg ss-bot ss-thinking";
    div.innerHTML = "<span></span><span></span><span></span>";
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function setDisabled(val) {
    thinking = val;
    input.disabled = val;
    sendBtn.disabled = val;
  }

  // ─── Init greeting ─────────────────────────────────────────────────────────
  addMessage(t.greeting, "bot");
  history.push({ role: "assistant", content: t.greeting });

  // ─── Toggle ────────────────────────────────────────────────────────────────
  bubble.addEventListener("click", () => {
    open = !open;
    win.classList.toggle("ss-hidden", !open);
    if (open) input.focus();
  });

  // ─── Send ──────────────────────────────────────────────────────────────────
  async function sendMessage() {
    const text = input.value.trim();
    if (!text || thinking) return;

    input.value = "";
    addMessage(text, "user");
    history.push({ role: "user", content: text });

    setDisabled(true);
    const thinkingEl = showThinking();

    try {
      const resp = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversation_history: history.slice(0, -1) }),
      });

      thinkingEl.remove();

      if (!resp.ok) throw new Error(resp.statusText);

      const data = await resp.json();

      // Strip BOOKING_READY line from displayed reply
      const displayReply = data.reply.replace(/BOOKING_READY:.*$/m, "").trim();
      addMessage(displayReply, "bot");
      history.push({ role: "assistant", content: data.reply });

      if (data.booking_created) {
        addMessage(t.booking, "system");
      }
    } catch {
      thinkingEl.remove();
      addMessage(t.error, "bot");
    } finally {
      setDisabled(false);
      input.focus();
    }
  }

  sendBtn.addEventListener("click", sendMessage);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });
})();
