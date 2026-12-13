import { useEffect, useState } from "react";
import { searchPages } from "../site";

let index;
export function useSearch(query, group) {
  const [fullText, setFullText] = useState(index);
  const [failed, setFailed] = useState(false);
  const searching = !!query.trim();
  useEffect(() => {
    if (!searching || fullText) return;
    let active = true;
    import("../content/catalog.json")
      .then(({ default: pages }) => {
        index = Object.fromEntries(pages.map((p) => [p.key, p.search]));
        if (active) setFullText(index);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [searching, fullText]);
  return {
    hits: searchPages(query, group, fullText),
    pending: searching && !failed && !fullText,
    limited: searching && failed && !fullText,
  };
}
