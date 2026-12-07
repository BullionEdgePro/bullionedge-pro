-- Orvane is a Dubai business: every amount is in UAE dirhams (AED).
-- Columns are renamed, not converted: Orvane starts on a new empty database.
ALTER TABLE "price_snapshot" RENAME COLUMN "usdPhp" TO "usdAed";
ALTER TABLE "price_snapshot" RENAME COLUMN "phpPerGram" TO "aedPerGram";
ALTER TABLE "price_daily" RENAME COLUMN "usdPhp" TO "usdAed";
ALTER TABLE "price_daily" RENAME COLUMN "phpPerGram" TO "aedPerGram";
ALTER TABLE "price_alert" RENAME COLUMN "targetPhpPerGram" TO "targetAedPerGram";
ALTER TABLE "listing" RENAME COLUMN "pricePhp" TO "priceAed";
ALTER TABLE "buy_request" RENAME COLUMN "budgetMaxPhp" TO "budgetMaxAed";
ALTER TABLE "offer" RENAME COLUMN "amountPhp" TO "amountAed";
ALTER TABLE "trade" RENAME COLUMN "amountPhp" TO "amountAed";
ALTER TABLE "trade" RENAME COLUMN "feePhp" TO "feeAed";
ALTER TABLE "sell_quote" RENAME COLUMN "estimatePhp" TO "estimateAed";
ALTER TABLE "product" RENAME COLUMN "pricePhp" TO "priceAed";
ALTER TABLE "shop_order" RENAME COLUMN "subtotalPhp" TO "subtotalAed";
ALTER TABLE "shop_order" RENAME COLUMN "deliveryFeePhp" TO "deliveryFeeAed";
ALTER TABLE "shop_order" RENAME COLUMN "totalPhp" TO "totalAed";
ALTER TABLE "shop_order" RENAME COLUMN "paidPhp" TO "paidAed";
ALTER TABLE "shop_order" RENAME COLUMN "downPaymentPhp" TO "downPaymentAed";
ALTER TABLE "shop_order_item" RENAME COLUMN "unitPricePhp" TO "unitPriceAed";
ALTER TABLE "shop_payment" RENAME COLUMN "amountPhp" TO "amountAed";
ALTER TABLE "shop_installment" RENAME COLUMN "amountPhp" TO "amountAed";
ALTER TABLE "shop_settings" RENAME COLUMN "layawayMinPhp" TO "layawayMinAed";
ALTER TABLE "shop_settings" RENAME COLUMN "codMaxPhp" TO "codMaxAed";
ALTER TABLE "shop_settings" RENAME COLUMN "deliveryFeePhp" TO "deliveryFeeAed";
ALTER TABLE "fee_payment" RENAME COLUMN "amountPhp" TO "amountAed";
ALTER TABLE "market_settings" RENAME COLUMN "feeMinPhp" TO "feeMinAed";
ALTER TABLE "market_settings" RENAME COLUMN "feeMaxPhp" TO "feeMaxAed";
ALTER TABLE "shop_settings" ALTER COLUMN "layawayMinAed" SET DEFAULT 1000;
