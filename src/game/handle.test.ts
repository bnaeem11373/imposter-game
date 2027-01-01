import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanHandle, isHandle } from "./handle.ts";

describe("handles", () => {
  it("cleans what people type", () => {
    assert.equal(cleanHandle("@Atif.Khan "), "atif.khan");
    assert.equal(cleanHandle("._Ali"), "ali");
    assert.equal(cleanHandle("عاطف"), "");
    assert.equal(cleanHandle("a".repeat(40)).length, 16);
  });
  it("accepts only 3 to 16 allowed characters", () => {
    assert.ok(isHandle("ali"));
    assert.ok(isHandle("noor_99"));
    for (const bad of ["al", "Ali", ".ali", "a b c", "a".repeat(17), ""]) assert.equal(isHandle(bad), false, bad);
  });
});
