"use client";

interface ServiceSearchProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  showButton?: boolean;
  buttonLabel?: string;
  inputId?: string;
}

/**
 * Reusable marketplace service search bar with clear control and optional
 * submit button for hero or section-level filtering.
 */
export function ServiceSearch({
  value,
  onChange,
  onSubmit,
  placeholder = "What service are you looking for?",
  showButton = false,
  buttonLabel = "Search",
  inputId,
}: ServiceSearchProps) {
  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.();
  }

  return (
    <form
      role="search"
      onSubmit={handleFormSubmit}
      className="flex w-full items-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm transition-all focus-within:border-electric-500 focus-within:ring-4 focus-within:ring-electric-500/15"
    >
      <span
        aria-hidden="true"
        className="flex shrink-0 items-center pl-3 pr-2 text-slate-400"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 text-electric-500"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </span>

      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full min-w-0 bg-transparent py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear service search"
          className="mr-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-electric-500"
        >
          Clear
        </button>
      ) : null}

      {showButton ? (
        <button
          type="submit"
          className="ml-1 shrink-0 rounded-xl bg-electric-500 px-5 py-2.5 font-heading text-sm font-semibold text-white transition-colors hover:bg-electric-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric-500"
        >
          {buttonLabel}
        </button>
      ) : null}
    </form>
  );
}
