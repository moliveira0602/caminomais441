import { useLocalSearchParams } from "expo-router";
import { StageDetail } from "@/screens/stage-detail";

export default function StageRoute() {
  const { n } = useLocalSearchParams<{ n: string }>();
  return <StageDetail n={Number(n)} />;
}
