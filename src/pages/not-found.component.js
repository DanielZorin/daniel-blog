import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import useLanguage from "../redux/use-language";
import "./not-found.style.css";
import { t } from "../i18n";

const NotFoundPage = () => {
  const { language } = useLanguage();
  const lang = ["ru", "es"].includes(language) ? language : "en";
  const title = t(lang, "Страница не найдена", "Page not found", "Página no encontrada");

  return (
    <div className="not-found card">
      <Helmet>
        <title>{title} - Daniel A. Zorin</title>
      </Helmet>
      <div className="not-found-code" aria-hidden="true">404</div>
      <h1>{title}</h1>
      <p>
        {t(lang, "Возможно, эта запись переехала или ссылка указана неверно.", "This page may have moved, or the link may be incorrect.", "Es posible que esta página se haya trasladado o que el enlace sea incorrecto.")}
      </p>
      <div className="start-actions">
        <Link to={`/${lang}`}>{t(lang, "На главную", "Go home", "Ir al inicio")}</Link>
        <Link className="not-found-secondary" to={`/${lang}/search`}>
          {t(lang, "Поиск", "Search", "Buscar")}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
