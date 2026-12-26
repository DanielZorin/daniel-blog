import React, { useLayoutEffect, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { firebaseFetchContents } from "../redux/firebase";
import { cardPreviewSrc } from "../card-preview";
import "./trip-tools.css";

export function ReadingTools({ article, language }) {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const navigation = useNavigationType();
  const { hash } = useLocation();
  const ru = language === "ru";

  useLayoutEffect(() => {
    const element = article.current;
    const header = document.querySelector(".site-header");
    if (navigation === "PUSH" && !hash) window.scrollTo({ top: 0, behavior: "instant" });

    function update() {
      const rect = element.getBoundingClientRect();
      const top = header?.offsetHeight || 0;
      const distance = rect.height - window.innerHeight + top;
      const fraction = distance > 0 ? (top - rect.top) / distance : 0;
      setProgress(Math.round(100 * Math.min(1, Math.max(0, fraction))));
      setShowTop(window.scrollY > window.innerHeight * 0.6);
    }

    update();
    // Lazy photos change the article height even while the reader is stationary.
    const observer = window.ResizeObserver && new ResizeObserver(update);
    observer?.observe(element);
    if (header) observer?.observe(header);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [article, hash, navigation]);

  function backToTop() {
    article.current.querySelector("h1")?.focus({ preventScroll: true });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
  }

  return (
    <>
      <div className="reading-progress" role="progressbar" aria-valuenow={progress}
        aria-label={ru ? "Прогресс чтения" : "Reading progress"}
        style={{ transform: "scaleX(" + progress / 100 + ")" }} />
      {showTop && (
        <button type="button" className="reading-top" onClick={backToTop}>
          ↑ {ru ? "Наверх" : "Back to top"}
        </button>
      )}
    </>
  );
}

export function TripNavigation({ tripId, language }) {
  const { data } = useQuery({
    queryKey: ["contents", language],
    queryFn: () => firebaseFetchContents(language),
    staleTime: Infinity,
  });
  // History is newest first. Unpublished entries have no link.
  const trips = (data || []).filter(entry => entry.id && entry.link);
  const index = trips.findIndex(entry => entry.id === tripId);
  if (index < 0 || trips.length < 2) return null;

  const current = trips[index];
  const older = trips[index + 1];
  const newer = trips[index - 1];
  const country = current.country_eng || current.country_rus;
  const related = trips.filter(entry =>
    country && (entry.country_eng || entry.country_rus) === country &&
    ![tripId, older?.id, newer?.id].includes(entry.id)
  ).slice(0, 3);
  const ru = language === "ru";
  const path = entry => "/" + language + "/" + entry.link;

  return (
    <nav className="trip-navigation" aria-label={ru ? "Другие поездки" : "More trips"}>
      <div className="trip-neighbors">
        {older && <Link to={path(older)} rel="prev" className="card">
          <span>← {ru ? "Предыдущая поездка" : "Previous trip"}</span>{older.name}
        </Link>}
        {newer && <Link to={path(newer)} rel="next" className="card">
          <span>{ru ? "Следующая поездка" : "Next trip"} →</span>{newer.name}
        </Link>}
      </div>
      {related.length > 0 && <>
        <h2>{ru ? "Похожие поездки" : "Related trips"}</h2>
        <div className="trip-related">
          {related.map(entry => (
            <Link key={entry.id} to={path(entry)} className="card">
              <img alt="" loading="lazy" src={cardPreviewSrc(entry.preview)} />
              <span>{entry.name}</span>
            </Link>
          ))}
        </div>
      </>}
    </nav>
  );
}
