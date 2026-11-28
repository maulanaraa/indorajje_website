import ServicePageTemplate from "@/components/ServicePageTemplate";
import { SERVICES } from "@/data/indorajjeData";

export default function WarehousingPage() {
  return <ServicePageTemplate service={SERVICES[1]} />;
}
