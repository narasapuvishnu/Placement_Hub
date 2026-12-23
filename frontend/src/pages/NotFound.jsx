import React from "react";
import { Link } from "react-router-dom";
import { Home, Search } from "lucide-react";

const NotFound = () => (
  <section className="container py-5 text-center" aria-labelledby="not-found-title">
    <p className="small fw-bold text-primary mb-2">404</p>
    <h1 id="not-found-title" className="h2 fw-bold">This page is unavailable</h1>
    <p className="text-muted mb-4">The link may be incorrect, or the page may have moved.</p>
    <div className="d-flex justify-content-center gap-2 flex-wrap">
      <Link to="/" className="btn btn-primary d-inline-flex align-items-center gap-2">
        <Home size={17} aria-hidden="true" /> Home
      </Link>
      <Link to="/companies" className="btn btn-outline-secondary d-inline-flex align-items-center gap-2">
        <Search size={17} aria-hidden="true" /> Explore companies
      </Link>
    </div>
  </section>
);

export default NotFound;