import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function usePageAnchor(ready) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!ready || !hash) return;
    let id;
    try {
      id = decodeURIComponent(hash.slice(1));
    } catch {
      return; // Ignore malformed percent escapes in a shared link.
    }
    const target = document.getElementById(id);
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [ready, hash]);
}
