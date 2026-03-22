/**
 * PlaybackControls — Play/pause, speed, step, reset controls.
 */

export function createPlaybackControls(container, simulation) {
  container.innerHTML = '';
  container.className = 'playback-controls';

  container.innerHTML = `
    <div class="playback-left">
      <button class="playback-btn playback-btn--primary" id="btn-play" title="Play / Pause">
        <svg id="icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5,3 19,12 5,21"/>
        </svg>
        <svg id="icon-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none">
          <rect x="5" y="3" width="4" height="18"/><rect x="15" y="3" width="4" height="18"/>
        </svg>
      </button>
      <button class="playback-btn" id="btn-step" title="Step Forward">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="3,3 15,12 3,21"/><rect x="17" y="3" width="4" height="18"/>
        </svg>
      </button>
      <button class="playback-btn" id="btn-reset" title="Reset">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <path d="M1 4v6h6"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>
        </svg>
      </button>
    </div>
    <div class="playback-center">
      <span class="playback-hour" id="playback-hour">Hour 0 / 0</span>
      <div class="playback-progress-track" id="playback-track">
        <div class="playback-progress-fill" id="playback-fill"></div>
      </div>
    </div>
    <div class="playback-right">
      <span class="playback-speed-label">Speed</span>
      <div class="speed-pills">
        <button class="speed-pill" data-speed="0.5">0.5×</button>
        <button class="speed-pill speed-pill--active" data-speed="1">1×</button>
        <button class="speed-pill" data-speed="2">2×</button>
        <button class="speed-pill" data-speed="5">5×</button>
      </div>
    </div>
  `;

  const btnPlay = document.getElementById('btn-play');
  const btnStep = document.getElementById('btn-step');
  const btnReset = document.getElementById('btn-reset');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const hourLabel = document.getElementById('playback-hour');
  const fill = document.getElementById('playback-fill');
  const pills = container.querySelectorAll('.speed-pill');

  function updateIcons() {
    iconPlay.style.display = simulation.playing ? 'none' : 'block';
    iconPause.style.display = simulation.playing ? 'block' : 'none';
  }

  btnPlay.addEventListener('click', () => { simulation.toggle(); updateIcons(); });
  btnStep.addEventListener('click', () => { simulation.pause(); simulation.step(); updateIcons(); });
  btnReset.addEventListener('click', () => { simulation.reset(); updateIcons(); });

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('speed-pill--active'));
      pill.classList.add('speed-pill--active');
      simulation.setSpeed(parseFloat(pill.dataset.speed));
    });
  });

  return {
    updateProgress(currentHour, totalHours) {
      hourLabel.textContent = `Hour ${Math.max(0, currentHour)} / ${totalHours}`;
      fill.style.width = `${(Math.max(0, currentHour + 1) / totalHours) * 100}%`;
    },
    updatePlayState() {
      updateIcons();
    },
    reset() {
      hourLabel.textContent = `Hour 0 / ${simulation.totalHours}`;
      fill.style.width = '0%';
      updateIcons();
    },
  };
}
