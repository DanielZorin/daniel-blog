import React from "react";

const StartPage = () => {
  return (
    <div className="start-screen">
      <div className="start-card">
        <div className="start-kicker">Daniel A. Zorin</div>
        <h1>Travel notes</h1>
        <p>Choose a language to continue.</p>
        <div className="start-actions">
          <a href="/en">English</a>
          <a href="/ru">Русский</a>
          <a href="/es">Español</a>
        </div>
      </div>
    </div>
  );
};

export default StartPage;
