import { useMemo } from "react";
import { CountryFlag, countryFlag } from "@/entities/country";
import { useLocales } from "@/features/locales";

const FALLBACK_PLACEHOLDER_ITEMS = [
  { country: "Nigeria", countryCode: "ng", code: "NGN" },
  { country: "Ghana", countryCode: "gh", code: "GHS" },
  { country: "Kenya", countryCode: "ke", code: "KES" },
  { country: "Uganda", countryCode: "ug", code: "UGX" },
  { country: "Tanzania", countryCode: "tz", code: "TZS" },
  { country: "Rwanda", countryCode: "rw", code: "RWF" },
];

export function RateMarquee() {
  const { data: locales = [], isLoading, isError } = useLocales();

  const { baseCode, baseSymbol, items } = useMemo(() => {
    const validLocales = locales.filter(
      (locale) => locale.currency.code.trim().length > 0,
    );

    if (validLocales.length === 0) {
      return {
        baseCode: "NGN",
        baseSymbol: "₦",
        items: FALLBACK_PLACEHOLDER_ITEMS.map((item) => ({
          ...item,
          rateValue: null as number | null,
        })),
      };
    }

    const ngnLocale = validLocales.find(
      (locale) => locale.currency.code.trim().toUpperCase() === "NGN",
    );
    const resolvedBase =
      ngnLocale ??
      validLocales.find((locale) => locale.currency.rate > 0) ??
      validLocales[0];

    const resolvedBaseCode = resolvedBase.currency.code.trim().toUpperCase();
    const resolvedBaseRate = resolvedBase.currency.rate;
    const resolvedBaseSymbol =
      resolvedBase.currency.symbol.trim() ||
      (resolvedBaseCode === "NGN" ? "₦" : `${resolvedBaseCode} `);

    const orderedLocales = ngnLocale
      ? [ngnLocale, ...validLocales.filter((item) => item.id !== ngnLocale.id)]
      : validLocales;

    const mappedItems = orderedLocales.map((locale) => {
      const code = locale.currency.code.trim().toUpperCase();
      const countryCode = (locale.iso || countryFlag(locale.name)).toLowerCase();
      let rateValue: number | null = null;

      if (code === resolvedBaseCode) {
        rateValue = 1;
      } else if (resolvedBaseRate > 0 && locale.currency.rate > 0) {
        rateValue = resolvedBaseRate / locale.currency.rate;
      }

      return {
        country: locale.name,
        countryCode,
        code,
        rateValue,
      };
    });

    return {
      baseCode: resolvedBaseCode,
      baseSymbol: resolvedBaseSymbol,
      items: mappedItems,
    };
  }, [locales]);

  const hasLiveRates = locales.length > 0 && !isError;
  const scrollDurationSeconds = Math.max(96, items.length * 10);

  const ticker = (copy = false) => (
    <div className="rate-marquee-group" aria-hidden={copy || undefined}>
      {items.map((item) => {
        const value =
          item.rateValue === null
            ? isLoading
              ? "Loading rate…"
              : "Rate unavailable"
            : `${baseSymbol}${item.rateValue.toLocaleString("en-NG", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`;

        return (
          <div className="rate-tile" key={`${item.country}-${item.code}`}>
            <span className="rate-flag">
              <CountryFlag code={item.countryCode} country={item.country} />
            </span>
            <span className="rate-info">
              <strong>
                {item.country}
                <small> · {item.code}</small>
              </strong>
              <b>
                1 {item.code} = {value}
              </b>
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <section
      className="rate-banner"
      aria-label={`Live exchange rates against ${baseCode}`}
    >
      <div className="rate-banner-heading">
        <h2>
          Reference rates <span>· {baseCode}</span>
        </h2>
        <span className="rate-demo-label">
          <i />{" "}
          {isLoading
            ? "Loading rates"
            : hasLiveRates
              ? "Live · Settle FX"
              : "Rates unavailable"}
        </span>
      </div>
      <div className="rate-marquee" tabIndex={0}>
        <div
          className="rate-marquee-track"
          style={{ animationDuration: `${scrollDurationSeconds}s` }}
        >
          {ticker()}
          {ticker(true)}
        </div>
      </div>
    </section>
  );
}

