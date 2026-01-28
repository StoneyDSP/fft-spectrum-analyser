import {
  audioContextOptions,
  audioWorkletNodeOptions,
  workletOptions,
} from "#options.json";
import { Launch } from "./Launch";

import workletUrl from "./processors/white-noise-processor?worker&url";

void Launch(workletUrl, "white-noise-processor", {
  audioContextOptions: audioContextOptions satisfies AudioContextOptions,
  workletOptions: workletOptions satisfies WorkletOptions,
  audioWorkletNodeOptions:
    audioWorkletNodeOptions satisfies AudioWorkletNodeOptions,
});
