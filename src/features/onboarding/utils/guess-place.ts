import type { Currency } from "@shared/contract";

interface BrowserPlace {
  timeZone: string;
  language: string;
}

const EURO_REGIONS = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK".split(" ");

const CURRENCY_OF_REGION: Record<string, Currency> = {
  AU: "AUD",
  NZ: "NZD",
  US: "USD",
  GB: "GBP",
  CA: "CAD",
  SG: "SGD",
  PH: "PHP",
  CH: "CHF",
  LI: "CHF",
  SE: "SEK",
  NO: "NOK",
  DK: "DKK",
  HK: "HKD",
  ZA: "ZAR",
  IN: "INR",
  BR: "BRL",
  MX: "MXN",
  PL: "PLN",
  ...Object.fromEntries(EURO_REGIONS.map((region) => [region, "EUR" as const])),
};

const ZONE_PATTERNS: [Currency, RegExp][] = [
  ["AUD", /^Australia\//],
  ["NZD", /^Pacific\/(Auckland|Chatham)$/],
  ["GBP", /^Europe\/(London|Belfast)$/],
  ["SGD", /^Asia\/Singapore$/],
  ["PHP", /^Asia\/Manila$/],
  ["CAD", /^(Canada\/|America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Moncton)$)/],
  ["CHF", /^Europe\/(Zurich|Vaduz)$/],
  ["SEK", /^Europe\/Stockholm$/],
  ["NOK", /^(Europe\/Oslo|Arctic\/Longyearbyen)$/],
  ["DKK", /^(Europe\/Copenhagen|Atlantic\/Faroe)$/],
  ["HKD", /^(Asia\/Hong_Kong|Hongkong)$/],
  ["ZAR", /^Africa\/Johannesburg$/],
  ["INR", /^Asia\/(Kolkata|Calcutta)$/],
  ["PLN", /^(Europe\/Warsaw|Poland)$/],
  [
    "BRL",
    /^(Brazil\/|America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Eirunepe|Noronha)$)/,
  ],
  [
    "MXN",
    /^(Mexico\/|America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Hermosillo|Tijuana|Bahia_Banderas)$)/,
  ],
  [
    "USD",
    /^(US\/|Pacific\/Honolulu$|America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Indiana\/|Kentucky\/))/,
  ],
  [
    "EUR",
    /^Europe\/(Amsterdam|Athens|Berlin|Bratislava|Brussels|Dublin|Helsinki|Lisbon|Ljubljana|Luxembourg|Madrid|Malta|Paris|Riga|Rome|Tallinn|Vienna|Vilnius|Zagreb)$/,
  ],
];

export const UNKNOWN_ZONE = "UTC";

export const browserPlace = (): BrowserPlace => ({
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || UNKNOWN_ZONE,
  language: navigator.language,
});

const regionOf = (language: string): string => {
  try {
    return new Intl.Locale(language).region ?? "";
  } catch {
    return "";
  }
};

export const guessCurrency = ({ timeZone, language }: BrowserPlace): Currency | undefined =>
  ZONE_PATTERNS.find(([, pattern]) => pattern.test(timeZone))?.[0] ??
  CURRENCY_OF_REGION[regionOf(language)];
