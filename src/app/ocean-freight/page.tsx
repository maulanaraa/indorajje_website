import ServicePageTemplate from "@/components/ServicePageTemplate";
import { SERVICES } from "@/data/indorajjeData";

export default function OceanFreightPage() {
  return <ServicePageTemplate service={SERVICES[0]} />;
}
