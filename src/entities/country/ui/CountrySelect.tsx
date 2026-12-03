import { useMemo, useRef, useState } from "react";
import { Icon, SelectDropdown } from "@/shared/ui";
import { countries as allCountries, countryFlag } from "../model/country-data";
import { CountryFlag } from "./CountryFlag";

export interface CountrySelectProps {
  value: string;
  onChange: (country: string) => void;
  placeholder?: string;
  className?: string;
  countries?: readonly string[];
  isoByCountry?: Record<string, string>;
  supportedByCountry?: Record<string, boolean>;
  disableUnsupported?: boolean;
}

export function CountrySelect({
  value,
  onChange,
  placeholder = "Choose a country",
  className = "",
  countries: allowedCountries,
  isoByCountry,
  supportedByCountry,
  disableUnsupported = false,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedCode = value ? (isoByCountry?.[value] || countryFlag(value)).toLowerCase() : "";
  const availableCountries =
    allowedCountries !== undefined ? allowedCountries : allCountries;

  const orderedCountries = useMemo(() => {
    if (!supportedByCountry) return availableCountries;
    const supported = availableCountries.filter((item) => Boolean(supportedByCountry[item]));
    const unsupported = availableCountries.filter((item) => !supportedByCountry[item]);
    return [...supported, ...unsupported];
  }, [availableCountries, supportedByCountry]);

  const options = useMemo(
    () =>
      orderedCountries.map((country) => {
        const hasSupportInfo = supportedByCountry !== undefined;
        const isSupported = hasSupportInfo ? Boolean(supportedByCountry[country]) : true;
        return {
          value: country,
          label: country,
          statusBadge: hasSupportInfo
            ? isSupported
              ? "Supported"
              : "Not supported"
            : undefined,
          statusTone: (isSupported ? "success" : "muted") as "success" | "muted",
          disabled: hasSupportInfo && disableUnsupported && !isSupported,
          searchText: `${country} ${isSupported ? "supported" : "not supported"}`,
          icon: (
            <CountryFlag
              code={(isoByCountry?.[country] || countryFlag(country)).toLowerCase()}
              country={country}
            />
          ),
        };
      }),
    [orderedCountries, isoByCountry, supportedByCountry, disableUnsupported],
  );

  const isSelectedSupported =
    Boolean(value) && supportedByCountry !== undefined && Boolean(supportedByCountry[value]);

  return (
    <div className={`country-select relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={availableCountries.length === 0}
        className="country-select-trigger flex w-full h-10 items-center gap-2 px-3 border border-line rounded-[2px] bg-paper text-ink text-[11px] text-left hover:border-ink transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {value && selectedCode ? (
          <CountryFlag code={selectedCode} country={value} />
        ) : (
          <span className="country-flag-empty w-4 h-3 bg-soft border border-line rounded-xs" />
        )}
        <strong className="flex-1 font-medium truncate">
          {availableCountries.length === 0 ? "Loading countries..." : value || placeholder}
        </strong>
        {isSelectedSupported && (
          <span className="shrink-0 inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
            Supported
          </span>
        )}
        <Icon
          name="chevron"
          size={16}
          className={`text-muted transition-transform ${open ? "rotate-90" : ""}`}
        />
      </button>

      <SelectDropdown
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={triggerRef}
        ariaLabel="Select country"
        options={options}
        value={value}
        onSelect={onChange}
        searchable
        searchPlaceholder="Search countries"
        emptyMessage="No matching countries."
        minWidth={280}
      />
    </div>
  );
}
