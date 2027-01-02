import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanWords, isBad } from "./words.ts";

test("bad words and their look-alikes are caught", () => {
  for (const word of ["fuck", "FuCk", "sh1t", "f.u.c.k", "fuuuuck", "b!tch", "dick", "n1gger", "xfuckx", "shitty", "Chutiya", "چوتیا"]) assert.ok(isBad(word), word);
});

test("ordinary names pass", () => {
  for (const word of ["Hitchcock", "Dickinson", "Scunthorpe", "Aisha", "عمر", "نور", "Shital", "Dikshit", "Wankhede", "Fagun", "Assad", "Cassandra", "Nazia", "Nazim", "Parveen", "spicy", "", "123"]) assert.ok(!isBad(word), word);
});

test("only the bad word is starred", () => {
  assert.equal(cleanWords("Ali fuck Khan"), "Ali **** Khan");
  assert.equal(cleanWords("f u c k"), "*******");
  assert.equal(cleanWords("A B C"), "A B C");
});
