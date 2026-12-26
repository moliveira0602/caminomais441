import { useMemo } from "react";
import { useLocalSearchParams } from "expo-router";
import { NavigateScreen } from "@/screens/navigate";

/** /navegar/<id do ponto>  ou  /navegar/ponto?lat=..&lon=..&name=..  (entrada do Caminho, localidade…) */
export default function NavigateRoute() {
  const { id, lat, lon, name } = useLocalSearchParams<{ id: string; lat?: string; lon?: string; name?: string }>();
  const point = useMemo(() => {
    const la = Number(lat), lo = Number(lon);
    return id === "ponto" && Number.isFinite(la) && Number.isFinite(lo) ? { lat: la, lon: lo, name: name ?? "" } : undefined;
  }, [id, lat, lon, name]);
  return point ? <NavigateScreen point={point} /> : <NavigateScreen id={id} />;
}
