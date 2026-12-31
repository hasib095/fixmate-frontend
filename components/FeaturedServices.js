"use client";

import Link from "next/link";
import { useLoad } from "@/components/useLoad";
import ServiceCard from "@/components/ServiceCard";

export default function FeaturedServices() {
  const [result] = useLoad("/api/services?limit=6");
  const services = result.data || [];

  return (
    <div>
      {result.loading ? (
        <div className="service-grid" aria-label="Loading featured services">
          {[0, 1, 2].map((item) => <div className="skeleton-card" key={item} />)}
        </div>
      ) : result.error ? (
        <div className="empty-state"><h2>Services are taking a break</h2><p>{result.error}</p><Link className="button" href="/services">Browse all services</Link></div>
      ) : services.length ? (
        <div className="service-grid">{services.map((service) => <ServiceCard key={service._id} service={service} />)}</div>
      ) : (
        <div className="empty-state"><div className="empty-state-icon">⌕</div><h2>New services are on the way</h2><p>Browse all categories and check back soon for local repair experts.</p><Link className="button" href="/services">Explore services</Link></div>
      )}
    </div>
  );
}
