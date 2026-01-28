import {
  audioContextOptions,
  audioWorkletNodeOptions,
  workletOptions,
} from "#settings.json";
import { Launch } from "./lib/Launch";

import whiteNoiseWorkletUrl from "./processors/white-noise-processor.ts?url";

void Launch(whiteNoiseWorkletUrl, "white-noise-processor", {
  audioContextOptions: audioContextOptions satisfies AudioContextOptions,
  workletOptions: workletOptions satisfies WorkletOptions,
  workletNodeOptions: audioWorkletNodeOptions satisfies AudioWorkletNodeOptions,
});
