/**
 * regionDetection.ts
 * Shared country/region detection utilities used by PricingTable and PlanDetailsPage.
 *
 * Detection strategy (when API country is suspected wrong due to VPN):
 *   1. getCountryFromTimezone()  — system clock, hard to spoof
 *   2. getCountryFromLocale()    — browser language settings
 *   3. getRealCountryFromIP()    — independent IP lookup (ipwho.is → ipapi.co)
 */

export const SUPPORTED_COUNTRIES = [
  'India', 'Pakistan', 'Bangladesh', 'Nepal', 'Sri Lanka', 'Afghanistan', 'Bhutan',
  'Myanmar', 'Thailand', 'Vietnam', 'Indonesia', 'Malaysia', 'Philippines', 'Singapore',
  'Cambodia', 'Laos', 'Hong Kong', 'China', 'Japan', 'South Korea', 'Taiwan',
  'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain',
  'Iraq', 'Iran', 'Lebanon', 'Israel', 'Egypt', 'Kenya', 'Nigeria', 'South Africa',
  'Ghana', 'Ethiopia', 'Uganda', 'Morocco', 'Algeria', 'United States', 'Canada',
  'United Kingdom', 'France', 'Germany', 'Spain', 'Italy', 'Netherlands', 'Belgium',
  'Switzerland', 'Austria', 'Poland', 'Russia', 'Mexico', 'Brazil', 'Argentina',
  'Chile', 'Colombia', 'Peru', 'New Zealand', 'Australia'
];

// ── IANA Timezone → Country name ──────────────────────────────────────────────
export const TIMEZONE_COUNTRY_MAP: Record<string, string> = {
  'Asia/Kolkata': 'India', 'Asia/Calcutta': 'India',
  'Asia/Karachi': 'Pakistan',
  'Asia/Dhaka': 'Bangladesh',
  'Asia/Colombo': 'Sri Lanka',
  'Asia/Kathmandu': 'Nepal', 'Asia/Katmandu': 'Nepal',
  'Asia/Thimphu': 'Bhutan',
  'Asia/Kabul': 'Afghanistan',
  'Asia/Bangkok': 'Thailand',
  'Asia/Jakarta': 'Indonesia', 'Asia/Makassar': 'Indonesia', 'Asia/Jayapura': 'Indonesia',
  'Asia/Manila': 'Philippines',
  'Asia/Ho_Chi_Minh': 'Vietnam', 'Asia/Saigon': 'Vietnam', 'Asia/Hanoi': 'Vietnam',
  'Asia/Kuala_Lumpur': 'Malaysia', 'Asia/Kuching': 'Malaysia',
  'Asia/Singapore': 'Singapore',
  'Asia/Rangoon': 'Myanmar', 'Asia/Yangon': 'Myanmar',
  'Asia/Phnom_Penh': 'Cambodia',
  'Asia/Vientiane': 'Laos',
  'Asia/Shanghai': 'China', 'Asia/Chongqing': 'China', 'Asia/Harbin': 'China',
  'Asia/Urumqi': 'China', 'Asia/Hong_Kong': 'Hong Kong',
  'Asia/Taipei': 'Taiwan',
  'Asia/Tokyo': 'Japan',
  'Asia/Seoul': 'South Korea',
  'Asia/Dubai': 'United Arab Emirates',
  'Asia/Riyadh': 'Saudi Arabia',
  'Asia/Qatar': 'Qatar',
  'Asia/Kuwait': 'Kuwait',
  'Asia/Bahrain': 'Bahrain',
  'Asia/Muscat': 'Oman',
  'Asia/Baghdad': 'Iraq',
  'Asia/Tehran': 'Iran',
  'Asia/Beirut': 'Lebanon',
  'Asia/Jerusalem': 'Israel', 'Asia/Tel_Aviv': 'Israel',
  'Asia/Amman': 'Jordan',
  'Asia/Damascus': 'Syria',
  'Asia/Tbilisi': 'Georgia',
  'Asia/Yerevan': 'Armenia',
  'Asia/Baku': 'Azerbaijan',
  'Asia/Almaty': 'Kazakhstan',
  'Asia/Tashkent': 'Uzbekistan',
  'Africa/Cairo': 'Egypt',
  'Africa/Lagos': 'Nigeria',
  'Africa/Nairobi': 'Kenya',
  'Africa/Johannesburg': 'South Africa',
  'Africa/Accra': 'Ghana',
  'Africa/Addis_Ababa': 'Ethiopia',
  'Africa/Kampala': 'Uganda',
  'Africa/Casablanca': 'Morocco',
  'Africa/Algiers': 'Algeria',
  'America/New_York': 'United States', 'America/Chicago': 'United States',
  'America/Denver': 'United States', 'America/Los_Angeles': 'United States',
  'America/Phoenix': 'United States', 'America/Anchorage': 'United States',
  'America/Honolulu': 'United States', 'America/Detroit': 'United States',
  'America/Indiana/Indianapolis': 'United States',
  'America/Toronto': 'Canada', 'America/Vancouver': 'Canada',
  'America/Winnipeg': 'Canada', 'America/Halifax': 'Canada',
  'America/Mexico_City': 'Mexico', 'America/Monterrey': 'Mexico',
  'America/Sao_Paulo': 'Brazil', 'America/Manaus': 'Brazil',
  'America/Buenos_Aires': 'Argentina', 'America/Argentina/Buenos_Aires': 'Argentina',
  'America/Santiago': 'Chile',
  'America/Bogota': 'Colombia',
  'America/Lima': 'Peru',
  'America/Caracas': 'Venezuela',
  'America/Guayaquil': 'Ecuador',
  'America/La_Paz': 'Bolivia',
  'America/Asuncion': 'Paraguay',
  'America/Montevideo': 'Uruguay',
  'Europe/London': 'United Kingdom', 'Europe/Belfast': 'United Kingdom',
  'Europe/Paris': 'France',
  'Europe/Berlin': 'Germany', 'Europe/Busingen': 'Germany',
  'Europe/Madrid': 'Spain',
  'Europe/Rome': 'Italy',
  'Europe/Amsterdam': 'Netherlands',
  'Europe/Brussels': 'Belgium',
  'Europe/Zurich': 'Switzerland',
  'Europe/Vienna': 'Austria',
  'Europe/Warsaw': 'Poland',
  'Europe/Stockholm': 'Sweden',
  'Europe/Oslo': 'Norway',
  'Europe/Copenhagen': 'Denmark',
  'Europe/Helsinki': 'Finland',
  'Europe/Lisbon': 'Portugal',
  'Europe/Athens': 'Greece',
  'Europe/Prague': 'Czech Republic',
  'Europe/Budapest': 'Hungary',
  'Europe/Bucharest': 'Romania',
  'Europe/Kiev': 'Ukraine', 'Europe/Kyiv': 'Ukraine',
  'Europe/Moscow': 'Russia', 'Europe/Samara': 'Russia', 'Asia/Yekaterinburg': 'Russia',
  'Australia/Sydney': 'Australia', 'Australia/Melbourne': 'Australia',
  'Australia/Brisbane': 'Australia', 'Australia/Perth': 'Australia',
  'Australia/Adelaide': 'Australia', 'Australia/Darwin': 'Australia',
  'Pacific/Auckland': 'New Zealand',
};

// ── ISO 3166-1 alpha-2 region tag → Country name ──────────────────────────────
export const LOCALE_COUNTRY_MAP: Record<string, string> = {
  'IN': 'India', 'PK': 'Pakistan', 'BD': 'Bangladesh',
  'LK': 'Sri Lanka', 'NP': 'Nepal', 'BT': 'Bhutan',
  'AF': 'Afghanistan', 'TH': 'Thailand', 'ID': 'Indonesia',
  'PH': 'Philippines', 'VN': 'Vietnam', 'MY': 'Malaysia',
  'SG': 'Singapore', 'CN': 'China', 'HK': 'Hong Kong',
  'TW': 'Taiwan', 'JP': 'Japan', 'KR': 'South Korea',
  'AE': 'United Arab Emirates', 'SA': 'Saudi Arabia',
  'US': 'United States', 'GB': 'United Kingdom',
  'CA': 'Canada', 'AU': 'Australia', 'DE': 'Germany',
  'FR': 'France', 'IT': 'Italy', 'ES': 'Spain',
  'NL': 'Netherlands', 'BR': 'Brazil', 'MX': 'Mexico',
  'RU': 'Russia', 'ZA': 'South Africa', 'NG': 'Nigeria',
  'KE': 'Kenya', 'EG': 'Egypt',
};

// ── BCP-47 language base tag → Country name ───────────────────────────────────
export const LANG_TO_COUNTRY: Record<string, string> = {
  // South Asia
  'hi': 'India', 'mr': 'India', 'gu': 'India', 'ta': 'India',
  'te': 'India', 'kn': 'India', 'ml': 'India', 'or': 'India',
  'pa': 'India', 'as': 'India', 'mai': 'India', 'kok': 'India',
  'bn': 'Bangladesh',
  'ur': 'Pakistan', 'sd': 'Pakistan',
  'si': 'Sri Lanka',
  'ne': 'Nepal',
  'dz': 'Bhutan',
  'ps': 'Afghanistan', 'fa': 'Afghanistan',
  // Southeast Asia
  'th': 'Thailand',
  'vi': 'Vietnam',
  'ms': 'Malaysia',
  'id': 'Indonesia', 'jv': 'Indonesia', 'su': 'Indonesia', 'ban': 'Indonesia',
  'tl': 'Philippines', 'fil': 'Philippines', 'ceb': 'Philippines',
  'my': 'Myanmar',
  'km': 'Cambodia',
  'lo': 'Laos',
  // East Asia
  'ja': 'Japan',
  'ko': 'South Korea',
  'zh': 'China', 'yue': 'Hong Kong', 'hak': 'Taiwan',
  'mn': 'Mongolia',
  // Middle East
  'ar': 'Saudi Arabia',
  'he': 'Israel', 'iw': 'Israel',
  'ku': 'Iraq',
  'hy': 'Armenia',
  'ka': 'Georgia',
  'az': 'Azerbaijan',
  // Central Asia
  'kk': 'Kazakhstan',
  'uz': 'Uzbekistan',
  'tk': 'Turkmenistan',
  'ky': 'Kyrgyzstan',
  'tg': 'Tajikistan',
  // Europe
  'tr': 'Turkey',
  'ru': 'Russia',
  'uk': 'Ukraine',
  'be': 'Belarus',
  'de': 'Germany',
  'fr': 'France',
  'it': 'Italy',
  'es': 'Spain',
  'pt': 'Brazil',
  'nl': 'Netherlands',
  'pl': 'Poland',
  'cs': 'Czech Republic',
  'sk': 'Slovakia',
  'hu': 'Hungary',
  'ro': 'Romania',
  'bg': 'Bulgaria',
  'hr': 'Croatia',
  'sr': 'Serbia',
  'sl': 'Slovenia',
  'bs': 'Bosnia and Herzegovina',
  'mk': 'North Macedonia',
  'sq': 'Albania',
  'el': 'Greece',
  'sv': 'Sweden',
  'no': 'Norway', 'nb': 'Norway', 'nn': 'Norway',
  'da': 'Denmark',
  'fi': 'Finland',
  'et': 'Estonia',
  'lv': 'Latvia',
  'lt': 'Lithuania',
  'is': 'Iceland',
  'ga': 'Ireland',
  'cy': 'United Kingdom',
  'eu': 'Spain',
  'ca': 'Spain',
  'gl': 'Spain',
  // Africa
  'sw': 'Kenya',
  'am': 'Ethiopia',
  'so': 'Somalia',
  'rw': 'Rwanda',
  'yo': 'Nigeria',
  'ig': 'Nigeria',
  'ha': 'Nigeria',
  'zu': 'South Africa',
  'af': 'South Africa',
  'xh': 'South Africa',
  'st': 'South Africa',
  'tn': 'South Africa',
  'mg': 'Madagascar',
  'wo': 'Senegal',
  'ff': 'Guinea',
  'ti': 'Eritrea',
  // Americas
  'qu': 'Peru',
  'ht': 'Haiti',
  // Pacific
  'mi': 'New Zealand',
  'to': 'Tonga',
  'sm': 'Samoa',
};

// ── Derived helper functions ───────────────────────────────────────────────────

/** Returns the country name from the system IANA timezone, or null if unknown. */
export const getCountryFromTimezone = (): string | null => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return TIMEZONE_COUNTRY_MAP[tz] ?? null;
  } catch {
    return null;
  }
};

/** Returns the country name from browser language/locale tags, or null if unknown. */
export const getCountryFromLocale = (): string | null => {
  try {
    for (const lang of Array.from(navigator.languages ?? [])) {
      const parts = lang.split('-');
      if (parts.length >= 2) {
        const region = parts[parts.length - 1].toUpperCase();
        if (LOCALE_COUNTRY_MAP[region]) return LOCALE_COUNTRY_MAP[region];
      }
      const base = parts[0].toLowerCase();
      if (LANG_TO_COUNTRY[base]) return LANG_TO_COUNTRY[base];
    }
  } catch { /* ignore */ }
  return null;
};

/**
 * Fetches the real country from independent IP services.
 * NOTE: Deliberately does NOT use Cloudflare — the pricing API already uses CF,
 * so if CF returned the wrong country (VPN), calling CF again would repeat the error.
 * Cascade: ipwho.is (unlimited HTTPS) → ipapi.co (1k/day HTTPS fallback)
 */
export const getRealCountryFromIP = async (): Promise<string | null> => {
  // 1st: ipwho.is — HTTPS, unlimited, no key required
  try {
    const r = await fetch('https://ipwho.is/');
    if (r.ok) {
      const d = await r.json();
      if (d.success && d.country) return d.country as string;
    }
  } catch { /* fall through */ }

  // 2nd: ipapi.co — HTTPS, 1,000/day free, last resort
  try {
    const r = await fetch('https://ipapi.co/json/');
    if (r.ok) {
      const d = await r.json();
      if (d.country_name) return d.country_name as string;
    }
  } catch { /* all services failed */ }

  return null;
};
