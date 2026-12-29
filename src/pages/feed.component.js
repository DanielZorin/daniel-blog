import React, { useLayoutEffect } from "react";
import { Link, useLocation, useNavigationType, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container.js";
import { firebaseFetchPostFeed } from "../redux/firebase.js";
import useLanguage from "../redux/use-language.js";
import Pagination from "../components/pagination.js";
import { withBotSafeImages } from "../bot.js";
import { t } from "../i18n";

const FeedPage = () => {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const navigation = useNavigationType();
  const page = Number(params.get("page"));
  const currentPage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  const { language } = useLanguage();

  const { data, isLoading } = useQuery({
    queryKey: ["feed", language, currentPage],
    queryFn: () => firebaseFetchPostFeed(language, currentPage),
    staleTime: Infinity,
  });

  const positionKey = "feed:" + language + ":" + currentPage + ":" + key;

  function rememberPosition(event) {
    if (!event.target.closest("a")) return;
    try {
      sessionStorage.setItem(positionKey, String(window.scrollY));
    } catch {
      // Storage can be disabled by browser privacy settings.
    }
  }

  useLayoutEffect(() => {
    if (!data) return;
    let top = 0;
    if (navigation === "POP") {
      try {
        const saved = sessionStorage.getItem(positionKey);
        if (saved === null) return;
        top = Number(saved);
      } catch {
        return;
      }
    }
    window.scrollTo({ top, behavior: "instant" });
  }, [data, navigation, positionKey]);

  function setCurrentPage(number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete("page");
    else next.set("page", number);
    setParams(next);
  }

  if (isLoading) return <LoadingContainer />;
  if (!data) return <p role="alert">{t(language, "Ошибка загрузки", "Could not load feed", "No se pudieron cargar las publicaciones")}</p>;

  return (
    <div className="feed-page" onClickCapture={rememberPosition}>
      {!data.totalPosts && (
        <p className="country-list-cities">{t(language, "Пока нет записей.", "No posts yet.", "Todavía no hay publicaciones.")}</p>
      )}
      {data.posts.map((post, j) => (
        <div key={j} className="card feed-card">
          <div className="feed-card-title">
            <Link className="tripLink" to={`/${language}/post/${post.id}`}>{post.title}</Link>
          </div>
          <div className="feed-card-date">{post.date}</div>
          <div className="feed-card-preview" dangerouslySetInnerHTML={{ __html: withBotSafeImages(post.preview.replace(/\n/g, "<br/>")) }}></div>
          <Link className="feed-card-more" to={`/${language}/post/${post.id}`}>
            {t(language, "Читать дальше", "Read more", "Leer más")}
          </Link>
        </div>
      ))}
      <Pagination
        currentPage={currentPage}
        totalPages={data.totalPages}
        totalItems={data.totalPosts}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default FeedPage;
