import React from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import useLanguage from "../redux/use-language";
import "./not-found.style.css";

const NotFoundPage = () => {
  const { language } = useLanguage();
  const lang = language === "ru" ? "ru" : "en";
  const ru = lang === "ru";
  const title = ru ? "Страница не найдена" : "Page not found";

  return (
    <div className="not-found card">
      <Helmet>
        <title>{title} - Daniel A. Zorin</title>
      </Helmet>
      <div className="not-found-code" aria-hidden="true">404</div>
      <h1>{title}</h1>
      <p>
        {ru
          ? "Возможно, эта запись переехала или ссылка указана неверно."
          : "This page may have moved, or the link may be incorrect."}
      </p>
      <div className="start-actions">
        <Link to={`/${lang}`}>{ru ? "На главную" : "Go home"}</Link>
        <Link className="not-found-secondary" to={`/${lang}/search`}>
          {ru ? "Поиск" : "Search"}
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
