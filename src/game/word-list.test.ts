import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { withoutPlayed } from "./fresh.ts";
import { sameThing, WORDS } from "./word-list.ts";

const LANGS = ["en", "ur", "ar"] as const;
const all = (lang: (typeof LANGS)[number]) => Object.values(WORDS[lang]).flat();

describe("the word list", () => {
  it("has 300 different words in every language, each in one category", () => {
    for (const lang of LANGS) {
      assert.equal(all(lang).length, 300, lang);
      const plain = all(lang).map((word) => word.toLowerCase().replace(/[\s:.'’-]/g, ""));
      assert.deepEqual(plain.filter((word, at) => plain.indexOf(word) !== at), [], lang);
    }
  });

  it("has the same things in the same order in every language", () => {
    const sizes = (lang: (typeof LANGS)[number]) => Object.values(WORDS[lang]).map((words) => words.length);
    assert.deepEqual(sizes("ur"), sizes("en"));
    assert.deepEqual(sizes("ar"), sizes("en"));
    for (const lang of LANGS) all(lang).forEach((word, at) => assert.equal(sameThing(word), all("en")[at], word));
  });

  it("is written in the right letters", () => {
    for (const word of all("en")) assert.match(word, /^[A-Za-z0-9 .:-]+$/, word);
    // Urdu has its own k, y and h. An Arabic one there, or the other way round, looks wrong and can't be typed.
    for (const word of all("ur")) assert.match(word, /^[ءآأؤئابپتٹثجچحخدڈذرڑزژسشصضطظعغفقکگلمنںوہھیے ]+$/, word);
    for (const word of all("ar")) assert.match(word, /^[ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي ]+$/, word);
  });
});

describe("words already played", () => {
  it("stay away until every picked category is used up, in any language", () => {
    const some = { Animals: WORDS.en.Animals!.slice(0, 3), Food: WORDS.en.Food!.slice(0, 2) };
    assert.deepEqual(withoutPlayed(some, ["Dog", "Pizza", "Burger"]), { categories: { Animals: ["Cat", "Lion"] }, over: false });
    assert.deepEqual(withoutPlayed({ جانور: ["کتا", "بلی"] }, ["Dog"]).categories, { جانور: ["بلی"] });
    assert.deepEqual(withoutPlayed(some, ["Dog", "Cat", "Lion", "Pizza", "Burger"]), { categories: some, over: true });
  });
});
