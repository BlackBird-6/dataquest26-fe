/**
 * RescueWindow — Main application entry point.
 * Wires all components together with the simulation engine.
 */
import './style.css';

import { SCENARIOS } from './data/scenarios.js';
import { Simulation } from './simulation.js';
import { drawRiskTimeline, drawSpecialistBars } from './charts.js';
import { createVitalsStrip } from './components/VitalsStrip.js';
import { createRescueWindowBanner } from './components/RescueWindowBanner.js';
import { createHourTable } from './components/HourTable.js';
import { createModelDashboard } from './components/ModelDashboard.js';
import { createScenarioSelector } from './components/ScenarioSelector.js';
import { createPlaybackControls } from './components/PlaybackControls.js';

// ── Simulation engine ──────────────────────────────────────────────────
const sim = new Simulation();

// ── Initialize components ──────────────────────────────────────────────
const vitalsStrip = createVitalsStrip(document.getElementById('vitals-strip'));
const rescueBanner = createRescueWindowBanner(document.getElementById('rescue-banner-container'));
const hourTable = createHourTable(document.getElementById('hour-table-container'));
const playbackControls = createPlaybackControls(document.getElementById('playback-controls'), sim);
createModelDashboard(document.getElementById('model-dashboard-container'));

const riskCanvas = document.getElementById('risk-chart');
const specCanvas = document.getElementById('specialist-chart');
const descEl = document.getElementById('scenario-description');

// ── Chart rendering ────────────────────────────────────────────────────
function redrawCharts() {
  const scores = sim.visibleScores;
  const total = sim.totalHours;
  drawRiskTimeline(riskCanvas, scores, total);
  drawSpecialistBars(specCanvas, sim.currentScore);
}

// ── Simulation events ──────────────────────────────────────────────────
sim.on('tick', ({ hour, hourScore, scenario }) => {
  hourTable.addRow(hourScore);
  vitalsStrip.update(hourScore.vitals);
  playbackControls.updateProgress(hour, scenario.hourScores.length);

  // Update rescue banner
  if (hourScore.alert && scenario.rescueWindow.alertIssued) {
    rescueBanner.show(scenario.rescueWindow, hour);
  }

  redrawCharts();
});

sim.on('alert', ({ hour, rescueWindow }) => {
  rescueBanner.show(rescueWindow, hour);
});

sim.on('complete', () => {
  playbackControls.updatePlayState();
});

sim.on('reset', (scenario) => {
  hourTable.reset();
  vitalsStrip.reset();
  rescueBanner.reset();
  playbackControls.reset();
  redrawCharts();
  if (scenario) {
    descEl.textContent = scenario.description;
  }
});

// ── Scenario selection ─────────────────────────────────────────────────
function selectScenario(scenario) {
  sim.load(scenario);
  descEl.textContent = scenario.description;
  redrawCharts();
}

const scenarioSelector = createScenarioSelector(
  document.getElementById('scenario-selector'),
  SCENARIOS,
  (scenario, idx) => selectScenario(scenario),
);

// ── Resize handling ────────────────────────────────────────────────────
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(redrawCharts, 100);
});

// ── Boot ───────────────────────────────────────────────────────────────
scenarioSelector.setActive(0);
selectScenario(SCENARIOS[0]);
