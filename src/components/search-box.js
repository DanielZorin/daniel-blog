import { Link, useNavigate } from "react-router-dom";
import useLanguage from "../redux/use-language.js";

export function SearchBox() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const path = "/" + (language || "en") + "/search";
  const ru = language === "ru";
  return (
    <>
      <form className="searchBox flex" onSubmit={event => {
        event.preventDefault();
        const term = event.currentTarget.elements.keyword.value.trim();
        navigate(path + (term ? "?q=" + encodeURIComponent(term) : ""));
      }}>
        <input name="keyword" type="search" className="search-input flex-grow min-w-0"
          placeholder={ru ? "Поиск…" : "Search…"} aria-label={ru ? "Поиск" : "Search"} />
        <button type="submit" className="searchButton" aria-label={ru ? "Искать" : "Search"}>🔍</button>
      </form>
      <Link className="tripLink text-sm" to={path}>{ru ? "Расширенный поиск" : "Advanced search"}</Link>
    </>
  );
}
