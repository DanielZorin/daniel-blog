import React from "react";
import mapworld from "../assets/map-world.png";
import mapregions from "../assets/divisions-me.png";
import maproutes from "../assets/routes-generated.png";
import useLanguage from "../redux/use-language";
import { Helmet } from "react-helmet";
import { t } from "../i18n";

const StatsPage = () => {
  const { language } = useLanguage();
  return (
    <>
      <Helmet>
        <title>Stats - Daniel A. Zorin</title>
      </Helmet>
      <div className="stats-page">
        <h1 className="page-title">{t(language, "Статистика", "Stats", "Estadísticas")}</h1>
        <div className="stats-card">
          <h2>
            {t(language, "Страны, в которых я был", "Countries I visited", "Países que he visitado")}
          </h2>
          <img src={mapworld} alt="World map" />
        </div>
        <div className="stats-card">
          <h2>{t(language, "Регионы, где я был", "Regions I visited", "Regiones que he visitado")}</h2>
          <a href={mapregions} target="_blank" rel="noopener noreferrer">
            <img src={mapregions} alt="Regions map" />
          </a>
        </div>
        <div className="stats-card">
          <h2>
            {t(language, "Карта моих перемещений", "My travel routes", "Mapa de mis recorridos")}
          </h2>
          <div className="stats-legend">
            {t(language, "Красный = поезд; синий = автобус; зеленый = корабль; черный = автомобиль/автостоп; желтый = самолет.", "Red = train; blue = bus; green = ship; black = car/hitchhiking; yellow = plane", "Rojo = tren; azul = autobús; verde = barco; negro = coche/autostop; amarillo = avión.")}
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
