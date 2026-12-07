export function angleName(angle: number): string {
  if (angle === 0) return "front";
  if (Math.abs(angle) === 180) return "back";
  return angle > 0 ? `right${angle}` : `left${-angle}`;
}
