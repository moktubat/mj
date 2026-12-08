import type { gsap } from "gsap";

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
  animations: gsap.core.Animation[],
  rootMargin = "100px 0px",
): () => void {
  if (!target || typeof IntersectionObserver === "undefined") return () => {};

  const pausedHere = new Set<gsap.core.Animation>();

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
