import React from "react";
import { Link } from "react-router-dom";
import { firebaseFetchPage } from "../redux/firebase";
import useLanguage from "../redux/use-language";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container";
import { t } from "../i18n";

const CountryListPage = () => {
  const { language } = useLanguage();
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["country-list", language],
    queryFn: () => firebaseFetchPage("country_list", language),
    staleTime: Infinity,
  });

  if (isLoading || isFetching) return <LoadingContainer />;
  return (
    <>
      <h1 className="page-title mb-4">{t(language, "Страны", "Countries", "Países")}</h1>
      <div className="page-block">
      <ol className="country-list">
        {(data || []).map((entry, i) => (
          <li key={i}>
            <span className="country-list-cities">{i + 1}. </span>
            <Link
              to={`/${language}/country/${entry.eng_name}`}
              className="country-list-name"
            >
              {entry.rus_name}
            </Link>
            {entry.cities === "" ? null : (
              <>
                <span className="country-list-cities">: </span>
                <span className="country-list-cities">{entry.cities.join(", ")}</span>
              </>
            )}
          </li>
        ))}
      </ol>
      </div>
    </>
  );
};

export default CountryListPage;
