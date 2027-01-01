import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { GameApp } from "@/components/game/game-app";
import "./styles.css";

const current = [...document.scripts].map((script) => script.src).find((src) => src.includes("/assets/pages-"));
// Never reload in the middle of a Google sign-in: its code works only once.
const signingIn = new URLSearchParams(location.search).has("code");
if (signingIn) {
  /* the next visit checks for a newer version */
} else if (current && sessionStorage.getItem("imposterReloaded") !== "1") {
  void fetch(`${import.meta.env.BASE_URL}?v=${Date.now()}`, { cache: "no-store" })
    .then((res) => res.text())
    .then((html) => {
      const next = html.match(/\/assets\/pages-[^"]+\.js/)?.[0];
      const now = current.match(/\/assets\/pages-[^"]+\.js/)?.[0];
      if (next && now && next !== now) {
        sessionStorage.setItem("imposterReloaded", "1");
        location.reload();
      }
    })
    .catch(() => {});
} else {
  sessionStorage.removeItem("imposterReloaded");
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <GameApp />
    </StrictMode>,
  );
}
