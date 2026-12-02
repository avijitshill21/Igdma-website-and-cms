import type { ServiceDetail } from "@/types/content";
import { ServiceCard } from "./ServiceCard";

interface ServiceGridProps {
  services: ServiceDetail[];
}

/**
 * Responsive marketplace grid for displaying filtered services on `/services`.
 */
export function ServiceGrid({ services }: ServiceGridProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {services.map((service) => (
        <ServiceCard key={service.slug} service={service} />
      ))}
    </div>
  );
}
