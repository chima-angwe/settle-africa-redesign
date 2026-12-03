import { useMemo, useRef, useState } from "react";
import { Icon, SelectDropdown } from "@/shared/ui";
import {
  countries as allCountries,
  callingCodes,
  countryFlag,
} from "../model/country-data";
import { CountryFlag } from "./CountryFlag";

export interface CountryCodeSelectProps {
  value: string;
  onChange: (country: string) => void;
  ariaLabel?: string;
  className?: string;
  triggerClassName?: string;
  countries?: readonly string[];
  isoByCountry?: Record<string, string>;
  align?: "left" | "right";
}

export function CountryCodeSelect({
  value,
  onChange,
  ariaLabel = "Select country calling code",
  className = "",
  triggerClassName = "",
  countries: allowedCountries,
  isoByCountry,
  align = "left",
}: CountryCodeSelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const availableCountries = useMemo(
    () =>
      (allowedCountries !== undefined ? allowedCountries : allCountries).filter(
        (country) => Boolean(callingCodes[country]),
      ),
    [allowedCountries],
  );

  const selectedCountry = availableCountries.includes(value)
    ? value
    : availableCountries[0] || "Nigeria";
  const selectedIso = (
    isoByCountry?.[selectedCountry] || countryFlag(selectedCountry)
  ).toLowerCase();
  const selectedDialCode = callingCodes[selectedCountry] || "+";

  const options = useMemo(
    () =>
      availableCountries.map((country) => {
        const dialCode = callingCodes[country] || "";
        const iso = (isoByCountry?.[country] || countryFlag(country)).toLowerCase();
        return {
          value: country,
          label: country,
          badge: dialCode,
          searchText: `${country} ${dialCode} ${iso}`,
          icon: <CountryFlag code={iso} country={country} />,
        };
      }),
    [availableCountries, isoByCountry],
  );

  return (
    <div className={`country-code-select relative shrink-0 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={availableCountries.length === 0}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`country-code-trigger inline-flex items-center gap-1.5 h-8 px-2 rounded-lg bg-transparent hover:bg-soft text-ink text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${triggerClassName}`}
      >
        {selectedIso ? (
          <CountryFlag code={selectedIso} country={selectedCountry} />
        ) : null}
        <span className="tabular-nums">{selectedDialCode}</span>
        <Icon
          name="chevron"
          size={13}
          className={`text-muted transition-transform ${
            open ? "-rotate-90" : "rotate-90"
          }`}
        />
      </button>

      <SelectDropdown
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        ariaLabel={ariaLabel}
        options={options}
        value={selectedCountry}
        onSelect={onChange}
        searchable
        searchPlaceholder="Search country or code..."
        emptyMessage="No matching country codes."
        align={align}
        minWidth={260}
      />
    </div>
  );
}
