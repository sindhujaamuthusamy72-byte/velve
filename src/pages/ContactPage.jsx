import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './ContactPage.css';

const SERVICE_OPTIONS = [
  'Bridal Elegance',
  'Traditional Artistry',
  'Editorial Beauty',
  'Occasion Glam',
  'Product Enquiry',
  'General Enquiry',
];

const SERVICE_QUERY_MAP = {
  'bridal-elegance': 'Bridal Elegance',
  'traditional-artistry': 'Traditional Artistry',
  'editorial-beauty': 'Editorial Beauty',
  'occasion-glam': 'Occasion Glam',
  product: 'Product Enquiry',
  shop: 'Product Enquiry',
  general: 'General Enquiry',
};

const STUDIO_DETAILS = [
  {
    label: 'Email',
    value: 'concierge@velve-atelier.example',
    href: 'mailto:concierge@velve-atelier.example',
  },
  {
    label: 'Phone',
    value: '+91 22 0000 0140',
    href: 'tel:+912200000140',
  },
  {
    label: 'Studio Location',
    value: '14 Rue de Satin, Kala Ghoda, Mumbai',
  },
  {
    label: 'Business Hours',
    value: 'Tue – Sun, 10:30 AM – 7:30 PM',
  },
  {
    label: 'Instagram',
    value: '@velve.atelier',
    href: 'https://instagram.com/velve.atelier',
    external: true,
  },
];

function validateForm(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (values.phone.trim() && values.phone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid phone number or leave blank.';
  }
  if (!values.service) {
    errors.service = 'Please select a service of interest.';
  }
  if (!values.message.trim() || values.message.trim().length < 8) {
    errors.message = 'Please share a brief note (at least 8 characters).';
  }
  return errors;
}

export default function ContactPage() {
  const uid = useId().replace(/:/g, '');
  const [searchParams] = useSearchParams();

  const initialService = useMemo(() => {
    const param = searchParams.get('service')?.toLowerCase() || '';
    return SERVICE_QUERY_MAP[param] || '';
  }, [searchParams]);

  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    service: initialService,
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedDemoPreview, setSubmittedDemoPreview] = useState(false);

  const handleFieldChange = (field, nextVal) => {
    setValues((prev) => ({ ...prev, [field]: nextVal }));
    setSubmittedDemoPreview(false);
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmittedDemoPreview(false);
      return;
    }

    setErrors({});
    setSubmittedDemoPreview(true);
  };

  return (
    <section
      className="velve-contact"
      aria-label="Contact VELVÉ — A Letter to VELVÉ"
    >
      <div className="velve-container">
        <header className="velve-contact__header">
          <p className="velve-contact__eyebrow">GET IN TOUCH</p>
          <h1 className="velve-contact__heading">A Letter to VELVÉ</h1>
          <p className="velve-contact__tagline">
            Every beautiful experience begins with a conversation.
          </p>
        </header>

        <div className="velve-contact__stage">
          {/* Left: Static Photographic Reference */}
          <div className="velve-contact__photo-col">
            <div className="velve-contact__photo-wrap" data-cursor="image">
              <img
                src="/images/contact/letter-to-velve.jpg"
                alt="Crimson envelope with gold wax seal, textured ivory stationery card, and flowing crimson satin ribbon on silk fabric"
                width={1315}
                height={863}
                className="velve-contact__photo"
                loading="eager"
                decoding="async"
                draggable={false}
              />
            </div>
          </div>

          {/* Right: Static Functional Contact Form */}
          <div className="velve-contact__letter-col">
            <div className="velve-letter">
              <form
                className="velve-letter__form"
                noValidate
                onSubmit={handleSubmit}
              >
                <p className="velve-letter__intro">Dear VELVÉ Atelier,</p>

                <div className="velve-letter__row">
                  <div className="velve-letter__field">
                    <label htmlFor={`${uid}-name`} className="velve-letter__label">
                      Your Name *
                    </label>
                    <input
                      id={`${uid}-name`}
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Ananya Sharma"
                      value={values.name}
                      aria-invalid={errors.name ? 'true' : undefined}
                      aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                      className="velve-letter__input"
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                    />
                    {errors.name && (
                      <p id={`${uid}-name-err`} className="velve-letter__error">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="velve-letter__field">
                    <label htmlFor={`${uid}-email`} className="velve-letter__label">
                      Email Address *
                    </label>
                    <input
                      id={`${uid}-email`}
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="ananya@example.com"
                      value={values.email}
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? `${uid}-email-err` : undefined}
                      className="velve-letter__input"
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                    />
                    {errors.email && (
                      <p id={`${uid}-email-err`} className="velve-letter__error">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="velve-letter__row">
                  <div className="velve-letter__field">
                    <label htmlFor={`${uid}-phone`} className="velve-letter__label">
                      Phone Number
                    </label>
                    <input
                      id={`${uid}-phone`}
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91 98000 00000"
                      value={values.phone}
                      aria-invalid={errors.phone ? 'true' : undefined}
                      aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
                      className="velve-letter__input"
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                    />
                    {errors.phone && (
                      <p id={`${uid}-phone-err`} className="velve-letter__error">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="velve-letter__field">
                    <label htmlFor={`${uid}-service`} className="velve-letter__label">
                      Service of Interest *
                    </label>
                    <select
                      id={`${uid}-service`}
                      name="service"
                      required
                      value={values.service}
                      aria-invalid={errors.service ? 'true' : undefined}
                      aria-describedby={
                        errors.service ? `${uid}-service-err` : undefined
                      }
                      className="velve-letter__select"
                      onChange={(e) => handleFieldChange('service', e.target.value)}
                    >
                      <option value="">Select an experience</option>
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.service && (
                      <p id={`${uid}-service-err`} className="velve-letter__error">
                        {errors.service}
                      </p>
                    )}
                  </div>
                </div>

                <div className="velve-letter__field">
                  <label htmlFor={`${uid}-message`} className="velve-letter__label">
                    Your Message *
                  </label>
                  <textarea
                    id={`${uid}-message`}
                    name="message"
                    required
                    placeholder="Share your occasion date, desired look, or enquiry..."
                    value={values.message}
                    aria-invalid={errors.message ? 'true' : undefined}
                    aria-describedby={
                      errors.message ? `${uid}-message-err` : undefined
                    }
                    className="velve-letter__textarea"
                    onChange={(e) => handleFieldChange('message', e.target.value)}
                  />
                  {errors.message && (
                    <p id={`${uid}-message-err`} className="velve-letter__error">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="velve-letter__actions">
                  <button type="submit" className="velve-letter__submit">
                    Seal &amp; Send
                  </button>

                  <p className="velve-letter__demo-hint">
                    Demonstration form — no submission backend is connected.
                  </p>
                </div>

                {submittedDemoPreview && (
                  <div className="velve-letter__demo-notice" role="status">
                    <p className="velve-letter__demo-title">
                      Demonstration Form Validated
                    </p>
                    <p className="velve-letter__demo-copy">
                      No backend server is connected, so your message was not
                      transmitted. To reach the studio directly, please use the
                      demonstration concierge details below.
                    </p>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Compact Atelier Contact Information */}
        <aside
          className="velve-contact__details"
          aria-label="VELVÉ Studio Contact Information"
        >
          <p className="velve-contact__details-heading">
            ATELIER CONCIERGE (DEMONSTRATION DETAILS)
          </p>

          <div className="velve-contact__details-grid">
            {STUDIO_DETAILS.map((item) => (
              <div key={item.label} className="velve-contact__detail">
                <p className="velve-contact__detail-label">{item.label}</p>
                <p className="velve-contact__detail-value">
                  {item.href ? (
                    <a
                      href={item.href}
                      className="velve-contact__detail-link"
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                    >
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
