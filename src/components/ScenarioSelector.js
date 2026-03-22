/**
 * ScenarioSelector — Card-based selector for patient scenarios.
 */

export function createScenarioSelector(container, scenarios, onSelect) {
  container.innerHTML = '';
  container.className = 'scenario-selector';

  scenarios.forEach((scenario, idx) => {
    const card = document.createElement('button');
    card.className = 'scenario-card';
    card.id = `scenario-card-${idx}`;

    const isSepsis = scenario.rescueWindow.alertIssued;
    const statusClass = isSepsis ? 'scenario-card__status--alert' : 'scenario-card__status--safe';

    card.innerHTML = `
      <div class="scenario-card__id">${scenario.patientId}</div>
      <div class="scenario-card__label">${scenario.label}</div>
      <div class="scenario-card__status ${statusClass}">
        ${isSepsis ? 'Sepsis' : 'No Sepsis'}
      </div>
    `;
    card.addEventListener('click', () => {
      container.querySelectorAll('.scenario-card').forEach(c => c.classList.remove('scenario-card--active'));
      card.classList.add('scenario-card--active');
      onSelect(scenario, idx);
    });
    container.appendChild(card);
  });

  return {
    setActive(idx) {
      container.querySelectorAll('.scenario-card').forEach((c, i) => {
        c.classList.toggle('scenario-card--active', i === idx);
      });
    },
  };
}
