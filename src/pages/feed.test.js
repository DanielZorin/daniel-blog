import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route, useNavigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import FeedPage from "./feed.component";
import TripPage from "./trip.component";

jest.mock("../redux/firebase", () => ({
  firebaseFetchPostFeed: async (lang, page) => ({
    totalPages: 3, totalPosts: 30,
    posts: [{id: "example", title: "Page " + page, preview: "Photo"}],
  }),
  firebaseFetchPost: async () => ({
    title: "Trip", post_type: "trip",
    content: [{type: "image", src: "/example.jpg", width: 900, height: 1200}],
  }),
  firebaseFetchContents: async () => [],
}));

function Article() {
  const navigate = useNavigate();
  return <><button onClick={() => navigate(-1)}>Back</button><TripPage /></>;
}

test("returning from a lazy-loaded article restores page two and its scroll position", async () => {
  window.scrollTo = jest.fn();
  const {container} = render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/en"]} future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
        <Routes>
          <Route path="/:lang" element={<FeedPage />} />
          <Route path="/:lang/post/:tripId" element={<Article />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  fireEvent.click(await screen.findByText("2"));
  await screen.findByText("Page 2");
  window.scrollY = 1280;
  fireEvent.click(screen.getByText("Read more"));
  await screen.findByText("Trip");
  const photo = container.querySelector(".trip-photo");
  expect(photo.getAttribute("loading")).toBe("lazy");
  expect([photo.width, photo.height]).toEqual([900, 1200]);
  window.scrollY = 0;
  fireEvent.click(screen.getByText("Back"));
  await screen.findByText("Page 2");
  expect(window.scrollTo).toHaveBeenLastCalledWith({top: 1280, behavior: "instant"});
});
