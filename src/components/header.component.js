import React from "react";
import "./header.style.scss";
import { NavLink, Link } from "react-router-dom";
import LanguageSwitcher from "./language-switcher.component.js";
import useLanguage from "../redux/use-language.js";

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
            {lang === "ru" ? "Путевые заметки" : "Travel notes"}
          </span>
        </Link>
        <LanguageSwitcher />
      </div>
      <nav className="nav-main">
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("")} end>
            {lang === "ru" ? "Главная" : "Home"}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/history")}>
            {lang === "ru" ? "Хронология" : "History"}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/list")}>
            {lang === "ru" ? "Страны" : "Countries"}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/guides")}>
            {lang === "ru" ? "Обзоры" : "Guides"}
          </NavLink>
        </div>
        <div className="nav-item">
          <NavLink className="menuLink" to={addLang("/stats")}>
            {lang === "ru" ? "Статистика" : "Stats"}
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Header;
