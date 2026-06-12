/* ============================================
   AgentOS — Workflow Builder Logic
   ============================================ */

'use strict';

/* ---- Mock Workflow Templates ---- */
const WORKFLOW_TEMPLATES = [
  {
    id:'wf1', name:'Customer Onboarding', status:'active', executions:2847, lastRun:'2 mins ago',
    nodes:['Trigger','Qualify Lead','Send Welcome','Human Review','WhatsApp Message'],
  },
  {
    id:'wf2', name:'Lead Qualification', status:'active', executions:1523, lastRun:'5 mins ago',
    nodes:['WhatsApp Trigger','Extract Intent','Score Lead','CRM Update','Notify Sales'],
  },
  {
    id:'wf3', name:'Invoice Generation', status:'paused', executions:891, lastRun:'1 hr ago',
    nodes:['Form Submit','Validate Data','Generate PDF','Send Email','Log to Sheets'],
  },
  {
    id:'wf4', name:'Email Campaign', status:'active', executions:412, lastRun:'30 mins ago',
    nodes:['Segment Audience','Draft Email','A/B Test','Schedule Send','Track Opens'],
  },
];

/* ---- Node Color Map ---- */
const NODE_STYLES = {
  trigger:  { bg:'rgba(6,182,212,.1)',   border:'rgba(6,182,212,.4)',   icon:'⚡' },
  ai:       { bg:'rgba(99,102,241,.1)',  border:'rgba(99,102,241,.4)',  icon:'🤖' },
  approval: { bg:'rgba(245,158,11,.1)',  border:'rgba(245,158,11,.4)',  icon:'👤' },
  action:   { bg:'rgba(16,185,129,.1)',  border:'rgba(16,185,129,.4)',  icon:'✅' },
  condition:{ bg:'rgba(236,72,153,.1)',  border:'rgba(236,72,153,.4)',  icon:'🔀' },
  delay:    { bg:'rgba(148,163,184,.1)', border:'rgba(148,163,184,.4)', icon:'⏱️' },
};

/* ---- Canvas State ---- */
const state = {
  nodes: [],
  connections: [],
  selectedNode: null,
  nextId: 1,
  isDragging: false,
  dragOffset: { x:0, y:0 },
  pan: { x:0, y:0 },
  scale: 1,
};

/* ---- Add Node to Canvas ---- */
function addNode(type, label, x, y) {
  const style = NODE_STYLES[type] || NODE_STYLES.ai;
  const id = `node-${state.nextId++}`;
  const node = {
    id, type, label, x: x || 100 + state.nodes.length * 180, y: y || 100,
    width:160, height:90,
  };
  state.nodes.push(node);
  renderNode(node, style);
  return node;
}

/* ---- Render Node DOM Element ---- */
function renderNode(node, style) {
  const canvas = document.querySelector('.wf-canvas-inner');
  if (!canvas) return;

  const el = document.createElement('div');
  el.className = `wf-canvas-node ${node.type}`;
  el.id = node.id;
  el.style.cssText = `
    position:absolute;
    left:${node.x}px;
    top:${node.y}px;
    width:${node.width}px;
    background:${style.bg};
    border-color:${style.border};
  `;
  el.innerHTML = `
    <div class="wf-node-icon-lg">${style.icon}</div>
    <div class="wf-node-label">${node.label}</div>
    <div class="wf-node-sub">${capitalizeFirst(node.type)}</div>
    <button class="node-delete-btn" onclick="deleteNode('${node.id}')">✕</button>
  `;
  el.addEventListener('mousedown', (e) => startDrag(e, node, el));
  el.addEventListener('click', () => selectNode(node, el));
  canvas.appendChild(el);
  el.classList.add('anim-scale-in');
}

function capitalizeFirst(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* ---- Drag ---- */
function startDrag(e, node, el) {
  if (e.target.classList.contains('node-delete-btn')) return;
  state.isDragging = true;
  const rect = el.getBoundingClientRect();
  state.dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  selectNode(node, el);

  function onMove(ev) {
    if (!state.isDragging) return;
    const canvas = document.querySelector('.wf-canvas-inner');
    const cr = canvas.parentElement.getBoundingClientRect();
    node.x = ev.clientX - cr.left - state.dragOffset.x;
    node.y = ev.clientY - cr.top  - state.dragOffset.y;
    el.style.left = node.x + 'px';
    el.style.top  = node.y + 'px';
    renderConnections();
  }
  function onUp() {
    state.isDragging = false;
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
  }
  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
  e.preventDefault();
}

/* ---- Select Node ---- */
function selectNode(node, el) {
  document.querySelectorAll('.wf-canvas-node').forEach(n => n.classList.remove('selected'));
  el.classList.add('selected');
  state.selectedNode = node;
  updatePropertiesPanel(node);
}

function updatePropertiesPanel(node) {
  const panel = document.querySelector('.wf-properties');
  if (!panel) return;
  panel.querySelector('[data-prop="name"]') && (panel.querySelector('[data-prop="name"]').value = node.label);
  panel.querySelector('[data-prop="type"]') && (panel.querySelector('[data-prop="type"]').value = node.type);
}

/* ---- Delete Node ---- */
function deleteNode(id) {
  state.nodes = state.nodes.filter(n => n.id !== id);
  state.connections = state.connections.filter(c => c.from !== id && c.to !== id);
  document.getElementById(id)?.remove();
  renderConnections();
  if (window.showToast) showToast('info', 'Node Removed', 'Node deleted from workflow.');
}
window.deleteNode = deleteNode;

/* ---- SVG Connections ---- */
function renderConnections() {
  const svg = document.querySelector('.wf-canvas-svg');
  if (!svg) return;
  svg.innerHTML = '';

  // Auto-connect nodes in order
  for (let i=0; i<state.nodes.length-1; i++) {
    const a = state.nodes[i], b = state.nodes[i+1];
    drawConnection(svg, a, b);
  }
}

function drawConnection(svg, from, to) {
  const x1 = from.x + from.width, y1 = from.y + from.height/2;
  const x2 = to.x,                y2 = to.y + to.height/2;
  const mx = (x1+x2)/2;

  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  const d = `M ${x1} ${y1} C ${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  path.setAttribute('d', d);
  path.setAttribute('stroke','rgba(99,102,241,.5)');
  path.setAttribute('stroke-width','2');
  path.setAttribute('fill','none');
  path.setAttribute('stroke-dasharray','6 4');
  svg.appendChild(path);

  // Arrowhead
  const arrow = document.createElementNS('http://www.w3.org/2000/svg','polygon');
  arrow.setAttribute('points',`${x2},${y2} ${x2-8},${y2-5} ${x2-8},${y2+5}`);
  arrow.setAttribute('fill','rgba(99,102,241,.7)');
  svg.appendChild(arrow);
}

/* ---- Palette Drag & Drop ---- */
function initPaletteDrag() {
  const canvas = document.querySelector('.wf-canvas');
  if (!canvas) return;

  document.querySelectorAll('.wf-palette-node').forEach(pal => {
    pal.setAttribute('draggable','true');
    pal.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('node-type', pal.dataset.type);
      e.dataTransfer.setData('node-label', pal.dataset.label);
    });
  });

  canvas.addEventListener('dragover', e => e.preventDefault());
  canvas.addEventListener('drop', (e) => {
    e.preventDefault();
    const type  = e.dataTransfer.getData('node-type');
    const label = e.dataTransfer.getData('node-label');
    if (!type) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - 80;
    const y = e.clientY - rect.top  - 45;
    addNode(type, label, x, y);
    renderConnections();
  });
}

/* ---- Workflow List Rendering ---- */
function renderWorkflowList() {
  const container = document.querySelector('.workflow-list');
  if (!container) return;

  container.innerHTML = WORKFLOW_TEMPLATES.map(wf => `
    <div class="wf-list-item dash-card" data-id="${wf.id}">
      <div class="dash-card-header">
        <div>
          <div class="dash-card-title">${wf.name}</div>
          <div class="dash-card-sub">${wf.nodes.length} nodes · Last run ${wf.lastRun}</div>
        </div>
        <div class="flex gap-2 items-center">
          <span class="badge ${wf.status==='active'?'badge-green':'badge-yellow'}">
            ${wf.status==='active'?'Active':'Paused'}
          </span>
          <button class="btn btn-sm btn-secondary" onclick="openWorkflow('${wf.id}')">Edit</button>
          <button class="btn btn-sm btn-ghost">Run</button>
        </div>
      </div>
      <div class="wf-node-chain">
        ${wf.nodes.map((n,i) => `
          <div class="wf-chain-node">
            <div class="wf-chain-label">${n}</div>
          </div>
          ${i < wf.nodes.length-1 ? '<div class="wf-chain-arrow">→</div>' : ''}
        `).join('')}
      </div>
      <div class="flex gap-4 mt-4">
        <div class="agent-metric">
          <div class="agent-metric-val">${wf.executions.toLocaleString()}</div>
          <div class="agent-metric-lbl">Executions</div>
        </div>
        <div class="agent-metric">
          <div class="agent-metric-val text-green">98.4%</div>
          <div class="agent-metric-lbl">Success Rate</div>
        </div>
        <div class="agent-metric">
          <div class="agent-metric-val">1.2s</div>
          <div class="agent-metric-lbl">Avg Time</div>
        </div>
      </div>
    </div>
  `).join('');
}

function openWorkflow(id) {
  window.location.href = `workflows.html?wf=${id}`;
}
window.openWorkflow = openWorkflow;

/* ---- Workflow Builder Init ---- */
function initBuilder() {
  const canvas = document.querySelector('.wf-canvas-inner');
  if (!canvas) return;

  // Load default workflow
  addNode('trigger',  'Customer Message',  30,  100);
  addNode('ai',       'Sales Agent',       230, 100);
  addNode('approval', 'Human Approval',    430, 100);
  addNode('action',   'WhatsApp Response', 630, 100);

  renderConnections();
  initPaletteDrag();
  initToolbar();
  initProperties();
}

/* ---- Toolbar ---- */
function initToolbar() {
  const clearBtn = document.querySelector('[data-action="clear"]');
  const runBtn   = document.querySelector('[data-action="run"]');
  const saveBtn  = document.querySelector('[data-action="save"]');
  const zoomIn   = document.querySelector('[data-action="zoom-in"]');
  const zoomOut  = document.querySelector('[data-action="zoom-out"]');
  const autoArr  = document.querySelector('[data-action="auto-arrange"]');

  clearBtn?.addEventListener('click', () => {
    if (!confirm('Clear all nodes?')) return;
    state.nodes = []; state.connections = []; state.nextId = 1;
    document.querySelectorAll('.wf-canvas-node').forEach(n=>n.remove());
    renderConnections();
  });

  runBtn?.addEventListener('click', () => {
    if (!state.nodes.length) { showToast('warning','No Nodes','Add nodes before running.'); return; }
    runBtn.innerHTML = '<span class="spinner spinner-sm"></span> Running...';
    runBtn.disabled = true;
    simulateRun().then(() => {
      runBtn.textContent = '▶ Run';
      runBtn.disabled = false;
    });
  });

  saveBtn?.addEventListener('click', () => {
    showToast('success','Workflow Saved','Your workflow has been saved successfully.');
  });

  zoomIn?.addEventListener('click',  () => applyZoom(.1));
  zoomOut?.addEventListener('click', () => applyZoom(-.1));
  autoArr?.addEventListener('click', autoArrange);
}

function applyZoom(delta) {
  const inner = document.querySelector('.wf-canvas-inner');
  if (!inner) return;
  state.scale = Math.min(Math.max(state.scale + delta, .4), 2);
  inner.style.transform = `scale(${state.scale})`;
  inner.style.transformOrigin = '0 0';
}

function autoArrange() {
  state.nodes.forEach((node, i) => {
    node.x = 30 + i * 200;
    node.y = 120;
    const el = document.getElementById(node.id);
    if (el) { el.style.left = node.x+'px'; el.style.top = node.y+'px'; }
  });
  renderConnections();
  showToast('info','Auto Arranged','Nodes have been arranged.');
}

async function simulateRun() {
  const nodes = document.querySelectorAll('.wf-canvas-node');
  for (const node of nodes) {
    node.classList.add('node-active');
    await delay(600);
    node.classList.remove('node-active');
    node.style.borderColor = 'rgba(16,185,129,.6)';
  }
  showToast('success','Run Complete','Workflow executed successfully (simulation).');
}

function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

/* ---- Properties Panel ---- */
function initProperties() {
  const nameInput = document.querySelector('[data-prop="name"]');
  const typeSelect = document.querySelector('[data-prop="type"]');

  nameInput?.addEventListener('change', function() {
    if (!state.selectedNode) return;
    state.selectedNode.label = this.value;
    const el = document.getElementById(state.selectedNode.id);
    if (el) el.querySelector('.wf-node-label').textContent = this.value;
  });

  typeSelect?.addEventListener('change', function() {
    if (!state.selectedNode) return;
    state.selectedNode.type = this.value;
    const style = NODE_STYLES[this.value] || NODE_STYLES.ai;
    const el = document.getElementById(state.selectedNode.id);
    if (el) {
      el.style.background = style.bg;
      el.style.borderColor = style.border;
      el.querySelector('.wf-node-icon-lg').textContent = style.icon;
      el.querySelector('.wf-node-sub').textContent = capitalizeFirst(this.value);
    }
  });
}

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  initBuilder();
  renderWorkflowList();
});
