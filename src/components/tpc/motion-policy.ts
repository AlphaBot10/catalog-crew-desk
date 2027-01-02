export function shouldAnimateProduct({ playing, visible, foreground, reduced }: {
  playing: boolean;
  visible: boolean;
  foreground: boolean;
  reduced: boolean;
}) {
  return playing && visible && foreground && !reduced;
}