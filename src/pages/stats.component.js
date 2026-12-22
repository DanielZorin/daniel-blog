import React from "react";
import mapworld from "../assets/map-world.png";
import mapregions from "../assets/divisions-me.png";
import maproutes from "../assets/routes-generated.png";
import useLanguage from "../redux/use-language";
import { Helmet } from "react-helmet";

const StatsPage = () => {
  const { language } = useLanguage();
  return (
    <>
      <Helmet>
        <title>Stats - Daniel A. Zorin</title>
      </Helmet>
      <div className="stats-page">
        <h1 className="page-title">{language === "ru" ? "Статистика" : "Stats"}</h1>
        <div className="stats-card">
          <h2>
            {language === "ru"
              ? "Страны, в которых я был"
              : "Countries I visited"}
          </h2>
          <img src={mapworld} alt="World map" />
        </div>
        <div className="stats-card">
          <h2>{language === "ru" ? "Регионы, где я был" : "Regions I visited"}</h2>
          <a href={mapregions} target="_blank" rel="noopener noreferrer">
            <img src={mapregions} alt="Regions map" />
          </a>
        </div>
        <div className="stats-card">
          <h2>
            {language === "ru" ? "Карта моих перемещений" : "My travel routes"}
          </h2>
          <div className="stats-legend">
            {language === "ru"
              ? "Красный = поезд; синий = автобус; зеленый = корабль; черный = автомобиль/автостоп; желтый = самолет."
              : "Red = train; blue = bus; green = ship; black = car/hitchhiking; yellow = plane"}
          </div>
          <a href={maproutes} target="_blank" rel="noopener noreferrer">
            <img src={maproutes} alt="Travel routes map" />
          </a>
        </div>
      </div>
    </>
  );
};

export default StatsPage;
