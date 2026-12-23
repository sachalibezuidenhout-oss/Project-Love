const envelope = document.getElementById('envelope');
const scene = document.getElementById('scene');
const toggleBtn = document.getElementById('toggle-btn');
const messageEl = document.getElementById('message');

// Paste your message between the backticks:
const customMessage = `Ek is baie bly dat ons deur elke probleem wat ons deesdae face deur kan maak saam en ek is baie dankbaar vir jou. Deur dik en dun sal ek by jou kant staan en ek sal nooit laat gaan van jou hand (of arm☺️) nie. Jy maak elke daggie saam jou baie beter en sit n smile op my gesig al voel ek nie gelukkig nie. Hierdie is n klein dankie vir jou vir alles wat jy al vir my gedoen het en alles wat ons gaan oorkom in die toekoms saam. Oh en ek is meer btw`;
if (messageEl) {
  messageEl.textContent = customMessage;
}

function toggleEnvelope() {
  if (!envelope || !toggleBtn) return;
  const isOpen = envelope.classList.toggle('open');
  toggleBtn.textContent = isOpen ? 'Close Envelope' : 'Open Envelope';
}

scene?.addEventListener('click', toggleEnvelope);
toggleBtn?.addEventListener('click', toggleEnvelope);