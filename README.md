# Project Name

Short, factual description of what this project is and what problem it solves.

No buzzwords.

---

## Quickstart

```sh
npm install
```

```sh
$ npm run dev

  VITE v7.3.1  ready in 113 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help

  Shortcuts
  press r + enter to restart the server
  press u + enter to show server url
  press o + enter to open in browser
  press c + enter to clear console
  press q + enter to quit
```

## Contents

- [Requirements](#requirements)
- [Tooling](#tooling)
- [Commands](#commands)
  - [Install](#install)
  - [Development](#development)
  - [Build](#build)
  - [Testing](#testing)
  - [Linting & Formatting](#linting--formatting)
  - [Git / Commits](#git--commits)
  - [Maintenance](#maintenance)
- [Settings](#settings)
- [Acknowledgements / Further Reading](#acknowledgements--further-reading)

## Requirements

- Node.js (LTS recommended)
- npm / yarn / pnpm (as preferred)

---

## Tooling

- Vite — development server & bundler
- TypeScript — static typing
- Vitest — testing
- ESLint — linting
- Prettier — formatting
- Husky — Git hooks

## Commands

### Install

```bash
npm install
```

### Development

Start the dev server (Vite):

```bash
npm run dev
```

### Build

Type-check and build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

### Testing

Run tests in watch mode:

```bash
npm run test
```

Run tests with UI:

```bash
npm run test:ui
```

Run tests with coverage:

```bash
npm run coverage
```

### Linting & Formatting

Run ESLint:

```bash
npm run lint
```

Format code with Prettier:

```bash
npm run format
```

### Git / Commits

Create a commit using commitizen:

```bash
npm run cm
```

*NOTE: This project uses conventional commits.*

### Maintenance

Remove build artifacts:

```bash
npm run clean
```

Remove node_modules:

```bash
npm run wipe
```

## Settings

Edit `settings.json` and relaunch the app.

- [`audioContextOptions`](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/AudioContext#options): An object used to configure the context. The available properties are:
  - `latencyHint`: The type of playback that the context will be used for, as a predefined string (`"balanced"`, `"interactive"` or `"playback"`) or a double-precision floating-point value indicating the preferred maximum latency of the context in seconds. The user agent may or may not choose to meet this request; check the value of AudioContext.baseLatency to determine the true latency after creating the context.

    - `"balanced"`: The browser balances audio output latency and power consumption when selecting a latency value.

    - `"interactive"` (default value): The audio is involved in interactive elements, such as responding to user actions or needing to coincide with visual cues such as a video or game action. The browser selects the lowest possible latency that doesn't cause glitches in the audio. This is likely to require increased power consumption.

    - `"playback"`: The browser selects a latency that will maximize playback time by minimizing power consumption at the expense of latency. Useful for non-interactive playback, such as playing music.

  - `sampleRate`: Indicates the sample rate to use for the new context. The value must be a floating-point value indicating the sample rate, in samples per second, for which to configure the new context; additionally, the value must be one which is supported by `AudioBuffer.sampleRate`. The value will typically be between 8,000 Hz and 96,000 Hz; the default will vary depending on the output device, but the sample rate 44,100 Hz is the most common. If the sampleRate property is not included in the options, or the options are not specified when creating the audio context, the new context's output device's preferred sample rate is used by default.

  - `sinkId`: Specifies the sink ID of the audio output device to use for the `AudioContext`. This can take one of the following value types:

    - A string representing the sink ID, retrieved for example via the deviceId property of the MediaDeviceInfo objects returned by `MediaDevices.enumerateDevices()`.

    - An object representing different options for a sink ID. Currently, this takes a single property, type, with a value of none. Setting this parameter causes the audio to be processed without being played through any audio output device.

- [`workletOptions`](https://developer.mozilla.org/en-US/docs/Web/API/Worklet/addModule#options): An object with any of the following options:
  - `credentials`: A [`Request.credentials`](https://developer.mozilla.org/en-US/docs/Web/API/Request/credentials) value that indicates whether to send credentials (e.g., cookies and HTTP authentication) when loading the module. Can be one of `"omit"`, `"same-origin"`, or `"include"`. Defaults to `"same-origin"`.

- [`audioWorkletNodeOptions`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletNode/AudioWorkletNode#options): An object containing zero or more of the following optional properties to configure the new node:
  - `numberOfInputs`: The value to initialize the [`numberOfInputs`](https://developer.mozilla.org/en-US/docs/Web/API/AudioNode/numberOfInputs) property to. Defaults to `1`.
  - `numberOfOutputs`: The value to initialize the [`numberOfOutputs`](https://developer.mozilla.org/en-US/docs/Web/API/AudioNode/numberOfOutputs) property to. Defaults to `1`.
  - `outputChannelCount`: An array defining the number of channels for each output. For example, `outputChannelCount: [n, m]` specifies the number of channels in the first output to be `n` and the second output to be `m`. The array length must match `numberOfOutputs`
  - `parameterData`: An object containing the initial values of custom [`AudioParam`](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam) objects on this node (in its [`parameters`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletNode/parameters) property), with key being the name of a custom parameter and value being its initial value.
  - `processorOptions`: Any additional data that can be used for custom initialization of the underlying [`AudioWorkletProcessor`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletProcessor).

## Acknowledgements / Further Reading

<!-- list any quoted sources, reference materials, and persons/articles of interest here -->

- [MDN Web Docs: Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
  - [`AudioContext`](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext)
  - [`AudioNode`](https://developer.mozilla.org/en-US/docs/Web/API/AudioNode)
  - [`AudioWorklet`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet)
  - [`AudioWorkletNode`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletNode)
  - [`AudioWorkletProcessor`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletProcessor)
  - [`AudioWorkletGlobalScope`](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorkletGlobalScope)
  - [`AudioParam`](https://developer.mozilla.org/en-US/docs/Web/API/AudioParam)

---
