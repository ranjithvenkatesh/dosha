import { useEffect, useRef } from "react";

/** Moves keyboard and screen reader focus to the element (usually the screen's heading) when it mounts. */
export function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return ref;
}
