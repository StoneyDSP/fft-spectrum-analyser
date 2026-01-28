import {
  audioContextOptions,
  audioWorkletNodeOptions,
  workletOptions,
} from "#settings.json";
import { Launch } from "./lib/Launch";

void Launch(
  new URL("./processors/white-noise-processor.ts", import.meta.url),
  "white-noise-processor",
  {
    audioContextOptions: audioContextOptions satisfies AudioContextOptions,
    workletOptions: workletOptions satisfies WorkletOptions,
    workletNodeOptions:
      audioWorkletNodeOptions satisfies AudioWorkletNodeOptions,
  }
);
