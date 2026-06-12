/* ============================================
   AgentOS — Main Application Logic
   ============================================ */

'use strict';

/* ---- Sidebar Toggle ---- */
function initSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const toggleBtn = document.querySelector('.sidebar-toggle');
  const mobileToggle = document.querySelector('.mobile-menu-btn');
  if (!sidebar) return;

  const COLLAPSED_KEY = 'sidebar-collapsed';
  if (localStorage.getItem(COLLAPSED_KEY) === '1') sidebar.classList.add('collapsed');

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      localStorage.setItem(COLLAPSED_KEY, sidebar.classList.contains('collapsed') ? '1' : '0');
      updateToggleIcon();
    });
  }
  if (mobileToggle) {
    mobileToggle.addEventListener('click', () => sidebar.classList.toggle('mobile-open'));
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
      }
    });
  }
  function updateToggleIcon() {
    if (!toggleBtn) return;
    const ico = toggleBtn.querySelector('svg use, svg path');
    // Icon updates handled by CSS class
  }
}

/* ---- Active Nav Link ---- */
function setActiveNav() {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item').forEach(item => {
    const href = item.getAttribute('href') || '';
    if (href === page || (page === '' && href === 'index.html')) {
      item.classList.add('active');
    }
  });
}

/* ---- User Menu Dropdown ---- */
function initUserMenu() {
  const trigger = document.querySelector('.user-menu-trigger');
  const menu = document.querySelector('.user-menu .dropdown-menu');
  if (!trigger || !menu) return;
  const userMenu = trigger.closest('.user-menu');

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    menu.classList.toggle('visible');
    userMenu.classList.toggle('open');
  });
  document.addEventListener('click', () => {
    menu.classList.remove('visible');
    userMenu.classList.remove('open');
  });
}

/* ---- Notification Panel ---- */
function initNotifications() {
  const btn = document.querySelector('.notif-btn');
  const panel = document.querySelector('.notif-panel');
  if (!btn || !panel) return;

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('visible');
  });
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && !btn.contains(e.target)) {
      panel.classList.remove('visible');
    }
  });
}

/* ---- Search Filtering (Marketplace) ---- */
function initSearch() {
  const searchInput = document.querySelector('#marketplace-search');
  const cards = document.querySelectorAll('.mp-card');
  if (!searchInput || !cards.length) return;

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase().trim();
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = !q || text.includes(q) ? '' : 'none';
    });
  });
}

/* ---- Filter Tabs ---- */
function initFilterTabs() {
  document.querySelectorAll('.filter-tabs').forEach(group => {
    const tabs = group.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        filterCards(tab.dataset.filter);
      });
    });
  });
}
function filterCards(filter) {
  const cards = document.querySelectorAll('.mp-card[data-category]');
  if (!cards.length) return;
  cards.forEach(card => {
    const show = !filter || filter === 'all' || card.dataset.category === filter;
    card.style.display = show ? '' : 'none';
  });
}

/* ---- Toggle Switches ---- */
function initToggles() {
  document.querySelectorAll('.toggle-input').forEach(input => {
    input.addEventListener('change', function() {
      const label = this.closest('.toggle')?.querySelector('.toggle-label');
      if (label) {
        label.textContent = this.checked
          ? (label.dataset.on || 'Enabled')
          : (label.dataset.off || 'Disabled');
      }
      if (this.id === 'darkmode-toggle') toggleDarkMode(this.checked);
    });
  });
}

/* ---- Dark Mode (already dark, light mode toggle) ---- */
function toggleDarkMode(isDark) {
  document.documentElement.classList.toggle('light-mode', !isDark);
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
}
function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved === 'light') {
    document.documentElement.classList.add('light-mode');
    const toggle = document.getElementById('darkmode-toggle');
    if (toggle) toggle.checked = false;
  }
}

/* ---- Settings Nav ---- */
function initSettingsNav() {
  const items = document.querySelectorAll('.settings-nav-item');
  const panels = document.querySelectorAll('.settings-panel');
  if (!items.length) return;

  items.forEach(item => {
    item.addEventListener('click', () => {
      items.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const target = item.dataset.panel;
      panels.forEach(p => p.classList.toggle('active', p.id === target));
    });
  });
}

/* ---- Install Button ---- */
function initInstallButtons() {
  document.querySelectorAll('.btn-install').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (this.classList.contains('installed')) return;
      const original = this.textContent;
      this.innerHTML = '<span class="spinner spinner-sm"></span> Installing...';
      this.disabled = true;
      setTimeout(() => {
        this.textContent = '✓ Installed';
        this.classList.add('installed', 'btn-success');
        this.classList.remove('btn-primary');
        this.disabled = false;
        this.closest('.mp-card')?.classList.add('mp-card-installed');
        showToast('success', 'Agent Installed', 'Agent is now active in your workspace.');
      }, 1800);
    });
  });
}

/* ---- Agent Enable/Disable Toggle ---- */
function initAgentToggles() {
  document.querySelectorAll('.agent-toggle').forEach(toggle => {
    toggle.addEventListener('change', function() {
      const card = this.closest('.inst-card');
      const dot  = card?.querySelector('.status-dot');
      const lbl  = card?.querySelector('.status-text');
      if (this.checked) {
        dot?.classList.replace('status-idle','status-online');
        if (lbl) lbl.textContent = 'Running';
        showToast('success', 'Agent Enabled', 'Agent is now running.');
      } else {
        dot?.classList.replace('status-online','status-idle');
        if (lbl) lbl.textContent = 'Paused';
        showToast('info', 'Agent Paused', 'Agent has been paused.');
      }
    });
  });
}

/* ---- API Key Copy ---- */
function initApiKeyCopy() {
  document.querySelectorAll('.copy-key-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const keyEl = this.closest('.api-key-row')?.querySelector('.api-key-val');
      if (!keyEl) return;
      navigator.clipboard.writeText(keyEl.textContent.replace(/•/g,'').trim()).then(() => {
        const orig = this.textContent;
        this.textContent = 'Copied!';
        setTimeout(() => this.textContent = orig, 1800);
      });
    });
  });
}

/* ---- Regenerate API Key ---- */
function initApiKeyRegen() {
  document.querySelectorAll('.regen-key-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const keyEl = this.closest('.api-key-row')?.querySelector('.api-key-val');
      if (!keyEl) return;
      const newKey = 'aeos_' + Array.from({length:32}, () => Math.random().toString(36)[2]).join('');
      keyEl.textContent = newKey;
      showToast('info', 'API Key Regenerated', 'Old key is now invalid.');
    });
  });
}

/* ---- Toast System ---- */
let toastContainer;
function getToastContainer() {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
}
function showToast(type, title, message, duration=3500) {
  const icons = { success:'✅', error:'❌', info:'ℹ️', warning:'⚠️' };
  const container = getToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]||'🔔'}</span>
    <div class="toast-body">
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-msg">${message}</div>` : ''}
    </div>
    <button class="toast-close" onclick="this.parentElement.remove()">✕</button>`;
  container.appendChild(toast);
  setTimeout(() => { toast.classList.add('toast-exit'); setTimeout(() => toast.remove(), 300); }, duration);
}
window.showToast = showToast;

/* ---- Scroll Reveal ---- */
function initReveal() {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    });
  }, { threshold:.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ---- Animated Counter ---- */
function animateCounters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const duration = 1600;
    const isDecimal = String(target).includes('.');
    const decimals = isDecimal ? (String(target).split('.')[1]?.length || 1) : 0;
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;
      el.textContent = prefix + (isDecimal ? value.toFixed(decimals) : Math.floor(value).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { requestAnimationFrame(step); obs.disconnect(); }
    }, { threshold:.5 });
    obs.observe(el);
  });
}

/* ---- Live Log Simulator ---- */
function initLiveLog() {
  const logEl = document.querySelector('.live-log');
  if (!logEl) return;
  const logs = [
    ['INFO', 'success', 'WhatsApp Agent', 'Received incoming message from +91-98765-XXXXX'],
    ['EXEC', 'info', 'Sales Agent', 'Processing lead qualification → <span>Score: 87/100</span>'],
    ['INFO', 'info', 'Workflow Engine', 'Triggering workflow: <span>Customer Onboarding v2</span>'],
    ['OK', 'success', 'Invoice Agent', 'Generated GST invoice #INV-2025-04821'],
    ['WARN', 'warn', 'Rate Limiter', 'API quota at <span>78%</span> — consider upgrading'],
    ['EXEC', 'info', 'Marketing Agent', 'Scheduling email campaign for <span>2,847 contacts</span>'],
    ['INFO', 'success', 'YouTube Agent', 'Video published: <span>AgentOS Demo 2025</span>'],
    ['OK', 'success', 'Approval Node', 'Human approval received — continuing workflow'],
    ['EXEC', 'info', 'Data Agent', 'Syncing CRM records: <span>1,203 updated</span>'],
    ['INFO', 'info', 'Auth Guard', 'Token refreshed for user <span>admin@acme.io</span>'],
  ];
  let i = 0;
  function addLog() {
    const [level, type, agent, msg] = logs[i % logs.length];
    i++;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}:${String(now.getSeconds()).padStart(2,'0')}`;
    const line = document.createElement('div');
    line.className = 'log-line';
    line.innerHTML = `<span class="log-time">${time}</span><span class="log-level-${type}">[${level}]</span><span class="log-msg"> [${agent}] ${msg}</span>`;
    logEl.appendChild(line);
    logEl.scrollTop = logEl.scrollHeight;
    if (logEl.children.length > 60) logEl.removeChild(logEl.firstChild);
  }
  for (let j=0; j<6; j++) addLog();
  setInterval(addLog, 2200);
}

/* ---- Reasoning Console ---- */
function initReasoningConsole() {
  const el = document.querySelector('.reasoning-console');
  if (!el) return;
  const steps = [
    { icon:'🧠', text:'Analyzing customer message: intent classification running...' },
    { icon:'📊', text:'Retrieving CRM context: last 5 interactions loaded' },
    { icon:'💡', text:'Generating response strategy: 3 options evaluated' },
    { icon:'✅', text:'Selected strategy: personalized follow-up with discount offer' },
    { icon:'🚀', text:'Executing response via WhatsApp API — delivered' },
    { icon:'📈', text:'Updating lead score: 72 → 87 based on engagement signal' },
  ];
  let idx = 0;
  function addStep() {
    if (idx >= steps.length) { idx = 0; el.innerHTML = ''; }
    const step = steps[idx++];
    const div = document.createElement('div');
    div.className = 'reasoning-step anim-slide-up';
    div.innerHTML = `<span>${step.icon}</span><span>${step.text}</span>`;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
  }
  for (let j=0; j<3; j++) addStep();
  setInterval(addStep, 2800);
}

/* ---- Running Workflows Ticker ---- */
function initWorkflowStatus() {
  const wfStatus = document.querySelector('.wf-running-status');
  if (!wfStatus) return;
  const items = [
    'Customer Onboarding · Step 3/5',
    'Lead Qualification · Active',
    'Invoice Generation · Queued',
    'Email Campaign · Sending',
    'YouTube Upload · Processing',
  ];
  let n = 0;
  setInterval(() => {
    wfStatus.textContent = items[n % items.length];
    n++;
  }, 2500);
}

/* ---- Progress Bar Animation ---- */
function initProgressBars() {
  document.querySelectorAll('.progress-fill[data-width]').forEach(bar => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        bar.style.width = bar.dataset.width;
        obs.disconnect();
      }
    }, { threshold:.3 });
    obs.observe(bar);
  });
}

/* ---- Workflow Canvas Basic Interaction ---- */
function initWorkflowCanvas() {
  const canvas = document.querySelector('.wf-canvas');
  if (!canvas) return;
  const nodes = canvas.querySelectorAll('.wf-canvas-node');
  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('selected'));
      node.classList.add('selected');
      const props = document.querySelector('.wf-properties');
      if (props) {
        props.querySelector('.wf-prop-name').textContent = node.querySelector('.wf-node-label')?.textContent || '';
      }
    });
  });

  // Palette drag-to-add
  document.querySelectorAll('.wf-palette-node').forEach(palNode => {
    palNode.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', palNode.dataset.type);
    });
  });
  canvas.addEventListener('dragover', e => e.preventDefault());
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('text/plain');
    showToast('info', 'Node Added', `Added ${type} node to workflow.`);
  });
}

/* ---- Modal System ---- */
function initModals() {
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => openModal(trigger.dataset.modal));
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.modal-overlay')?.remove() || closeAllModals());
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });
}
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.style.display = 'flex'; setTimeout(() => el.classList.add('visible'), 10); }
}
function closeAllModals() {
  document.querySelectorAll('.modal-overlay.visible').forEach(m => {
    m.classList.remove('visible');
    setTimeout(() => m.style.display = 'none', 250);
  });
}

/* ---- Tab switching (generic) ---- */
function initTabs() {
  document.querySelectorAll('[data-tab-group]').forEach(group => {
    const groupName = group.dataset.tabGroup;
    const trigger = group;
    trigger.addEventListener('click', () => {
      const tabName = trigger.dataset.tab;
      document.querySelectorAll(`[data-tab-group="${groupName}"]`).forEach(t => t.classList.remove('active'));
      trigger.classList.add('active');
      document.querySelectorAll(`[data-tab-panel="${groupName}"]`).forEach(p => {
        p.classList.toggle('active', p.dataset.tabContent === tabName);
      });
    });
  });
}

/* ---- Init All ---- */
document.addEventListener('DOMContentLoaded', () => {
  initSidebar();
  setActiveNav();
  initUserMenu();
  initNotifications();
  initSearch();
  initFilterTabs();
  initToggles();
  initTheme();
  initSettingsNav();
  initInstallButtons();
  initAgentToggles();
  initApiKeyCopy();
  initApiKeyRegen();
  initReveal();
  animateCounters();
  initLiveLog();
  initReasoningConsole();
  initWorkflowStatus();
  initProgressBars();
  initWorkflowCanvas();
  initModals();
  initTabs();
});
