export async function fetchAudioFile(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Error | Response> {
  let response: Response | null = null;

  try {
    response = await fetch(input, init);
  } catch (e) {
    const error: Error = new Error(`Unable to fetch the audio file: ${input}`, {
      cause: e,
    });
    console.error(error);
    return error;
  }
  return response;
}

export async function responseToArrayBuffer(
  response: Response
): Promise<Error | ArrayBuffer> {
  let arrayBuffer: ArrayBuffer | null = null;
  try {
    arrayBuffer = await response.arrayBuffer();
  } catch (e) {
    const error: Error = new Error(`Unable to convert the audio file`, {
      cause: e,
    });
    console.error(error);
    return error;
  }
  return arrayBuffer;
}

export function createBufferSource(
  audioCtx: AudioContext
): AudioBufferSourceNode {
  return audioCtx.createBufferSource();
}

export async function decodeAudioData(
  audioCtx: AudioContext,
  source: AudioBufferSourceNode,
  arrayBuffer: ArrayBuffer
): Promise<Error | AudioBuffer> {
  try {
    source.buffer = await audioCtx.decodeAudioData(arrayBuffer);
  } catch (e) {
    const error: Error = new Error(`Unable to decode the audio file`, {
      cause: e,
    });
    console.error(error);
    return error;
  }
  return source.buffer;
}

export function createHTMLAudioElement(src: string): HTMLAudioElement {
  let audioEl =
    document.querySelector("audio") || document.createElement("audio");
  audioEl.id = "audio";
  audioEl.src = src;
  audioEl = document.body.appendChild(audioEl);
  return audioEl;
}

export function connectMediaElementSource(
  audioCtx: AudioContext,
  master: AudioNode
): void {
  const media = document.querySelector("audio")!;
  const src = audioCtx.createMediaElementSource(media);
  // feed into your existing chain
  src.connect(master);
}

// Load in an audio track using fetch() and decodeAudioData()
export function fetchAndAttachAudioFile(
  audioCtx: AudioContext,
  fetchOptions: {
    input: RequestInfo | URL;
    init?: RequestInit;
  },
  master: AudioNode
): void {
  createHTMLAudioElement(
    fetchOptions.input instanceof URL
      ? fetchOptions.input.href
      : fetchOptions.input.toString()
  );
  return connectMediaElementSource(audioCtx, master);
}
