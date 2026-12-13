// Only fixed action names leave the browser. No URL, search, estimate or identifier.
export const actions = [
  "home",
  "rates",
  "rentals",
  "snow-school",
  "plan",
  "hours",
  "calculator",
  "pass-checkout",
  "rental-checkout",
  "school-booking",
  "empty-search",
];

export function countAction(action) {
  const feed = import.meta.env.VITE_HILL_FEED;
  if (
    import.meta.env.VITE_HILL_COUNTS !== "true" ||
    !feed?.startsWith("https://") ||
    !actions.includes(action) ||
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1"
  )
    return;
  fetch(new URL("/count/" + action, feed), {
    method: "POST",
    credentials: "omit",
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).catch(() => {});
}
