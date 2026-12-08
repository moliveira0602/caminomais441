import { useLocalSearchParams } from "expo-router";
import { AccommodationsScreen } from "@/screens/accommodations";

export default function AccommodationsRoute() {
  const { stage } = useLocalSearchParams<{ stage?: string }>();
  return <AccommodationsScreen stageParam={stage ? Number(stage) : undefined} />;
}
