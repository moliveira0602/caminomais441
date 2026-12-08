import { useLocalSearchParams } from "expo-router";
import { PoiDetail } from "@/screens/poi-detail";

export default function PoiRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PoiDetail id={id} />;
}
