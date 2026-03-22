/**
 * RescueWindowBanner — Alert banner that appears when fusion risk crosses threshold.
 */

export function createRescueWindowBanner(container) {
  container.innerHTML = '';
  container.className = 'rescue-banner rescue-banner--hidden';
  container.id = 'rescue-banner';

  container.innerHTML = `
    <div class="rescue-banner__icon">⚠</div>
    <div class="rescue-banner__content">
      <div class="rescue-banner__title">RESCUE WINDOW ACTIVE</div>
      <div class="rescue-banner__details">
        <span class="rescue-banner__window" id="rescue-window-time">--</span>
        <span class="rescue-banner__sep">|</span>
        <span id="rescue-confidence">Confidence: --</span>
        <span class="rescue-banner__sep">|</span>
        <span id="rescue-phenotype">Phenotype: --</span>
        <span class="rescue-banner__sep">|</span>
        <span id="rescue-trend">Trend: --</span>
      </div>
    </div>
  `;

  return {
    show(rescueWindow, currentHour) {
      container.classList.remove('rescue-banner--hidden');
      container.classList.add('rescue-banner--active');

      const remaining = rescueWindow.predictedOnsetHour
        ? Math.max(0, rescueWindow.predictedOnsetHour - currentHour)
        : rescueWindow.windowDuration;

      document.getElementById('rescue-window-time').textContent = `${remaining.toFixed(1)}h remaining`;
      document.getElementById('rescue-confidence').textContent =
        `Confidence: ${rescueWindow.confidence?.toFixed(2) || '--'}`;
      document.getElementById('rescue-phenotype').textContent =
        `Phenotype: ${rescueWindow.phenotype || '--'}`;
      document.getElementById('rescue-trend').textContent =
        `Trend: ${rescueWindow.trend || '--'}`;
    },
    hide() {
      container.classList.add('rescue-banner--hidden');
      container.classList.remove('rescue-banner--active');
    },
    reset() {
      this.hide();
    },
  };
}
