/**
 * Canvas 2D chart rendering for risk timelines and specialist comparison.
 */

const COLORS = {
  snapshot: '#22c55e',
  trajectory: '#3b82f6',
  fusion: '#0d9488',
  threshold: '#f59e0b',
  alertZone: 'rgba(239,68,68,0.08)',
  grid: '#e5e7eb',
  text: '#374151',
  textLight: '#9ca3af',
};

// ── Risk Timeline Chart ────────────────────────────────────────────────
export function drawRiskTimeline(canvas, scores, totalHours, alertThreshold = 0.4) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const pad = { top: 20, right: 20, bottom: 36, left: 48 };
  const cw = w - pad.left - pad.right;
  const ch = h - pad.top - pad.bottom;

  // Clear
  ctx.clearRect(0, 0, w, h);

  // Helper
  const xOf = (hour) => pad.left + (hour / Math.max(totalHours - 1, 1)) * cw;
  const yOf = (risk) => pad.top + (1 - risk) * ch;

  // Grid lines
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 0.5;
  for (let v = 0; v <= 1; v += 0.2) {
    const y = yOf(v);
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
    ctx.fillStyle = COLORS.textLight;
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(v.toFixed(1), pad.left - 6, y + 4);
  }

  // X-axis labels
  const step = totalHours <= 16 ? 2 : totalHours <= 24 ? 4 : 6;
  ctx.fillStyle = COLORS.textLight;
  ctx.textAlign = 'center';
  ctx.font = '11px Inter, system-ui, sans-serif';
  for (let h = 0; h < totalHours; h += step) {
    ctx.fillText(`${h}h`, xOf(h), pad.top + ch + 20);
  }

  // Alert threshold
  const threshY = yOf(alertThreshold);
  ctx.setLineDash([6, 4]);
  ctx.strokeStyle = COLORS.threshold;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(pad.left, threshY); ctx.lineTo(w - pad.right, threshY); ctx.stroke();
  ctx.setLineDash([]);

  // Label
  ctx.fillStyle = COLORS.threshold;
  ctx.font = 'bold 10px Inter, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Alert Threshold (0.4)', w - pad.right - 130, threshY - 6);

  if (scores.length === 0) return;

  // Alert zone shading
  const alertScores = scores.filter(s => s.fusionRisk >= alertThreshold);
  if (alertScores.length > 0) {
    ctx.fillStyle = COLORS.alertZone;
    ctx.fillRect(
      xOf(alertScores[0].hour),
      pad.top,
      xOf(alertScores[alertScores.length - 1].hour) - xOf(alertScores[0].hour),
      ch
    );
  }

  // Draw lines
  const drawLine = (key, color, width = 2) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    scores.forEach((s, i) => {
      const x = xOf(s.hour);
      const y = yOf(s[key]);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  drawLine('snapshotRisk', COLORS.snapshot, 2);
  drawLine('trajectoryRisk', COLORS.trajectory, 2);
  drawLine('fusionRisk', COLORS.fusion, 2.5);

  // Dots on latest point
  const last = scores[scores.length - 1];
  [['snapshotRisk', COLORS.snapshot], ['trajectoryRisk', COLORS.trajectory], ['fusionRisk', COLORS.fusion]].forEach(([key, color]) => {
    ctx.beginPath();
    ctx.arc(xOf(last.hour), yOf(last[key]), 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Legend
  const legends = [
    { label: 'Snapshot (XGBoost)', color: COLORS.snapshot },
    { label: 'Trajectory (GRU)', color: COLORS.trajectory },
    { label: 'Fusion', color: COLORS.fusion },
  ];
  let lx = pad.left + 6;
  ctx.font = '11px Inter, system-ui, sans-serif';
  legends.forEach(({ label, color }) => {
    ctx.fillStyle = color;
    ctx.fillRect(lx, pad.top + 4, 14, 3);
    ctx.fillStyle = COLORS.text;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 18, pad.top + 10);
    lx += ctx.measureText(label).width + 36;
  });
}

// ── Specialist Comparison Bars (current hour) ──────────────────────────
export function drawSpecialistBars(canvas, hourScore) {
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, w, h);

  if (!hourScore) return;

  const pad = { top: 8, right: 12, bottom: 4, left: 70 };
  const bars = [
    { label: 'Snapshot', value: hourScore.snapshotRisk, color: COLORS.snapshot },
    { label: 'Trajectory', value: hourScore.trajectoryRisk, color: COLORS.trajectory },
    { label: 'Fusion', value: hourScore.fusionRisk, color: COLORS.fusion },
  ];

  const barH = Math.min(20, (h - pad.top - pad.bottom) / bars.length - 6);
  const maxW = w - pad.left - pad.right;

  bars.forEach((bar, i) => {
    const y = pad.top + i * (barH + 6);
    const bw = bar.value * maxW;

    // Background track
    ctx.fillStyle = '#f3f4f6';
    ctx.beginPath();
    ctx.roundRect(pad.left, y, maxW, barH, 4);
    ctx.fill();

    // Bar
    ctx.fillStyle = bar.color;
    ctx.beginPath();
    ctx.roundRect(pad.left, y, bw, barH, 4);
    ctx.fill();

    // Label
    ctx.fillStyle = COLORS.text;
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(bar.label, pad.left - 8, y + barH / 2 + 4);

    // Value
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    if (bw > 36) {
      ctx.fillText(bar.value.toFixed(3), pad.left + 6, y + barH / 2 + 4);
    } else {
      ctx.fillStyle = COLORS.text;
      ctx.fillText(bar.value.toFixed(3), pad.left + bw + 6, y + barH / 2 + 4);
    }
  });
}
