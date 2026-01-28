import { Launch } from "./lib/Launch";

/// Context

const contextOptions: AudioContextOptions = {
  sampleRate: 44100,
  latencyHint: 20,
};

/// Worklet

const workletOptions: WorkletOptions = {
  credentials: undefined,
};

/// WorkletNode

const workletNodeOptions: AudioWorkletNodeOptions = {
  numberOfInputs: 0,
  numberOfOutputs: 1,
  outputChannelCount: [1],
  parameterData: {},
};

void Launch(
  new URL("./processors/white-noise-processor.ts", import.meta.url),
  "white-noise-processor",
  contextOptions,
  workletOptions,
  workletNodeOptions
);
