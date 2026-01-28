export function connectAudioWorkletNode(
  sourceNode: AudioNode,
  destinationNode: AudioNode,
  output?: number | undefined,
  input?: number | undefined
): AudioNode {
  return sourceNode.connect(destinationNode, output, input);
}
