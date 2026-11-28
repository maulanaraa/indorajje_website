import ServicePageTemplate from "@/components/ServicePageTemplate";
import { SERVICES } from "@/data/indorajjeData";

export default function DomesticTruckingPage() {
  return <ServicePageTemplate service={SERVICES[3]} />;
}
