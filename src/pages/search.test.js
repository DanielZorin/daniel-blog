import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SearchPage from "./search.component";

jest.mock("../redux/firebase", () => ({
  firebaseFetchAllPostsForSearch: async () => [
    {id:"en-ankara", title:"Turkey: Ankara", date:"2023-03-17", post_type:"trip",
      content:[{type:"text",src:"A train [ride]"}, {type:"image", src:"https://photos.jfaranime.workers.dev/a/b.jpg"}], preview:""},
    {id:"en-guide-turkey", title:"Turkey guide", date:"2021-06-01", post_type:"other", content:"Guide", preview:""},
    {id:"en-new-year-2024", title:"New Year", date:"2024-01-01", post_type:"other", content:"", preview:""}
  ],
  firebaseFetchContents: async () => [{id:"ankara",country_eng:"turkey"}],
  firebaseFetchPage: async () => [{eng_name:"turkey",rus_name:"Turkey",cities:["Ankara"]}]
}));

function openSearch(url) {
  render(<QueryClientProvider client={new QueryClient()}>
    <MemoryRouter initialEntries={[url]} future={{v7_startTransition:true,v7_relativeSplatPath:true}}>
      <Routes><Route path="/:lang/search/:query?" element={<SearchPage />} /></Routes>
    </MemoryRouter>
  </QueryClientProvider>);
}

test("combines geography, keywords and dates, resets, and separates guides from recaps", async () => {
  openSearch("/en/search");
  await screen.findByText("Results · 3");
  const select = (label, value) => fireEvent.change(screen.getByLabelText(label), {target:{value}});
  select("Continent", "Asia");
  select("Country", "Turkey");
  screen.getByText("Results · 2");
  select("City", "Ankara");
  select("Year", "2023");
  select("Keywords", "[ride]");
  screen.getByText("Results · 1");
  expect(screen.getByText("[ride]").tagName).toBe("MARK");
  expect(screen.getByRole("link", {name:/Turkey: Ankara/}).getAttribute("href")).toBe("/en/post/ankara");
  select("From","2023-03-18");
  screen.getByText("No results found.");
  fireEvent.click(screen.getByText("Clear all"));
  select("Post type","guide");
  screen.getByText("Results · 1");
  screen.getByText("Turkey guide");
});

test("old keyword URLs still work", async () => {
  openSearch("/en/search/train");
  await screen.findByText("Results · 1");
});
