"use client";

import Link from "next/link";
import { useState } from "react";
import { servicesData } from "@/lib/services-data";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
  consent?: string;
}

/**
 * Accessible inquiry form for the IGDMA Contact page.
 * Validates inputs cleanly on the client and prepares payload structure for
 * future API route / CMS database persistence.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [serviceSlug, setServiceSlug] = useState("marketing-strategy");
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (name.trim().length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.trim().length < 15) {
      nextErrors.message =
        "Please share a short summary of your goals (at least 15 characters).";
    }
    if (!consent) {
      nextErrors.consent = "Please accept the Privacy Policy to continue.";
    }
    return nextErrors;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitted(false);
      return;
    }

    setErrors({});
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-3xl border border-electric-500/30 bg-surface-subtle p-8 text-center"
      >
        <span className="inline-flex rounded-full bg-electric-500/15 px-3 py-1 font-heading text-xs font-semibold text-electric-600">
          Inquiry Validated
        </span>
        <h2 className="mt-4 font-heading text-2xl font-bold text-navy-900">
          Thank you, {name.trim()}
        </h2>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-slate-600">
          Your inquiry details have been validated in the UI preview. Database
          storage and email delivery will be connected in the upcoming CMS
          backend milestone.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setEmail("");
            setCompany("");
            setMessage("");
            setConsent(false);
          }}
          className="mt-6 rounded-xl bg-navy-900 px-5 py-2.5 font-heading text-xs font-semibold text-white transition-colors hover:bg-electric-500 focus-visible:outline-2 focus-visible:outline-electric-500"
        >
          Reset Form
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-heading text-sm font-semibold text-navy-900"
          >
            Full Name <span className="text-electric-600">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(errors.name)}
            placeholder="Your full name"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          />
          {errors.name ? (
            <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block font-heading text-sm font-semibold text-navy-900"
          >
            Work Email <span className="text-electric-600">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(errors.email)}
            placeholder="you@company.com"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          />
          {errors.email ? (
            <p className="mt-1 text-xs font-medium text-red-600">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-company"
            className="block font-heading text-sm font-semibold text-navy-900"
          >
            Company or Website
          </label>
          <input
            id="contact-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company name or URL"
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="contact-service"
            className="block font-heading text-sm font-semibold text-navy-900"
          >
            Primary Service Interest
          </label>
          <select
            id="contact-service"
            value={serviceSlug}
            onChange={(e) => setServiceSlug(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
          >
            {servicesData.map((service) => (
              <option key={service.slug} value={service.slug}>
                {service.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block font-heading text-sm font-semibold text-navy-900"
        >
          Project &amp; Growth Goals <span className="text-electric-600">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          aria-invalid={Boolean(errors.message)}
          placeholder="Tell us about your business, target audience, and what you want to achieve..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
        />
        {errors.message ? (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div>
        <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-slate-300 text-electric-500 focus:ring-electric-500"
          />
          <span>
            I agree to the{" "}
            <Link
              href="/privacy-policy"
              className="font-semibold text-electric-600 underline underline-offset-2 hover:text-navy-900"
            >
              Privacy Policy
            </Link>{" "}
            for handling this inquiry.
          </span>
        </label>
        {errors.consent ? (
          <p className="mt-1 text-xs font-medium text-red-600">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric-500 px-6 py-3.5 font-heading text-sm font-semibold text-white shadow-md shadow-electric-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500 sm:w-auto"
      >
        <span>Send Inquiry</span>
        <span aria-hidden="true">&rarr;</span>
      </button>
    </form>
  );
}
