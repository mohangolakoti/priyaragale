import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateOrder } from "./pricing";

describe("calculateOrder", () => {
  it("calculates single and pair pricing including platform fee", () => {
    const cases: Array<{ name: string; input: Parameters<typeof calculateOrder>[0]; total: number; discount: number }> = [
      { name: "1 Standard", input: ["standard"], total: 324, discount: 0 },
      { name: "2 Standard", input: ["standard", "standard"], total: 623, discount: 0 },
      { name: "1 Premium", input: ["premium"], total: 424, discount: 0 },
      { name: "2 Premium", input: ["premium", "premium"], total: 724, discount: 99 },
      { name: "1 VIP", input: ["vip"], total: 524, discount: 0 },
      { name: "2 VIP", input: ["vip", "vip"], total: 924, discount: 99 },
      { name: "3 VIP", input: ["vip", "vip", "vip"], total: 1423, discount: 99 },
      { name: "4 VIP", input: ["vip", "vip", "vip", "vip"], total: 1823, discount: 198 },
      { name: "1 VIP + 1 Premium", input: ["vip", "premium"], total: 923, discount: 0 },
    ];

    for (const c of cases) {
      const result = calculateOrder(c.input);
      assert.equal(result.total, c.total, `${c.name} total`);
      assert.equal(result.discount, c.discount, `${c.name} discount`);
      assert.equal(result.platformFee, 25, `${c.name} platform fee`);
      assert.equal(
        result.subtotal - result.discount + result.platformFee,
        result.total,
        `${c.name} arithmetic invariant`
      );
      assert.ok(Number.isInteger(result.subtotal));
      assert.ok(Number.isInteger(result.discount));
      assert.ok(Number.isInteger(result.platformFee));
      assert.ok(Number.isInteger(result.total));
    }
  });

  it("handles empty order with zero platform fee", () => {
    const result = calculateOrder([]);
    assert.deepEqual(result, {
      subtotal: 0,
      discount: 0,
      platformFee: 0,
      total: 0,
      lines: [],
    });
  });

  it("accepts capitalized TicketTier values", () => {
    const result = calculateOrder(["VIP", "VIP", "Standard"]);
    assert.equal(result.subtotal, 499 * 2 + 299);
    assert.equal(result.discount, 99);
    assert.equal(result.platformFee, 25);
    assert.equal(result.total, 899 + 299 + 25);
    assert.deepEqual(result.lines, [
      { tier: "Standard", count: 1, amount: 299 },
      { tier: "VIP", count: 2, amount: 998 },
    ]);
  });
});
