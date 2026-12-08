"use client";

import { useSyncExternalStore } from "react";
import LoadingScreen from "./Loading/LoadingScreen";

const subscribe = () => () => {};

/**
 * Shows the loading screen until React has hydrated.
 *
 * The page itself is rendered underneath the overlay (not instead of it), so the
 * server HTML already contains the content and its styles: fonts and images start
 * loading straight away, and hydration attaches to existing DOM instead of building
 * the whole page on the client after the JS has run.
 *
 * `useSyncExternalStore` returns the server snapshot (false) while hydrating and the
 * client snapshot (true) right after, with no extra effect + setState pass.
 */
export default function HydrationWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <>
      {children}
      {!hydrated && (
        <>
          {/* Lock page scroll while the overlay covers it. This is in the server HTML,
              so it works before any JS runs, and disappears together with the overlay.
              `scrollbar-gutter: stable` on <html> keeps the layout from shifting. */}
          <style>{"html,body{overflow:hidden}"}</style>
          <LoadingScreen />
        </>
      )}
    </>
  );
}
