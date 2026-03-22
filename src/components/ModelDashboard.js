/**
 * ModelDashboard — Static panel showing model performance, SHAP, and phenotype archetypes.
 */
import { MODEL_COMPARISON, SHAP_FEATURES, PHENOTYPE_ARCHETYPES, FUSION_IMPROVEMENTS, KEY_RESULTS } from '../data/modelStats.js';

export function createModelDashboard(container) {
  container.innerHTML = '';
  container.className = 'model-dashboard';

  // Key Results strip
  const keyResultsHtml = `
    <div class="dashboard-card">
      <h3 class="dashboard-card__title">Key Results</h3>
      <div class="key-results-grid">
        <div class="key-result">
          <div class="key-result__value">${KEY_RESULTS.fusedAuroc}</div>
          <div class="key-result__label">AUROC</div>
        </div>
        <div class="key-result">
          <div class="key-result__value">${KEY_RESULTS.auprc}</div>
          <div class="key-result__label">AUPRC</div>
        </div>
        <div class="key-result">
          <div class="key-result__value">${KEY_RESULTS.f1}</div>
          <div class="key-result__label">F1 Score</div>
        </div>
        <div class="key-result">
          <div class="key-result__value">${KEY_RESULTS.meanLeadTime}</div>
          <div class="key-result__label">Lead Time</div>
        </div>
      </div>
    </div>
  `;

  // Model comparison table
  const compRows = MODEL_COMPARISON.map(m => `
    <tr class="${m.highlight ? 'model-row--highlight' : ''}">
      <td class="model-name">${m.name}</td>
      <td>${m.auroc.toFixed(2)}</td>
      <td>${m.auprc.toFixed(2)}</td>
      <td>${m.f1.toFixed(2)}</td>
      <td>${m.leadTime}</td>
    </tr>
  `).join('');

  const compHtml = `
    <div class="dashboard-card">
      <h3 class="dashboard-card__title">Model Comparison</h3>
      <table class="model-comp-table">
        <thead><tr><th>Model</th><th>AUROC</th><th>AUPRC</th><th>F1</th><th>Lead</th></tr></thead>
        <tbody>${compRows}</tbody>
      </table>
    </div>
  `;

  // SHAP features
  const maxShap = Math.max(...SHAP_FEATURES.map(f => f.value));
  const shapBars = SHAP_FEATURES.map(f => `
    <div class="shap-bar-row">
      <span class="shap-bar-label">${f.name}</span>
      <div class="shap-bar-track">
        <div class="shap-bar-fill" style="width:${(f.value / maxShap) * 100}%;background:${f.color}"></div>
      </div>
      <span class="shap-bar-value">${f.value.toFixed(3)}</span>
    </div>
  `).join('');

  const shapHtml = `
    <div class="dashboard-card">
      <h3 class="dashboard-card__title">SHAP Feature Importance</h3>
      ${shapBars}
    </div>
  `;

  // Phenotype archetypes
  const phenoBadges = PHENOTYPE_ARCHETYPES.map(p => `
    <div class="archetype-badge" style="--badge-color:${p.color}" title="${p.desc}">
      <div class="archetype-badge__dot" style="background:${p.color}"></div>
      <span>${p.label}</span>
    </div>
  `).join('');

  const phenoHtml = `
    <div class="dashboard-card">
      <h3 class="dashboard-card__title">Phenotype Archetypes (k=8)</h3>
      <div class="archetype-grid">${phenoBadges}</div>
    </div>
  `;

  container.innerHTML = keyResultsHtml + compHtml + shapHtml + phenoHtml;
}
