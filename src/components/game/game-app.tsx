import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { BookOpen, Check, Copy, Eye, EyeOff, LogOut, Mic, MicOff, Moon, Plus, Settings, Share, Sun, Video, VideoOff, Volume2, VolumeX, X } from "lucide-react";
import { imposterLabel, t, WORDS, type Lang } from "@/game/i18n";
import { pickRound } from "@/game/rules";
import { assignPortraits } from "@/game/portraits";
import { setMusicVolume, setVoiceVolume, watchVoice } from "@/game/ambience";
import { cleanName, OnlineRoom, type RoomSnap, type Seat } from "@/game/online-room";

type Step = "pass" | "seen" | "cover" | "table" | "discuss" | "reveal";

type LocalRound = {
  step: Step;
  players: string[];
  index: number;
  seen: string[];
  category: string;
  word: string;
  imposters: string[];
  k: 1 | 2;
  endsAt: number | null;
  first: string;
};

function loadSavedRoom(): { name: string; code: string; isHost: boolean; selfId: string } | null {
  try {
    const raw = localStorage.getItem("imposterRoom");
    if (!raw) return null;
    const data = JSON.parse(raw) as { name?: unknown; code?: unknown; isHost?: unknown; selfId?: unknown; at?: unknown };
    if (typeof data.name !== "string" || typeof data.code !== "string" || typeof data.selfId !== "string" || typeof data.isHost !== "boolean") return null;
    if (!data.code || !data.selfId) return null;
    if (typeof data.at === "number" && Date.now() - data.at > 30 * 60 * 1000) {
      localStorage.removeItem("imposterRoom");
      return null;
    }
    return { name: data.name, code: data.code, isHost: data.isHost, selfId: data.selfId };
  } catch {
    return null;
  }
}

function useOnline() {
  const ref = useRef<OnlineRoom | null>(null);
  const [snap, setSnap] = useState<RoomSnap | null>(null);
  const open = (room: OnlineRoom) => {
    ref.current?.leave();
    ref.current = room;
    room.subscribe(setSnap);
  };
  useEffect(() => {
    const saved = loadSavedRoom();
    if (saved) {
      const room = new OnlineRoom();
      ref.current = room;
      room.subscribe(setSnap);
      void room.resume(saved);
    }
    return () => ref.current?.leave();
  }, []);
  useEffect(() => {
    if (!snap) return;
    if (snap.status === "error") {
      localStorage.removeItem("imposterRoom");
      return;
    }
    if (snap.status !== "in-room" || !snap.code || !snap.selfId) return;
    const mine = snap.seats.find((seat) => seat.id === snap.selfId);
    localStorage.setItem("imposterRoom", JSON.stringify({ name: mine?.name || "Player", code: snap.code, isHost: snap.isHost, selfId: snap.selfId, at: Date.now() }));
  }, [snap]);
  return {
    snap,
    create: (name: string) => {
      const room = new OnlineRoom();
      open(room);
      void room.create(name);
    },
    join: (name: string, code: string) => {
      const room = new OnlineRoom();
      open(room);
      void room.join(name, code);
    },
    leave: () => {
      localStorage.removeItem("imposterRoom");
      ref.current?.leave();
      ref.current = null;
      setSnap(null);
    },
    mic: (on: boolean) => void ref.current?.setMic(on),
    cam: (on: boolean) => void ref.current?.setCam(on),
    start: (opts: { k: 1 | 2; discussMs: number; categories: Record<string, string[]> }) => ref.current?.start(opts),
    ready: () => ref.current?.ready(),
    forceDiscuss: () => ref.current?.forceDiscuss(),
    skip: () => ref.current?.skipToVote(),
    vote: (picks: string[]) => ref.current?.castVote(picks),
    again: () => ref.current?.playAgain(),
  };
}

function wordMap(lang: Lang, selected: string[]) {
  const all = WORDS[lang];
  const out: Record<string, string[]> = {};
  for (const key of selected) {
    const list = all[key];
    if (list?.length) out[key] = list;
  }
  return out;
}

function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
}

function Btn({
  children,
  onClick,
  disabled,
  tone = "primary",
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "primary" | "ghost" | "surface" | "danger";
}) {
  const tones = {
    primary: "bg-primary text-bg",
    ghost: "border border-line bg-transparent text-primary",
    surface: "border border-line bg-surface text-fg",
    danger: "bg-danger text-bg",
  };
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`min-h-14 w-full rounded-card px-4 text-lg font-semibold transition active:scale-95 disabled:opacity-40 ${tones[tone]}`}>
      {children}
    </button>
  );
}

function useLeft(endsAt: number | null) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setTick((n) => n + 1), 200);
    return () => clearInterval(id);
  }, [endsAt]);
  return endsAt ? Math.max(0, endsAt - Date.now()) : 0;
}

function errText(lang: Lang, code: RoomSnap["error"]) {
  if (code === "join") return t(lang, "joinFail");
  if (code === "media") return t(lang, "mediaDenied");
  if (code === "host") return t(lang, "hostLeft");
  if (code === "full") return t(lang, "roomFull");
  if (code === "busy") return t(lang, "gameBusy");
  if (code === "left") return t(lang, "someoneLeft");
  if (code === "room") return t(lang, "roomFail");
  return "";
}

function AlienFace({ src, className }: { src: string; className: string }) {
  return <img src={src} alt="" className={`object-cover ${className}`} />;
}

function VoiceMeter({ stream, on }: { stream: MediaStream | null; on: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const live = stream?.getAudioTracks().some((track) => track.readyState === "live") ?? false;
    if (!on || !stream || !live) return;
    const ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.45;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = ((data[i] ?? 128) - 128) / 128;
        sum += v * v;
      }
      smooth = smooth * 0.55 + Math.sqrt(sum / data.length) * 0.45;
      const level = Math.min(1, Math.max(0, (smooth - 0.025) * 8));
      const el = ref.current;
      if (el) {
        el.style.setProperty("--lvl", level.toFixed(3));
        el.classList.toggle("talking", level > 0.08);
      }
      frame = requestAnimationFrame(tick);
    };
    const kick = () => void ctx.resume();
    kick();
    document.addEventListener("pointerdown", kick);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", kick);
      source.disconnect();
      void ctx.close();
    };
  }, [stream, on]);
  if (!on) return null;
  return (
    <span ref={ref} className="voice-meter" aria-hidden>
      <i />
      <i />
      <i />
    </span>
  );
}

const quietIds = new Set<string>();

function Tile({ seat, self, youLabel, portrait, delay = 0 }: { seat: Seat; self: boolean; youLabel: string; portrait: string; delay?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [quiet, setQuiet] = useState(() => quietIds.has(seat.id));
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video) {
      video.srcObject = seat.cam && seat.stream ? seat.stream : null;
      if (seat.cam && seat.stream) void video.play().catch(() => {});
    }
    if (audio) {
      audio.srcObject = self ? null : seat.stream;
      audio.muted = !self && quiet;
      audio.volume = 1;
      if (seat.stream && !self) void audio.play().catch(() => {});
    }
  }, [seat.stream, seat.cam, self, quiet]);
  useEffect(() => watchVoice((level) => {
    if (audioRef.current) audioRef.current.volume = level;
  }), []);
  const show = Boolean(seat.stream) && seat.cam;
  return (
    <div className="tile-in relative aspect-square overflow-hidden rounded-card border border-line bg-bg" style={{ animationDelay: `${delay * 60}ms` }}>
      <video ref={videoRef} autoPlay playsInline muted className={show ? `size-full object-cover ${self ? "-scale-x-100" : ""}` : "absolute h-px w-px opacity-0"} />
      <audio ref={audioRef} autoPlay playsInline />
      {!show && <AlienFace src={portrait} className="size-full" />}
      <span className="absolute bottom-1 left-1 max-w-[80%] truncate rounded bg-bg px-1.5 py-0.5 text-xs text-fg">{self ? youLabel : seat.name}</span>
      {seat.ready && <span className="ready-dot absolute right-1.5 top-1.5 size-3 rounded-full bg-good" />}
      {seat.mic && <Mic className="absolute left-1.5 top-1.5 size-3.5 text-primary" aria-label={youLabel} />}
      {!self && (
        <button
          type="button"
          className="absolute bottom-1 right-1 z-10 grid size-7 place-items-center rounded-full bg-bg text-fg"
          aria-pressed={quiet}
          aria-label={quiet ? "Hear this player again" : "Mute this player on your phone"}
          onClick={() => {
            const next = !quiet;
            if (next) quietIds.add(seat.id);
            else quietIds.delete(seat.id);
            setQuiet(next);
            if (audioRef.current) audioRef.current.muted = next;
          }}
        >
          {quiet ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
        </button>
      )}
      <VoiceMeter stream={seat.stream} on={seat.mic} />
    </div>
  );
}

function TallyList({ rows, accused, faces }: { rows: { name: string; votes: number; id: string }[]; accused: string[]; faces: Map<string, string> }) {
  const max = Math.max(1, ...rows.map((r) => r.votes));
  return (
    <ul className="mt-4 flex flex-col gap-2">
      {rows.map((row, index) => (
        <li key={row.id} className="pop-in" style={{ animationDelay: `${index * 70}ms` }}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              {faces.get(row.id) && <AlienFace src={faces.get(row.id)!} className="size-7 rounded-full" />}
              <span className="truncate">{row.name}</span>
            </span>
            <span className="text-muted">{row.votes}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-bg">
            <div className={`bar-grow h-full ${accused.includes(row.id) ? "bg-danger" : "bg-primary"}`} style={{ width: `${(row.votes / max) * 100}%`, animationDelay: `${index * 70}ms` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function GameApp() {
  const [lang, setLang] = useState<Lang>("en");
  const [dim, setDim] = useState(false);
  const [splash, setSplash] = useState(true);
  const [splashOut, setSplashOut] = useState(false);
  const [mode, setMode] = useState<"local" | "online">("local");
  const [players, setPlayers] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [k, setK] = useState<1 | 2>(1);
  const [seconds, setSeconds] = useState(120);
  const [cats, setCats] = useState<string[]>(() => Object.keys(WORDS.en));
  const [catOpen, setCatOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [local, setLocal] = useState<LocalRound | null>(null);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [hideRole, setHideRole] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);
  const [musicVol, setMusicVol] = useState(0.35);
  const [voiceVol, setVoiceVol] = useState(1);
  const [voiceWorks, setVoiceWorks] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [installed, setInstalled] = useState(false);
  const online = useOnline();

  useEffect(() => {
    const saved = localStorage.getItem("imposterLang");
    if (saved === "en" || saved === "ur" || saved === "ar") {
      setLang(saved);
      setCats(Object.keys(WORDS[saved]));
    }
    setDim(localStorage.getItem("imposterDim") === "1");
    const stored = localStorage.getItem("imposterName");
    if (stored) setName(stored);
    const room = new URLSearchParams(window.location.search).get("room");
    if (room) {
      setMode("online");
      setCode(room.toLowerCase());
    }
    const hold = setTimeout(() => setSplashOut(true), 3000);
    const gone = setTimeout(() => setSplash(false), 3400);
    return () => {
      clearTimeout(hold);
      clearTimeout(gone);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const shell = () => document.querySelector("main");
    let frozen = 0;
    let keyboard = false;
    root.style.setProperty("--app-h", `${window.innerHeight}px`);
    const resist = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const open = vv.height < window.innerHeight - 80;
      const main = shell();
      if (open && !keyboard) {
        keyboard = true;
        frozen = main instanceof HTMLElement ? main.scrollTop : 0;
      } else if (!open) {
        keyboard = false;
      }
      root.style.setProperty("--vv-top", `${vv.offsetTop}px`);
      window.scrollTo(0, 0);
      if (open && main instanceof HTMLElement) main.scrollTop = frozen;
    };
    resist();
    window.visualViewport?.addEventListener("resize", resist);
    window.visualViewport?.addEventListener("scroll", resist);
    return () => {
      window.visualViewport?.removeEventListener("resize", resist);
      window.visualViewport?.removeEventListener("scroll", resist);
    };
  }, []);

  const installPrompt = useRef<(Event & { prompt: () => Promise<void> }) | null>(null);
  useEffect(() => {
    const savedMusic = Number(localStorage.getItem("imposterMusicVol"));
    const musicLevel = Number.isFinite(savedMusic) ? Math.min(1, Math.max(0, savedMusic)) : (localStorage.getItem("imposterMusic") === "0" ? 0 : 0.35);
    const savedVoice = Number(localStorage.getItem("imposterVoiceVol"));
    const voiceLevel = Number.isFinite(savedVoice) ? Math.min(1, Math.max(0, savedVoice)) : 1;
    setMusicVol(musicLevel);
    setVoiceVol(voiceLevel);
    setVoiceVolume(voiceLevel);
    const probe = document.createElement("audio");
    probe.volume = 0.4;
    const iosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    setVoiceWorks(!iosDevice && Math.abs(probe.volume - 0.4) < 0.05);
    const start = () => setMusicVolume(Number(localStorage.getItem("imposterMusicVol") ?? String(musicLevel)));
    document.addEventListener("pointerdown", start);
    const ios = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(ios || window.matchMedia("(display-mode: standalone)").matches);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      installPrompt.current = event as Event & { prompt: () => Promise<void> };
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      document.removeEventListener("pointerdown", start);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  function changeMusic(level: number) {
    setMusicVol(level);
    localStorage.setItem("imposterMusicVol", String(level));
    setMusicVolume(level);
  }

  function changeVoice(level: number) {
    setVoiceVol(level);
    localStorage.setItem("imposterVoiceVol", String(level));
    setVoiceVolume(level);
  }

  async function addHome() {
    const prompt = installPrompt.current;
    if (prompt) {
      await prompt.prompt();
      installPrompt.current = null;
      return;
    }
    setInstallOpen(true);
  }

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    document.body.classList.toggle("dim", dim);
  }, [lang, dim]);

  const discussEnds = local?.step === "discuss" ? local.endsAt : null;
  useEffect(() => {
    if (!discussEnds) return;
    const delay = Math.max(0, discussEnds - Date.now());
    const id = setTimeout(() => {
      setLocal((cur) => (cur && cur.step === "discuss" ? { ...cur, step: "reveal", endsAt: null } : cur));
    }, delay);
    return () => clearTimeout(id);
  }, [discussEnds]);

  const min = k + 2;
  const onlineMin = k + 1;
  const faces = assignPortraits(players.map((player) => ({ key: player, name: player })));
  const map = wordMap(lang, cats);
  const readyLocal = players.length >= min && Object.keys(map).length > 0;
  const snap = online.snap;
  const left = useLeft(local?.step === "discuss" ? local.endsAt : snap?.phase === "discuss" ? snap.discussEndsAt : null);

  useEffect(() => {
    if (!snap) return;
    if (snap.phase === "vote") setPicks([]);
    if (snap.phase === "discuss" || snap.phase === "vote") setHideRole(true);
    if (snap.phase === "roles" || snap.phase === "lobby") setHideRole(false);
  }, [snap?.phase]);

  function changeLang(next: Lang) {
    setLang(next);
    localStorage.setItem("imposterLang", next);
    setCats(Object.keys(WORDS[next]));
  }

  function addPlayer() {
    const next = cleanName(draft);
    if (!next || players.some((p) => p.toLocaleLowerCase() === next.toLocaleLowerCase())) return;
    setPlayers((list) => [...list, next]);
    setDraft("");
  }

  function startLocal() {
    if (!readyLocal) return;
    const round = pickRound(players, k, map);
    if (!round) return;
    setLocal({
      step: "pass",
      players: [...players],
      index: 0,
      seen: [],
      category: round.category,
      word: round.word,
      imposters: round.imposterIds,
      k,
      endsAt: null,
      first: "",
    });
  }

  function remember(next: string) {
    const cleaned = cleanName(next);
    setName(next);
    if (cleaned) localStorage.setItem("imposterName", cleaned);
    return cleaned;
  }

  async function copyCode() {
    if (!snap?.code) return;
    try {
      await navigator.clipboard.writeText(snap.code);
    } catch {
      const el = document.createElement("textarea");
      el.value = snap.code;
      el.setAttribute("readonly", "");
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  const settings = (
    <div className="grid grid-cols-3 gap-2">
      <button type="button" className="min-h-20 rounded-card border border-line bg-surface px-2 py-2 text-center" onClick={() => setK((n) => (n === 1 ? 2 : 1))}>
        <span className="block text-lg font-bold">{k}</span>
        <span className="text-xs text-muted">{imposterLabel(lang, k)}</span>
      </button>
      <button type="button" className="min-h-20 rounded-card border border-line bg-surface px-2 py-2 text-center" onClick={() => setCatOpen(true)}>
        <span className="block text-sm font-semibold">{t(lang, "categories")}</span>
        <span className="text-xs text-muted">{cats.length}</span>
      </button>
      <button type="button" className="min-h-20 rounded-card border border-line bg-surface px-2 py-2 text-center" onClick={() => setSeconds((s) => (s === 120 ? 180 : s === 180 ? 60 : 120))}>
        <span className="block text-lg font-bold">{clock(seconds * 1000)}</span>
        <span className="text-xs text-muted">{t(lang, "discuss")}</span>
      </button>
    </div>
  );

  return (
    <main className="app-shell mx-auto flex w-full max-w-md flex-col overflow-x-hidden overflow-y-auto px-6 pt-[max(1.75rem,calc(env(safe-area-inset-top)+1.25rem))] pb-[max(1rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {splash && (
        <button type="button" aria-label="Skip" className={`splash ${splashOut ? "splash-out" : ""}`} onClick={() => setSplash(false)}>
          <span className="splash-stage">
            <span className="splash-glow" />
            <span className="splash-float">
              <span className="splash-smoke" aria-hidden>
                <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-left" />
                <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-right" />
                <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-left smoke-low" />
                <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-right smoke-low" />
              </span>
              <img src={`${import.meta.env.BASE_URL}splash/ghost.png?v=2`} alt="" className="splash-ghost" />
            </span>
          </span>
          <h1 className="splash-word" dir="ltr">
            {"IMPOSTER".split("").map((letter, index) => (
              <span key={index} style={{ ["--i" as string]: index }}>{letter}</span>
            ))}
          </h1>
          <p className="splash-tag">FIND THE FAKE</p>
          <span className="splash-track" aria-hidden>
            <span className="splash-bar" />
          </span>
        </button>
      )}

      {!local && !(snap && snap.status !== "error") && (
        <div className="flex min-h-0 flex-1 flex-col">
          <header className="mb-3 pe-14">
            <h1 dir="ltr" className="text-4xl font-extrabold tracking-widest text-primary">IMPOSTER</h1>
          </header>

          <div className="mb-3 grid grid-cols-2 gap-2">
            <button type="button" className={`min-h-14 rounded-card text-lg font-semibold ${mode === "local" ? "bg-primary text-bg" : "border border-line bg-surface text-muted"}`} onClick={() => setMode("local")}>{t(lang, "onePhone")}</button>
            <button type="button" className={`min-h-14 rounded-card text-lg font-semibold ${mode === "online" ? "bg-primary text-bg" : "border border-line bg-surface text-muted"}`} onClick={() => setMode("online")}>{t(lang, "online")}</button>
          </div>

          {mode === "local" ? (
            <section className="flex flex-col gap-4 py-2">
              <p className={`text-xs text-muted ${lang === "en" ? "tracking-widest" : ""}`}>{players.length} {t(lang, "players")}</p>
              <div className="flex flex-wrap gap-2">
                {players.map((player) => (
                  <span key={player} className="chip-in flex items-center gap-2 rounded-full border border-line bg-surface py-1 ps-1 pe-1 text-sm">
                    <AlienFace src={faces.get(player) ?? ""} className="size-7 rounded-full" />
                    {player}
                    <button type="button" aria-label={t(lang, "remove")} className="grid size-9 place-items-center text-muted" onClick={() => setPlayers((list) => list.filter((p) => p !== player))}>
                      <X className="size-4" />
                    </button>
                  </span>
                ))}
              </div>
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addPlayer(); }}>
                <label className="sr-only" htmlFor="player">{t(lang, "addPlayer")}</label>
                <input id="player" value={draft} maxLength={20} onChange={(e) => setDraft(e.target.value)} placeholder={t(lang, "addPlayer")} className="min-h-11 flex-1 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary" />
                <button type="submit" aria-label={t(lang, "addPlayer")} className="grid size-11 place-items-center rounded-card bg-primary text-bg"><Plus /></button>
              </form>
              {settings}
              {!readyLocal && <p className="text-center text-sm text-muted">{Object.keys(map).length === 0 ? t(lang, "pickCategory") : t(lang, "needPlayers", { n: min })}</p>}
              <Btn disabled={!readyLocal} onClick={startLocal}>{t(lang, "startGame")}</Btn>
            </section>
          ) : (
            <section className="flex flex-col gap-4 py-2">
              {snap?.status === "error" && <p className="text-center text-sm text-danger">{errText(lang, snap.error)}</p>}
              {snap?.error === "media" && <p className="text-center text-sm text-danger">{t(lang, "mediaDenied")}</p>}
              <label className="sr-only" htmlFor="name">{t(lang, "yourName")}</label>
              <input id="name" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder={t(lang, "yourName")} className="min-h-11 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary" />
              {settings}
              <Btn onClick={() => { const n = remember(name); online.create(n || (lang === "ar" ? "المضيف" : lang === "ur" ? "ہوسٹ" : "Host")); }}>{snap?.status === "connecting" ? t(lang, "connecting") : t(lang, "createRoom")}</Btn>
              <p className="text-center text-sm text-muted">{t(lang, "or")}</p>
              <label className="sr-only" htmlFor="code">{t(lang, "roomCode")}</label>
              <input id="code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); online.join(remember(name) || (lang === "ar" ? "لاعب" : lang === "ur" ? "کھلاڑی" : "Player"), code); } }} placeholder={t(lang, "roomCode")} autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" className="min-h-11 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary" />
              <Btn tone="surface" onClick={() => online.join(remember(name) || (lang === "ar" ? "لاعب" : lang === "ur" ? "کھلاڑی" : "Player"), code)}>{t(lang, "joinRoom")}</Btn>
            </section>
          )}

          <div className="mt-auto flex flex-col gap-2 pt-4">
            <Btn tone="ghost" onClick={() => setRulesOpen(true)}><span className="inline-flex items-center gap-2"><BookOpen className="size-4" />{t(lang, "howToPlay")}</span></Btn>
            {!installed && <Btn tone="ghost" onClick={() => void addHome()}><span className="inline-flex items-center gap-2"><Share className="size-4" />{t(lang, "addHome")}</span></Btn>}
          </div>
        </div>
      )}

      {local && <LocalScreen lang={lang} round={local} setRound={setLocal} left={left} seconds={seconds} onHome={() => setLocal(null)} />}

      {snap && snap.status !== "error" && (
        <OnlineScreen
          lang={lang}
          snap={snap}
          left={left}
          hideRole={hideRole}
          picks={picks}
          setPicks={setPicks}
          copied={copied}
          canStart={snap.seats.length >= onlineMin && Object.keys(map).length > 0}
          need={onlineMin}
          settings={settings}
          onCopy={() => void copyCode()}
          onLeave={online.leave}
          onMic={() => online.mic(!snap.micOn)}
          onCam={() => online.cam(!snap.camOn)}
          onStart={() => online.start({ k, discussMs: seconds * 1000, categories: map })}
          onReady={online.ready}
          onForce={online.forceDiscuss}
          onSkip={online.skip}
          onVote={() => online.vote(picks)}
          onAgain={online.again}
          onHide={() => setHideRole((v) => !v)}
        />
      )}

      {rulesOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
          <div className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
            <h2 className="mb-3 text-xl font-bold text-primary">{t(lang, "howToPlay")}</h2>
            <div className="flex flex-col gap-3 text-sm leading-relaxed text-fg">
              <p>{t(lang, "rulesLocal")}</p>
              <p>{t(lang, "rulesOnline")}</p>
              <p>{t(lang, "rulesVote")}</p>
            </div>
            <div className="mt-4"><Btn onClick={() => setRulesOpen(false)}>{t(lang, "gotIt")}</Btn></div>
          </div>
        </div>
      )}

      {catOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
          <div className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
            <h2 className="mb-3 text-xl font-bold text-primary">{t(lang, "categories")}</h2>
            <div className="flex flex-wrap gap-2">
              {Object.keys(WORDS[lang]).map((cat) => {
                const on = cats.includes(cat);
                return (
                  <button key={cat} type="button" onClick={() => setCats((list) => (on ? list.filter((c) => c !== cat) : [...list, cat]))} className={`min-h-11 rounded-full border px-3 text-sm ${on ? "border-primary bg-primary text-bg" : "border-line text-muted"}`}>
                    {cat}
                  </button>
                );
              })}
            </div>
            <div className="mt-4"><Btn onClick={() => setCatOpen(false)}>{t(lang, "gotIt")}</Btn></div>
          </div>
        </div>
      )}
      {installOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
          <div className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
            <h2 className="mb-3 text-xl font-bold text-primary">{t(lang, "addHome")}</h2>
            <p className="text-sm leading-relaxed text-fg">{t(lang, "addHomeHelp")}</p>
            <div className="mt-4"><Btn onClick={() => setInstallOpen(false)}>{t(lang, "gotIt")}</Btn></div>
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
          <div className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
            <h2 className="mb-4 text-xl font-bold text-primary">{t(lang, "settings")}</h2>
            <div className="mb-4 flex gap-2">
              {(["en", "ur", "ar"] as const).map((item) => (
                <button key={item} type="button" onClick={() => changeLang(item)} className={`min-h-11 flex-1 rounded-card border px-2 text-sm ${lang === item ? "border-primary bg-primary text-bg" : "border-line text-muted"}`}>
                  {item === "en" ? "EN" : item === "ur" ? "اردو" : "عربي"}
                </button>
              ))}
            </div>
            <button type="button" className="mb-4 flex min-h-11 w-full items-center justify-between rounded-card border border-line px-3 text-sm" onClick={() => { const next = !dim; setDim(next); localStorage.setItem("imposterDim", next ? "1" : "0"); }}>
              <span>{t(lang, "darkMode")}</span>
              {dim ? <Moon className="size-4 text-primary" /> : <Sun className="size-4 text-muted" />}
            </button>
            <label className="mb-4 block text-sm">
              <span className="mb-2 flex justify-between"><span>{t(lang, "musicVolume")}</span><span className="text-muted">{Math.round(musicVol * 100)}</span></span>
              <input type="range" min={0} max={100} value={Math.round(musicVol * 100)} onChange={(e) => changeMusic(Number(e.target.value) / 100)} className="w-full accent-[var(--color-primary)]" />
            </label>
            {voiceWorks && (
              <label className="mb-4 block text-sm">
                <span className="mb-2 flex justify-between"><span>{t(lang, "playerVolume")}</span><span className="text-muted">{Math.round(voiceVol * 100)}</span></span>
                <input type="range" min={0} max={100} value={Math.round(voiceVol * 100)} onChange={(e) => changeVoice(Number(e.target.value) / 100)} className="w-full accent-[var(--color-primary)]" />
              </label>
            )}
            <Btn onClick={() => setSettingsOpen(false)}>{t(lang, "gotIt")}</Btn>
          </div>
        </div>
      )}

      {!splash && (
        <button type="button" aria-label={t(lang, "settings")} className="fixed top-[max(1.75rem,calc(env(safe-area-inset-top)+1.25rem))] end-6 z-30 grid size-11 place-items-center rounded-full border border-line bg-bg text-primary" onClick={() => setSettingsOpen(true)}>
          <Settings className="size-4" />
        </button>
      )}
    </main>
  );
}

const SPARKS: [string, string, string][] = [
  ["-92px", "-130px", "var(--color-danger)"],
  ["110px", "-120px", "var(--color-primary)"],
  ["-130px", "-20px", "var(--color-fg)"],
  ["140px", "10px", "var(--color-danger)"],
  ["-40px", "-160px", "var(--color-primary)"],
  ["48px", "-150px", "var(--color-fg)"],
  ["-150px", "70px", "var(--color-primary)"],
  ["150px", "80px", "var(--color-danger)"],
  ["0px", "-170px", "var(--color-danger)"],
  ["70px", "120px", "var(--color-primary)"],
];

function GhostCall({ lang, name, portrait, children }: { lang: Lang; name: string; portrait: string; children?: ReactNode }) {
  return (
    <section className="pick-screen">
      <span className="reveal-flash pick-flash" />
      <span className="reveal-ring pick-ring" />
      <span className="reveal-ring reveal-ring-2 pick-ring" />
      {SPARKS.map(([x, y, color], index) => (
        <span key={index} className="reveal-spark" style={{ ["--x" as string]: x, ["--y" as string]: y, background: color, animationDelay: `${index * 25}ms` }} />
      ))}
      <span className="splash-smoke" aria-hidden>
        <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-left" />
        <img src={`${import.meta.env.BASE_URL}splash/smoke-a.png?v=1`} alt="" className="smoke-side smoke-right" />
      </span>
      <span className="float-face">
        <img src={`${import.meta.env.BASE_URL}splash/ghost.png?v=2`} alt="" className="pick-ghost" />
      </span>
      <p className={`pick-kicker ${lang === "en" ? "pick-kicker-en uppercase" : ""}`}>{t(lang, "ghostPicks")}</p>
      <AlienFace src={portrait} className="pick-face" />
      <p className="pick-name" dir="auto">{name}</p>
      <p className={`pick-label ${lang === "en" ? "pick-label-en uppercase" : ""}`}>{t(lang, "speaksFirst")}</p>
      {children ? <div className="relative z-10 mt-3 w-full max-w-xs">{children}</div> : null}
    </section>
  );
}

function RevealBurst({
  title,
  tone,
  people,
  wordLabel,
  word,
  category,
  children,
}: {
  title: string;
  tone: "danger" | "good" | "primary";
  people: { name: string; src: string }[];
  wordLabel: string;
  word: string;
  category: string;
  children?: ReactNode;
}) {
  const toneClass = tone === "good" ? "text-good" : tone === "primary" ? "text-primary" : "text-danger";
  const face = people.length > 2 ? "size-24" : people.length > 1 ? "size-36" : "size-48";
  return (
    <section className="reveal-screen -mx-4 min-h-0 flex-1">
      <span className="reveal-flash" />
      <span className="reveal-ring" />
      <span className="reveal-ring reveal-ring-2" />
      {SPARKS.map(([x, y, color], index) => (
        <span key={index} className="reveal-spark" style={{ ["--x" as string]: x, ["--y" as string]: y, background: color, animationDelay: `${index * 25}ms` }} />
      ))}
      <h2 className={`reveal-title ${toneClass}`}>{title}</h2>
      <div className="relative z-10 flex flex-wrap items-end justify-center gap-5">
        {people.map((person, index) => (
          <span key={person.name} className="reveal-face flex flex-col items-center gap-2" style={{ animationDelay: `${0.08 + index * 0.14}s` }}>
            {person.src ? <AlienFace src={person.src} className={`face-glow-danger ${face} rounded-full border-4 border-danger object-cover`} /> : null}
            <span className="max-w-36 truncate text-lg font-extrabold">{person.name}</span>
          </span>
        ))}
      </div>
      <div className="reveal-word relative z-10 w-full rounded-card border border-danger bg-surface px-4 py-6">
        <p className="track-label text-xs text-muted">{wordLabel}</p>
        <p dir="auto" className="secret-word mt-2 break-words">{word}</p>
        <p className="mt-3 text-sm font-semibold text-primary">{category}</p>
      </div>
      {children ? <div className="relative z-10 w-full">{children}</div> : null}
    </section>
  );
}

function LocalScreen({
  lang,
  round,
  setRound,
  left,
  seconds,
  onHome,
}: {
  lang: Lang;
  round: LocalRound;
  setRound: Dispatch<SetStateAction<LocalRound | null>>;
  left: number;
  seconds: number;
  onHome: () => void;
}) {
  const name = round.players[round.index] ?? "";
  const imp = round.imposters.includes(name);
  const faces = assignPortraits(round.players.map((player) => ({ key: player, name: player })));
  const patch = (next: Partial<LocalRound>) => setRound({ ...round, ...next });

  if (round.step === "pass") {
    const looked = new Set(round.seen);
    const allSeen = round.players.every((player) => looked.has(player));
    return (
      <section className="stage-in flex min-h-0 flex-1 flex-col gap-4">
        <div className="pe-14">
          <p className="look-kicker">{t(lang, "eyesOnly")}</p>
          <h2 className="text-3xl font-extrabold">{t(lang, "tapName")}</h2>
          <p className="text-sm text-muted">{t(lang, "tapHint")}</p>
        </div>
        <div className="flex flex-col gap-2">
          {round.players.map((player, index) => {
            const done = looked.has(player);
            return (
              <button
                key={player}
                type="button"
                disabled={done}
                onClick={() => patch({ step: "seen", index })}
                className={`look-row flex min-h-16 items-center gap-3 rounded-card border px-3 text-start ${done ? "look-done border-line bg-surface/40 text-muted" : "look-live border-primary bg-surface"}`}
              >
                <AlienFace src={faces.get(player) ?? ""} className={`size-12 rounded-full border-2 ${done ? "border-line" : "face-glow border-primary"}`} />
                <span dir="auto" className="min-w-0 flex-1 truncate text-xl font-bold">{player}</span>
                {done ? <Check className="look-seal size-5 shrink-0 text-good" /> : null}
              </button>
            );
          })}
        </div>
        {allSeen ? (
          <Btn onClick={() => {
            const first = round.players[Math.floor(Math.random() * round.players.length)] ?? "";
            patch({ step: "table", first });
          }}>{t(lang, "startGame")}</Btn>
        ) : null}
      </section>
    );
  }

  if (round.step === "seen") {
    return (
      <section key={`seen-${name}`} className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <AlienFace src={faces.get(name) ?? ""} className="face-glow size-20 rounded-full border-2 border-primary" />
        <p dir="auto" className="text-lg font-bold">{name}</p>
        <div className="role-flip w-full rounded-card border border-line bg-surface p-8">
          {imp ? (
            <>
              <p dir="auto" className="secret-word secret-hot text-danger">{lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")}</p>
              <p className="mt-3 text-muted">{t(lang, "categoryLabel")}: {round.category}</p>
            </>
          ) : (
            <>
              <p dir="auto" className="secret-word">{round.word}</p>
              <p className="mt-3 text-muted">{round.category}</p>
            </>
          )}
        </div>
        <p className="text-sm text-muted">{t(lang, "quiet")}</p>
        <Btn onClick={() => {
          const seen = round.seen.includes(name) ? round.seen : [...round.seen, name];
          patch({ step: "pass", seen });
        }}>{t(lang, "backToList")}</Btn>
      </section>
    );
  }

  if (round.step === "cover") {
    return (
      <section key="cover" className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-5xl font-extrabold text-primary">{t(lang, "wordHidden")}</p>
        <p className="max-w-xs text-sm text-muted">{t(lang, "tableHint")}</p>
        <Btn onClick={() => {
          const first = round.players[Math.floor(Math.random() * round.players.length)] ?? "";
          patch({ step: "table", first });
        }}>{t(lang, "startGame")}</Btn>
      </section>
    );
  }

  if (round.step === "table") {
    return (
      <GhostCall lang={lang} name={round.first} portrait={faces.get(round.first) ?? ""}>
        <Btn onClick={() => patch({ step: "discuss", endsAt: Date.now() + seconds * 1000 })}>{t(lang, "startDiscuss")}</Btn>
      </GhostCall>
    );
  }

  if (round.step === "discuss") {
    return (
      <section key="discuss" className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-muted">{round.first} · {t(lang, "speaksFirst")}</p>
        <h2 className="text-3xl font-bold text-primary">{t(lang, "discussion")}</h2>
        <p className={`clock text-6xl font-extrabold ${left <= 10_000 ? "clock-urgent text-danger" : "text-primary"}`}>{clock(left)}</p>
        <p className="text-sm text-muted">{t(lang, "discussHint")}</p>
        <Btn onClick={() => patch({ step: "reveal", endsAt: null })}>{t(lang, "revealNow")}</Btn>
      </section>
    );
  }

  return (
    <RevealBurst
      title={t(lang, "revealTitle")}
      tone="danger"
      people={round.imposters.map((imposter) => ({ name: imposter, src: faces.get(imposter) ?? "" }))}
      wordLabel={t(lang, "theWord")}
      word={round.word}
      category={round.category}
    >
      <Btn onClick={onHome}>{t(lang, "playAgain")}</Btn>
    </RevealBurst>
  );
}

function OnlineScreen(props: {
  lang: Lang;
  snap: RoomSnap;
  left: number;
  hideRole: boolean;
  picks: string[];
  setPicks: (next: string[]) => void;
  copied: boolean;
  canStart: boolean;
  need: number;
  settings: ReactNode;
  onCopy: () => void;
  onLeave: () => void;
  onMic: () => void;
  onCam: () => void;
  onStart: () => void;
  onReady: () => void;
  onForce: () => void;
  onSkip: () => void;
  onVote: () => void;
  onAgain: () => void;
  onHide: () => void;
}) {
  const { lang, snap } = props;
  const me = snap.seats.find((s) => s.id === snap.selfId);
  const faces = assignPortraits(snap.seats.map((seat) => ({ key: seat.id, name: seat.name })));
  const roleReady = snap.role?.kind === "imposter" || !!snap.role?.word;
  const iAmReady = !!me?.ready;
  const firstSeat = snap.seats.find((seat) => seat.id === snap.firstId);
  const [seenCall, setSeenCall] = useState<string | null>(null);
  const showCall = snap.phase === "discuss" && !!firstSeat && seenCall !== firstSeat.id;

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-center justify-between gap-2 pe-14">
        <div className="min-w-0">
          <p className="text-xs text-muted">{t(lang, "roomCode")}</p>
          <p dir="ltr" className="truncate text-3xl font-extrabold tracking-[0.18em] text-primary">{snap.code || "······"}</p>
        </div>
        <button type="button" onClick={props.onCopy} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-card border border-line px-3 text-sm text-primary">
          {props.copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {props.copied ? t(lang, "copied") : t(lang, "copy")}
        </button>
      </div>

      {snap.status === "connecting" && <p className="text-center text-muted">{snap.code ? t(lang, "reconnecting") : t(lang, "connecting")}</p>}
      {snap.banner === "left" && <p className="text-center text-sm text-danger">{t(lang, "someoneLeft")}</p>}
      {snap.error === "media" && <p className="text-center text-sm text-danger">{t(lang, "mediaDenied")}</p>}

      <div className={snap.seats.length < 2 ? "mx-auto w-full max-w-56" : snap.seats.length >= 7 ? "grid grid-cols-3 gap-1.5" : "grid grid-cols-2 gap-2"}>
        {snap.seats.map((seat, index) => (
          <Tile key={seat.id} seat={seat} self={seat.id === snap.selfId} youLabel={t(lang, "you")} portrait={faces.get(seat.id) ?? ""} delay={index} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={props.onMic} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-card px-1 py-2 text-center text-xs font-semibold leading-normal ${snap.micOn ? "bg-primary text-bg" : "border border-line text-muted"}`}>
          {snap.micOn ? <Mic className="size-4" /> : <MicOff className="size-4" />}
          {snap.micOn ? t(lang, "micOn") : t(lang, "micOff")}
        </button>
        <button type="button" onClick={props.onCam} className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-card px-1 py-2 text-center text-xs font-semibold leading-normal ${snap.camOn ? "bg-primary text-bg" : "border border-line text-muted"}`}>
          {snap.camOn ? <Video className="size-4" /> : <VideoOff className="size-4" />}
          {snap.camOn ? t(lang, "camOn") : t(lang, "camOff")}
        </button>
        <button type="button" onClick={props.onLeave} className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-card border border-line px-1 py-2 text-center text-xs text-fg">
          <LogOut className="size-4" />
          {t(lang, "leave")}
        </button>
      </div>

      {snap.status === "in-room" && snap.phase === "lobby" && snap.isHost && (
        <>
          {props.settings}
          {!props.canStart && <p className="text-center text-sm text-muted">{t(lang, "needPlayers", { n: props.need })}</p>}
          <Btn disabled={!props.canStart} onClick={props.onStart}>{t(lang, "startGame")}</Btn>
        </>
      )}
      {snap.status === "in-room" && snap.phase === "lobby" && !snap.isHost && <p className="text-center text-muted">{t(lang, "waiting")}</p>}
      {snap.status === "in-room" && snap.phase === "lobby" && !snap.isHost && <p className="text-center text-sm text-muted">{t(lang, "hostPicks")}</p>}

      {snap.role && snap.phase !== "results" && snap.phase !== "lobby" && (
        <div key={snap.role.kind} className="role-flip rounded-card border border-line bg-surface p-5 text-center">
          {props.hideRole ? (
            <p className="text-muted">{t(lang, "hide")}</p>
          ) : snap.role.kind === "imposter" ? (
            <>
              <p dir="auto" className="secret-word text-danger">{lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")}</p>
              <p className="mt-3 text-sm text-muted">{t(lang, "categoryLabel")}: {snap.role.category}</p>
            </>
          ) : snap.role.word ? (
            <>
              <p dir="auto" className="secret-word">{snap.role.word}</p>
              <p className="mt-3 text-sm text-muted">{snap.role.category}</p>
            </>
          ) : (
            <p className="text-muted">{t(lang, "receiving")}</p>
          )}
          <button type="button" onClick={props.onHide} className="mx-auto mt-3 inline-flex min-h-11 items-center gap-2 text-sm text-primary">
            {props.hideRole ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            {props.hideRole ? t(lang, "show") : t(lang, "hide")}
          </button>
        </div>
      )}

      {snap.phase === "roles" && (
        <>
          <p className="text-center text-sm text-muted">{snap.seats.filter((s) => s.ready).length}/{snap.seats.length} {t(lang, "ready")}</p>
          <Btn disabled={!roleReady || iAmReady} onClick={props.onReady}>{iAmReady ? t(lang, "readyBang") : t(lang, "ready")}</Btn>
          {snap.isHost && <Btn tone="surface" onClick={props.onForce}>{t(lang, "forceDiscuss")}</Btn>}
        </>
      )}

      {snap.phase === "discuss" && (
        <div key="discuss" className="stage-in text-center">
          {snap.firstId && snap.seats.some((seat) => seat.id === snap.firstId) && (
            <p className="mb-2 flex items-center justify-center gap-2 text-sm">
              <img src={`${import.meta.env.BASE_URL}splash/ghost.png?v=2`} alt="" className="size-8 object-contain" />
              <AlienFace src={faces.get(snap.firstId) ?? ""} className="size-8 rounded-full" />
              <span className="font-bold">{snap.seats.find((seat) => seat.id === snap.firstId)?.id === snap.selfId ? t(lang, "you") : snap.seats.find((seat) => seat.id === snap.firstId)?.name}</span>
              <span className="text-muted">{t(lang, "speaksFirst")}</span>
            </p>
          )}
          <h2 className="text-3xl font-bold text-primary">{t(lang, "discussion")}</h2>
          <p className={`clock my-2 text-6xl font-extrabold ${props.left <= 10_000 ? "clock-urgent text-danger" : "text-primary"}`}>{clock(props.left)}</p>
          <p className="mb-3 text-sm text-muted">{t(lang, "discussHint")}</p>
          {snap.isHost && <Btn onClick={props.onSkip}>{t(lang, "skipVote")}</Btn>}
        </div>
      )}

      {snap.phase === "vote" && !snap.myVote && (
        <div key="vote" className="stage-in flex flex-col gap-2">
          <h2 className="text-center text-xl font-bold text-primary">{t(lang, "who")}</h2>
          <p className="text-center text-sm text-muted">{t(lang, "voteNeed", { n: snap.k })}</p>
          {snap.seats.map((seat) => {
            const self = seat.id === snap.selfId;
            const on = props.picks.includes(seat.id);
            return (
              <button key={seat.id} type="button" disabled={self} onClick={() => props.setPicks(on ? props.picks.filter((id) => id !== seat.id) : props.picks.length >= snap.k ? props.picks : [...props.picks, seat.id])} className={`flex min-h-11 items-center gap-3 rounded-card border px-3 ${on ? "border-primary bg-primary text-bg" : "border-line bg-surface text-fg"} disabled:opacity-40`}>
                <AlienFace src={faces.get(seat.id) ?? ""} className="size-9 rounded-full" />
                {self ? t(lang, "you") : seat.name}
              </button>
            );
          })}
          <Btn disabled={props.picks.length !== snap.k} onClick={props.onVote}>{t(lang, "vote")}</Btn>
        </div>
      )}

      {snap.phase === "vote" && snap.myVote && (
        <p className="text-center text-muted">{t(lang, "votedWait", { n: snap.votesIn, m: snap.voters || snap.seats.length })}</p>
      )}

      {snap.phase === "results" && snap.results && (
        <ResultBlock
          lang={lang}
          crewWins={snap.results.crewWins}
          inconclusive={snap.results.inconclusive}
          word={snap.results.word ?? (snap.role?.kind === "crew" ? snap.role.word : null) ?? "—"}
          category={snap.results.category}
          imposterNames={snap.results.imposters.map((imposter) => ({ name: imposter.name, src: faces.get(imposter.id) ?? "" }))}
          rows={snap.results.tally}
          accused={snap.results.accused}
          faces={faces}
          onAgain={snap.isHost ? props.onAgain : undefined}
        />
      )}
      {showCall && firstSeat && (
        <GhostCall lang={lang} name={firstSeat.id === snap.selfId ? t(lang, "you") : firstSeat.name} portrait={faces.get(firstSeat.id) ?? ""}>
          <Btn onClick={() => setSeenCall(firstSeat.id)}>{t(lang, "gotIt")}</Btn>
        </GhostCall>
      )}
    </section>
  );
}

function ResultBlock({
  lang,
  crewWins,
  inconclusive,
  word,
  category,
  imposterNames,
  rows,
  accused,
  faces,
  onAgain,
}: {
  lang: Lang;
  crewWins: boolean;
  inconclusive: boolean;
  word: string | null;
  category: string;
  imposterNames: { name: string; src: string }[];
  rows: { id: string; name: string; votes: number }[];
  accused: string[];
  faces: Map<string, string>;
  onAgain?: () => void;
}) {
  return (
    <RevealBurst
      title={crewWins ? t(lang, "crewWins") : t(lang, "imposterWins")}
      tone={crewWins ? "good" : "danger"}
      people={imposterNames}
      wordLabel={t(lang, "theWord")}
      word={word ?? "—"}
      category={category}
    >
      {inconclusive && <p className="mb-3 text-center text-sm text-muted">{t(lang, "inconclusive")}</p>}
      {rows.length > 0 && <TallyList rows={rows} accused={accused} faces={faces} />}
      {onAgain && <div className="mt-4"><Btn onClick={onAgain}>{t(lang, "playAgain")}</Btn></div>}
    </RevealBurst>
  );
}
