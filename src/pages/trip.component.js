import React, { useRef } from "react";
import { ReadingTools, TripNavigation } from "../components/trip-tools";
import { useParams } from "react-router-dom";
import useLanguage from "../redux/use-language.js";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container.js";
import { firebaseFetchPost } from "../redux/firebase.js";
import { Helmet } from "react-helmet";
import { botSafeImageSrc, withBotSafeImages } from "../bot.js";
import NotFoundPage from "./not-found.component.js";
import { t } from "../i18n";

function withLazyImages(html) {
  const withLazy = html.replace(
    /<img(?![^>]*\bloading=)/gi,
    '<img loading="lazy"'
  );
  return withBotSafeImages(withLazy);
}

const TripPage = () => {
  const article = useRef(null);
  let { tripId } = useParams();
  const { language } = useLanguage();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["trip", tripId, language],
    queryFn: () => firebaseFetchPost(tripId, language),
    staleTime: Infinity,
  });

  if (isLoading || isFetching) return <LoadingContainer />;
  if (!data) {
    if (data === null) return <NotFoundPage />;
    return <p role="alert">{t(language, "Ошибка загрузки", "Could not load page", "No se pudo cargar la página")}</p>;
  }

  if (data.post_type !== "trip") {
    return (
      <>
        <Helmet>
          <title>{data.title} - Daniel A. Zorin</title>
        </Helmet>
        <div className="guide-article">
          <h1>{data.title}</h1>
          <div
            className="mt-4"
            dangerouslySetInnerHTML={{
              __html: withLazyImages(data.content.replace(/\n/g, "<br/>")),
            }}
          ></div>
        </div>
      </>
    );
  } else {
    return (
      <>
        <Helmet>
          <title>{data.title} - Daniel A. Zorin</title>
        </Helmet>
        <article ref={article} className="trip-article">
          <h1 tabIndex={-1}>{data.title}</h1>
          <div className="trip-dates">{data.dates}</div>
          {data.content.map((e, i) => {
            switch (e.type) {
              case "text":
                return (
                  <p
                    key={`text-${i}`}
                    dangerouslySetInnerHTML={{ __html: withLazyImages(e.src) }}
                  ></p>
                );
              case "image":
                return (
                  <img
                    key={`img-${i}`}
                    alt=""
                    className="trip-photo"
                    src={botSafeImageSrc(e.src)}
                    width={e.width}
                    height={e.height}
                    loading="lazy"
                  />
                );
              case "section":
                return (
                  <>
                    <a name={e.bookmark} id={e.bookmark}></a>
                    <h2 key={i}>{e.src}</h2>
                  </>
                );
              case "separator":
                return (
                  <>
                    <a name={e.bookmark} id={e.bookmark}></a>
                    <div key={i} className="trip-separator">* * *</div>
                  </>
                );
              default:
                return "";
            }
          })}
        </article>
        <ReadingTools key={tripId} article={article} language={language} />
        <TripNavigation tripId={tripId} language={language} />
      </>
    );
  }
};

export default TripPage;
