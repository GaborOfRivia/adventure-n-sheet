export type WizardSpeechPlacement = { left: number; top: number; tailX: number };

/** Place the projected head dialogue above the character and within the canvas. */
export function placeWizardSpeech(
  anchorX: number, anchorY: number, sceneWidth: number, sceneHeight: number,
  bubbleWidth: number, bubbleHeight: number,
): WizardSpeechPlacement | undefined {
  const values = [anchorX, anchorY, sceneWidth, sceneHeight, bubbleWidth, bubbleHeight];
  if (!values.every(Number.isFinite) || sceneWidth <= 0 || sceneHeight <= 0 || bubbleWidth <= 0 || bubbleHeight <= 0) return;
  if (anchorX < 0 || anchorX > sceneWidth || anchorY < 0 || anchorY > sceneHeight) return;
  const pad = 8, gap = 11;
  const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), Math.max(lo, hi));
  const left = clamp(anchorX - bubbleWidth/2, pad, sceneWidth - bubbleWidth - pad);
  const top = clamp(anchorY - bubbleHeight - gap, pad, sceneHeight - bubbleHeight - pad);
  const tailX = clamp(anchorX - left, 11, bubbleWidth - 11);
  return { left: Math.round(left), top: Math.round(top), tailX: Math.round(tailX) };
}
