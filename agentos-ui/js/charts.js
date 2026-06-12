/* ============================================
   AgentOS — Chart.js Configurations
   ============================================ */

'use strict';

const COLORS = {
  primary:   '#6366f1',
  secondary: '#8b5cf6',
  cyan:      '#06b6d4',
  green:     '#10b981',
  yellow:    '#f59e0b',
  red:       '#ef4444',
  pink:      '#ec4899',
  orange:    '#f97316',
  gridLine:  'rgba(255,255,255,0.05)',
  text:      '#64748b',
};

function rgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

Chart.defaults.color = COLORS.text;
Chart.defaults.font.family = "'Inter', -apple-system, sans-serif";
Chart.defaults.font.size = 12;

function baseOptions(overrides={}) {
  return {
    responsive:true, maintainAspectRatio:false,
    plugins:{ legend:{ display:false }, tooltip:{
      backgroundColor:'#1c2030', borderColor:'rgba(255,255,255,.08)', borderWidth:1,
      padding:12, cornerRadius:10, titleColor:'#f1f5f9', bodyColor:'#94a3b8',
      titleFont:{ size:13, weight:'700' }, bodyFont:{ size:12 },
    }},
    ...overrides,
  };
}

function makeGradient(ctx, color, fromAlpha=.35, toAlpha=.0) {
  const g = ctx.createLinearGradient(0,0,0,ctx.canvas.height);
  g.addColorStop(0, rgba(color, fromAlpha));
  g.addColorStop(1, rgba(color, toAlpha));
  return g;
}

/* ---- AI Usage Line Chart ---- */
function initUsageChart() {
  const canvas = document.getElementById('usageChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const data1  = [42,58,71,63,88,95,79,108,132,119,145,167];
  const data2  = [18,28,35,41,52,60,55,74,89,96,112,130];

  const grad1 = makeGradient(ctx, COLORS.primary, .4, 0);
  const grad2 = makeGradient(ctx, COLORS.cyan, .3, 0);

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets:[
        { label:'API Calls (K)', data:data1, borderColor:COLORS.primary, backgroundColor:grad1,
          borderWidth:2, fill:true, tension:.45, pointRadius:0, pointHoverRadius:5,
          pointBackgroundColor:COLORS.primary },
        { label:'Tokens Used (M)', data:data2, borderColor:COLORS.cyan, backgroundColor:grad2,
          borderWidth:2, fill:true, tension:.45, pointRadius:0, pointHoverRadius:5,
          pointBackgroundColor:COLORS.cyan },
      ],
    },
    options: baseOptions({
      plugins:{ legend:{ display:true, position:'top', align:'end', labels:{ color:COLORS.text, boxWidth:10, usePointStyle:true, pointStyleWidth:10 }},
        tooltip:{ ...baseOptions().plugins.tooltip, mode:'index', intersect:false }},
      scales:{
        x:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text } },
        y:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text }, beginAtZero:true },
      },
      interaction:{ mode:'index', intersect:false },
    }),
  });
}

/* ---- Revenue Bar Chart ---- */
function initRevenueChart() {
  const canvas = document.getElementById('revenueChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const data   = [18000,22000,19500,28000,31000,27500,35000,41000,38500,47000,52000,61000];

  const grad = makeGradient(ctx, COLORS.secondary, .9, .4);

  new Chart(ctx, {
    type:'bar',
    data:{
      labels,
      datasets:[{ label:'Revenue (₹)', data, backgroundColor:grad, borderRadius:6, borderSkipped:false }],
    },
    options: baseOptions({
      scales:{
        x:{ grid:{ display:false }, ticks:{ color:COLORS.text } },
        y:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text, callback: v => '₹'+v.toLocaleString() }, beginAtZero:true },
      },
    }),
  });
}

/* ---- Agent Performance Donut ---- */
function initAgentDonut() {
  const canvas = document.getElementById('agentDonut');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'doughnut',
    data:{
      labels:['WhatsApp Agent','Marketing Agent','Invoice Agent','YouTube Agent','Data Agent'],
      datasets:[{
        data:[35,22,18,15,10],
        backgroundColor:[COLORS.primary,COLORS.cyan,COLORS.green,COLORS.yellow,COLORS.pink],
        borderColor:'transparent', borderWidth:3, hoverOffset:8,
      }],
    },
    options: baseOptions({
      cutout:'72%',
      plugins:{
        legend:{ display:true, position:'right', labels:{ color:'#94a3b8', boxWidth:10, usePointStyle:true, padding:14 }},
        tooltip:{ ...baseOptions().plugins.tooltip },
      },
    }),
  });
}

/* ---- Workflow Executions Area Chart ---- */
function initWorkflowChart() {
  const canvas = document.getElementById('workflowChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const labels = Array.from({length:30}, (_,i) => {
    const d = new Date(); d.setDate(d.getDate()-29+i);
    return d.toLocaleDateString('en-IN',{month:'short',day:'numeric'});
  });
  const data = labels.map(() => Math.floor(Math.random()*400)+100);

  const grad = makeGradient(ctx, COLORS.green, .4, 0);

  new Chart(ctx, {
    type:'line',
    data:{
      labels,
      datasets:[{ label:'Executions', data, borderColor:COLORS.green, backgroundColor:grad,
        borderWidth:2, fill:true, tension:.4, pointRadius:0, pointHoverRadius:4 }],
    },
    options: baseOptions({
      scales:{
        x:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text, maxTicksLimit:10 } },
        y:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text }, beginAtZero:true },
      },
    }),
  });
}

/* ---- Mini Sparkline for Dashboard ---- */
function initMiniCharts() {
  const miniDefs = [
    { id:'miniChart1', color:COLORS.primary, data:[12,18,15,22,28,24,31,27,35,41] },
    { id:'miniChart2', color:COLORS.cyan, data:[5,9,7,12,10,16,14,19,22,18] },
    { id:'miniChart3', color:COLORS.green, data:[200,350,290,420,380,510,470,590,620,710] },
    { id:'miniChart4', color:COLORS.yellow, data:[80,72,88,76,94,89,96,91,98,95] },
  ];
  miniDefs.forEach(({ id, color, data }) => {
    const canvas = document.getElementById(id);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const grad = makeGradient(ctx, color, .3, 0);
    new Chart(ctx, {
      type:'line',
      data:{
        labels:data.map((_,i)=>i),
        datasets:[{ data, borderColor:color, backgroundColor:grad, borderWidth:1.5, fill:true, tension:.4, pointRadius:0 }],
      },
      options:{ ...baseOptions(), scales:{ x:{display:false}, y:{display:false} }, elements:{ line:{} } },
    });
  });
}

/* ---- Token Consumption Horizontal Bar ---- */
function initTokenChart() {
  const canvas = document.getElementById('tokenChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'bar',
    data:{
      labels:['WhatsApp Agent','Marketing AI','Invoice Agent','YouTube Agent','Data Processor','Customer Support'],
      datasets:[{
        data:[2.8,2.1,1.6,1.2,0.9,0.6],
        backgroundColor:[
          rgba(COLORS.primary,.8), rgba(COLORS.cyan,.8), rgba(COLORS.green,.8),
          rgba(COLORS.yellow,.8), rgba(COLORS.pink,.8), rgba(COLORS.orange,.8),
        ],
        borderRadius:5, borderSkipped:false,
      }],
    },
    options: baseOptions({
      indexAxis:'y',
      scales:{
        x:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text, callback:v=>v+'M' }, beginAtZero:true },
        y:{ grid:{ display:false }, ticks:{ color:'#94a3b8' } },
      },
    }),
  });
}

/* ---- Agent Activity Radar ---- */
function initRadarChart() {
  const canvas = document.getElementById('radarChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type:'radar',
    data:{
      labels:['Speed','Accuracy','Uptime','Coverage','Efficiency','ROI'],
      datasets:[
        { label:'WhatsApp Agent', data:[88,92,99,75,85,94], borderColor:COLORS.primary, backgroundColor:rgba(COLORS.primary,.15), borderWidth:2, pointBackgroundColor:COLORS.primary, pointRadius:4 },
        { label:'Marketing Agent', data:[72,85,97,90,78,88], borderColor:COLORS.cyan, backgroundColor:rgba(COLORS.cyan,.1), borderWidth:2, pointBackgroundColor:COLORS.cyan, pointRadius:4 },
      ],
    },
    options: baseOptions({
      plugins:{ legend:{ display:true, position:'bottom', labels:{ color:'#94a3b8', boxWidth:10, usePointStyle:true }}},
      scales:{ r:{
        grid:{ color:COLORS.gridLine }, angleLines:{ color:COLORS.gridLine },
        ticks:{ display:false }, pointLabels:{ color:'#94a3b8', font:{ size:11 } },
      }},
    }),
  });
}

/* ---- Billing Usage Gauge (Custom Doughnut) ---- */
function initUsageGauge() {
  const canvas = document.getElementById('usageGauge');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const used = 78; // percentage
  new Chart(ctx, {
    type:'doughnut',
    data:{
      datasets:[{
        data:[used, 100-used],
        backgroundColor:[COLORS.primary, rgba(COLORS.primary,.08)],
        borderColor:'transparent', borderWidth:0,
      }],
    },
    options: baseOptions({
      cutout:'82%', circumference:240, rotation:-120,
      plugins:{ legend:{ display:false }, tooltip:{ enabled:false } },
    }),
  });
}

/* ---- Dashboard Main Chart ---- */
function initDashChart() {
  const canvas = document.getElementById('dashChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const now = new Date();
  const labels = Array.from({length:7}, (_,i) => {
    const d = new Date(now); d.setDate(d.getDate()-6+i);
    return d.toLocaleDateString('en-IN',{weekday:'short'});
  });
  const grad1 = makeGradient(ctx, COLORS.primary, .35, 0);
  const grad2 = makeGradient(ctx, COLORS.green, .25, 0);
  new Chart(ctx, {
    type:'bar',
    data:{
      labels,
      datasets:[
        { label:'Workflows', data:[48,62,55,78,91,84,103], backgroundColor:rgba(COLORS.primary,.75), borderRadius:6, borderSkipped:false },
        { label:'Revenue (₹K)', data:[12,17,14,22,28,25,31], backgroundColor:rgba(COLORS.green,.65), borderRadius:6, borderSkipped:false },
      ],
    },
    options: baseOptions({
      plugins:{ legend:{ display:true, position:'top', align:'end', labels:{ color:COLORS.text, boxWidth:10, usePointStyle:true }}},
      scales:{
        x:{ grid:{ display:false }, ticks:{ color:COLORS.text } },
        y:{ grid:{ color:COLORS.gridLine, drawBorder:false }, ticks:{ color:COLORS.text }, beginAtZero:true },
      },
    }),
  });
}

/* ---- Init All Charts ---- */
document.addEventListener('DOMContentLoaded', () => {
  initUsageChart();
  initRevenueChart();
  initAgentDonut();
  initWorkflowChart();
  initMiniCharts();
  initTokenChart();
  initRadarChart();
  initUsageGauge();
  initDashChart();
});
