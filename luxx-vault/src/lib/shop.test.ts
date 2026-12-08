import { describe, expect, it } from "vitest";
import {
  addMonths,
  balanceOf,
  buyerCanCancel,
  checkoutProblem,
  checkoutTierNeeded,
  coveredInstallments,
  layawaySchedule,
  nextAmountDue,
  orderTotals,
  PAYMENT_METHODS,
  paymentWays,
  staffSteps,
  statusAfterPayment,
  type ShopRules,
} from "./shop";

const RULES: ShopRules = { layawayEnabled: true, layawayDownPct: 30, layawayMonths: 6, layawayMinAed: 5000, codEnabled: true, codMaxAed: 50_000, tabbyEnabled: true, tamaraEnabled: true, pickupAvailable: true };
const ok = { totalAed: 20_000, allLayawayAllowed: true, rules: RULES };

describe("checkoutProblem", () => {
  it("accepts the sensible combinations", () => {
    expect(checkoutProblem({ plan: "full", paymentMethod: "in_store", fulfilment: "pickup" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "full", paymentMethod: "transfer", fulfilment: "delivery" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "full", paymentMethod: "cod", fulfilment: "meetup" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "transfer", fulfilment: "pickup" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "in_store", fulfilment: "pickup" }, ok)).toBeNull();
  });

  it("keeps paying in store to pickup", () => {
    expect(checkoutProblem({ plan: "full", paymentMethod: "in_store", fulfilment: "delivery" }, ok)).toMatch(/pickup/);
  });

  it("limits cash on delivery", () => {
    expect(checkoutProblem({ plan: "full", paymentMethod: "cod", fulfilment: "pickup" }, ok)).toMatch(/Pay in store/);
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "cod", fulfilment: "delivery" }, ok)).toMatch(/Layaway/);
    expect(checkoutProblem({ plan: "full", paymentMethod: "cod", fulfilment: "delivery" }, { ...ok, totalAed: 60_000 })).toMatch(/up to AED 50,000/);
    expect(checkoutProblem({ plan: "full", paymentMethod: "cod", fulfilment: "delivery" }, { ...ok, totalAed: 60_000, rules: { ...RULES, codMaxAed: null } })).toBeNull();
    expect(checkoutProblem({ plan: "full", paymentMethod: "cod", fulfilment: "delivery" }, { ...ok, rules: { ...RULES, codEnabled: false } })).toMatch(/isn't available/);
  });

  it("checks layaway terms", () => {
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "transfer", fulfilment: "pickup" }, { ...ok, allLayawayAllowed: false })).toMatch(/can't be put on layaway/);
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "transfer", fulfilment: "pickup" }, { ...ok, totalAed: 4000 })).toMatch(/starts at AED 5,000/);
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "transfer", fulfilment: "pickup" }, { ...ok, rules: { ...RULES, layawayEnabled: false } })).toMatch(/isn't available/);
  });
});

describe("checkoutProblem: Tabby and Tamara", () => {
  it("offers both, paid in full, with any way of getting the piece", () => {
    expect(checkoutProblem({ plan: "full", paymentMethod: "tabby", fulfilment: "delivery" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "full", paymentMethod: "tamara", fulfilment: "pickup" }, ok)).toBeNull();
    expect(checkoutProblem({ plan: "full", paymentMethod: "tabby", fulfilment: "meetup" }, ok)).toBeNull();
  });

  it("keeps them off layaway: they split the payment themselves", () => {
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "tabby", fulfilment: "delivery" }, ok)).toMatch(/already splits/);
    expect(checkoutProblem({ plan: "layaway", paymentMethod: "tamara", fulfilment: "delivery" }, ok)).toMatch(/already splits/);
  });

  it("respects the owner switching either one off", () => {
    expect(checkoutProblem({ plan: "full", paymentMethod: "tabby", fulfilment: "delivery" }, { ...ok, rules: { ...RULES, tabbyEnabled: false } })).toMatch(/Tabby isn't available/);
    expect(checkoutProblem({ plan: "full", paymentMethod: "tamara", fulfilment: "delivery" }, { ...ok, rules: { ...RULES, tamaraEnabled: false } })).toMatch(/Tamara isn't available/);
  });

  it("lists the payment options in the order buyers see them", () => {
    expect(Object.keys(PAYMENT_METHODS)).toEqual(["tabby", "tamara", "transfer", "in_store", "cod"]);
    expect(PAYMENT_METHODS.tabby.label).toBe("Tabby");
    expect(PAYMENT_METHODS.tamara.label).toBe("Tamara");
  });
});

describe("checkoutProblem: pick-up needs a published address", () => {
  it("refuses pick-up and paying in store until the shop address is confirmed", () => {
    const noBranch = { ...ok, rules: { ...RULES, pickupAvailable: false } };
    expect(checkoutProblem({ plan: "full", paymentMethod: "transfer", fulfilment: "pickup" }, noBranch)).toMatch(/Pick-up opens/);
    expect(checkoutProblem({ plan: "full", paymentMethod: "in_store", fulfilment: "pickup" }, noBranch)).toMatch(/Pick-up opens/);
    expect(checkoutProblem({ plan: "full", paymentMethod: "transfer", fulfilment: "delivery" }, noBranch)).toBeNull();
  });
});

describe("layaway over six months", () => {
  it("is a down payment then six monthly payments that add up to the total", () => {
    const plan = layawaySchedule(6000, 30, 6, new Date("2026-12-08T08:00:00Z"), new Date("2026-12-11T08:00:00Z"));
    expect(plan).toHaveLength(7);
    expect(plan[0]!.amountAed).toBe(1800);
    expect(plan.reduce((t, i) => t + i.amountAed, 0)).toBeCloseTo(6000, 2);
  });
});

describe("checkoutTierNeeded", () => {
  it("asks for an ID from AED 55,000, the UAE cash threshold for gold dealers", () => {
    expect(checkoutTierNeeded(54_999.99)).toBe(2);
    expect(checkoutTierNeeded(55_000)).toBe(3);
  });
});

describe("orderTotals", () => {
  it("adds items and delivery to the fils", () => {
    expect(orderTotals([{ unitPriceAed: 12_345.5, quantity: 2 }, { unitPriceAed: 0.1, quantity: 3 }], 150.2)).toEqual({ subtotalAed: 24_691.3, deliveryFeeAed: 150.2, totalAed: 24_841.5 });
  });
});

describe("addMonths", () => {
  it("clamps to the end of shorter months", () => {
    expect(addMonths(new Date("2026-01-31T04:00:00Z"), 1).toISOString()).toBe("2026-02-28T04:00:00.000Z");
    expect(addMonths(new Date("2028-01-31T04:00:00Z"), 1).toISOString()).toBe("2028-02-29T04:00:00.000Z");
    expect(addMonths(new Date("2026-11-15T04:00:00Z"), 3).toISOString()).toBe("2027-02-15T04:00:00.000Z");
  });
});

describe("layawaySchedule", () => {
  const at = new Date("2026-10-01T02:00:00Z");
  const by = new Date("2026-10-04T02:00:00Z");

  it("adds up to the total exactly", () => {
    for (const total of [5000, 12_345, 99_999.5, 250_001]) {
      const plan = layawaySchedule(total, 30, 3, at, by);
      expect(plan.reduce((s, i) => s + i.amountAed, 0)).toBeCloseTo(total, 6);
      expect(plan).toHaveLength(4);
    }
  });

  it("takes the down payment first, then monthly", () => {
    const plan = layawaySchedule(10_000, 30, 3, at, by);
    expect(plan.map((i) => i.amountAed)).toEqual([3000, 2333, 2333, 2334]);
    expect(plan[0]!.dueAt).toBe(by);
    expect(plan[1]!.dueAt.toISOString()).toBe("2026-11-01T02:00:00.000Z");
    expect(plan[3]!.dueAt.toISOString()).toBe("2027-01-01T02:00:00.000Z");
  });

  it("refuses nonsense terms", () => {
    expect(() => layawaySchedule(0, 30, 3, at, by)).toThrow(RangeError);
    expect(() => layawaySchedule(1000, 100, 3, at, by)).toThrow(RangeError);
    expect(() => layawaySchedule(1000, 30, 0, at, by)).toThrow(RangeError);
  });
});

describe("coveredInstallments and nextAmountDue", () => {
  const plan = [
    { seq: 0, amountAed: 3000 },
    { seq: 1, amountAed: 2333 },
    { seq: 2, amountAed: 2333 },
    { seq: 3, amountAed: 2334 },
  ];
  const order = { plan: "layaway", totalAed: 10_000, downPaymentAed: 3000 };

  it("covers instalments oldest first", () => {
    expect([...coveredInstallments(plan, 0)]).toEqual([]);
    expect([...coveredInstallments(plan, 3000)]).toEqual([0]);
    expect([...coveredInstallments(plan, 6000)]).toEqual([0, 1]);
    expect([...coveredInstallments(plan, 10_000)]).toEqual([0, 1, 2, 3]);
  });

  it("asks for the rest of the current instalment", () => {
    expect(nextAmountDue({ ...order, paidAed: 0 }, plan)).toBe(3000);
    expect(nextAmountDue({ ...order, paidAed: 3000 }, plan)).toBe(2333);
    expect(nextAmountDue({ ...order, paidAed: 4000 }, plan)).toBe(1333);
    expect(nextAmountDue({ ...order, paidAed: 10_000 }, plan)).toBe(0);
    expect(nextAmountDue({ plan: "full", totalAed: 8000, paidAed: 0, downPaymentAed: null }, [])).toBe(8000);
  });
});

describe("statusAfterPayment", () => {
  const full = { status: "pending_payment", plan: "full", paymentMethod: "transfer", totalAed: 10_000, downPaymentAed: null };
  const lay = { ...full, plan: "layaway", downPaymentAed: 3000 };

  it("moves forward as money is confirmed", () => {
    expect(statusAfterPayment(full, 0, true)).toBe("payment_review");
    expect(statusAfterPayment({ ...full, status: "payment_review" }, 0, false)).toBe("pending_payment");
    expect(statusAfterPayment({ ...full, status: "payment_review" }, 10_000, false)).toBe("preparing");
    expect(statusAfterPayment(lay, 3000, false)).toBe("layaway");
    expect(statusAfterPayment(lay, 2000, false)).toBe("pending_payment");
    expect(statusAfterPayment({ ...lay, status: "layaway" }, 9000, true)).toBe("payment_review");
    expect(statusAfterPayment({ ...lay, status: "layaway" }, 10_000, false)).toBe("preparing");
  });

  it("never moves an order back once it is handed over", () => {
    expect(statusAfterPayment({ ...full, status: "shipped", paymentMethod: "cod" }, 10_000, false)).toBe("shipped");
    expect(statusAfterPayment({ ...full, status: "completed" }, 0, false)).toBe("completed");
    expect(statusAfterPayment({ ...full, status: "cancelled" }, 10_000, false)).toBe("cancelled");
  });

  it("keeps a cash-on-delivery order waiting for its call", () => {
    expect(statusAfterPayment({ ...full, status: "awaiting_confirmation", paymentMethod: "cod" }, 0, false)).toBe("awaiting_confirmation");
  });
});

describe("staffSteps and buyerCanCancel", () => {
  it("offers the next step for each fulfilment", () => {
    expect(staffSteps({ status: "awaiting_confirmation", fulfilment: "delivery", paymentMethod: "cod" })).toEqual(["confirm_cod"]);
    expect(staffSteps({ status: "preparing", fulfilment: "delivery", paymentMethod: "transfer" })).toEqual(["mark_shipped"]);
    expect(staffSteps({ status: "preparing", fulfilment: "pickup", paymentMethod: "in_store" })).toEqual(["mark_ready"]);
    expect(staffSteps({ status: "shipped", fulfilment: "delivery", paymentMethod: "cod" })).toEqual(["complete"]);
    expect(staffSteps({ status: "pending_payment", fulfilment: "pickup", paymentMethod: "in_store" })).toEqual([]);
  });

  it("lets buyers cancel only before money moves", () => {
    expect(buyerCanCancel({ status: "pending_payment", paidAed: 0 }, false)).toBe(true);
    expect(buyerCanCancel({ status: "pending_payment", paidAed: 0 }, true)).toBe(false);
    expect(buyerCanCancel({ status: "layaway", paidAed: 3000 }, false)).toBe(false);
    expect(buyerCanCancel({ status: "awaiting_confirmation", paidAed: 0 }, false)).toBe(true);
  });

  it("works out the balance", () => {
    expect(balanceOf({ totalAed: 100.3, paidAed: 50.1 })).toBe(50.2);
    expect(balanceOf({ totalAed: 100, paidAed: 120 })).toBe(0);
  });
});

describe("paymentWays", () => {
  const all = { tabbyEnabled: true, tamaraEnabled: true, codEnabled: true };

  it("names Tabby and Tamara as test mode while they aren't connected", () => {
    expect(paymentWays(all)).toBe("Tabby or Tamara (test mode), bank transfer or cash on delivery");
  });

  it("leaves out what the owner switched off", () => {
    expect(paymentWays({ ...all, tamaraEnabled: false, codEnabled: false })).toBe("Tabby (test mode) or bank transfer");
    expect(paymentWays({ tabbyEnabled: false, tamaraEnabled: false, codEnabled: false })).toBe("bank transfer");
  });
});
