import { useLocalSearchParams } from "expo-router";
import { ServiceCategoryScreen } from "@/screens/services";

export default function ServiceCategoryRoute() {
  const { categoria } = useLocalSearchParams<{ categoria: string }>();
  return <ServiceCategoryScreen id={categoria} />;
}
