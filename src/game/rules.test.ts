import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pickRound, tallyVotes } from "./rules.ts";

describe("tallyVotes", () => {
  it("crew wins when the single imposter is the clear top vote", () => {
    const r = tallyVotes(["a", "b", "c"], [["b"], ["b"], ["a"]], ["b"], 1);
    assert.equal(r.crewWins, true);
    assert.equal(r.inconclusive, false);
    assert.deepEqual(r.accused, ["b"]);
  });

  it("does not hand the crew a win for catching only one of two imposters", () => {
    const r = tallyVotes(
      ["a", "b", "c", "d"],
      [
        ["a", "c"],
        ["a", "c"],
        ["a", "d"],
        ["a", "d"],
      ],
      ["a", "b"],
      2,
    );
    assert.equal(r.crewWins, false);
    assert.equal(r.inconclusive, true);
  });

  it("fails the crew when the clear top two are not both imposters", () => {
    const r = tallyVotes(
      ["a", "b", "c", "d"],
      [
        ["a", "c"],
        ["a", "c"],
        ["a", "c"],
        ["a", "d"],
      ],
      ["a", "b"],
      2,
    );
    assert.equal(r.crewWins, false);
    assert.equal(r.inconclusive, false);
    assert.deepEqual(r.accused, ["a", "c"]);
  });

  it("crew wins when both imposters are a clean top two", () => {
    const r = tallyVotes(
      ["a", "b", "c", "d"],
      [
        ["a", "b"],
        ["a", "b"],
        ["a", "b"],
        ["c", "d"],
      ],
      ["a", "b"],
      2,
    );
    assert.equal(r.crewWins, true);
    assert.deepEqual([...r.accused].sort(), ["a", "b"]);
  });

  it("treats a tie on the cutoff as an imposter win", () => {
    const r = tallyVotes(["a", "b", "c"], [["b"], ["a"], ["c"]], ["b"], 1);
    assert.equal(r.inconclusive, true);
    assert.equal(r.crewWins, false);
    assert.deepEqual(r.accused, []);
  });
});

describe("pickRound", () => {
  it("returns null when every category is empty or the table is too small", () => {
    assert.equal(pickRound(["a", "b", "c"], 1, {}), null);
    assert.equal(pickRound(["a", "b"], 1, { Animals: ["Dog"] }), null);
    assert.equal(pickRound(["a", "b", "c"], 2, { Animals: ["Dog"] }), null);
  });

  it("picks a word from a selected category and the right number of imposters", () => {
    const round = pickRound(["a", "b", "c", "d"], 2, { Food: ["Pizza", "Ramen"] });
    assert.ok(round);
    assert.equal(round.category, "Food");
    assert.ok(["Pizza", "Ramen"].includes(round.word));
    assert.equal(round.imposterIds.length, 2);
    assert.equal(new Set(round.imposterIds).size, 2);
  });
});
