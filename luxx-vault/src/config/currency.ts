/**
 * The site's currency, in one place. Orvane is a Dubai business, so every
 * price, fee and total is in UAE dirhams. The dirham is pegged to the US
 * dollar at 3.6725, so dollar prices convert without an exchange-rate feed.
 */
export const CURRENCY = { code: "AED", locale: "en-AE", usdPeg: 3.6725 } as const;
