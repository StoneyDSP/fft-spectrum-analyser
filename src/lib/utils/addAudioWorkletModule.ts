export async function addAudioWorkletModule(
  audioWorklet: AudioWorklet,
  moduleURL: string | URL,
  options?: WorkletOptions | undefined
): Promise<void> {
  return audioWorklet.addModule(moduleURL, options);
}
