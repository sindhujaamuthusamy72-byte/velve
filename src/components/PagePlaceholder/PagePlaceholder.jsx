import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './PagePlaceholder.css';

export default function PagePlaceholder({ eyebrow, title, description }) {
  return (
    <section className="velve-placeholder">
      <div className="velve-container velve-placeholder__inner">
        <p className="velve-placeholder__eyebrow">{eyebrow}</p>
        <h1 className="velve-placeholder__title">{title}</h1>
        <p className="velve-placeholder__description">{description}</p>
        <p className="velve-placeholder__note">
          This chapter of the VELVÉ atelier is reserved for individual curation.
        </p>
        <Link to="/" className="velve-placeholder__back">
          <span>Return to Homepage</span>
          <ArrowRight size={15} strokeWidth={1.35} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
