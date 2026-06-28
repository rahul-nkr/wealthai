/**
 * charts.js — All canvas chart renderers for WealthAI
 * Zero external dependencies — pure Canvas 2D API.
 */
'use strict';

/* ---- Donut Chart (Asset Allocation) ---- */
function drawDonut(canvasId, slices) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const size = 160;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.scale(dpr, dpr);

  const cx = size / 2, cy = size / 2, r = 64, inner = 40;
  let start = -Math.PI / 2;

  for (const s of slices) {
    const angle = (s.pct / 100) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start += angle;
  }

  // Inner circle (donut hole)
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, 2 * Math.PI);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
}

/* ---- Spend Bar Chart ---- */
function drawSpendBars(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const container = canvas.parentElement;
  const w = Math.min(container.clientWidth || 500, 520);
  const h = 180;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr);

  const pad = { top: 16, right: 16, bottom: 40, left: 60 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const max = Math.max(...data.map(d => Math.max(d.current, d.prev)));

  ctx.clearRect(0, 0, w, h);

  // Grid lines
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (i / 4) * chartH;
    const val = max * (1 - i / 4);
    ctx.strokeStyle = '#E5E9F2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#9BA3BA';
    ctx.font = `10px Inter, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText('₹' + Math.round(val / 1000) + 'K', pad.left - 6, y + 4);
  }

  const barW = (chartW / data.length) * 0.38;
  const gap = (chartW / data.length);

  data.forEach((d, i) => {
    const x = pad.left + i * gap + gap * 0.12;

    // Previous month bar
    const prevH = (d.prev / max) * chartH;
    ctx.fillStyle = '#C7D2FE';
    ctx.beginPath();
    ctx.roundRect(x, pad.top + chartH - prevH, barW, prevH, [3, 3, 0, 0]);
    ctx.fill();

    // Current month bar
    const currH = (d.current / max) * chartH;
    const barColor = d.current > d.prev ? '#ff8800' : '#0e9f6e';
    ctx.fillStyle = barColor;
    ctx.beginPath();
    ctx.roundRect(x + barW + 3, pad.top + chartH - currH, barW, currH, [3, 3, 0, 0]);
    ctx.fill();

    // Label
    ctx.fillStyle = '#5A6480';
    ctx.font = `10px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(d.label, x + barW, h - pad.bottom + 14);
  });

  // Legend
  ctx.fillStyle = '#C7D2FE';
  ctx.fillRect(pad.left, h - 12, 10, 8);
  ctx.fillStyle = '#9BA3BA';
  ctx.font = '10px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Last month', pad.left + 14, h - 5);
  ctx.fillStyle = '#ff8800';
  ctx.fillRect(pad.left + 90, h - 12, 10, 8);
  ctx.fillStyle = '#9BA3BA';
  ctx.fillText('This month', pad.left + 104, h - 5);
}

/* ---- Projection Line Chart ---- */
function drawProjection(canvasId, data) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const container = canvas.parentElement;
  const w = Math.min(container.clientWidth || 600, 700);
  const h = 200;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  ctx.scale(dpr, dpr);

  const pad = { top: 20, right: 24, bottom: 36, left: 64 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const max = Math.max(...data.map(d => d.value));
  const xStep = chartW / (data.length - 1);

  ctx.clearRect(0, 0, w, h);

  // Grid
  for (let i = 0; i <= 4; i++) {
    const y = pad.top + (i / 4) * chartH;
    const val = max * (1 - i / 4);
    ctx.strokeStyle = '#E5E9F2';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillStyle = '#9BA3BA';
    ctx.font = `10px Inter, sans-serif`;
    ctx.textAlign = 'right';
    const label = val >= 10000000 ? '₹' + (val / 10000000).toFixed(1) + 'Cr' : '₹' + Math.round(val / 100000) + 'L';
    ctx.fillText(label, pad.left - 6, y + 4);
  }

  const pts = data.map((d, i) => ({
    x: pad.left + i * xStep,
    y: pad.top + chartH - (d.value / max) * chartH,
    value: d.value, year: d.year,
  }));

  // Gradient fill
  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
  grad.addColorStop(0, 'rgba(26, 86, 219, 0.18)');
  grad.addColorStop(1, 'rgba(26, 86, 219, 0)');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp = (pts[i - 1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp, pts[i - 1].y, cp, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[pts.length - 1].x, pad.top + chartH);
  ctx.lineTo(pts[0].x, pad.top + chartH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    const cp = (pts[i - 1].x + pts[i].x) / 2;
    ctx.bezierCurveTo(cp, pts[i - 1].y, cp, pts[i].y, pts[i].x, pts[i].y);
  }
  ctx.strokeStyle = '#1a56db';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Points + labels
  pts.forEach((pt, i) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#1a56db';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#5A6480';
    ctx.font = `10px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(pt.year, pt.x, h - pad.bottom + 14);
  });
}

/* ---- Initialize all charts on page load ---- */
function initCharts() {
  // Donut
  drawDonut('donut-chart', [
    { pct: 34, color: '#1a56db' },
    { pct: 28, color: '#0e9f6e' },
    { pct: 18, color: '#ff8800' },
    { pct: 12, color: '#9061f9' },
    { pct: 8,  color: '#e3a008' },
  ]);

  // Spend bars
  drawSpendBars('spend-chart', [
    { label: 'Dining',   prev: 22000, current: 31000 },
    { label: 'Shopping', prev: 18000, current: 24000 },
    { label: 'Travel',   prev: 12000, current: 11000 },
    { label: 'Grocery',  prev: 14000, current: 15200 },
    { label: 'Entmt',    prev: 8000,  current: 11500 },
    { label: 'Health',   prev: 5000,  current: 4800  },
    { label: 'Utility',  prev: 7200,  current: 7400  },
  ]);

  // Projection
  drawProjection('projection-chart', [
    { year: '2025', value: 2468450  },
    { year: '2026', value: 3200000  },
    { year: '2027', value: 4150000  },
    { year: '2028', value: 5320000  },
    { year: '2029', value: 6750000  },
    { year: '2030', value: 8480000  },
    { year: '2031', value: 10600000 },
    { year: '2032', value: 13200000 },
    { year: '2033', value: 16400000 },
    { year: '2034', value: 20200000 },
    { year: '2035', value: 24800000 },
  ]);
}

document.addEventListener('DOMContentLoaded', initCharts);
window.addEventListener('resize', initCharts);
