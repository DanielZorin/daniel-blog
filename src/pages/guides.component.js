import React from "react";
import { Link } from "react-router-dom";
import useLanguage from "../redux/use-language";
import { useQuery } from "@tanstack/react-query";
import { LoadingContainer } from "../components/loading-container";
import { firebaseFetchPage } from "../redux/firebase";
import { botSafeImageSrc } from "../bot";
import { t } from "../i18n";

const fetchLocalFile = async (language) => {
  const response = await fetch(`/guides-${language}.json`);
  if (!response.ok) {
    throw new Error("Failed to load local file");
  }
  let result = await response.json();
  return result;
};

const CountryLink = ({ country, language }) => (
  <div>
    <Link to={`/${language}/${country.link}`} className="guide-country-link">
      {country.name}
    </Link>
    {country.additional_info ? (
      <span className="guide-country-extra">: {country.additional_info}</span>
    ) : null}
  </div>
);

const GuidesPage = () => {
  const { language } = useLanguage();
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["guides", language],
    queryFn: () => {
      if (false && process.env.NODE_ENV === "development") {
        return fetchLocalFile(language);
      } else {
        return firebaseFetchPage("guides", language);
      }
    },
    staleTime: Infinity,
  });

  if (isLoading || isFetching) return <LoadingContainer />;

  return (
    <div className="guides-page">
      <h1 className="page-title">{t(language, "Обзоры", "Guides", "Guías")}</h1>
      {(data?.regions || []).map((region, index) => (
        <div
          className={`guide-region${index % 2 !== 0 ? " is-reversed" : ""}`}
          key={index}
        >
          <div className="guide-region-media">
            <img src={botSafeImageSrc(region.image)} alt={region.name} />
          </div>
          <div className="guide-region-body">
            <h2>{region.name}</h2>
            {region.countries.length > 10 ? (
              <div className="guide-country-list is-split">
                <div>
                  {region.countries
                    .slice(0, Math.ceil(region.countries.length / 2))
                    .map((country, countryIndex) => (
                      <CountryLink key={countryIndex} country={country} language={language} />
                    ))}
                </div>
                <div>
                  {region.countries
                    .slice(Math.ceil(region.countries.length / 2))
                    .map((country, countryIndex) => (
                      <CountryLink key={countryIndex} country={country} language={language} />
                    ))}
                </div>
              </div>
            ) : (
              <div className="guide-country-list">
                {region.countries.map((country, countryIndex) => (
                  <CountryLink key={countryIndex} country={country} language={language} />
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default GuidesPage;
