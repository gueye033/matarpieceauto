import { describe, expect, it } from "vitest";
import {
  assertStockAvailable, computeTotalFcfa, InsufficientStockError,
  isLowStock, mergeLines, statusFromStock,
} from "../src/lib/stock";

describe("mergeLines", () => {
  it("fusionne les doublons", () => {
    expect(mergeLines([{ productId: "a", quantity: 1 }, { productId: "a", quantity: 2 }]))
      .toEqual([{ productId: "a", quantity: 3 }]);
  });
  it("refuse les quantités invalides", () => {
    expect(() => mergeLines([{ productId: "a", quantity: 0 }])).toThrow();
  });
});

describe("assertStockAvailable", () => {
  it("accepte si le stock suffit", () => {
    expect(() => assertStockAvailable([{ productId: "a", quantity: 2 }], new Map([["a", 2]]))).not.toThrow();
  });
  it("refuse si le stock est insuffisant", () => {
    expect(() => assertStockAvailable([{ productId: "a", quantity: 3 }], new Map([["a", 2]])))
      .toThrow(InsufficientStockError);
  });
  it("refuse un produit inconnu", () => {
    expect(() => assertStockAvailable([{ productId: "x", quantity: 1 }], new Map())).toThrow();
  });
});

describe("totaux et statuts", () => {
  it("calcule le total FCFA", () => {
    expect(computeTotalFcfa([{ unitPriceFcfa: 25000, quantity: 2 }, { unitPriceFcfa: 10000, quantity: 1 }])).toBe(60000);
  });
  it("statut selon stock", () => {
    expect(statusFromStock(0)).toBe("EPUISE");
    expect(statusFromStock(3)).toBe("DISPONIBLE");
  });
  it("alerte stock faible", () => {
    expect(isLowStock(1, 2)).toBe(true);
    expect(isLowStock(0, 2)).toBe(false);
    expect(isLowStock(5, 2)).toBe(false);
  });
});
