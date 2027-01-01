import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assignHoods, hoodFrom, HOODS, OUTFITS, outfitFrom } from "./hoodies.ts";

const crew = (...wants: (string | undefined)[]) => wants.map((want, i) => ({ key: `k${i}`, name: `Player ${i}`, want: hoodFrom(want) }));

describe("characters", () => {
  it("has 25 different outfits", () => {
    assert.equal(new Set(OUTFITS).size, 25);
  });

  it("falls back to the hoodie for anything it does not know", () => {
    for (const bad of [undefined, null, 3, {}, "nope", "__proto__"]) {
      assert.equal(outfitFrom(bad), "hoodie");
      assert.equal(hoodFrom(bad), undefined);
    }
    assert.equal(outfitFrom("pirate"), "pirate");
  });

  it("gives people the color they asked for, and the first in the room wins a tie", () => {
    const got = assignHoods(crew(undefined, "pink", "pink", "lime"));
    assert.equal(got.get("k1"), "pink");
    assert.equal(got.get("k3"), "lime");
    assert.equal(new Set(got.values()).size, 4);
  });

  it("never repeats a color until all eight are worn", () => {
    for (const hood of HOODS) assert.equal(new Set(assignHoods(crew(...Array(8).fill(hood.id))).values()).size, 8);
    assert.equal(assignHoods(crew(...Array(10).fill("red"))).size, 10);
  });
});
