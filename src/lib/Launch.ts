import { createSpectrumAnalyser } from "./SpectrumAnalyser";
import {
  addAudioWorkletModule,
  createAudioContext,
  createAudioWorkletNode,
  getAudioWorklet,
} from "./utils";

export function Launch(
  moduleURL: string | URL,
  name: string,
  audioContextOptions?: AudioContextOptions,
  workletOptions?: WorkletOptions,
  workletNodeOptions?: AudioWorkletNodeOptions
): () => void {
  const audioContext: AudioContext = createAudioContext(audioContextOptions);
  const audioWorklet: AudioWorklet = getAudioWorklet(audioContext);

  let spectrum: ReturnType<typeof createSpectrumAnalyser> | null = null;
  let master: GainNode | null = null;
  let workletNode: AudioWorkletNode | null = null;
  let started = false;

  const onClick = async () => {
    // First click: build graph + resume audio, once
    if (!started) {
      started = true;

      await addAudioWorkletModule(audioWorklet, moduleURL, workletOptions);

      master = audioContext.createGain();

      workletNode = createAudioWorkletNode(
        audioContext,
        name,
        workletNodeOptions
      );

      workletNode.connect(master);

      /// Build spectrum analyzer
      spectrum = createSpectrumAnalyser(audioContext, master);
      spectrum.setFFTSize(32768);
      spectrum.setFloor(-120.0);
      spectrum.setCeiling(12.0);
      spectrum.setSmoothingTimeConstant(0.0); // “integration time 0ms”
      spectrum.setPersistence(0.0);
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
  const destroy = () => {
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

    // Optional: fully close the context
    try {
      void audioContext.close();
    } catch (e) {
      console.error(e);
    }
  };

  return destroy;
}
