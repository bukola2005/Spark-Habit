import { useId } from 'react';

/**
 * A short id that is unique to one drawing, for SVG gradients and clips.
 * Several screens stay mounted at once (tabs, stacks), so a fixed id like
 * "glass-sage" would clash, and one drawing could borrow another's colours.
 */
export default function useSvgId() {
  return `s${useId().replace(/[^a-zA-Z0-9]/g, '')}-`;
}
