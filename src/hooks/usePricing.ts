import { useState, useEffect, useCallback } from 'react';
import {
  getCountryFromTimezone,
  getCountryFromLocale,
  getRealCountryFromIP,
} from '../utils/regionDetection';

// ── Constants ─────────────────────────────────────────────────────────────────
const PRICING_API = 'https://services.inventoryplus.in/get-pricing.php';
const CACHE_KEY   = 'pricing_cache_v2'; // Cache busting key (v2 invalidates stale cross-region caches)
const CACHE_DAYS  = 1; // 24-hour TTL so location/pricing stays fresh

/** Normalizes country names (e.g. "United States (US)" -> "united states") for reliable comparison. */
const normalizeCountryName = (name: string | null | undefined): string =>
  (name ?? '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

// ── Cookie helpers ────────────────────────────────────────────────────────────
export const getCookie = (name: string): string => {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
};

export const setCookie = (name: string, value: string, days: number): void => {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

// ── Fallback pricing (when API is completely unavailable) ─────────────────────
export const getFallbackPricing = (region: 'INR' | 'USD') => {
  if (region === 'USD') {
    return [
      { plan_type: 1, amount: 10,  currencycode: 'USD' },
      { plan_type: 2, amount: 20,  currencycode: 'USD' },
      { plan_type: 3, amount: 40,  currencycode: 'USD' },
      { plan_type: 4, amount: 100, currencycode: 'USD' },
      { plan_type: 5, amount: 200, currencycode: 'USD' },
      { plan_type: 6, amount: 250, currencycode: 'USD' },
    ];
  }
  return [
    { plan_type: 1, amount: 599,  currencycode: 'INR' },
    { plan_type: 2, amount: 999,  currencycode: 'INR' },
    { plan_type: 3, amount: 1999, currencycode: 'INR' },
    { plan_type: 4, amount: 4000, currencycode: 'INR' },
    { plan_type: 5, amount: 6000, currencycode: 'INR' },
    { plan_type: 6, amount: 8000, currencycode: 'INR' },
  ];
};

// ── Hook return type ──────────────────────────────────────────────────────────
export interface UsePricingResult {
  /** Raw API plan array (or fallback) */
  pricingData: any[];
  /** 'INR' for India, 'USD' for all other regions */
  detectedCurrency: 'INR' | 'USD';
  /** Detected/selected country name, e.g. 'India', 'Pakistan' */
  country: string;
  /** True if Pakistan pricing rules should apply */
  isPakistan: boolean;
  /** True while the initial fetch is in progress */
  loading: boolean;
  /** Non-null when the API failed and we're using fallback data */
  error: string | null;
  /** True when showing hardcoded fallback prices */
  isUsingFallback: boolean;
  /** Re-fetch pricing for a manually selected country */
  selectCountry: (country: string) => Promise<void>;
}

// ── Core fetch logic (extracted so selectCountry can reuse it) ────────────────
const fetchPricingForCountry = async (
  country: string
): Promise<{ data: any[]; country: string } | null> => {
  try {
    const url = country
      ? `${PRICING_API}?country=${encodeURIComponent(country)}`
      : PRICING_API;
    const res = await fetch(url);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json) && json.length > 0) {
        return { data: json, country: json[0].country ?? country };
      }
    }
  } catch { /* caller handles */ }
  return null;
};

// ── usePricing hook ───────────────────────────────────────────────────────────
export const usePricing = (): UsePricingResult => {
  // Synchronous cache read for instant zero-flash initial render
  const initialCache = (() => {
    try {
      const cached = getCookie(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].country) {
          const c = parsed[0].country;
          const cur: 'INR' | 'USD' = c === 'India' ? 'INR' : 'USD';
          return {
            data: parsed,
            country: c,
            currency: cur,
            isPakistan: c === 'Pakistan',
          };
        }
      }
    } catch {}
    return null;
  })();

  const [pricingData, setPricingData]         = useState<any[]>(initialCache?.data ?? []);
  const [detectedCurrency, setDetectedCurrency] = useState<'INR' | 'USD'>(initialCache?.currency ?? 'USD');
  const [country, setCountry]                 = useState<string>(initialCache?.country ?? '');
  const [isPakistan, setIsPakistan]           = useState(initialCache?.isPakistan ?? false);
  const [loading, setLoading]                 = useState(!initialCache);
  const [error, setError]                     = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState(false);

  // Apply a resolved pricing result to all state at once
  const applyResult = useCallback((data: any[], resolvedCountry: string) => {
    const currency: 'INR' | 'USD' = resolvedCountry === 'India' ? 'INR' : 'USD';
    setPricingData(data);
    setDetectedCurrency(currency);
    setCountry(resolvedCountry);
    setIsPakistan(resolvedCountry === 'Pakistan');
    setError(null);
    setIsUsingFallback(false);
    setCookie(CACHE_KEY, JSON.stringify(data), CACHE_DAYS);
  }, []);

  // ── Initial load ────────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        // Step 1: Cookie cache fast path
        const cached = getCookie(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].country) {
            applyResult(parsed, parsed[0].country);
            setLoading(false);
            return;
          }
        }

        // Step 2: Call API — Cloudflare edge sets the country
        const result = await fetchPricingForCountry('');
        if (!result) throw new Error('API unavailable');

        const { data, country: apiCountry } = result;

        // Step 3: Validate API country against timezone + locale using normalized names
        // so backend variants like "United States (US)" match browser "United States".
        const tzCountry  = getCountryFromTimezone();
        const locCountry = getCountryFromLocale();
        const normApi    = normalizeCountryName(apiCountry);

        const tzMatches  = !tzCountry  || normalizeCountryName(tzCountry)  === normApi;
        const locMatches = !locCountry || normalizeCountryName(locCountry) === normApi;

        if (!tzMatches && !locMatches && apiCountry) {
          // Step 4: Both disagree → likely VPN → get real country independently
          const realCountry = await getRealCountryFromIP();
          if (realCountry && realCountry !== apiCountry) {
            const corrected = await fetchPricingForCountry(realCountry);
            if (corrected) {
              applyResult(corrected.data, realCountry);
              setLoading(false);
              return;
            }
          }
        }

        // Step 5: Trust the API country (signals agree, or IP correction failed)
        applyResult(data, apiCountry);

      } catch {
        // Step 6: Full API failure — derive region from browser signals
        const tzCountry  = getCountryFromTimezone();
        const locCountry = getCountryFromLocale();
        const fallbackCountry = tzCountry ?? locCountry ?? 'International';
        const region: 'INR' | 'USD' = fallbackCountry === 'India' ? 'INR' : 'USD';

        setPricingData(getFallbackPricing(region));
        setDetectedCurrency(region);
        setCountry(fallbackCountry);
        setIsPakistan(false);
        setIsUsingFallback(true);
        setError(`Using default ${region} pricing (API temporarily unavailable)`);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [applyResult]);

  // ── Manual country selection ────────────────────────────────────────────────
  const selectCountry = useCallback(async (selectedCountry: string) => {
    setCountry(selectedCountry);
    try {
      const result = await fetchPricingForCountry(selectedCountry);
      if (result) {
        applyResult(result.data, selectedCountry);
      }
    } catch {
      // Keep existing data if fetch fails
    }
  }, [applyResult]);

  return {
    pricingData,
    detectedCurrency,
    country,
    isPakistan,
    loading,
    error,
    isUsingFallback,
    selectCountry,
  };
};
