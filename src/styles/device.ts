import { breakpoints } from "./breakpoints";

export const device = {
  xl: `(max-width: ${breakpoints.xl})`,
  lg: `(max-width: ${breakpoints.lg})`,
  md: `(max-width: ${breakpoints.md})`,
  sm: `(max-width: ${breakpoints.sm})`,
  xs: `(max-width: ${breakpoints.xs})`,
  /** Phones held sideways (e.g. 844×390): wide enough for desktop rules, but very short. */
  shortLandscape: `(max-height: 500px) and (orientation: landscape)`,
};
