/// <reference lib="webworker" />

class WhiteNoiseProcessor extends AudioWorkletProcessor {
  constructor(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ..._args: ConstructorParameters<AudioWorkletProcessorConstructor>
  ) {
    super();
    // this.port.onmessage = (e) => {
    //   this.port.postMessage("construct");
    // };
  }

  process(
    _inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>
  ): boolean {
    // take the first output
    const output = outputs[0] ?? [];

    const customGain = parameters["customGain"]!;
    /// fill each channel with random values multiplied by gain
    output.forEach((channel) => {
      for (let i = 0; i < channel.length; i++) {
        // generate random value for each sample
        // Math.random range is [0; 1); we need [-1; 1]
        // this won't include exact 1 but is fine for now for simplicity
        channel[i] =
          (Math.random() * 2 - 1) *
          // the array can contain 1 or 128 values
          // depending on if the automation is present
          // and if the automation rate is k-rate or a-rate
          (customGain.length > 1 ? customGain[i]! : customGain[0]!);
      }
    });
    // as this is a source node which generates its own output,
    // we return true so it won't accidentally get garbage-collected
    // if we don't have any references to it in the main thread
    return true;
  }

  // define the customGain parameter used in process method
  static get parameterDescriptors() {
    return [
      {
        name: "customGain",
        defaultValue: 1.0,
        minValue: 0.0,
        maxValue: 1.0,
        automationRate: "a-rate",
      },
    ];
  }
}

void registerProcessor("white-noise-processor", WhiteNoiseProcessor);
