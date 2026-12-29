import React from "react";
import "./header.style.scss";
import { NavLink, Link } from "react-router-dom";
import LanguageSwitcher from "./language-switcher.component.js";
import useLanguage from "../redux/use-language.js";
import { t } from "../i18n";

function Header() {
  const { language } = useLanguage();
  const lang = language || "en";

  const addLang = (s) => {
    return "/" + lang + s;
  };

  return (
    <header className="site-header">
      <div className="site-header-bar">
        <Link className="site-brand" to={language ? addLang("") : "/"}>
          <span className="site-brand-name">Daniel A. Zorin</span>
          <span className="site-brand-tag">
            {t(lang, "Путевые заметки", "Travel notes", "Notas de viaje")}
          </span>
        </Link>
        <LanguageSwitcher />
      </div>
      <nav className="nav-main">
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("")} end>
            {t(lang, "Главная", "Home", "Inicio")}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/history")}>
            {t(lang, "Хронология", "History", "Historial")}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/list")}>
            {t(lang, "Страны", "Countries", "Países")}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/guides")}>
            {t(lang, "Обзоры", "Guides", "Guías")}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/stats")}>
            {t(lang, "Статистика", "Stats", "Estadísticas")}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Header;
