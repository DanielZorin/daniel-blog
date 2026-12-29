import React from "react";
import { Link, useParams } from "react-router-dom";
import "./year.style.scss";
import useLanguage from "../redux/use-language.js";
import { useQuery } from "@tanstack/react-query";
import { firebaseFetchContents } from "../redux/firebase.js";
import { LoadingContainer } from "../components/loading-container.js";
import { Helmet } from "react-helmet";
import { cardPreviewSrc } from "../card-preview.js";
import { t } from "../i18n";

const CountryPage = () => {
  let { countryId } = useParams();
  const { language } = useLanguage();
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["contents", language],
    queryFn: () => firebaseFetchContents(language),
    staleTime: Infinity,
  });

  if (isLoading || isFetching) return <LoadingContainer />;

  const matches = (data || []).filter(
    (post) => post.country_eng?.toLowerCase() === countryId.toLowerCase()
  );
  const countryName = matches[0]?.country_rus || countryId;
  return (
    <>
      <Helmet>
        <title>{countryName} - Daniel A. Zorin</title>
      </Helmet>
      <h1 className="page-title mb-4">{countryName}</h1>
      {matches.length === 0 ? (
        <p className="country-list-cities">
          {t(language, "Поездки не найдены.", "No trips found.", "No se encontraron viajes.")}
        </p>
      ) : (
      <div className="gridDisplay">
        {matches
          .map((entry) => (
            <div className="tripCard">
              {entry.link ? (
                <Link to={`/${language}/${entry.link}`}>
                  <img src={cardPreviewSrc(entry.preview)} alt={entry.name} className="tripImage" />
                  <div className="tripName">{entry.name}</div>
                </Link>
              ) : (
                <>
                  <img src={cardPreviewSrc(entry.preview)} alt={entry.name} className="tripImage" />
                  <div className="tripNameFuture">{entry.name}</div>
                </>
              )}
            </div>
          ))}
      </div>
      )}
    </>
  );
};

export default CountryPage;
