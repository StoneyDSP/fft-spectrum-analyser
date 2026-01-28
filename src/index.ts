import {
  audioContextOptions,
  audioWorkletNodeOptions,
  workletOptions,
} from "#settings.json";
import { Launch } from "./lib/Launch";

import workletUrl from "./processors/white-noise-processor?worker&url";

void Launch(workletUrl, "white-noise-processor", {
  audioContextOptions: audioContextOptions satisfies AudioContextOptions,
  workletOptions: workletOptions satisfies WorkletOptions,
  workletNodeOptions: audioWorkletNodeOptions satisfies AudioWorkletNodeOptions,
});
