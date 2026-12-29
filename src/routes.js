import { Outlet, createRoutesFromElements, useLocation } from "react-router-dom";
import "./index.css";
import Header from "./components/header.component.js";
import StatsPage from "./pages/stats.component.js";
import ContentsPage from "./pages/contents.component.js";
import TripPage from "./pages/trip.component.js";
import YearPage from "./pages/year.component.js";
import CountryPage from "./pages/country.component.js";
import NotFoundPage from "./pages/not-found.component.js";
import CountryListPage from "./pages/country-list.component.js";
import { Route } from "react-router-dom";
import SearchPage from "./pages/search.component";
import { Helmet } from "react-helmet";
import Contacts from "./pages/contacts.component.js";
import Plans from "./pages/plans.component.js";
import { SearchBox } from "./components/search-box.js";
import StartPage from "./pages/start.component.js";
import FeedPage from "./pages/feed.component.js";
import GuidesPage from "./pages/guides.component.js";
import { useEffect, useState } from "react";
import ReactGA from "react-ga4";

function Layout() {
  const [isMobile, setIsMobile] = useState(false);
  const location = useLocation();

  // Function to check if the viewport width is less than 768px (typical mobile breakpoint)
  const checkIsMobile = () => {
    const viewportWidth = window.innerWidth;
    if (viewportWidth < 768) {
      setIsMobile(true);
    } else {
      setIsMobile(false);
    }
  };

  useEffect(() => {
    checkIsMobile();
    window.addEventListener("resize", checkIsMobile);
    return () => {
      window.removeEventListener("resize", checkIsMobile);
    };
  }, []);

  // SPA navigations do not reload the page, so send a GA4 pageview on each route.
  // Live search edits update the URL without recording each keystroke.
  const prefix = location.pathname.split("/")[1];
  const pageLanguage = ["ru", "es"].includes(prefix) ? prefix : "en";
  const page = location.pathname.includes("/search") ? location.pathname : location.pathname + location.search;
  useEffect(() => {
    ReactGA.send({ hitType: "pageview", page, title: document.title });
  }, [page]);

  return (
    <div className="App">
      <Header />
      <div className="layout-shell flex flex-col md:flex-row w-full">
        <div className="layout-main md:w-4/5 flex flex-col">
          <Outlet />
        </div>
        {isMobile ? (
          <div className="layout-sidebar md:hidden flex flex-col items-start w-full mt-2">
            <div className="sidebar-panel w-full">
              <div className="sidebar-section w-full">
                <SearchBox />
              </div>
              <div className="sidebar-section w-full">
                <Contacts />
              </div>
              <div className="sidebar-section w-full">
                <Plans />
              </div>
            </div>
          </div>
        ) : (
          <div className="layout-sidebar hidden md:flex flex-col items-start w-1/5">
            <div className="sidebar-panel w-full">
              <div className="sidebar-section w-full">
                <SearchBox />
              </div>
              <div className="sidebar-section w-full">
                <Contacts />
              </div>
              <div className="sidebar-section w-full">
                <Plans />
              </div>
            </div>
          </div>
        )}
      </div>
      <Helmet htmlAttributes={{ lang: pageLanguage }}>
        <title>Daniel A. Zorin</title>
      </Helmet>
    </div>
  );
}

const routes = createRoutesFromElements(
  <Route element={<Layout />}>
    <Route path="/" element={<StartPage />} />
    <Route path="/:lang" element={<FeedPage />} />
    <Route path="/:lang/history" element={<ContentsPage />} />
    <Route path="/:lang/trip/:tripId" element={<TripPage />} />
    <Route path="/:lang/post/:tripId" element={<TripPage />} />
    <Route exact path="/:lang/year/:year" element={<YearPage />} />
    <Route exact path="/:lang/country/:countryId" element={<CountryPage/>} />
    <Route exact path="/:lang/stats" element={<StatsPage />} />
    <Route exact path="/:lang/guides" element={<GuidesPage />} />
    <Route exact path="/:lang/list" element={<CountryListPage />} />
    <Route exact path="/:lang/search/:query?" element={<SearchPage/>} />
    <Route path="/:lang/*" element={<NotFoundPage />} />
  </Route>
);

export default routes;
