// Telling one swipe on a trackpad from the next. A swipe comes as a stream of small steps that climbs,
// then glides down for a second or more after the fingers have left, so a page turns on the first real
// step and then not again until that stream has died down and climbs once more. A pause alone says
// nothing: a busy computer leaves gaps in the middle of a glide too.

/** Call it with each sideways step and when it came (ms). It answers 1 or -1 when a new swipe starts, else 0. */
export function swipes() {
  let last = -1e9, turned = -1e9, was = 0, way = 0, peak = 0, low = 0;
  let ready = true, falling = false;
  return (step: number, at: number): -1 | 0 | 1 => {
    const size = Math.abs(step), to = Math.sign(step) as -1 | 0 | 1, gap = at - last;
    // A long rest; a stream that had died down and climbs again; the other way; or the next notch of a
    // wheel that tilts, whose steps are all one size.
    if (gap > 500 || (falling && size > low * 1.8 + 12) || (to !== way && size > 6) || (gap > 140 && at - turned > 600 && size >= was * 0.9)) ready = true;
    last = at;
    was = size;
    if (ready && size > 3) {
      ready = falling = false;
      turned = at;
      way = to;
      peak = size;
      return to;
    }
    peak = Math.max(peak, size);
    low = falling ? Math.min(low, size) : size;
    falling ||= size < peak * 0.5;
    return 0;
  };
}
