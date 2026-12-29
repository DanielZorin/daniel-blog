import React from "react";
import { firebaseFetchPage } from "../redux/firebase";
import { useQuery } from "@tanstack/react-query";
import useLanguage from "../redux/use-language";
import { t } from "../i18n";
const Plans = () => {
  const { language } = useLanguage();
  const { data, isLoading } = useQuery({
    queryKey: ["plans", language],
    queryFn: () => firebaseFetchPage("plans", language),
    staleTime: Infinity,
  });

  if (isLoading || !data || (Array.isArray(data) && data.length === 0)) return null;
  return (
    <div className="sidebar-plans">
      <div className="sidebar-section-title">{t(language, "Планы", "Plans", "Planes")}</div>
      <div className="space-y-1">
        {data.map((entry, i) => (
          <div key={`plan-${i}`}>{entry}</div>
        ))}
      </div>
    </div>
  );
};

export default Plans;
