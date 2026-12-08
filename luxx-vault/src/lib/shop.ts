/**
 * The Official Shop's rules (brief §9): how an order may be paid and fulfilled,
 * the layaway schedule, and which step an order moves to next.
 * Pure, so the checkout, the order pages, staff tools and the tests share one
 * reading of them. The server re-checks everything; the browser decides nothing.
 */
import { formatAed } from "@/lib/money";

export const PAYMENT_METHODS = {
  tabby: {
    label: "Tabby",
    body: "Split the price into interest-free payments with Tabby. Test mode: Tabby isn't connected yet, so nothing is charged and we call you to arrange payment.",
  },
  tamara: {
    label: "Tamara",
    body: "Split the price into interest-free payments with Tamara. Test mode: Tamara isn't connected yet, so nothing is charged and we call you to arrange payment.",
  },
  transfer: {
    label: "Bank transfer",
    body: "Our payment details appear on your order page once you order. Upload the receipt and we confirm it.",
  },
  in_store: {
    label: "Pay in store",
    body: "Reserve online, then pay when you pick it up at the branch. Cash or card at the counter.",
  },
  cod: {
    label: "Cash on delivery or meet-up",
    body: "Pay in cash when the piece reaches you. We call first to confirm the order.",
  },
} as const;
export type PaymentMethod = keyof typeof PAYMENT_METHODS;

/** Pay-later providers. Until one is connected with its own keys, it runs in test mode: nothing is charged. */
export const BNPL_METHODS = ["tabby", "tamara"] as const satisfies readonly PaymentMethod[];
export const isBnpl = (m: string): m is (typeof BNPL_METHODS)[number] => (BNPL_METHODS as readonly string[]).includes(m);
export const PAYMENT_METHOD_VALUES = Object.keys(PAYMENT_METHODS) as [PaymentMethod, ...PaymentMethod[]];

export const FULFILMENTS = {
  pickup: { label: "Pick up at a branch", body: "Collect it in person; we check the piece with you at the counter." },
  delivery: { label: "Deliver to my address", body: "Insured courier to your door, with a tracking number." },
  meetup: { label: "Meet-up", body: "Tell us where suits you; we confirm the place and time by phone." },
} as const;
export type Fulfilment = keyof typeof FULFILMENTS;
export const FULFILMENT_VALUES = Object.keys(FULFILMENTS) as [Fulfilment, ...Fulfilment[]];

export type Plan = "full" | "layaway";

export const ORDER_STATUSES = {
  pending_payment: { label: "Waiting for payment", tone: "warning" },
  payment_review: { label: "Checking your payment", tone: "ice" },
  awaiting_confirmation: { label: "We'll call to confirm", tone: "warning" },
  layaway: { label: "On layaway", tone: "gold" },
  preparing: { label: "Being prepared", tone: "gold" },
  ready: { label: "Ready", tone: "success" },
  shipped: { label: "On the way", tone: "ice" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
} as const;
export type OrderStatus = keyof typeof ORDER_STATUSES;

/** Before anything is handed over: payment can still move the order forward. */
const PRE_FULFILMENT: readonly OrderStatus[] = ["pending_payment", "payment_review", "awaiting_confirmation", "layaway"];
/** Still open: can be cancelled, can take payments. */
export const OPEN_STATUSES: readonly OrderStatus[] = [...PRE_FULFILMENT, "preparing", "ready", "shipped"];

export function statusLabel(status: string, fulfilment?: string): string {
  if (status === "ready") return fulfilment === "meetup" ? "Ready for meet-up" : "Ready for pickup";
  return ORDER_STATUSES[status as OrderStatus]?.label ?? status;
}

/** From this total up (the UAE cash-transaction threshold for gold dealers), checkout needs an ID-verified account (Tier 3); below it, a verified phone is enough (brief §8: Tier 2 "small amounts"). */
export const SHOP_TIER2_MAX_AED = 55_000;

export function checkoutTierNeeded(totalAed: number): 2 | 3 {
  return totalAed >= SHOP_TIER2_MAX_AED ? 3 : 2;
}

export type ShopRules = {
  layawayEnabled: boolean;
  layawayDownPct: number;
  layawayMonths: number;
  layawayMinAed: number;
  codEnabled: boolean;
  codMaxAed: number | null;
  tabbyEnabled: boolean;
  tamaraEnabled: boolean;
  /** False until the shop's address is published in brand.ts: there is nowhere to pick up from. */
  pickupAvailable: boolean;
};

/** Why this combination can't be ordered, in words for the buyer, or null when it can. */
export function checkoutProblem(
  choice: { plan: Plan; paymentMethod: PaymentMethod; fulfilment: Fulfilment },
  ctx: { totalAed: number; allLayawayAllowed: boolean; rules: ShopRules },
): string | null {
  const { plan, paymentMethod, fulfilment } = choice;
  const { rules, totalAed } = ctx;
  if (fulfilment === "pickup" && !rules.pickupAvailable) return "Pick-up opens once our shop address is published. Choose delivery or meet-up.";
  if (paymentMethod === "in_store" && fulfilment !== "pickup") return "Paying in store needs pickup at a branch.";
  if (isBnpl(paymentMethod)) {
    const name = PAYMENT_METHODS[paymentMethod].label;
    if (!(paymentMethod === "tabby" ? rules.tabbyEnabled : rules.tamaraEnabled)) return `${name} isn't available right now.`;
    if (plan === "layaway") return `${name} already splits the payment: choose Pay in full, or layaway by transfer or in store.`;
  }
  if (paymentMethod === "cod") {
    if (!rules.codEnabled) return "Cash on delivery isn't available right now.";
    if (fulfilment === "pickup") return "For pickup, choose Pay in store instead.";
    if (plan === "layaway") return "Layaway is paid in store or by transfer, not on delivery.";
    if (rules.codMaxAed !== null && totalAed > rules.codMaxAed) return `Cash on delivery is for orders up to ${aedText(rules.codMaxAed)}. Choose another way to pay.`;
  }
  if (plan === "layaway") {
    if (!rules.layawayEnabled) return "Layaway isn't available right now.";
    if (!ctx.allLayawayAllowed) return "One of the pieces in your bag can't be put on layaway.";
    if (totalAed < rules.layawayMinAed) return `Layaway starts at ${aedText(rules.layawayMinAed)}.`;
  }
  return null;
}

function aedText(v: number): string {
  return formatAed(Math.round(v));
}

/** Fils-exact money: every sum the shop stores goes through this. */
export function money(v: number): number {
  return Math.round(v * 100) / 100;
}

export function orderTotals(items: readonly { unitPriceAed: number; quantity: number }[], deliveryFeeAed: number) {
  const subtotalAed = money(items.reduce((s, i) => s + i.unitPriceAed * i.quantity, 0));
  return { subtotalAed, deliveryFeeAed: money(deliveryFeeAed), totalAed: money(subtotalAed + deliveryFeeAed) };
}

/** Same day of the month, n months on; a day the month doesn't have becomes its last day (31 Jan + 1 = 28/29 Feb). */
export function addMonths(date: Date, n: number): Date {
  const d = new Date(date.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d;
}

export type Installment = { seq: number; dueAt: Date; amountAed: number };

/**
 * Layaway: a down payment now (due by `downDueAt`), then equal monthly
 * payments from a month after the order. Whole dirhams, with any remainder on
 * the last payment, so the schedule always adds up to the total exactly.
 */
export function layawaySchedule(totalAed: number, downPct: number, months: number, orderedAt: Date, downDueAt: Date): Installment[] {
  if (!(totalAed > 0) || months < 1 || downPct <= 0 || downPct >= 100) throw new RangeError("Invalid layaway terms");
  const down = Math.ceil((totalAed * downPct) / 100);
  const rest = money(totalAed - down);
  const each = Math.floor(rest / months);
  const plan: Installment[] = [{ seq: 0, dueAt: downDueAt, amountAed: down }];
  for (let i = 1; i <= months; i++) {
    plan.push({ seq: i, dueAt: addMonths(orderedAt, i), amountAed: i === months ? money(rest - each * (months - 1)) : each });
  }
  return plan;
}

/** Which instalments the confirmed payments so far cover, oldest first. */
export function coveredInstallments(plan: readonly { seq: number; amountAed: number }[], paidAed: number): Set<number> {
  const covered = new Set<number>();
  let left = money(paidAed);
  for (const i of [...plan].sort((a, b) => a.seq - b.seq)) {
    if (left + 0.004 < i.amountAed) break;
    left = money(left - i.amountAed);
    covered.add(i.seq);
  }
  return covered;
}

/**
 * Where an order stands after its confirmed payments change. Payment only
 * moves an order that hasn't been handed over yet; one that is ready, shipped
 * or done keeps its step (a cash-on-delivery payment lands at the very end).
 */
export function statusAfterPayment(
  order: { status: string; plan: string; paymentMethod: string; totalAed: number; downPaymentAed: number | null },
  paidAed: number,
  hasSubmitted: boolean,
): OrderStatus {
  const current = order.status as OrderStatus;
  if (!PRE_FULFILMENT.includes(current)) return current;
  if (paidAed + 0.004 >= order.totalAed) return "preparing";
  if (current === "awaiting_confirmation") return current;
  if (hasSubmitted) return "payment_review";
  if (order.plan === "layaway" && order.downPaymentAed !== null && paidAed + 0.004 >= order.downPaymentAed) return "layaway";
  return "pending_payment";
}

export type StaffStep = "confirm_cod" | "mark_ready" | "mark_shipped" | "complete";

/** The next steps staff may take on an order (cancel and record payment are offered separately). */
export function staffSteps(order: { status: string; fulfilment: string; paymentMethod: string }): StaffStep[] {
  switch (order.status) {
    case "awaiting_confirmation":
      return ["confirm_cod"];
    case "preparing":
      return order.fulfilment === "delivery" ? ["mark_shipped"] : ["mark_ready"];
    case "ready":
    case "shipped":
      return ["complete"];
    default:
      return [];
  }
}

/** A buyer may cancel only before anything is paid or handed over. */
export function buyerCanCancel(order: { status: string; paidAed: number }, hasSubmittedPayment: boolean): boolean {
  return (order.status === "pending_payment" || order.status === "awaiting_confirmation") && order.paidAed <= 0 && !hasSubmittedPayment;
}

/** What is still owed. */
export function balanceOf(order: { totalAed: number; paidAed: number }): number {
  return Math.max(0, money(order.totalAed - order.paidAed));
}

/** What the buyer should pay next: the down payment first on layaway, otherwise the balance. */
export function nextAmountDue(order: { plan: string; totalAed: number; paidAed: number; downPaymentAed: number | null }, plan: readonly { seq: number; amountAed: number }[]): number {
  const balance = balanceOf(order);
  if (order.plan !== "layaway" || !plan.length) return balance;
  const covered = coveredInstallments(plan, order.paidAed);
  const paidTowardsCovered = plan.filter((i) => covered.has(i.seq)).reduce((s, i) => s + i.amountAed, 0);
  const next = [...plan].sort((a, b) => a.seq - b.seq).find((i) => !covered.has(i.seq));
  if (!next) return balance;
  return Math.min(balance, money(next.amountAed - (order.paidAed - paidTowardsCovered)));
}

/** "Tabby or Tamara": the pay-later providers the owner has switched on, or null. */
export function bnplNames(s: { tabbyEnabled: boolean; tamaraEnabled: boolean }): string | null {
  const names = [s.tabbyEnabled && "Tabby", s.tamaraEnabled && "Tamara"].filter(Boolean);
  return names.length ? names.join(" or ") : null;
}

/**
 * The ways to pay right now, for page copy: "Tabby or Tamara (test mode), bank transfer or cash on delivery".
 * Tabby and Tamara say test mode until they are connected: nothing is charged through them yet.
 */
export function paymentWays(s: { tabbyEnabled: boolean; tamaraEnabled: boolean; codEnabled: boolean }): string {
  const bnpl = bnplNames(s);
  const ways = [bnpl && `${bnpl} (test mode)`, "bank transfer", s.codEnabled && "cash on delivery"].filter((w): w is string => Boolean(w));
  return ways.length > 1 ? `${ways.slice(0, -1).join(", ")} or ${ways[ways.length - 1]}` : ways[0]!;
}
