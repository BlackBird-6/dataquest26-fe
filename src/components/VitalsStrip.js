/**
 * VitalsStrip — Horizontal row of 8 vital sign tiles with color-coded ranges and sparklines.
 */
import { VITAL_RANGES } from '../data/modelStats.js';

const VITAL_KEYS = ['HR', 'SpO2', 'Temp', 'SBP', 'MAP', 'DBP', 'Resp', 'EtCO2'];

function getVitalStatus(key, value) {
  const r = VITAL_RANGES[key];
  if (!r) return 'normal';
  if (value <= r.critLow || value >= r.critHigh) return 'critical';
  if (value < r.low || value > r.high) return 'warning';
  return 'normal';
}

function drawSparkline(canvas, history, key) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  if (history.length < 2) return;

  const vals = history.map(v => v[key]).filter(v => v != null);
  if (vals.length < 2) return;

  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;

  const status = getVitalStatus(key, vals[vals.length - 1]);
  const colors = { normal: '#22c55e', warning: '#f59e0b', critical: '#ef4444' };

  ctx.strokeStyle = colors[status];
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  vals.forEach((v, i) => {
    const x = (i / (vals.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
}

export function createVitalsStrip(container) {
  container.innerHTML = '';
  container.className = 'vitals-strip';

  const tiles = {};
  const histories = {};

  VITAL_KEYS.forEach(key => {
    const r = VITAL_RANGES[key];
    histories[key] = [];

    const tile = document.createElement('div');
    tile.className = 'vital-tile';
    tile.id = `vital-${key}`;

    tile.innerHTML = `
      <div class="vital-label">${r.label}</div>
      <div class="vital-value" id="vital-val-${key}">--</div>
      <div class="vital-unit">${r.unit}</div>
      <canvas class="vital-sparkline" id="vital-spark-${key}"></canvas>
    `;
    container.appendChild(tile);
    tiles[key] = tile;
  });

  return {
    update(vitals) {
      if (!vitals) return;
      VITAL_KEYS.forEach(key => {
        const val = vitals[key];
        if (val == null) return;
        histories[key].push(vitals);
        // Keep last 12 data points for sparkline
        if (histories[key].length > 12) histories[key].shift();

        const valEl = document.getElementById(`vital-val-${key}`);
        const tile = tiles[key];
        const spark = document.getElementById(`vital-spark-${key}`);

        if (valEl) valEl.textContent = key === 'Temp' ? val.toFixed(1) : Math.round(val);

        const status = getVitalStatus(key, val);
        tile.className = `vital-tile vital-${status}`;

        if (spark) drawSparkline(spark, histories[key], key);
      });
    },
    reset() {
      VITAL_KEYS.forEach(key => {
        histories[key] = [];
        const valEl = document.getElementById(`vital-val-${key}`);
        if (valEl) valEl.textContent = '--';
        tiles[key].className = 'vital-tile';
        const spark = document.getElementById(`vital-spark-${key}`);
        if (spark) {
          const ctx = spark.getContext('2d');
          ctx.clearRect(0, 0, spark.width, spark.height);
        }
      });
    },
  };
}
