// Testing Library's render, wrapped in the app's router. Components use
// React Router links and hooks, so they need a router around them. `route`
// sets the browser URL first, as a visit to that address would.
import { render as rtlRender } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";

export * from "@testing-library/react";
export function render(ui, { route, ...options } = {}) {
  if (route) history.replaceState(null, "", route);
  return rtlRender(ui, { wrapper: BrowserRouter, ...options });
}
