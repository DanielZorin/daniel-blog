import { Loading } from "./svg/loading.jsx";
import useLanguage from "../redux/use-language";

export function LoadingContainer() {
  const { language } = useLanguage();
  return (
    <div className="loading-screen">
      <div className="text-center">
        <Loading />
        <div className="loading-copy">{language === "es" ? "Cargando…" : "Loading…"}</div>
      </div>
    </div>
  );
}
