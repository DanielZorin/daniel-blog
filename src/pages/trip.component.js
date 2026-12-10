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
        <div className="text-slate-800">
          <h1 className="text-3xl font-bold text-slate-900">{data.title}</h1>
          <div
            className="mt-4 leading-relaxed text-slate-700"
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
        <div className="text-slate-800">
          <h1 className="text-3xl font-bold text-slate-900">{data.title}</h1>
          <div className="italic py-2 text-slate-600">{data.dates}</div>
          {data.content.map((e, i) => {
            switch (e.type) {
              case "text":
                return (
                  <p
                    key={`text-${i}`}
                    className="py-1 leading-relaxed text-slate-700"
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
                    <h2 key={i} className="text-2xl font-bold text-slate-900 mt-4 mb-2">
                      {e.src}
                    </h2>
                  </>
                );
              case "separator":
                return (
                  <>
                    <a name={e.bookmark} id={e.bookmark}></a>
                    <center key={i}> * * * </center>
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
