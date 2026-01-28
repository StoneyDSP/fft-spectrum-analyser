// audioBufferLoader.ts
// “Buffer option”: fetch -> decode -> play via AudioBufferSourceNode into your master chain.
// Returns a tiny handle with start/stop/destroy to keep experiments clean.

export type BufferPlaybackHandle = {
  buffer: AudioBuffer;
  /** Create + start a one-shot source (creates a fresh node each call). */
  start(when?: number): AudioBufferSourceNode;
  /** Stop the most recently started source (if any). */
  stop(when?: number): void;
  /** Disconnect + stop + release references. */
  destroy(): void;
};

export async function loadAudioBuffer(
  ctx: AudioContext,
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<AudioBuffer> {
  const res = await fetch(input, init);
  if (!res.ok) {
    throw new Error(
      `Fetch failed (${res.status} ${res.statusText}) for: ${String(input)}`
    );
  }
  const ab = await res.arrayBuffer();
  // decodeAudioData returns a Promise in modern browsers
  return await ctx.decodeAudioData(ab);
}

/**
 * Prepare a decoded buffer for repeatable playback into a given master node.
 * You can call handle.start() as many times as you like; each call creates a new AudioBufferSourceNode.
 */
export async function fetchDecodeAndAttachBuffer(
  ctx: AudioContext,
  master: AudioNode,
  opts: {
    input: RequestInfo | URL;
    init?: RequestInit;
    loop?: boolean;
    playbackRate?: number;
  }
): Promise<BufferPlaybackHandle> {
  const buffer = await loadAudioBuffer(ctx, opts.input, opts.init);

  let lastSource: AudioBufferSourceNode | null = null;
  let destroyed = false;

  function start(when = 0): AudioBufferSourceNode {
    if (destroyed) throw new Error("BufferPlaybackHandle has been destroyed.");

    // AudioBufferSourceNode is one-shot: create a fresh node each time.
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = Boolean(opts.loop);
    if (typeof opts.playbackRate === "number")
      src.playbackRate.value = opts.playbackRate;

    src.connect(master);

    const t = when <= 0 ? ctx.currentTime : when;
    src.start(t);

    // Best-effort cleanup when the node ends
    src.onended = () => {
      try {
        src.disconnect();
      } catch {
        // ignore
      }
      if (lastSource === src) lastSource = null;
    };

    lastSource = src;
    return src;
  }

  function stop(when = 0): void {
    if (!lastSource) return;
    const t = when <= 0 ? ctx.currentTime : when;
    try {
      lastSource.stop(t);
    } catch {
      // ignore (e.g., already stopped)
    }
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;

    // Stop any active source
    try {
      lastSource?.stop();
    } catch {
      // ignore
    }
    try {
      lastSource?.disconnect();
    } catch {
      // ignore
    }
    lastSource = null;
    // buffer will be GC'd when references drop
  }

  return { buffer, start, stop, destroy };
}
