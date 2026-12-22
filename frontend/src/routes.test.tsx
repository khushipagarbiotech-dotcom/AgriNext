// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { allRoutes } from "./data/nav";

afterEach(cleanup);
vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("offline"))));
window.scrollTo = () => {};

describe("every navigation route renders", () => {
  it("covers all 21 nav entries", () => expect(allRoutes).toHaveLength(21));
  for (const route of allRoutes) {
    it(`renders ${route}`, () => {
      const { container } = render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>);
      expect(container.querySelector("h1")).not.toBeNull();
      expect(container.textContent).toContain("© 2026 AgriNext Team");
      expect(container.textContent).toContain("Khushi Pagar and Nikhil Gosavi");
      expect(container.textContent).not.toContain("Page not found");
    });
  }
  it("shows 404 for unknown route", () => {
    const { container } = render(<MemoryRouter initialEntries={["/nope"]}><App /></MemoryRouter>);
    expect(container.textContent).toContain("Page not found");
  });
  it("all external links are safe and open in new tab", () => {
    for (const route of ["/tools", "/databases", "/biotechnology"]) {
      const { container, unmount } = render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>);
      const ext = Array.from(container.querySelectorAll("a[href^='http']"));
      expect(ext.length).toBeGreaterThan(5);
      for (const a of ext) { expect(a.getAttribute("target")).toBe("_blank"); expect(a.getAttribute("rel")).toBe("noopener noreferrer"); }
      unmount();
    }
  });
});
