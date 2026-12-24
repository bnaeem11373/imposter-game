import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_PLAYERS, mediaBudget, meshLinks, uplinkKbps } from "./mesh.ts";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `player-${i}`);

describe("online mesh for a full room", () => {
  it("lets ten people in and refuses an eleventh", () => {
    assert.equal(MAX_PLAYERS, 10);
  });

  it("opens one call per pair, not two, when everyone has a camera", () => {
    const room = ids(10);
    assert.equal(meshLinks(room, room), 45);
    assert.equal(meshLinks(ids(8), ids(8)), 28);
  });

  it("only links the people who actually turned media on", () => {
    const room = ids(10);
    assert.equal(meshLinks(room, [room[0]!]), 9);
    assert.equal(meshLinks(room, []), 0);
  });

  it("keeps a ten-camera uplink inside what a phone can send", () => {
    assert.ok(uplinkKbps(10, true) <= 1500);
    assert.ok(uplinkKbps(8, true) <= 1200);
    assert.equal(mediaBudget(10).width, 240);
    assert.equal(mediaBudget(10).fps, 15);
    assert.equal(mediaBudget(2).width, 480);
    const ten = uplinkKbps(10, true);
    const pair = uplinkKbps(2, true);
    assert.ok(ten < pair * 9);
  });
});
