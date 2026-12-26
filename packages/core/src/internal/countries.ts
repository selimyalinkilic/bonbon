/** Country codes with their dial codes; for a shared dial code the first country listed counts. */
const DATA =
  'US1 CA1 RU7 KZ7 GB44 AF93 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 IO246 VG1284 BN673 BG359 BF226 BI257 KH855 CM237 CV238 KY1345 CF236 TD235 CL56 CN86 CO57 KM269 CK682 CR506 HR385 CU53 CW599 CY357 CZ420 CD243 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 CI225 JM1876 JP81 JE44 JO962 KE254 KI686 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 KP850 MK389 MP1670 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 CG242 RE262 RO40 RW250 BL590 SH290 KN1869 LC1758 MF590 PM508 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1721 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 TM993 TC1649 TV688 UG256 UA380 AE971 UY598 VI1340 UZ998 VU678 VA39 VE58 VN84 WF681 EH212 YE967 ZM260 ZW263 IT39 NO47 AU61 MA212 FI358';

export interface Country {
  /** ISO 3166-1 alpha-2, for example `TR`. */
  code: string;
  dial: string;
}

let all: Country[] | undefined;

/** Every country, or the ones named in `only` (`TR DE US`), in that order. */
export function countries(only = ''): Country[] {
  all ??= DATA.split(' ').map((entry) => ({ code: entry.slice(0, 2), dial: entry.slice(2) }));
  const wanted = only.toUpperCase().match(/[A-Z]{2}/g);
  return wanted
    ? wanted.flatMap((code) => all!.find((country) => country.code === code) ?? [])
    : all;
}

/** The flag as an emoji: two letters that the font joins (Windows shows the letters). */
export const flag = (code: string): string =>
  String.fromCodePoint(...[...code].map((char) => 0x1f1a5 + char.charCodeAt(0)));

const names = new Map<string, Intl.DisplayNames>();

/** Name of the country in `lang`, from the browser. */
export function countryName(code: string, lang: string): string {
  try {
    if (!names.has(lang)) names.set(lang, new Intl.DisplayNames(lang, { type: 'region' }));
    return names.get(lang)!.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Sorted by name in `lang`; a list of its own keeps its order. */
export function sortedCountries(only: string, lang: string): (Country & { name: string })[] {
  const list = countries(only).map((country) => ({
    ...country,
    name: countryName(country.code, lang),
  }));
  return only.trim() ? list : list.sort((a, b) => a.name.localeCompare(b.name, lang));
}

/** The country of an international number (digits only) and the rest of it. */
export function splitDial(
  digits: string,
  prefer: string,
): { country: Country; national: string } | undefined {
  const fits = countries().filter(({ dial }) => digits.startsWith(dial));
  const longest = Math.max(...fits.map(({ dial }) => dial.length));
  const same = fits.filter(({ dial }) => dial.length === longest);
  const country = same.find(({ code }) => code === prefer) ?? same[0];
  return country && { country, national: digits.slice(country.dial.length) };
}
