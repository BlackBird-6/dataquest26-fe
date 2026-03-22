/**
 * Simulation engine — manages hour-by-hour playback of patient scenarios.
 * Event-emitter pattern: fires callbacks on tick, alert, and complete.
 */

export class Simulation {
  constructor() {
    this.scenario = null;
    this.currentHour = -1;
    this.playing = false;
    this.speed = 1;          // multiplier
    this._interval = null;
    this._listeners = { tick: [], alert: [], complete: [], reset: [] };
  }

  /** Load a scenario object */
  load(scenario) {
    this.stop();
    this.scenario = scenario;
    this.currentHour = -1;
    this._fire('reset', scenario);
  }

  on(event, fn) {
    if (this._listeners[event]) this._listeners[event].push(fn);
    return this; // chainable
  }

  off(event, fn) {
    if (this._listeners[event]) {
      this._listeners[event] = this._listeners[event].filter(f => f !== fn);
    }
  }

  _fire(event, data) {
    (this._listeners[event] || []).forEach(fn => fn(data));
  }

  /** Advance one hour */
  step() {
    if (!this.scenario) return;
    const next = this.currentHour + 1;
    if (next >= this.scenario.hourScores.length) {
      this.stop();
      this._fire('complete', this.scenario);
      return;
    }
    this.currentHour = next;
    const hs = this.scenario.hourScores[next];
    this._fire('tick', { hour: next, hourScore: hs, scenario: this.scenario });
    if (hs.alert && (next === 0 || !this.scenario.hourScores[next - 1]?.alert)) {
      this._fire('alert', { hour: next, hourScore: hs, rescueWindow: this.scenario.rescueWindow });
    }
  }

  play() {
    if (this.playing) return;
    this.playing = true;
    const ms = 1000 / this.speed;
    this._interval = setInterval(() => this.step(), ms);
  }

  stop() {
    this.playing = false;
    if (this._interval) { clearInterval(this._interval); this._interval = null; }
  }

  pause() { this.stop(); }
  toggle() { this.playing ? this.pause() : this.play(); }

  setSpeed(s) {
    this.speed = s;
    if (this.playing) {
      this.stop();
      this.play();
    }
  }

  reset() {
    this.stop();
    this.currentHour = -1;
    if (this.scenario) this._fire('reset', this.scenario);
  }

  get totalHours() {
    return this.scenario ? this.scenario.hourScores.length : 0;
  }

  get progress() {
    if (!this.scenario) return 0;
    return (this.currentHour + 1) / this.scenario.hourScores.length;
  }

  get visibleScores() {
    if (!this.scenario) return [];
    return this.scenario.hourScores.slice(0, this.currentHour + 1);
  }

  get currentScore() {
    if (!this.scenario || this.currentHour < 0) return null;
    return this.scenario.hourScores[this.currentHour];
  }
}
