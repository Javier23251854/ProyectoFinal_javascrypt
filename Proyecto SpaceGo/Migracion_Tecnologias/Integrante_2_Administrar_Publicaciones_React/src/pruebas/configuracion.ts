import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Cada prueba parte de los datos de prueba originales
beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
});
