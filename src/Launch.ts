import { SpectrumAnalyser } from "./lib/SpectrumAnalyser";
import { addAudioWorkletModule } from "./lib/utils/addAudioWorkletModule";
import { createAudioContext } from "./lib/utils/createAudioContext";
import { createAudioWorkletNode } from "./lib/utils/createAudioWorkletNode";
import { getAudioWorklet } from "./lib/utils/getAudioWorklet";
export { addAudioWorkletModule } from "./lib/utils/addAudioWorkletModule";
export { connectAudioWorkletNode } from "./lib/utils/connectAudioWorkletNode";
export { createAudioContext } from "./lib/utils/createAudioContext";
export { createAudioWorkletNode } from "./lib/utils/createAudioWorkletNode";
export { getAudioWorklet } from "./lib/utils/getAudioWorklet";

export function Launch(
  moduleURL: string | URL,
  name: string,
  options: {
    audioContextOptions?: AudioContextOptions | undefined;
    workletOptions?: WorkletOptions | undefined;
    audioWorkletNodeOptions?: AudioWorkletNodeOptions | undefined;
  }
): () => void {
  const { audioContextOptions, audioWorkletNodeOptions, workletOptions } =
    options;

  const audioContext: AudioContext = createAudioContext(audioContextOptions);
  const audioWorklet: AudioWorklet = getAudioWorklet(audioContext);

  let cv: HTMLCanvasElement | null = null;
  let spectrum: SpectrumAnalyser | null = null;
  let master: GainNode | null = null;
  let workletNode: AudioWorkletNode | null = null;
  let started: boolean = false;

  // ---- App
  const app = document.getElementById("app") as HTMLDivElement;
  app.style.width = "100vw";
  app.style.height = "100vh";
  app.style.background = "black";
  app.style.textAlign = "center";
  app.style.lineHeight = "100vh";
  app.style.color = "white";
  app.style.fontSize = "xx-large";
  app.innerHTML = "Click me!";

  // ---- Canvas
  cv = document.createElement("canvas");
  cv.id = "spectrum";
  cv.style.position = "fixed";
  cv.style.left = "0";
  cv.style.top = "0";
  cv.style.width = "100vw";
  cv.style.height = "100vh";
  cv.style.display = "block";
  cv.style.background = "black";

  const onClick: () => Promise<void> = async () => {
    // First click: build graph + resume audio, once
    if (!started) {
      started = true;

      // ---- App
      app.style.display = "none";
      app.style = "";
      app.innerHTML = "";

      // ---- Canvas
      document.body.appendChild(cv);

      await addAudioWorkletModule(audioWorklet, moduleURL, workletOptions);

      master = audioContext.createGain();

      workletNode = createAudioWorkletNode(
        audioContext,
        name,
        audioWorkletNodeOptions
      );

      workletNode.connect(master);

      /// Build spectrum analyzer
      spectrum = SpectrumAnalyser.createSpectrumAnalyser(
        audioContext,
        master,
        cv
        // {
        //   mode: "LR",
        //   fftSize: 32768,
        //   minDecibels: -120.0,
        //   maxDecibels: 12.0,
        //   smoothingTimeConstant: 0.0,
        //   persistence: 0.5,
        // }
      );
      spectrum.setFFTSize(32768);
      spectrum.setFloor(-120.0);
      spectrum.setCeiling(12.0);
      spectrum.setSmoothingTimeConstant(0.0); // “integration time 0ms”
      spectrum.setPersistence(0.5);
      spectrum.setMode("LR"); // "M" or "LR"

      master.connect(audioContext.destination);

      // Resume
      if (audioContext.state !== "running") {
        await audioContext.resume();
      }
      return;
    }

    // Later clicks: keep the toggle if needed
    if (audioContext.state === "running") {
      await audioContext.suspend();
    } else if (audioContext.state === "suspended") {
      await audioContext.resume();
    }
  };

  document.addEventListener("click", onClick);

  // Cleanup for HMR / navigation
  const destroy: () => void = () => {
    document.removeEventListener("click", onClick);

    try {
      spectrum?.destroy();
    } catch (e) {
      console.error(e);
    }
    try {
      workletNode?.disconnect();
    } catch (e) {
      console.error(e);
    }
    try {
      master?.disconnect();
    } catch (e) {
      console.error(e);
    }
    try {
      cv?.remove();
    } catch (e) {
      console.error(e);
    }

    // Optional: fully close the context
    try {
      void audioContext.close();
    } catch (e) {
      console.error(e);
    }
  };

  return destroy;
}
