import React from "react";
import { useParams } from "react-router-dom";
import useLanguage from "../redux/use-language.js";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container.js";
import { firebaseFetchPost } from "../redux/firebase.js";
import { Helmet } from "react-helmet";
import { botSafeImageSrc, withBotSafeImages } from "../bot.js";

function withLazyImages(html) {
  const withLazy = html.replace(
    /<img(?![^>]*\bloading=)/gi,
    '<img loading="lazy"'
  );
  return withBotSafeImages(withLazy);
}

const TripPage = () => {
  let { tripId } = useParams();
  const { language } = useLanguage();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["trip", tripId, language],
    queryFn: () => firebaseFetchPost(tripId, language),
    staleTime: Infinity,
  });

  if (isLoading || isFetching) return <LoadingContainer />;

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
        <div className="trip-article">
          <h1>{data.title}</h1>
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
        </div>
      </>
    );
  }
};

export default TripPage;
