/**
 * Lightweight spectrum analyser (Canvas2D) with big FFT sizes and deep floor.
 *
 * @example
 * ```ts
 * const spec: SpectrumAnalyser = createSpectrumAnalyser(ctx, master)
 * .setFFTSize(32768)                         // number of FFT bins
 * .setFloor(-120.0)                          // low detector threshold
 * .setCeiling(0.0)                           // high detector threshold
 * .setMode("LR");                            // "LR" or "M"
 *
 * // don't forget to call this when you're done!
 * spec.destroy();
 * ```
 */
export interface SpectrumAnalyser {
  /**
   *
   * @param mode `"LR"` or `"M"`
   */
  setMode(mode: SpectrumAnalyser.Mode): void;
  /**
   *
   * @param freeze freezes the spectrum analyzer's display while `true`
   */
  setFreeze(freeze: boolean): void;
  /**
   *
   * @param alpha01 0 hard clear, 1 lots of persistence
   */
  setPersistence(alpha01: number): void;
  /**
   *
   * @param size Number of FFT bins
   */
  setFFTSize(size: SpectrumAnalyser.FFTSize): void;
  /**
   * low detector threshold
   *
   * @param minDb e.g. -120
   */
  setFloor(minDb: number): void; //
  /**
   * high detector threshold
   *
   * @param maxDb e.g. 0
   */
  setCeiling(maxDb: number): void; //
  /**
   *
   * @param v 0..1 (0 = “integration 0ms-ish”)
   */
  setSmoothingTimeConstant(v: number): void; //
  /**
   *
   */
  destroy(): void;
}

namespace SpectrumAnalyser {
  /**
   * - "M" - Mid only
   * - "LR" - overlay L/R
   */
  export type Mode = "M" | "LR";
  export type FFTSize =
    | 32
    | 64
    | 128
    | 256
    | 512
    | 1024
    | 2048
    | 4096
    | 8192
    | 16384
    | 32768;
}

/**
 *
 *
 * @param ctx
 * @param master
 * @returns {SpectrumAnalyser}
 *
 * @example
 * ```ts
 * const spec: SpectrumAnalyser = createSpectrumAnalyser(ctx, master)
 * .setFFTSize(32768)                         // number of FFT bins
 * .setFloor(-120.0)                          // low detector threshold
 * .setCeiling(0.0)                           // high detector threshold
 * .setMode("LR");                            // "LR" or "M"
 *
 * // don't forget to call this when you're done!
 * spec.destroy();
 * ```
 */
export function createSpectrumAnalyser(
  ctx: AudioContext,
  master: AudioNode
): SpectrumAnalyser {
  // ---- Audio wiring: master -> splitter -> analyserL/R
  const splitter = ctx.createChannelSplitter(2);

  const analyserL = ctx.createAnalyser();
  const analyserR = ctx.createAnalyser();

  // Start with something reasonable; user can change
  analyserL.fftSize = 32768;
  analyserR.fftSize = 32768;

  // “Integration time”: 0 = none
  analyserL.smoothingTimeConstant = 0.0;
  analyserR.smoothingTimeConstant = 0.0;

  // Reaper-ish huge dynamic range
  analyserL.minDecibels = -450;
  analyserR.minDecibels = -450;
  analyserL.maxDecibels = 0;
  analyserR.maxDecibels = 0;

  master.connect(splitter);
  splitter.connect(analyserL, 0);
  splitter.connect(analyserR, 1);

  // ---- Data buffers
  let binCount = analyserL.frequencyBinCount;
  let dBL = new Float32Array(binCount);
  let dBR = new Float32Array(binCount);
  let dBM = new Float32Array(binCount);

  // ---- Canvas
  const cv = document.createElement("canvas");
  cv.id = "spectrum";
  cv.style.position = "fixed";
  cv.style.left = "0";
  cv.style.top = "0";
  cv.style.width = "100vw";
  cv.style.height = "100vh";
  cv.style.display = "block";
  cv.style.background = "black";
  document.body.appendChild(cv);

  const g = cv.getContext("2d", { alpha: false })!;

  function resize() {
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    const w = Math.floor(window.innerWidth * dpr);
    const h = Math.floor(window.innerHeight * dpr);
    if (cv.width !== w) cv.width = w;
    if (cv.height !== h) cv.height = h;
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // ---- Controls
  let mode: SpectrumAnalyser.Mode = "M";
  let freeze = false;
  let persistence = 0.25; // 0..1 (higher = more persistence)

  function clamp01(x: number) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }

  function clearOrFade() {
    const p = clamp01(persistence);
    const overlayAlpha = p === 0 ? 1 : 0.03 + (1 - p) * 0.35;
    g.fillStyle = `rgba(0,0,0,${overlayAlpha})`;
    g.fillRect(0, 0, cv.width, cv.height);
  }

  function drawGrid() {
    const w = cv.width;
    const h = cv.height;

    g.save();
    g.globalAlpha = 0.15;
    g.strokeStyle = "white";
    g.lineWidth = 1;

    // Horizontal dB lines (10 divisions)
    g.beginPath();
    for (let i = 1; i < 10; i++) {
      const y = (h * i) / 10;
      g.moveTo(0, y);
      g.lineTo(w, y);
    }
    g.stroke();

    // Vertical lines (roughly log-ish markers for feel, not “true” tick labels)
    g.beginPath();
    const cols = 12;
    for (let i = 1; i < cols; i++) {
      const x = (w * i) / cols;
      g.moveTo(x, 0);
      g.lineTo(x, h);
    }
    g.stroke();

    g.restore();
  }

  function recomputeMid() {
    for (let i = 0; i < binCount; i++) {
      // Convert dB -> linear, average, back to dB.
      // This makes “M” behave more like summing energies rather than averaging
      // dB numbers.
      const lLin = Math.pow(10, dBL[i]! / 20);
      const rLin = Math.pow(10, dBR[i]! / 20);
      const mLin = 0.5 * (lLin + rLin);
      dBM[i] = 20 * Math.log10(Math.max(1e-20, mLin));
    }
  }

  function dbToY(db: number, minDb: number, maxDb: number, h: number) {
    // minDb at bottom, maxDb at top
    const t = (db - minDb) / (maxDb - minDb);
    const clamped = t < 0 ? 0 : t > 1 ? 1 : t;
    return h - clamped * h;
  }

  function binToXLog(i: number, binCountLocal: number, w: number) {
    // Log-ish frequency axis mapping without computing actual Hz per bin:
    // map i in [1..N-1] to log space.
    // i=0 is DC; we’ll start at 1.
    const x = Math.log10(1 + i) / Math.log10(binCountLocal);
    return x * w;
  }

  function drawTrace(dbArr: Float32Array, strokeStyle: string) {
    const w = cv.width;
    const h = cv.height;
    const minDb = analyserL.minDecibels;
    const maxDb = analyserL.maxDecibels;

    g.strokeStyle = strokeStyle;
    g.lineWidth = Math.max(1, Math.floor(w / 900));
    g.beginPath();

    // Skip DC bin for nicer plots
    for (let i = 1; i < binCount; i++) {
      const x = binToXLog(i, binCount, w);
      const y = dbToY(dbArr[i]!, minDb, maxDb, h);
      if (i === 1) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  }

  // ---- Animation
  let raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);

    if (!freeze) {
      analyserL.getFloatFrequencyData(dBL);
      analyserR.getFloatFrequencyData(dBR);
      recomputeMid();
    }

    clearOrFade();
    drawGrid();

    // Traces
    if (mode === "M") {
      drawTrace(dBM, "lime");
    } else {
      drawTrace(dBL, "lime");
      drawTrace(dBR, "cyan");
    }

    // HUD
    g.save();
    g.globalAlpha = 0.85;
    g.fillStyle = "white";
    g.font = `${Math.max(12, Math.floor(cv.width / 90))}px monospace`;
    g.fillText(
      `spectrum mode=${mode} freeze=${freeze ? "on" : "off"} fft=${analyserL.fftSize} floor=${analyserL.minDecibels}dB ceiling=${analyserL.maxDecibels}dB smooth=${analyserL.smoothingTimeConstant.toFixed(
        2
      )} persistence=${persistence.toFixed(2)}`,
      16,
      28
    );
    g.restore();
  }
  frame();

  // ---- Public API
  function setFFTSize(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    size: SpectrumAnalyser["setFFTSize"] extends (s: infer S) => any ? S : never
  ) {
    analyserL.fftSize = size as number;
    analyserR.fftSize = size as number;
    binCount = analyserL.frequencyBinCount;
    dBL = new Float32Array(binCount);
    dBR = new Float32Array(binCount);
    dBM = new Float32Array(binCount);
  }

  function destroy() {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);

    try {
      master.disconnect(splitter);
    } catch (e) {
      console.error(e);
    }
    try {
      splitter.disconnect();
    } catch (e) {
      console.error(e);
    }

    cv.remove();
  }

  return {
    setMode(m) {
      mode = m;
      return this;
    },
    setFreeze(v) {
      freeze = v;
      return this;
    },
    setPersistence(a) {
      persistence = clamp01(a);
      return this;
    },
    setFFTSize(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      size: SpectrumAnalyser["setFFTSize"] extends (s: infer S) => any
        ? S
        : never
    ) {
      setFFTSize(size);
      return this;
    },
    setFloor(minDb) {
      analyserL.minDecibels = minDb;
      analyserR.minDecibels = minDb;
      return this;
    },
    setCeiling(maxDb) {
      analyserL.maxDecibels = maxDb;
      analyserR.maxDecibels = maxDb;
      return this;
    },
    setSmoothingTimeConstant(v) {
      analyserL.smoothingTimeConstant = v;
      analyserR.smoothingTimeConstant = v;
      return this;
    },
    destroy,
  };
}
