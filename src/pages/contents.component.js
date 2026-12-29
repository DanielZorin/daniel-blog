import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container.js";
import { firebaseFetchContents } from "../redux/firebase.js";
import useLanguage from "../redux/use-language.js";
import { t } from "../i18n";

const ContentsPage = () => {
  const { language } = useLanguage();
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["contents", language],
    queryFn: () => firebaseFetchContents(language),
    staleTime: Infinity
  });

  if (isLoading || isFetching) return <LoadingContainer />;

  let years = [];
  if (data) {
    years = data.map((trip) => trip.year);
    years = [...new Set(years)];
    years = years.sort().reverse();
  }

  return (
    <>
      <h1 className="page-title mb-4">{t(language, "Хронология", "History", "Historial")}</h1>
      <div className="page-block">
      {years.map((year, j) => (
        <div key={j} className="history-year">
          <div className="history-year-title">
            <Link className="tripLink" to={`/${language}/year/${year.toString()}`}>
              {year}
            </Link>
          </div>
          {data
            .filter((entry) => entry.year === year)
            .map((entry, i) => (
              <div key={i} className="history-entry">
                {entry.link ? (
                  <Link className="tripLink" to={`/${language}/${entry.link}`}>
                    {entry.name}
                  </Link>
                ) : (
                  <span className="country-list-cities">{entry.name}</span>
                )}
              </div>
            ))}
        </div>
      ))}
      </div>
    </>
  );
};

export default ContentsPage;
