import React from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container";
import { firebaseFetchAllPostsForSearch, firebaseFetchContents, firebaseFetchPage } from "../redux/firebase";
import { buildIndex, matches } from "../search-index";
import { cardPreviewSrc } from "../card-preview";

const russian = {
  Europe: "Европа", Asia: "Азия", Africa: "Африка", Oceania: "Океания",
  "North America": "Северная Америка", "South America": "Южная Америка",
  trip: "Путевые заметки", guide: "Обзоры", other: "Другое",
};
const english = { trip: "Travel notes", guide: "Guides", other: "Other" };

function highlight(text, term) {
  if (!term) return text;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp("(" + escaped + ")", "gi"))
    .map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part);
}

function snippet(entry, term) {
  const query = term.toLowerCase();
  const text = entry.body.toLowerCase().includes(query) ? entry.body : entry.preview || entry.body;
  const start = Math.max(0, text.toLowerCase().indexOf(query) - 75);
  const end = start + Math.max(200, term.length + 100);
  return <>{start > 0 && "…"}{highlight(text.slice(start, end), term)}{end < text.length && "…"}</>;
}

export default function SearchPage() {
  const { lang, query } = useParams();
  const ru = lang === "ru";
  const labels = ru ? russian : english;
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);
  const term = (filters.q ?? query ?? "").trim();
  const { data: index = [], isLoading, isError } = useQuery({
    queryKey: ["searchIndex", lang],
    queryFn: async () => {
      const [posts, contents, countries] = await Promise.all([
        firebaseFetchAllPostsForSearch(lang), firebaseFetchContents(lang), firebaseFetchPage("country_list", lang)
      ]);
      return buildIndex(posts, contents || [], countries || [], lang);
    },
    staleTime: 5 * 60 * 1000,
  });
  if (isLoading) return <LoadingContainer />;
  if (isError) return <p role="alert">{ru ? "Ошибка загрузки поиска." : "Could not load search data."}</p>;

  const change = (key, value) => {
    const next = new URLSearchParams(params);
    if (value || key === "q") next.set(key, value);
    else next.delete(key);
    if (key === "continent") next.delete("country");
    if (key === "country" || key === "continent") next.delete("city");
    if (key !== "limit") next.delete("limit");
    setParams(next, { replace: true });
  };
  const values = items => [...new Set(items.filter(Boolean))].sort((a,b) => a.localeCompare(b, lang));
  const regional = index.filter(p => matches(p, {continent: filters.continent}));
  const local = regional.filter(p => matches(p, {country: filters.country}));
  const transport = values(index.flatMap(p => p.transport));
  const results = local.filter(p => matches(p, {...filters, q: term}));
  const limit = Math.max(20, Number(filters.limit) || 20);
  const select = (key, label, options) => (
    <label>{label}
      <select value={filters[key] || ""} onChange={e => change(key, e.target.value)}>
        <option value="">{ru ? "Все" : "All"}</option>
        {options.map(value => <option key={value} value={value}>{labels[value] || value}</option>)}
      </select>
    </label>
  );
  return (
    <section className="search-results">
      <h1 className="page-title mb-4">{ru ? "Поиск" : "Search"}</h1>
      <div className="card search-filters">
        <label className="search-keywords">{ru ? "Ключевые слова" : "Keywords"}
          <input type="search" value={filters.q ?? query ?? ""} onChange={e => change("q", e.target.value)} />
        </label>
        {select("type", ru ? "Тип записи" : "Post type", ["trip", "guide", "other"])}
        {select("continent", ru ? "Континент" : "Continent", values(index.map(p => p.continent)))}
        {select("country", ru ? "Страна" : "Country", values(regional.map(p => p.country)))}
        {select("city", ru ? "Город" : "City", values(local.flatMap(p => p.cities)))}
        {select("year", ru ? "Год" : "Year", values(index.map(p => p.date.slice(0,4))).reverse())}
        {["from","to"].map(key => (
          <label key={key}>{key === "from" ? (ru ? "С" : "From") : (ru ? "По" : "To")}
            <input type="date" value={filters[key] || ""} onChange={e => change(key, e.target.value)} />
          </label>
        ))}
        {transport.length > 0 && select("transport", ru ? "Транспорт" : "Transport", transport)}
      </div>
      <div className="flex justify-between my-4">
        <span role="status">{ru ? "Найдено" : "Results"} · {results.length}</span>
        <Link className="tripLink" to={`/${lang}/search`}>{ru ? "Сбросить" : "Clear all"}</Link>
      </div>
      {!results.length && <p>{ru ? "Ничего не найдено." : "No results found."}</p>}
      <ul className="space-y-4">
        {results.slice(0,limit).map(entry => (
          <li key={entry.id}>
            <Link to={`/${lang}/post/${entry.id}`} className="card feed-card search-hit">
              <img alt="" src={cardPreviewSrc(entry.image)} />
              <div>
                <h2 className="feed-card-title">{highlight(entry.title, term)}</h2>
                <div className="feed-card-date">{entry.date} · {labels[entry.type]}</div>
                <p className="searchResultText">{snippet(entry, term)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {results.length > limit && <button className="tripLink my-4" onClick={() => change("limit", limit + 20)}>
        {ru ? "Показать ещё" : "Show more"}
      </button>}
    </section>
  );
}
