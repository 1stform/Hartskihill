import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom has no ResizeObserver; SupporterCarousel needs one. The stub never
// fires, so the carousel reads `--visible-logos` once (empty in jsdom → 0
// visible), which keeps its Previous/Next controls rendered for the tests.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollTo ??= function scrollTo() {};
Element.prototype.scrollIntoView ??= function scrollIntoView() {};

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});
