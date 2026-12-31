"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLoad, values } from "@/components/useLoad";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import ServiceCard from "@/components/ServiceCard";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];
const modes = ["Home Visit", "Shop Drop-off"];
const sorts = [
  ["", "Newest first"],
  ["price-asc", "Price: low to high"],
  ["price-desc", "Price: high to low"],
];

function List() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.toString();
  const params = new URLSearchParams(query);
  const [result] = useLoad(`/api/services${query ? `?${query}` : ""}`);
  const page = Number(params.get("page") || 1);
  const select = (name, label, options) => (
    <select aria-label={label} defaultValue={params.get(name) || ""} id={`${name}-filter`} name={name}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={Array.isArray(option) ? option[0] : option} value={Array.isArray(option) ? option[0] : option}>
          {Array.isArray(option) ? option[1] : option}
        </option>
      ))}
    </select>
  );
  const navigate = (next) => {
    const clean = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (value) clean.set(key, value);
    });
    const nextQuery = clean.toString();
    router.push(`/services${nextQuery ? `?${nextQuery}` : ""}`);
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Good hands are close by</span>
          <h1>Find your repair service</h1>
          <p>Browse local technicians, compare service options and choose the right fix for your home or device.</p>
        </div>
      </section>
      <section className="container browse-wrap">
        <form
          className="filter-panel"
          key={query}
          onSubmit={(event) => {
            event.preventDefault();
            navigate(values(event));
          }}
        >
          <div className="field search-field">
            <label htmlFor="service-search">Search services</label>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input id="service-search" defaultValue={params.get("search") || ""} name="search" placeholder="Try “laptop repair”" />
          </div>
          <div className="field"><label htmlFor="category-filter">Category</label>{select("category", "All categories", categories)}</div>
          <div className="field"><label htmlFor="mode-filter">Service mode</label>{select("mode", "Any service mode", modes)}</div>
          <div className="field"><label htmlFor="sort-filter">Sort by</label>{select("sort", "Newest first", sorts.slice(1))}</div>
          <button className="button button-small" type="submit">Search</button>
          <button className="button button-secondary button-small" onClick={() => navigate({})} type="button">Clear</button>
        </form>

        <p aria-live="polite" className="result-meta">
          {result.loading ? "Finding services near you…" : result.error || `${result.pagination?.total ?? result.data?.length ?? 0} services to explore`}
        </p>

        {result.loading ? (
          <div className="service-grid" aria-label="Loading services">
            {[0, 1, 2, 3, 4, 5].map((item) => <div className="skeleton-card" key={item} />)}
          </div>
        ) : result.error ? (
          <div className="empty-state"><div className="empty-state-icon">!</div><h2>We couldn't load services</h2><p>{result.error}</p><button className="button" onClick={() => location.reload()}>Try again</button></div>
        ) : result.data?.length ? (
          <>
            <div className="service-grid">{result.data.map((service) => <ServiceCard key={service._id} service={service} />)}</div>
            {result.pagination?.totalPages > 1 && (
              <div className="pagination">
                <button className="button button-secondary button-small" disabled={page <= 1} onClick={() => navigate({ ...Object.fromEntries(params), page: page - 1 })}>← Previous</button>
                <span>Page {page} of {result.pagination.totalPages}</span>
                <button className="button button-secondary button-small" disabled={page >= result.pagination.totalPages} onClick={() => navigate({ ...Object.fromEntries(params), page: page + 1 })}>Next →</button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">⌕</div>
            <h2>No services match those filters</h2>
            <p>Try a different search or clear your filters to see all available repairs.</p>
            <button className="button" onClick={() => navigate({})}>Show all services</button>
          </div>
        )}
        <p style={{ marginTop: 24, textAlign: "center" }}><Link className="text-link" href="/about">Not sure where to start? See how FixMate works →</Link></p>
      </section>
    </>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="container browse-wrap"><LoadingSkeleton variant="services" /></div>}><List /></Suspense>;
}
