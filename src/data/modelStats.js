/**
 * Static model performance data from the README for the Model Dashboard panel.
 */

export const MODEL_COMPARISON = [
  { name: 'Logistic Regression', short: 'LR', auroc: 0.72, auprc: 0.31, f1: 0.44, leadTime: '1.8h' },
  { name: 'Snapshot XGBoost', short: 'Snap', auroc: 0.80, auprc: 0.38, f1: 0.51, leadTime: '3.1h' },
  { name: 'Trajectory GRU', short: 'Traj', auroc: 0.83, auprc: 0.44, f1: 0.56, leadTime: '5.4h' },
  { name: 'Fused Multimodel', short: 'Fusion', auroc: 0.87, auprc: 0.52, f1: 0.61, leadTime: '6.2h', highlight: true },
];

export const SHAP_FEATURES = [
  { name: 'Heart Rate', value: 0.142, color: '#ef4444' },
  { name: 'O₂ Saturation', value: 0.128, color: '#3b82f6' },
  { name: 'WBC', value: 0.095, color: '#f59e0b' },
  { name: 'Age', value: 0.087, color: '#8b5cf6' },
];

export const PHENOTYPE_ARCHETYPES = [
  { id: 0, name: 'stable', label: 'Stable', color: '#22c55e', desc: 'Consistent vitals, low risk' },
  { id: 1, name: 'early_inflammatory', label: 'Early Inflammatory', color: '#f97316', desc: 'Gradual WBC rise, temperature increase' },
  { id: 2, name: 'rapid_collapse', label: 'Rapid Collapse', color: '#ef4444', desc: 'Sharp BP drop, HR spike' },
  { id: 3, name: 'oscillating_unstable', label: 'Oscillating', color: '#eab308', desc: 'Unstable, fluctuating vitals' },
  { id: 4, name: 'hypotensive', label: 'Hypotensive', color: '#a855f7', desc: 'Persistent low blood pressure' },
  { id: 5, name: 'respiratory_predominant', label: 'Respiratory', color: '#3b82f6', desc: 'Respiratory rate dominant' },
  { id: 6, name: 'renal_failure_pattern', label: 'Renal Failure', color: '#ec4899', desc: 'Declining renal function markers' },
  { id: 7, name: 'late_onset', label: 'Late Onset', color: '#6b7280', desc: 'Delayed clinical presentation' },
];

export const FUSION_IMPROVEMENTS = [
  { vs: 'Snapshot XGBoost', delta: '+7% AUROC' },
  { vs: 'Trajectory GRU', delta: '+4% AUROC' },
  { vs: 'Logistic Regression', delta: '+15% AUROC' },
];

export const KEY_RESULTS = {
  fusedAuroc: 0.87,
  auprc: 0.52,
  f1: 0.61,
  meanLeadTime: '6.2h',
  criticalWindowAuroc: 0.91,
  clinicalUtility: 0.43,
};

export const VITAL_RANGES = {
  HR:   { unit: 'bpm',  low: 60,  high: 100, critLow: 50, critHigh: 130, label: 'Heart Rate' },
  SpO2: { unit: '%',    low: 95,  high: 100, critLow: 90, critHigh: 101, label: 'SpO₂' },
  Temp: { unit: '°C',   low: 36.1, high: 37.8, critLow: 35.5, critHigh: 39.0, label: 'Temp' },
  SBP:  { unit: 'mmHg', low: 100, high: 140, critLow: 85,  critHigh: 180, label: 'SBP' },
  MAP:  { unit: 'mmHg', low: 65,  high: 100, critLow: 55,  critHigh: 110, label: 'MAP' },
  DBP:  { unit: 'mmHg', low: 60,  high: 90,  critLow: 45,  critHigh: 100, label: 'DBP' },
  Resp: { unit: '/min', low: 12,  high: 20,  critLow: 8,   critHigh: 30,  label: 'Resp' },
  EtCO2:{ unit: 'mmHg', low: 35,  high: 45,  critLow: 25,  critHigh: 50,  label: 'EtCO₂' },
};
