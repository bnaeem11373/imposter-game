import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assignPortraits } from "./portraits.ts";

describe("assignPortraits", () => {
  it("gives every player in a round a different alien", () => {
    const players = ["Ali", "Sara", "Omar", "Noor", "Bilal", "Hana", "Yusuf", "Lina"].map((name) => ({ key: name, name }));
    const faces = assignPortraits(players);
    assert.equal(faces.size, players.length);
    assert.equal(new Set(faces.values()).size, players.length);
  });

  it("keeps the same face for the same name when the roster does not collide", () => {
    const solo = assignPortraits([{ key: "Ali", name: "Ali" }]);
    const again = assignPortraits([{ key: "Ali", name: "Ali" }]);
    assert.equal(solo.get("Ali"), again.get("Ali"));
  });
});
