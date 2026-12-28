import type { PointerEvent as ReactPointerEvent } from "react";

interface PointerTracking {
  onMove: (event: PointerEvent) => void;
  onEnd: (event: PointerEvent) => void;
}

/** Follows one pointer from press to release, even when it leaves the element. */
export function trackPointer(press: ReactPointerEvent<HTMLElement>, { onMove, onEnd }: PointerTracking): void {
  const element = press.currentTarget;
  const { pointerId } = press;
  const listening = new AbortController();
  const { signal } = listening;

  element.setPointerCapture(pointerId);
  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    listening.abort();
    onEnd(event);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId === pointerId) onMove(event);
  };
  element.addEventListener("pointermove", move, { signal });
  element.addEventListener("pointerup", end, { signal });
  element.addEventListener("pointercancel", end, { signal });
  element.addEventListener("lostpointercapture", end, { signal });
}
