/**
 * Pre-baked patient scenarios mirroring data shapes from
 * inference/scorer.py (HourScore) and inference/rescue_window.py (RescueWindowResult).
 *
 * Each scenario includes per-hour vitals: HR, SpO2, Temp, SBP, MAP, DBP, Resp, EtCO2
 */

// ── helpers ────────────────────────────────────────────────────────────
function lerp(a, b, t) { return a + (b - a) * Math.min(1, Math.max(0, t)); }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function jitter(v, range = 0.01) { return v + (Math.random() - 0.5) * 2 * range; }

function buildVitals(t, profile) {
  // t = 0..1 normalised progress through scenario
  const v = {};
  for (const key of Object.keys(profile.start)) {
    const raw = lerp(profile.start[key], profile.end[key], t);
    v[key] = +jitter(raw, profile.noise[key] || 0).toFixed(1);
  }
  return v;
}

// ── vital sign profiles per scenario ───────────────────────────────────
const VITALS_PROFILES = {
  earlyInflammatory: {
    start: { HR: 78, SpO2: 98, Temp: 36.8, SBP: 125, MAP: 85, DBP: 72, Resp: 14, EtCO2: 38 },
    end:   { HR: 118, SpO2: 92, Temp: 39.2, SBP: 94, MAP: 64, DBP: 48, Resp: 26, EtCO2: 30 },
    noise: { HR: 3, SpO2: 0.5, Temp: 0.2, SBP: 3, MAP: 2, DBP: 2, Resp: 1, EtCO2: 1 },
  },
  rapidCollapse: {
    start: { HR: 82, SpO2: 97, Temp: 37.0, SBP: 130, MAP: 88, DBP: 70, Resp: 16, EtCO2: 37 },
    end:   { HR: 142, SpO2: 86, Temp: 39.8, SBP: 78, MAP: 52, DBP: 38, Resp: 34, EtCO2: 24 },
    noise: { HR: 4, SpO2: 1, Temp: 0.3, SBP: 4, MAP: 3, DBP: 3, Resp: 2, EtCO2: 2 },
  },
  stable: {
    start: { HR: 72, SpO2: 98, Temp: 36.6, SBP: 122, MAP: 82, DBP: 68, Resp: 14, EtCO2: 38 },
    end:   { HR: 76, SpO2: 97, Temp: 36.8, SBP: 120, MAP: 80, DBP: 66, Resp: 15, EtCO2: 37 },
    noise: { HR: 2, SpO2: 0.3, Temp: 0.1, SBP: 2, MAP: 1, DBP: 1, Resp: 0.5, EtCO2: 0.5 },
  },
  oscillating: {
    start: { HR: 80, SpO2: 97, Temp: 37.1, SBP: 118, MAP: 80, DBP: 64, Resp: 16, EtCO2: 36 },
    end:   { HR: 124, SpO2: 90, Temp: 38.8, SBP: 88, MAP: 60, DBP: 44, Resp: 28, EtCO2: 28 },
    noise: { HR: 6, SpO2: 1.5, Temp: 0.4, SBP: 6, MAP: 4, DBP: 4, Resp: 2, EtCO2: 2 },
  },
  respiratory: {
    start: { HR: 76, SpO2: 97, Temp: 37.0, SBP: 120, MAP: 82, DBP: 66, Resp: 15, EtCO2: 37 },
    end:   { HR: 110, SpO2: 88, Temp: 38.6, SBP: 100, MAP: 68, DBP: 52, Resp: 32, EtCO2: 26 },
    noise: { HR: 3, SpO2: 1, Temp: 0.2, SBP: 3, MAP: 2, DBP: 2, Resp: 2, EtCO2: 1.5 },
  },
};

// ── scenario builders ──────────────────────────────────────────────────

function buildEarlyInflammatory() {
  const hours = 20;
  const alertHour = 14;
  const scores = [];
  for (let h = 0; h < hours; h++) {
    const t = h / (hours - 1);
    // Sigmoid-like rise: slow start, accelerating
    const base = 1 / (1 + Math.exp(-8 * (t - 0.65)));
    const snap = clamp(jitter(base * 0.85, 0.012), 0, 1);
    const traj = clamp(jitter(base * 0.95, 0.012), 0, 1);
    const fuse = clamp(jitter(base * 0.98, 0.01), 0, 1);
    const phenotypes = ['stable','stable','stable','stable','stable','stable','stable',
      'stable','stable','inflammatory_drift','inflammatory_drift','inflammatory_drift',
      'early_inflammatory','early_inflammatory','early_inflammatory','early_inflammatory',
      'early_inflammatory','early_inflammatory','early_inflammatory','early_inflammatory'];
    scores.push({
      hour: h,
      snapshotRisk: +snap.toFixed(3),
      trajectoryRisk: +traj.toFixed(3),
      fusionRisk: +fuse.toFixed(3),
      phenotype: phenotypes[h] || 'early_inflammatory',
      alert: fuse >= 0.4,
      vitals: buildVitals(t, VITALS_PROFILES.earlyInflammatory),
    });
  }
  return {
    patientId: 'p014892',
    label: 'Early Inflammatory',
    description: 'Gradual inflammatory response leading to sepsis alert at hour 14',
    hourScores: scores,
    rescueWindow: {
      alertIssued: true, alertHour, predictedOnsetHour: 17,
      windowDuration: 4.0, confidence: 0.73,
      phenotype: 'early_inflammatory', trend: 'rising',
    },
  };
}

function buildRapidCollapse() {
  const hours = 16;
  const alertHour = 8;
  const scores = [];
  for (let h = 0; h < hours; h++) {
    const t = h / (hours - 1);
    // Steeper sigmoid — crosses threshold earlier
    const base = 1 / (1 + Math.exp(-12 * (t - 0.45)));
    const snap = clamp(jitter(base * 0.88, 0.015), 0, 1);
    const traj = clamp(jitter(base * 0.96, 0.015), 0, 1);
    const fuse = clamp(jitter(base * 0.99, 0.012), 0, 1);
    const phenotypes = ['stable','stable','stable','stable','stable',
      'oscillating_unstable','oscillating_unstable','rapid_collapse','rapid_collapse',
      'rapid_collapse','rapid_collapse','rapid_collapse','rapid_collapse',
      'rapid_collapse','rapid_collapse','rapid_collapse'];
    scores.push({
      hour: h,
      snapshotRisk: +snap.toFixed(3),
      trajectoryRisk: +traj.toFixed(3),
      fusionRisk: +fuse.toFixed(3),
      phenotype: phenotypes[h] || 'rapid_collapse',
      alert: fuse >= 0.4,
      vitals: buildVitals(t, VITALS_PROFILES.rapidCollapse),
    });
  }
  return {
    patientId: 'p008341',
    label: 'Rapid Collapse',
    description: 'Sharp hemodynamic deterioration with early alert at hour 8',
    hourScores: scores,
    rescueWindow: {
      alertIssued: true, alertHour, predictedOnsetHour: 11,
      windowDuration: 4.0, confidence: 0.82,
      phenotype: 'rapid_collapse', trend: 'rising',
    },
  };
}

function buildStable() {
  const hours = 24;
  const scores = [];
  for (let h = 0; h < hours; h++) {
    const t = h / (hours - 1);
    // Low flat noise
    const base = 0.06 + 0.04 * Math.sin(t * Math.PI * 3);
    const snap = clamp(jitter(base, 0.015), 0, 1);
    const traj = clamp(jitter(base * 0.9, 0.012), 0, 1);
    const fuse = clamp(jitter(base * 0.85, 0.01), 0, 1);
    scores.push({
      hour: h,
      snapshotRisk: +snap.toFixed(3),
      trajectoryRisk: +traj.toFixed(3),
      fusionRisk: +fuse.toFixed(3),
      phenotype: 'stable',
      alert: false,
      vitals: buildVitals(t, VITALS_PROFILES.stable),
    });
  }
  return {
    patientId: 'p022417',
    label: 'Stable (No Sepsis)',
    description: 'Consistent vitals, no risk threshold breached over 24 hours',
    hourScores: scores,
    rescueWindow: {
      alertIssued: false, alertHour: null, predictedOnsetHour: null,
      windowDuration: null, confidence: null,
      phenotype: 'stable', trend: 'stable',
    },
  };
}

function buildOscillating() {
  const hours = 22;
  const alertHour = 17;
  const scores = [];
  for (let h = 0; h < hours; h++) {
    const t = h / (hours - 1);
    // Rising trend with oscillation
    const trend = 1 / (1 + Math.exp(-6 * (t - 0.7)));
    const osc = 0.08 * Math.sin(t * Math.PI * 6);
    const base = clamp(trend + osc, 0, 1);
    const snap = clamp(jitter(base * 0.82, 0.02), 0, 1);
    const traj = clamp(jitter(base * 0.90, 0.018), 0, 1);
    const fuse = clamp(jitter(base * 0.95, 0.015), 0, 1);
    const phen = fuse >= 0.3 ? 'oscillating_unstable' : 'stable';
    scores.push({
      hour: h,
      snapshotRisk: +snap.toFixed(3),
      trajectoryRisk: +traj.toFixed(3),
      fusionRisk: +fuse.toFixed(3),
      phenotype: phen,
      alert: fuse >= 0.4,
      vitals: buildVitals(t, VITALS_PROFILES.oscillating),
    });
  }
  return {
    patientId: 'p031205',
    label: 'Oscillating Unstable',
    description: 'Fluctuating vitals with late alert at hour 17',
    hourScores: scores,
    rescueWindow: {
      alertIssued: true, alertHour, predictedOnsetHour: 20,
      windowDuration: 4.0, confidence: 0.68,
      phenotype: 'oscillating_unstable', trend: 'rising',
    },
  };
}

function buildRespiratory() {
  const hours = 18;
  const alertHour = 12;
  const scores = [];
  for (let h = 0; h < hours; h++) {
    const t = h / (hours - 1);
    const base = 1 / (1 + Math.exp(-7 * (t - 0.6)));
    const snap = clamp(jitter(base * 0.80, 0.015), 0, 1);
    const traj = clamp(jitter(base * 0.92, 0.012), 0, 1);
    const fuse = clamp(jitter(base * 0.94, 0.01), 0, 1);
    const phenotypes = ['stable','stable','stable','stable','stable','stable',
      'stable','stable','respiratory_predominant','respiratory_predominant',
      'respiratory_predominant','respiratory_predominant','respiratory_predominant',
      'respiratory_predominant','respiratory_predominant','respiratory_predominant',
      'respiratory_predominant','respiratory_predominant'];
    scores.push({
      hour: h,
      snapshotRisk: +snap.toFixed(3),
      trajectoryRisk: +traj.toFixed(3),
      fusionRisk: +fuse.toFixed(3),
      phenotype: phenotypes[h] || 'respiratory_predominant',
      alert: fuse >= 0.4,
      vitals: buildVitals(t, VITALS_PROFILES.respiratory),
    });
  }
  return {
    patientId: 'p019673',
    label: 'Respiratory Predominant',
    description: 'Progressive respiratory decline with alert at hour 12',
    hourScores: scores,
    rescueWindow: {
      alertIssued: true, alertHour, predictedOnsetHour: 15,
      windowDuration: 4.0, confidence: 0.71,
      phenotype: 'respiratory_predominant', trend: 'rising',
    },
  };
}

// ── export all scenarios ───────────────────────────────────────────────
export const SCENARIOS = [
  buildEarlyInflammatory(),
  buildRapidCollapse(),
  buildStable(),
  buildOscillating(),
  buildRespiratory(),
];

export default SCENARIOS;
