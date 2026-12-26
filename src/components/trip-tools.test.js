import React from "react";
import { fireEvent, render, screen, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import TripPage from "../pages/trip.component";

jest.mock("../redux/firebase", () => ({
  firebaseFetchPost: async id => ({ title: id, post_type: "trip", content: [] }),
  firebaseFetchContents: async () => ["new", "pending", "current", "old", "other", "related"]
    .map(id => ({ id, name: id, country_eng: id === "other" ? "france" : "italy",
      link: id === "pending" ? "" : "trip/" + id })),
}));

function openTrip(path) {
  render(<QueryClientProvider client={new QueryClient()}>
    <MemoryRouter initialEntries={[path]} future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
      <Routes><Route path="/:lang/trip/:tripId" element={<TripPage />} /></Routes>
    </MemoryRouter>
  </QueryClientProvider>);
}

test("skips unpublished trips, excludes neighbors from related cards and handles newest trip", async () => {
  window.scrollTo = jest.fn();
  openTrip("/en/trip/current");
  const next = await screen.findByRole("link", {name:/Next trip/});
  expect(next.getAttribute("href")).toBe("/en/trip/new");
  expect(screen.getByRole("link",{name:/Previous trip/}).getAttribute("href")).toBe("/en/trip/old");
  expect(screen.getAllByRole("link")).toHaveLength(3);
  screen.getByRole("link",{name:"related"});
  fireEvent.click(next);
  await screen.findByRole("heading",{name:"new"});
  expect(screen.queryByText(/Next trip/)).toBeNull();
  expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:"instant"});
});

test("progress adapts to article resizing and back to top respects reduced motion", async () => {
  let resize;
  window.ResizeObserver = class {
    constructor(callback) { resize = callback; }
    observe() {}
    disconnect() {}
  };
  window.matchMedia = () => ({ matches: true });
  window.scrollTo = jest.fn();
  openTrip("/ru/trip/related");
  await screen.findByText(/Следующая поездка/);
  expect(screen.queryByText(/Предыдущая поездка/)).toBeNull();
  const bar = screen.getByRole("progressbar");
  const article = screen.getByRole("article");
  let height = window.innerHeight + 1000;
  article.getBoundingClientRect = () => ({top:-500, height});
  window.scrollY = 500;
  fireEvent.scroll(window);
  expect(bar.getAttribute("aria-valuenow")).toBe("50");
  height += 1000;
  act(() => resize());
  expect(bar.getAttribute("aria-valuenow")).toBe("25");
  fireEvent.click(screen.getByRole("button",{name:/Наверх/}));
  expect(document.activeElement.tagName).toBe("H1");
  expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:"instant"});
});
