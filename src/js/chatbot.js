/* Villa Lante — Chatbot JS (lazy loaded) */
(function () {
  const PROXY_URL = "/api/chat";
  let vlHistory = [];
  let vlOpen = false;

  window.toggleChat = function () {
    vlOpen = !vlOpen;
    const panel = document.getElementById('vl-chat-panel');
    if (panel) {
      panel.style.display = vlOpen ? 'flex' : 'none';
      if (vlOpen) {
        const inp = document.getElementById('vl-input');
        if (inp) inp.focus();
      }
    }
  };

  function vlAddMsg(text, type) {
    const box = document.getElementById('vl-chat-messages');
    if (!box) return;
    const d = document.createElement('div');
    d.className = 'vl-msg ' + (type === 'user' ? 'vl-user' : 'vl-bot');
    d.innerHTML = text.replace(/\n/g, '<br>');
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
  }

  function vlShowTyping(show) {
    const box = document.getElementById('vl-chat-messages');
    let t = document.getElementById('vl-typing-indicator');
    if (show && !t) {
      t = document.createElement('div');
      t.id = 'vl-typing-indicator';
      t.className = 'vl-typing';
      t.innerHTML = '<span></span><span></span><span></span>';
      box.appendChild(t);
      box.scrollTop = box.scrollHeight;
    } else if (!show && t) {
      t.remove();
    }
  }

  window.vlSendQuick = function (text) {
    const inp = document.getElementById('vl-input');
    if (inp) { inp.value = text; vlSend(); }
  };

  window.vlSend = async function () {
    const input = document.getElementById('vl-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    vlAddMsg(text, 'user');
    input.value = '';
    vlHistory.push({ role: 'user', content: text });

    const quick = document.getElementById('vl-chat-quick');
    if (quick) quick.style.display = 'none';

    vlShowTyping(true);
    const btn = document.getElementById('vl-send-btn');
    if (btn) btn.disabled = true;

    try {
      const resp = await fetch(PROXY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: vlHistory })
      });
      const data = await resp.json();
      vlShowTyping(false);

      let reply = '';
      if (data.content && data.content[0]) {
        reply = data.content[0].text;
      } else if (data.error) {
        reply = 'Mi dispiace, si è verificato un errore. Riprova tra poco.';
      } else {
        reply = 'Mi dispiace, non ho una risposta al momento.';
      }

      vlHistory.push({ role: 'assistant', content: reply });
      vlAddMsg(reply, 'bot');
    } catch (e) {
      vlShowTyping(false);
      vlAddMsg('Mi dispiace, si è verificato un errore di connessione. Riprova.', 'bot');
    }
    if (btn) btn.disabled = false;
  };

  // Inject chatbot CSS
  const style = document.createElement('style');
  style.textContent = `
    #vl-chat-toggle{position:fixed;bottom:24px;right:24px;width:56px;height:56px;border-radius:50%;background:linear-gradient(135deg,#2d5016,#4a7c2e);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 16px rgba(45,80,22,0.4);z-index:9999;transition:transform 0.2s;}
    #vl-chat-toggle:hover{transform:scale(1.08);}
    #vl-chat-panel{position:fixed;bottom:92px;right:24px;width:370px;max-height:520px;background:#fff;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,0.15);z-index:9999;display:flex;flex-direction:column;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;}
    #vl-chat-header{background:linear-gradient(135deg,#2d5016,#4a7c2e);color:#fff;padding:14px 16px;display:flex;align-items:center;gap:10px;}
    #vl-chat-messages{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;max-height:320px;min-height:200px;}
    .vl-msg{padding:10px 14px;border-radius:12px;font-size:13.5px;line-height:1.55;max-width:88%;animation:vlFade 0.25s ease;}
    .vl-bot{background:#f5f1ea;color:#2c2416;align-self:flex-start;border-bottom-left-radius:4px;}
    .vl-user{background:#2d5016;color:#fff;align-self:flex-end;border-bottom-right-radius:4px;}
    .vl-typing{background:#f5f1ea;align-self:flex-start;border-radius:12px;border-bottom-left-radius:4px;padding:10px 18px;display:flex;gap:4px;}
    .vl-typing span{width:5px;height:5px;background:#999;border-radius:50%;animation:vlBounce 1.2s infinite;}
    .vl-typing span:nth-child(2){animation-delay:0.2s;}
    .vl-typing span:nth-child(3){animation-delay:0.4s;}
    @keyframes vlBounce{0%,60%,100%{transform:translateY(0);}30%{transform:translateY(-5px);}}
    @keyframes vlFade{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:translateY(0);}}
    #vl-chat-quick{padding:4px 14px 8px;display:flex;flex-wrap:wrap;gap:5px;}
    #vl-chat-quick button{background:#f5f1ea;border:1px solid #e8e0d0;border-radius:16px;padding:5px 11px;font-size:11.5px;cursor:pointer;color:#2d5016;transition:all 0.2s;white-space:nowrap;}
    #vl-chat-quick button:hover{background:#2d5016;color:#fff;border-color:#2d5016;}
    #vl-chat-input{padding:10px 12px;border-top:1px solid #f0ece4;display:flex;gap:6px;}
    #vl-input{flex:1;border:1px solid #e8e0d0;border-radius:20px;padding:9px 14px;font-size:13.5px;outline:none;background:#faf6ef;}
    #vl-input:focus{border-color:#4a7c2e;}
    #vl-send-btn{width:36px;height:36px;border-radius:50%;background:#2d5016;color:#fff;border:none;cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;}
    #vl-send-btn:hover{background:#4a7c2e;}
    @media(max-width:480px){#vl-chat-panel{width:calc(100vw - 20px);right:10px;bottom:84px;max-height:70vh;}#vl-chat-toggle{bottom:84px;right:16px;}}
  `;
  document.head.appendChild(style);
})();
