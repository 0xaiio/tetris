import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Vitest runs without globals here, so Testing Library's auto-cleanup does not
// register itself; mount counts would otherwise leak between files.
afterEach(() => {
  cleanup();
});
