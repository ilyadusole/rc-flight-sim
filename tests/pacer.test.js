import { describe, expect, it } from 'vitest';
import { FPS_LIMITS, FramePacer, limitStep } from '../src/view/pacer.js';

/** A made-up screen, clock and timers: runs for a second, counting frames. */
function run({ hz = 60, limit = 0, vsync = true, cost = 1, idle = false, hidden = false, jitter = 0, seconds = 1, gl = null, onFrame } = {}) {
  let t = 0;
  let id = 0;
  const jobs = [];
  const at = (when, f) => jobs.push({ when, f, id: id++ });
  const gap = 1000 / hz;
  const clock = {
    now: () => t,
    refresh: (f) => { const n = Math.floor(t / gap + 1e-6) + 1; at(n * gap, () => f(t + jitter * ((n % 3) - 1))); },
    soon: (f) => at(t + 0.02, f),
    later: (f, ms) => at(t + ms + 1, f),
    hidden: () => hidden,
  };
  const frames = [];
  const pacer = new FramePacer((now) => {
    frames.push(now);
    t += cost;
    onFrame?.(pacer, frames, t);
  }, { clock, gl: gl?.(() => t) });
  Object.assign(pacer, { limit, vsync, idle });
  pacer.start();
  for (;;) {
    jobs.sort((a, b) => a.when - b.when || a.id - b.id);
    const job = jobs.shift();
    if (job.when > seconds * 1000) break;
    t = Math.max(t, job.when);
    job.f();
    expect(jobs.length).toBe(1); // always one next frame asked for, never two
  }
  return frames;
}

describe('frame pacing', () => {
  it('with vsync, one frame a refresh, or fewer to keep to the limit', () => {
    expect(run({ seconds: 1.005 }).length).toBe(60);
    expect(run({ hz: 144, seconds: 1.003 }).length).toBe(144);
    for (const [hz, limit, n] of [[60, 30, 30], [60, 60, 60], [60, 120, 60], [144, 60, 60], [144, 72, 72], [120, 40, 40], [59.94, 60, 60]]) {
      expect(Math.abs(run({ hz, limit }).length - n), `${limit} on ${hz} Hz`).toBeLessThanOrEqual(1);
    }
  });

  it('a limit the same as the screen misses no refreshes, though they come unevenly', () => {
    expect(run({ limit: 60, jitter: 1, seconds: 5 }).length).toBeGreaterThan(297);
    const gaps = run({ limit: 30, jitter: 0.5 }).slice(1).map((v, i, a) => v - (a[i - 1] ?? v));
    expect(Math.max(...gaps)).toBeLessThan(36);
  });

  it('without vsync, as fast as it can go, or evenly at the limit', () => {
    expect(run({ vsync: false, cost: 2 }).length).toBeGreaterThan(400);
    for (const limit of [20, 45, 90, 240]) {
      const frames = run({ vsync: false, limit, seconds: 1 + 1 / 60 }); // (it starts on the first refresh)
      expect(Math.abs(frames.length - limit), `${limit}`).toBeLessThanOrEqual(1);
      const gaps = frames.slice(3).map((v, i) => v - frames[i + 2]);
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(2);
    }
  });

  it('goes with the screen when paused or hidden, and after switching over', () => {
    expect(run({ vsync: false, idle: true, seconds: 1.005 }).length).toBe(60);
    expect(run({ vsync: false, hidden: true }).length).toBeLessThan(125); // (a hidden page gets no refreshes at all)
    let split = 0;
    const frames = run({ vsync: false, cost: 2, onFrame: (p, f, t) => { if (t > 500 && !p.vsync) { p.vsync = true; split = f.length; } } });
    expect(split).toBeGreaterThan(200);
    expect(frames.length - split).toBeLessThanOrEqual(31);
  });

  it('no rush to catch up after a long frame, and a new limit takes hold at once', () => {
    const slow = run({ vsync: false, limit: 50, onFrame: () => {} , cost: 30 });
    expect(slow.length).toBeLessThanOrEqual(34);
    const frames = run({ vsync: false, limit: 20, onFrame: (p, f, t) => { if (t > 500) p.limit = 100; } });
    expect(frames.length).toBeGreaterThan(52);
  });

  it('without vsync, waits for a slow graphics card instead of piling up work', () => {
    let most = 0;
    // (A card that takes 10 ms a frame.)
    const gl = (now) => {
      let free = 0;
      const waiting = new Set();
      return {
        SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3,
        fenceSync: () => { free = Math.max(free, now()) + 10; const s = { done: free }; waiting.add(s); most = Math.max(most, waiting.size); return s; },
        getSyncParameter: (s) => (now() >= s.done ? 3 : 0),
        deleteSync: (s) => waiting.delete(s),
        flush: () => {}, isContextLost: () => false,
      };
    };
    const n = run({ vsync: false, gl }).length;
    expect(most).toBeLessThanOrEqual(2);
    expect(n).toBeGreaterThan(80);
    expect(n).toBeLessThan(105);
  });

  it('the slider runs from 20 to no limit', () => {
    expect(FPS_LIMITS[limitStep(0)]).toBe(0);
    expect(FPS_LIMITS[limitStep(undefined)]).toBe(0);
    expect(FPS_LIMITS[limitStep(60)]).toBe(60);
    expect(FPS_LIMITS[limitStep(62)]).toBe(60);
    expect(limitStep(20)).toBe(0);
  });
});
