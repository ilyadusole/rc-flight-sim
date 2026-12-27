// When to draw the next frame: the frame rate limit and vsync.
//
// With vsync, frames go with the screen's refreshes (requestAnimationFrame),
// leaving some out to keep to a limit. Without it, the game draws as fast as
// it can, or as the limit allows. The browser still only shows whole frames,
// one a refresh (so there's no tearing), but the one it shows is fresher.

/** The slider's steps (frames a second; 0: no limit). */
export const FPS_LIMITS = [20, 24, 30, 40, 45, 48, 50, 55, 60, 72, 75, 83, 90, 100, 120, 144, 165, 180, 200, 240, 0];

/** The step for a saved limit (the nearest, or no limit). */
export function limitStep(fps) {
  if (!(fps > 0)) return FPS_LIMITS.length - 1;
  let best = 0;
  FPS_LIMITS.forEach((f, i) => { if (f && Math.abs(f - fps) < Math.abs(FPS_LIMITS[best] - fps)) best = i; });
  return best;
}

const AHEAD = 2; // frames the graphics card may be behind by, without vsync
const EARLY = 1.5; // ms: a refresh this little early still counts as on time

const browser = () => {
  const channel = new MessageChannel();
  let soon = null;
  channel.port1.onmessage = () => soon?.();
  return {
    now: () => performance.now(),
    refresh: (f) => requestAnimationFrame(f),
    soon: (f) => { soon = f; channel.port2.postMessage(0); },
    later: (f, ms) => setTimeout(f, ms),
    hidden: () => document.hidden,
  };
};

export class FramePacer {
  /**
   * @param {(now: number) => void} draw draws a frame
   * @param {{ gl?: WebGL2RenderingContext, clock?: object }} o `gl`: so as not to get ahead of the graphics card
   */
  constructor(draw, { gl = null, clock = browser() } = {}) {
    this.draw = draw;
    this.gl = gl;
    this.clock = clock;
    this.limit = 0;
    this.vsync = true;
    this.idle = false; // paused: no need to draw flat out
    this.due = 0;
    this.fences = [];
    this.onRefresh = (t) => this.#refresh(t);
    this.onSoon = () => this.#soon();
  }

  start() {
    this.clock.refresh(this.onRefresh);
  }

  /** Is a frame due at `now`? If so, sets when the next one is. */
  #take(now, early) {
    if (!this.limit) return true;
    const gap = 1000 / this.limit;
    if (this.due - now > gap) this.due = now; // (the limit was changed)
    if (now < this.due - early) return false;
    // From when it was due, not when it came, so the average is right; but no
    // catching up after a long one.
    this.due = Math.max(this.due + gap, now + gap / 2);
    return true;
  }

  #next() {
    // (A hidden page gets no refreshes, so the game stops, as it should.)
    if (this.vsync || this.idle || this.clock.hidden()) this.clock.refresh(this.onRefresh);
    else {
      const wait = this.limit ? this.due - this.clock.now() : 0;
      // (Timers can be a few ms late: stop short, and count down the rest.)
      if (wait > 6) this.clock.later(this.onSoon, wait - 5);
      else this.clock.soon(this.onSoon);
    }
  }

  // (The next one is always asked for first, so an error in one frame
  // doesn't stop the game.)
  #refresh(now) {
    const due = this.#take(now, EARLY);
    if (due && !this.vsync && !this.idle) this.clock.soon(this.onSoon);
    else this.#next();
    if (due) this.draw(now);
  }

  #soon() {
    if (this.#behind()) {
      this.clock.later(this.onSoon, 1);
      return;
    }
    const now = this.clock.now();
    const due = this.#take(now, 0);
    this.#next();
    if (!due) return;
    this.draw(now);
    const { gl } = this;
    if (!gl) return;
    const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (fence) this.fences.push(fence);
    gl.flush();
  }

  /** Has the graphics card still too much to do? (Piling on more would only add delay.) */
  #behind() {
    const { gl, fences } = this;
    while (fences.length && (gl.isContextLost() || gl.getSyncParameter(fences[0], gl.SYNC_STATUS) === gl.SIGNALED)) gl.deleteSync(fences.shift());
    return fences.length >= AHEAD;
  }
}
