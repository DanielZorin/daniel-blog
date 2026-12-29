import { Link, useNavigate } from "react-router-dom";
import useLanguage from "../redux/use-language.js";
import { t } from "../i18n";

export function SearchBox() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const path = "/" + (language || "en") + "/search";
  return (
    <>
      <form className="searchBox flex" onSubmit={event => {
        event.preventDefault();
        const term = event.currentTarget.elements.keyword.value.trim();
        navigate(path + (term ? "?q=" + encodeURIComponent(term) : ""));
      }}>
        <input name="keyword" type="search" className="search-input flex-grow min-w-0"
          placeholder={t(language, "Поиск…", "Search…", "Buscar…")} aria-label={t(language, "Поиск", "Search", "Buscar")} />
        <button type="submit" className="searchButton" aria-label={t(language, "Искать", "Search", "Buscar")}>🔍</button>
      </form>
      <Link className="tripLink text-sm" to={path}>{t(language, "Расширенный поиск", "Advanced search", "Búsqueda avanzada")}</Link>
    </>
  );
}
