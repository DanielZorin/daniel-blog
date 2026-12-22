import { Loading } from "./svg/loading.jsx";

export function LoadingContainer() {
  return (
    <div className="loading-screen">
      <div className="text-center">
        <Loading />
        <div className="loading-copy">Loading…</div>
      </div>
    </div>
  );
}
