import Link from "next/link";

export default function ServiceCard({ service }) {
  return (
    <article className="service-card">
      <Link className="service-image-wrap" href={`/services/${service._id}`} aria-label={`View ${service.title}`}>
        <img className="service-image" src={service.image} alt={service.title} />
        <span className="service-tag">{service.serviceMode}</span>
      </Link>
      <div className="service-card-content">
        <span className="service-category">{service.category}</span>
        <h3><Link href={`/services/${service._id}`}>{service.title}</Link></h3>
        <p className="service-area"><span aria-hidden="true">⌖</span>{service.serviceArea}</p>
        <p className="service-tech">Repair by <strong>{service.technicianName}</strong></p>
        <div className="service-card-bottom">
          <p className="service-price"><small>Starting from</small><strong>${service.basePrice}</strong></p>
          <Link className="button button-secondary button-small" href={`/services/${service._id}`}>View details <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}
