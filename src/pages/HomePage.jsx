import Hero from '../components/Hero/Hero';
import './HomePage.css';

export default function HomePage() {
  return (
    <div className="velve-home">
      <Hero />

      <section
        className="velve-atelier-pause"
        aria-label="VELVÉ Editorial Signature"
      >
        <div className="velve-container velve-atelier-pause__inner">
          <span className="velve-atelier-pause__rule" aria-hidden="true" />
          <p className="velve-atelier-pause__signature">
            VELVÉ — <em>Beauty in every touch.</em>
          </p>
        </div>
      </section>
    </div>
  );
}
