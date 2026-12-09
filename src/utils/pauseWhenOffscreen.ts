/** Anything that can be paused and resumed: GSAP tweens/timelines, or an adapter around a Web Animation. */
export interface Pausable {
  paused(): boolean;
  pause(): unknown;
  resume(): unknown;
}

/**
 * Pauses endless GSAP animations while `target` is outside the viewport and resumes
 * them when it comes back. Only animations that were playing get paused (and later
 * resumed), so an animation that is still waiting to start stays untouched.
 *
 * Off-screen loops otherwise keep rewriting inline styles every frame, which costs
 * style recalculation on every frame even when nothing on screen moves.
 *
 * Returns a cleanup function.
 */
export function pauseWhenOffscreen(
  target: Element | null,
  animations: Pausable[],
  rootMargin = "100px 0px",
): () => void {
  if (!target || typeof IntersectionObserver === "undefined") return () => {};

  const pausedHere = new Set<Pausable>();

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        pausedHere.forEach((a) => a.resume());
        pausedHere.clear();
      } else {
        animations.forEach((a) => {
          if (!a.paused()) {
            a.pause();
            pausedHere.add(a);
          }
        });
      }
    },
    { rootMargin },
  );
  io.observe(target);

  return () => io.disconnect();
}
