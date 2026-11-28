import ServicePageTemplate from "@/components/ServicePageTemplate";
import { SERVICES } from "@/data/indorajjeData";

export default function ProjectCargoPage() {
  return <ServicePageTemplate service={SERVICES[2]} />;
}
