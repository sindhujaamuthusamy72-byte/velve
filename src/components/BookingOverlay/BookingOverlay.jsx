import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useBooking } from '../../context/useBooking';
import './BookingOverlay.css';

const EXPERIENCE_OPTIONS = [
  'Bridal Elegance',
  'Traditional Artistry',
  'Editorial Beauty',
  'Occasion Glam',
];

const TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '01:00 PM',
  '03:00 PM',
  '04:30 PM',
  '06:00 PM',
];

const BOOKING_STORAGE_KEY = 'velve_appointment_requests_v1';

function getTodayLocalISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function validateBooking(values, minDate) {
  const errs = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errs.fullName = 'Please enter your full name.';
  }
  if (!values.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errs.email = 'Please enter a valid email address.';
  }
  if (!values.phone.trim() || values.phone.replace(/\D/g, '').length < 7) {
    errs.phone = 'Please enter a valid phone number.';
  }
  if (!values.experience) {
    errs.experience = 'Please select an experience.';
  }
  if (!values.date) {
    errs.date = 'Please choose a preferred date.';
  } else if (values.date < minDate) {
    errs.date = 'Please select today or a future date.';
  }
  if (!values.time) {
    errs.time = 'Please choose a preferred time.';
  }
  return errs;
}

function BookingFormContent({ initialService, onSubmitted }) {
  const uid = useId().replace(/:/g, '');
  const minDate = getTodayLocalISO();

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    experience: initialService || '',
    date: '',
    time: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, nextVal) => {
    setValues((prev) => ({ ...prev, [field]: nextVal }));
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
    const validationErrors = validateBooking(values, minDate);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const requestRecord = {
      id: `req_${Date.now()}`,
      ...values,
      status: 'pending_studio_confirmation',
      createdAt: new Date().toISOString(),
    };

    try {
      const existingRaw = window.localStorage.getItem(BOOKING_STORAGE_KEY);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      const nextList = Array.isArray(existing) ? [requestRecord, ...existing] : [requestRecord];
      window.localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(nextList.slice(0, 20)));
    } catch {
      // Ignore storage quota or private-mode failures gracefully
    }

    onSubmitted(requestRecord);
  };

  return (
    <form className="velve-booking-form" noValidate onSubmit={handleSubmit}>
      <div className="velve-booking-form__field">
        <label htmlFor={`${uid}-name`} className="velve-booking-form__label">
          Full Name *
        </label>
        <input
          id={`${uid}-name`}
          name="fullName"
          type="text"
          autoComplete="name"
          required
          placeholder="Enter your full name"
          value={values.fullName}
          aria-invalid={errors.fullName ? 'true' : undefined}
          aria-describedby={errors.fullName ? `${uid}-name-err` : undefined}
          className="velve-booking-form__input"
          onChange={(e) => handleChange('fullName', e.target.value)}
        />
        {errors.fullName && (
          <p id={`${uid}-name-err`} className="velve-booking-form__error">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="velve-booking-form__row">
        <div className="velve-booking-form__field">
          <label htmlFor={`${uid}-email`} className="velve-booking-form__label">
            Email Address *
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Enter your email address"
            value={values.email}
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? `${uid}-email-err` : undefined}
            className="velve-booking-form__input"
            onChange={(e) => handleChange('email', e.target.value)}
          />
          {errors.email && (
            <p id={`${uid}-email-err`} className="velve-booking-form__error">
              {errors.email}
            </p>
          )}
        </div>

        <div className="velve-booking-form__field">
          <label htmlFor={`${uid}-phone`} className="velve-booking-form__label">
            Phone Number *
          </label>
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            placeholder="Enter your phone number"
            value={values.phone}
            aria-invalid={errors.phone ? 'true' : undefined}
            aria-describedby={errors.phone ? `${uid}-phone-err` : undefined}
            className="velve-booking-form__input"
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          {errors.phone && (
            <p id={`${uid}-phone-err`} className="velve-booking-form__error">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="velve-booking-form__field">
        <label htmlFor={`${uid}-experience`} className="velve-booking-form__label">
          Select Your Experience *
        </label>
        <select
          id={`${uid}-experience`}
          name="experience"
          required
          value={values.experience}
          aria-invalid={errors.experience ? 'true' : undefined}
          aria-describedby={errors.experience ? `${uid}-exp-err` : undefined}
          className="velve-booking-form__select"
          onChange={(e) => handleChange('experience', e.target.value)}
        >
          <option value="">Choose a service</option>
          {EXPERIENCE_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        {errors.experience && (
          <p id={`${uid}-exp-err`} className="velve-booking-form__error">
            {errors.experience}
          </p>
        )}
      </div>

      <div className="velve-booking-form__row">
        <div className="velve-booking-form__field">
          <label htmlFor={`${uid}-date`} className="velve-booking-form__label">
            Preferred Date *
          </label>
          <input
            id={`${uid}-date`}
            name="date"
            type="date"
            min={minDate}
            required
            value={values.date}
            aria-invalid={errors.date ? 'true' : undefined}
            aria-describedby={errors.date ? `${uid}-date-err` : undefined}
            className="velve-booking-form__input"
            onChange={(e) => handleChange('date', e.target.value)}
          />
          {errors.date && (
            <p id={`${uid}-date-err`} className="velve-booking-form__error">
              {errors.date}
            </p>
          )}
        </div>

        <div className="velve-booking-form__field">
          <label htmlFor={`${uid}-time`} className="velve-booking-form__label">
            Preferred Time *
          </label>
          <select
            id={`${uid}-time`}
            name="time"
            required
            value={values.time}
            aria-invalid={errors.time ? 'true' : undefined}
            aria-describedby={errors.time ? `${uid}-time-err` : undefined}
            className="velve-booking-form__select"
            onChange={(e) => handleChange('time', e.target.value)}
          >
            <option value="">Choose a time</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.time && (
            <p id={`${uid}-time-err`} className="velve-booking-form__error">
              {errors.time}
            </p>
          )}
        </div>
      </div>

      <div className="velve-booking-form__field">
        <label htmlFor={`${uid}-notes`} className="velve-booking-form__label">
          Special Requirements (Optional)
        </label>
        <textarea
          id={`${uid}-notes`}
          name="notes"
          placeholder="Share any specific requests, looks or details..."
          value={values.notes}
          className="velve-booking-form__textarea"
          onChange={(e) => handleChange('notes', e.target.value)}
        />
      </div>

      <div className="velve-booking-form__actions">
        <button type="submit" className="velve-booking-form__submit">
          Request Appointment
        </button>
        <p className="velve-booking-form__subject">
          Your appointment is subject to confirmation.
        </p>
      </div>
    </form>
  );
}

export default function BookingOverlay() {
  const { isOpen, preselectedService, closeBooking } = useBooking();
  const [submittedRequest, setSubmittedRequest] = useState(null);
  const closeBtnRef = useRef(null);

  const handleClose = () => {
    setSubmittedRequest(null);
    closeBooking();
  };

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSubmittedRequest(null);
        closeBooking();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(rafId);
    };
  }, [isOpen, closeBooking]);

  return createPortal(
    <div
      className={`velve-booking-overlay ${isOpen ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isOpen}
      aria-label="VELVÉ Appointment Booking — Your Moment"
    >
      <div className="velve-booking-overlay__inner">
        <div className="velve-booking-overlay__topbar">
          <span className="velve-booking-overlay__brand">VELVÉ</span>
          <button
            ref={closeBtnRef}
            type="button"
            className="velve-booking-overlay__close"
            aria-label="Close appointment booking"
            tabIndex={isOpen ? 0 : -1}
            onClick={handleClose}
          >
            <X size={21} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>

        <div className="velve-booking-overlay__layout">
          <div className="velve-booking-overlay__form-col">
            <p className="velve-booking-overlay__eyebrow">
              YOUR PERSONAL BEAUTY EXPERIENCE
            </p>
            <h2 className="velve-booking-overlay__heading">Your Moment</h2>
            <p className="velve-booking-overlay__tagline">
              Beauty begins with you.
            </p>

            {isOpen &&
              (submittedRequest ? (
                <div className="velve-booking-summary" role="status">
                  <p className="velve-booking-summary__eyebrow">
                    APPOINTMENT REQUEST RECORDED (DEMONSTRATION)
                  </p>
                  <p className="velve-booking-summary__title">
                    Thank you, {submittedRequest.fullName}. Your request for{' '}
                    {submittedRequest.experience} has been saved locally.
                  </p>
                  <p className="velve-booking-summary__details">
                    Requested sitting: {submittedRequest.date} at{' '}
                    {submittedRequest.time}
                  </p>
                  <p className="velve-booking-summary__note">
                    LocalStorage demonstration only — artist availability is not
                    verified in real time and your appointment remains subject to
                    confirmation by the VELVÉ atelier.
                  </p>
                  <button
                    type="button"
                    className="velve-booking-summary__reset"
                    onClick={() => setSubmittedRequest(null)}
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <BookingFormContent
                  key={preselectedService || 'default'}
                  initialService={preselectedService}
                  onSubmitted={setSubmittedRequest}
                />
              ))}
          </div>

          <div className="velve-booking-overlay__rose-col" aria-hidden="true">
            <img
              src="/images/booking/crimson-rose.png"
              alt=""
              width={391}
              height={857}
              className="velve-booking-overlay__rose-img"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
