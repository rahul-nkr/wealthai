/**
 * app.js — Main WealthAI application logic
 * Handles navigation, chat UI, and all interactions.
 */
'use strict';

/* ---- Tab Navigation ---- */
function showTab(name) {
  const tabs = ['dashboard', 'advisor', 'portfolio', 'insights'];
  tabs.forEach(t => {
    const section = document.getElementById(`tab-${t}`);
    const btn = document.getElementById(`nav-${t}`);
    if (!section || !btn) return;
    const active = t === name;
    section.hidden = !active;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-current', active ? 'page' : 'false');
  });

  // Re-render charts when switching to tabs with charts
  if (name === 'dashboard' || name === 'insights') {
    setTimeout(initCharts, 50);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---- Chat System ---- */

/**
 * addMessage — appends a message bubble to the chat box.
 * Uses textContent for all user/AI text (XSS-safe).
 * @param {'ai'|'user'} role
 * @param {string} text — plain text or simple markdown
 */
function addMessage(role, text) {
  const box = document.getElementById('chat-box');
  if (!box) return;

  const msg = document.createElement('div');
  msg.className = `msg ${role === 'ai' ? 'ai-msg' : 'user-msg'}`;

  const avatarEl = document.createElement('div');
  avatarEl.className = 'msg-avatar';
  avatarEl.setAttribute('aria-hidden', 'true');
  avatarEl.textContent = role === 'ai' ? '◈' : 'RS';

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  // Simple markdown-like rendering (bold only, no innerHTML with user input)
  const parts = text.split('\n');
  parts.forEach(line => {
    if (!line.trim()) return;
    const p = document.createElement('p');
    // Handle **bold** text safely
    if (line.includes('**')) {
      const segments = line.split('**');
      segments.forEach((seg, i) => {
        if (i % 2 === 1) {
          const strong = document.createElement('strong');
          strong.textContent = seg;
          p.appendChild(strong);
        } else {
          p.appendChild(document.createTextNode(seg));
        }
      });
    } else {
      p.textContent = line;
    }
    bubble.appendChild(p);
  });

  msg.appendChild(avatarEl);
  msg.appendChild(bubble);
  box.appendChild(msg);
  box.scrollTop = box.scrollHeight;
}

/**
 * addTypingIndicator — shows animated typing dots while AI "thinks".
 * @returns {HTMLElement} the indicator element (to remove later)
 */
function addTypingIndicator() {
  const box = document.getElementById('chat-box');
  const indicator = document.createElement('div');
  indicator.className = 'msg ai-msg';
  indicator.id = 'typing-indicator';
  indicator.setAttribute('aria-label', 'ARIA is typing');
  indicator.innerHTML = `
    <div class="msg-avatar" aria-hidden="true">◈</div>
    <div class="msg-bubble" style="padding:14px 18px;">
      <span class="typing-dot" aria-hidden="true"></span>
      <span class="typing-dot" aria-hidden="true"></span>
      <span class="typing-dot" aria-hidden="true"></span>
    </div>`;
  box.appendChild(indicator);
  box.scrollTop = box.scrollHeight;
  return indicator;
}

/**
 * handleChat — processes form submission from the chat input.
 */
function handleChat(event) {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  if (!input) return;

  const query = input.value.trim();
  if (!query || query.length < 2) return;

  // Validate length
  if (query.length > 300) {
    alert('Please keep your question under 300 characters.');
    return;
  }

  // Add user message
  addMessage('user', query);
  input.value = '';

  // Update avatar status
  const status = document.getElementById('avatar-status');
  if (status) status.textContent = 'Analysing your financial profile…';

  // Show typing indicator
  const indicator = addTypingIndicator();

  // Simulate AI thinking time (600-1400ms) then respond
  const delay = 600 + Math.random() * 800;
  setTimeout(() => {
    indicator.remove();
    const response = getAdvisorResponse(query);
    addMessage('ai', response);
    if (status) status.textContent = 'Ready to help you grow your wealth';
  }, delay);
}

/**
 * askQuestion — called from quick-prompt chips.
 * Pre-fills and submits a question.
 */
function askQuestion(question) {
  showTab('advisor');
  setTimeout(() => {
    const input = document.getElementById('chat-input');
    if (input) {
      input.value = question;
      handleChat(new Event('submit'));
    }
  }, 100);
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('chat-form');
  if (form) form.addEventListener('submit', handleChat);
});
