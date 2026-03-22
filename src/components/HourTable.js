/**
 * HourTable — Scrollable table of hour-by-hour scores, mirroring predict.py output.
 */

export function createHourTable(container) {
  container.innerHTML = '';
  container.className = 'hour-table-wrapper';

  const table = document.createElement('table');
  table.className = 'hour-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>Hour</th>
        <th>Snapshot</th>
        <th>Trajectory</th>
        <th>Fusion</th>
        <th>Phenotype</th>
        <th>Alert</th>
      </tr>
    </thead>
    <tbody id="hour-table-body"></tbody>
  `;
  container.appendChild(table);

  const tbody = table.querySelector('tbody');

  return {
    addRow(hourScore) {
      const tr = document.createElement('tr');
      if (hourScore.alert) tr.className = 'hour-table__alert-row';

      const phenoShort = hourScore.phenotype
        .replace('_', ' ')
        .replace(/\b\w/g, c => c.toUpperCase());

      tr.innerHTML = `
        <td class="hour-table__hour">${hourScore.hour}</td>
        <td>${hourScore.snapshotRisk.toFixed(3)}</td>
        <td>${hourScore.trajectoryRisk.toFixed(3)}</td>
        <td class="hour-table__fusion">${hourScore.fusionRisk.toFixed(3)}</td>
        <td><span class="phenotype-badge phenotype-badge--${hourScore.phenotype}">${phenoShort}</span></td>
        <td>${hourScore.alert ? '<span class="alert-marker">⚠ ALERT</span>' : ''}</td>
      `;
      tbody.appendChild(tr);
      // Auto-scroll to bottom
      container.scrollTop = container.scrollHeight;
    },
    reset() {
      tbody.innerHTML = '';
    },
  };
}
