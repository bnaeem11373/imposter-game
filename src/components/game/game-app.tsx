import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { BookOpen, Check, Copy, Ellipsis, LogOut, Mic, MicOff, Moon, Music, Plus, Settings, Share, Shirt, Sun, UserPlus, Video, VideoOff, Volume2, VolumeX, X } from "lucide-react";
import { imposterLabel, t, WORDS, type Lang } from "@/game/i18n";
import { freshWords, keepPlayed } from "@/game/fresh";
import { pickRound } from "@/game/rules";
import { assignPortraits } from "@/game/portraits";
import { HOODS, LOCAL_MAX, assignHoods, hoodOf, type HoodId, type Look, type OutfitId } from "@/game/hoodies";
import { keepLookFor, keepMyLook, lookFor, myLook } from "@/game/looks";
import { play, setEffectsVolume, setMusicVolume, setVoicesLive, setVoiceVolume, soundAllowed, unlockAudio, warmSounds, watchVoice } from "@/game/ambience";
import { hasSavedSession, isReturning, keepRoomCode, takeRoomCode } from "@/game/account";
import { CharacterSheet } from "@/components/game/character-sheet";
import { FriendsPage } from "@/components/game/friends-page";
import { useAccount, type Friend } from "@/components/game/use-account";
import { cleanName, OnlineRoom, type RoomSnap, type Seat } from "@/game/online-room";
import { HomeGuide, isIphone } from "@/components/game/home-guide";
import { FriendNews, InviteSheet } from "@/components/game/friends";
import { AgreeLine, LegalLinks, PlayerSheet, withoutBlocked } from "@/components/game/safety";
import { Hoodie } from "@/components/game/hoodie";
import { Ghost } from "@/components/game/ghost";
import { GhostCircle } from "@/components/game/ghost-circle";
import { Intro, IntroDoors, INTRO_MS, INTRO_OUT_MS } from "@/components/game/intro";
import { SMOKE_A } from "@/components/game/smoke";
import { Elevator, RevealLift, RoleLift } from "@/components/game/elevator";

type Step = "pass" | "seen" | "ride" | "cover" | "table" | "ready" | "discuss" | "verdict" | "reveal";
type Crew = { name: string; hood: HoodId; outfit: OutfitId };

type LocalRound = {
  step: Step;
  players: Crew[];
  index: number;
  seen: string[];
  category: string;
  word: string;
  imposters: string[];
  k: 1 | 2;
  endsAt: number | null;
  first: string;
  crewWon: boolean | null;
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

/** A missing setting reads as null, and Number(null) is 0, so check for it first. */
function savedLevel(key: string, fallback: number) {
  const raw = localStorage.getItem(key);
  const level = raw === null ? NaN : Number(raw);
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : fallback;
}

/** The guide opens by itself once in the browser, and once more in the installed game for the sign-in tip. */
const GUIDE_KEY = "imposterGuide";
type Guide = "steps" | "tip";

function guideSeen(kind: Guide) {
  return (localStorage.getItem(GUIDE_KEY) ?? "").split(",").includes(kind);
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
      void room.resume(saved, myLook());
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
  // An imposter's phone only learns the word, and so only keeps it, once the round is over.
  const heard = snap?.results?.word ?? snap?.role?.word;
  useEffect(() => {
    if (heard) keepPlayed(heard);
  }, [heard]);
  return {
    snap,
    create: (name: string) => {
      const room = new OnlineRoom();
      open(room);
      void room.create(name, myLook());
    },
    join: (name: string, code: string) => {
      const room = new OnlineRoom();
      open(room);
      void room.join(name, code, myLook());
    },
    leave: () => {
      localStorage.removeItem("imposterRoom");
      ref.current?.leave();
      ref.current = null;
      setSnap(null);
    },
    dress: (look: Look) => ref.current?.setLook(look),
    mic: (on: boolean) => void ref.current?.setMic(on),
    cam: (on: boolean) => void ref.current?.setCam(on),
    start: (opts: { k: 1 | 2; discussMs: number; categories: Record<string, string[]> }) => ref.current?.start(opts),
    ready: () => ref.current?.ready(),
    forceDiscuss: () => ref.current?.forceDiscuss(),
    beginTalk: () => ref.current?.beginTalk(),
    skip: () => ref.current?.skipToVote(),
    vote: (picks: string[]) => ref.current?.castVote(picks),
    again: () => ref.current?.playAgain(),
    kick: (id: string) => ref.current?.kick(id),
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
  compact = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "primary" | "ghost" | "surface" | "danger";
  compact?: boolean;
}) {
  const tones = {
    primary: "bg-primary text-bg",
    ghost: "border border-line bg-transparent text-primary",
    surface: "border border-line bg-surface text-fg",
    danger: "bg-danger text-bg",
  };
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`${compact ? "min-h-11 text-base" : "min-h-12 text-base"} w-full rounded-card px-3 font-semibold transition active:scale-95 disabled:opacity-40 ${tones[tone]}`}>
      {children}
    </button>
  );
}

function useLeft(endsAt: number | null) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!endsAt) return;
    let id: ReturnType<typeof setTimeout>;
    // Wake right as each second turns over, so the digits and the countdown sound change on the beat.
    const next = () => {
      const toSecond = Math.max(0, endsAt - Date.now()) % 1000;
      id = setTimeout(() => {
        setTick((n) => n + 1);
        next();
      }, Math.min(200, toSecond + 1));
    };
    next();
    return () => clearTimeout(id);
  }, [endsAt]);
  return endsAt ? Math.max(0, endsAt - Date.now()) : 0;
}

function errText(lang: Lang, code: RoomSnap["error"]) {
  if (code === "join") return t(lang, "joinFail");
  if (code === "media") return t(lang, "mediaDenied");
  if (code === "host") return t(lang, "hostLeft");
  if (code === "full") return t(lang, "roomFull");
  if (code === "busy") return t(lang, "gameBusy");
  if (code === "out") return t(lang, "kicked");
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

function Tile({ seat, self, youLabel, hood, delay = 0, compact = false, quiet = false, dressLabel, onDress, aboutLabel, aboutIcon, onAbout }: { seat: Seat; self: boolean; youLabel: string; hood: HoodId; delay?: number; compact?: boolean; quiet?: boolean; dressLabel: string; onDress?: () => void; aboutLabel: string; aboutIcon: boolean; onAbout?: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const paint = hoodOf(hood);
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video) {
      video.srcObject = seat.cam && seat.stream ? seat.stream : null;
      if (seat.cam && seat.stream) void video.play().catch(() => {});
    }
    if (audio) {
      audio.srcObject = self ? null : seat.stream;
      if (seat.stream && !self) void audio.play().catch(() => {});
    }
  }, [seat.stream, seat.cam, self]);
  useEffect(() => watchVoice((level) => {
    if (audioRef.current) audioRef.current.volume = level;
  }), []);
  const show = Boolean(seat.stream) && seat.cam;
  return (
    <div className={`tile-in relative overflow-hidden rounded-card border border-line bg-bg ${compact ? "h-12" : "aspect-square [@media(max-height:700px)]:aspect-[3/2]"}`} style={{ animationDelay: `${delay * 60}ms` }}>
      <video ref={videoRef} autoPlay playsInline muted className={show ? `size-full object-cover ${self ? "-scale-x-100" : ""}` : "absolute h-px w-px opacity-0"} />
      <audio ref={audioRef} autoPlay playsInline muted={quiet} />
      {!show && (
        <span className={`flex size-full bg-[#05080e] ${compact ? "items-start justify-end pt-0.5" : "items-end justify-center pb-3"}`}>
          <Hoodie color={paint.hex} eye={paint.eye} outfit={seat.outfit} className={compact ? "h-20 shrink-0" : "h-[78%]"} />
        </span>
      )}
      <span className={`absolute bottom-1 truncate rounded bg-bg py-0.5 text-xs text-fg ${compact ? "start-0.5 max-w-[58%] px-1" : "left-1 max-w-[80%] px-1.5"}`}>{self ? youLabel : seat.name}</span>
      {seat.ready && <span className="ready-dot absolute right-1.5 top-1.5 size-3 rounded-full bg-good" />}
      {seat.mic && <Mic className="absolute left-1.5 top-1.5 size-3.5 text-primary" aria-label={youLabel} />}
      <VoiceMeter stream={seat.stream} on={seat.mic} />
      {onAbout && (
        <button type="button" aria-label={aboutLabel} onClick={onAbout} className="absolute inset-0 flex items-end justify-end p-1">
          {quiet ? <VolumeX className="size-4 text-danger" /> : aboutIcon ? <Ellipsis className="size-5 text-fg" /> : null}
        </button>
      )}
      {onDress && (
        <button type="button" aria-label={dressLabel} onClick={onDress} className={`absolute inset-0 flex items-start p-1 ${compact ? "justify-start ps-6" : "justify-end"}`}>
          <span className={`grid place-items-center rounded-full border border-line bg-bg text-primary ${compact ? "size-6" : "size-8"}`}><Shirt className={compact ? "size-3" : "size-4"} /></span>
        </button>
      )}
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

const flipIn = (id: string) => (list: string[]) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

export function GameApp() {
  /** Players in the room this phone does not hear, or does not want to see at all, and the one whose sheet is open. */
  const [muted, setMuted] = useState<string[]>([]);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [about, setAbout] = useState<string | null>(null);
  const [lang, setLang] = useState<Lang>("en");
  const [dim, setDim] = useState(false);
  const [splash, setSplash] = useState(true);
  const [splashOut, setSplashOut] = useState(false);
  const [door, setDoor] = useState<"wait" | "tap" | "open">("wait");
  const [mode, setMode] = useState<"local" | "online" | "friends">("local");
  const [players, setPlayers] = useState<Crew[]>([]);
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
  const [guide, setGuide] = useState<Guide | null>(null);
  const [greet, setGreet] = useState<Guide | null>(null);
  const [canPrompt, setCanPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [effectsVol, setEffectsVol] = useState(1);
  const [mine, setMine] = useState<Look>({ outfit: "hoodie" });
  /** Whose character is being dressed: a player on this phone, or your own online one. */
  const [dressing, setDressing] = useState<{ name: string } | "me" | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  /** Friends to call once the new room has its code. */
  const [calling, setCalling] = useState<string[]>([]);
  const [invited, setInvited] = useState<string[]>([]);
  const account = useAccount();
  const online = useOnline();

  useEffect(() => {
    const saved = localStorage.getItem("imposterLang");
    if (saved === "en" || saved === "ur" || saved === "ar") {
      setLang(saved);
      setCats(Object.keys(WORDS[saved]));
    }
    setDim(localStorage.getItem("imposterDim") === "1");
    setMine(myLook());
    const stored = localStorage.getItem("imposterName");
    if (stored) setName(stored);
    const back = isReturning();
    const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia("(display-mode: standalone)").matches;
    const kind: Guide = !standalone && (isIphone() || /Android/.test(navigator.userAgent)) ? "steps" : "tip";
    const room = new URLSearchParams(window.location.search).get("room") || (back ? takeRoomCode() : "");
    if (room) {
      setMode("online");
      setCode(room.toLowerCase());
    } else if (!back && !guideSeen(kind) && !(kind === "tip" && hasSavedSession())) {
      // Someone with a room code wants to get in, so the guide waits for another day.
      setGreet(kind);
    }
    // Coming back from Google, go straight to the account.
    if (back) {
      setSplash(false);
      return;
    }
    const effects = savedLevel("imposterEffectsVol", 1);
    setEffectsVolume(effects);
    if (effects === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDoor("open");
      return;
    }
    warmSounds();
    let gone = false;
    void soundAllowed().then((ok) => { if (!gone) setDoor((cur) => (cur === "wait" ? (ok ? "open" : "tap") : cur)); });
    return () => { gone = true; };
  }, []);

  useEffect(() => {
    if (door !== "open") return;
    const hold = setTimeout(() => setSplashOut(true), INTRO_MS);
    const gone = setTimeout(() => setSplash(false), INTRO_MS + INTRO_OUT_MS);
    return () => {
      clearTimeout(hold);
      clearTimeout(gone);
    };
  }, [door]);

  useEffect(() => {
    if (!account.returned) return;
    // Back from Google. With a room code in hand the room comes first, unless the account still has to be made.
    setMode(account.status === "ready" && code ? "online" : "friends");
    // Only a change of account moves the page, not typing a code.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.returned, account.status]);

  const accountName = account.profile?.name;
  useEffect(() => {
    if (accountName && !localStorage.getItem("imposterName")) setName((cur) => cur || accountName);
  }, [accountName]);

  useEffect(() => {
    const root = document.documentElement;
    const shell = () => document.querySelector("main");
    let frozen = 0;
    let keyboard = false;
    const fit = () => {
      const vv = window.visualViewport;
      const full = window.innerHeight;
      const view = vv?.height ?? full;
      const open = view < full - 80;
      const main = shell();
      if (open && !keyboard) {
        keyboard = true;
        frozen = main instanceof HTMLElement ? main.scrollTop : 0;
      } else if (!open) {
        keyboard = false;
        root.style.setProperty("--app-h", `${Math.round(view)}px`);
      }
      root.style.setProperty("--vv-top", `${vv?.offsetTop ?? 0}px`);
      window.scrollTo(0, 0);
      if (open && main instanceof HTMLElement) main.scrollTop = frozen;
    };
    fit();
    window.visualViewport?.addEventListener("resize", fit);
    window.visualViewport?.addEventListener("scroll", fit);
    window.addEventListener("resize", fit);
    return () => {
      window.visualViewport?.removeEventListener("resize", fit);
      window.visualViewport?.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);

  const installPrompt = useRef<(Event & { prompt: () => Promise<void> }) | null>(null);
  useEffect(() => {
    const musicLevel = savedLevel("imposterMusicVol", localStorage.getItem("imposterMusic") === "0" ? 0 : 0.35);
    const voiceLevel = savedLevel("imposterVoiceVol", 1);
    setMusicVol(musicLevel);
    setVoiceVol(voiceLevel);
    setVoiceVolume(voiceLevel);
    const effectsLevel = savedLevel("imposterEffectsVol", 1);
    setEffectsVol(effectsLevel);
    setEffectsVolume(effectsLevel);
    const probe = document.createElement("audio");
    probe.volume = 0.4;
    setVoiceWorks(!isIphone() && Math.abs(probe.volume - 0.4) < 0.05);
    const start = () => {
      unlockAudio();
      setMusicVolume(savedLevel("imposterMusicVol", musicLevel));
      warmSounds();
    };
    // iPhones count the end of a touch as the tap, other browsers the start.
    const taps = ["pointerdown", "click", "keydown"] as const;
    for (const tap of taps) document.addEventListener(tap, start);
    const ios = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(ios || window.matchMedia("(display-mode: standalone)").matches);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      installPrompt.current = event as Event & { prompt: () => Promise<void> };
      setCanPrompt(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      for (const tap of taps) document.removeEventListener(tap, start);
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  function changeMusic(level: number) {
    setMusicVol(level);
    localStorage.setItem("imposterMusicVol", String(level));
    setMusicVolume(level);
  }

  function changeEffects(level: number) {
    setEffectsVol(level);
    localStorage.setItem("imposterEffectsVol", String(level));
    setEffectsVolume(level);
  }

  /** Off keeps the old level, so on brings it back. */
  function flip(key: string, level: number, normal: number, change: (level: number) => void) {
    if (level > 0) localStorage.setItem(`${key}Last`, String(level));
    change(level > 0 ? 0 : savedLevel(`${key}Last`, normal) || normal);
  }

  function changeVoice(level: number) {
    setVoiceVol(level);
    localStorage.setItem("imposterVoiceVol", String(level));
    setVoiceVolume(level);
  }

  async function addHome() {
    const prompt = installPrompt.current;
    if (!prompt) return setGuide("steps");
    // A browser lets each offer be used once.
    installPrompt.current = null;
    setCanPrompt(false);
    await prompt.prompt();
  }

  function closeGuide(kind: Guide) {
    if (!guideSeen(kind)) localStorage.setItem(GUIDE_KEY, [localStorage.getItem(GUIDE_KEY), kind].filter(Boolean).join(","));
    setGuide(null);
    setGreet(null);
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
      setLocal((cur) => (cur && cur.step === "discuss" ? { ...cur, step: "verdict", endsAt: null } : cur));
    }, delay);
    return () => clearTimeout(id);
  }, [discussEnds]);

  const min = k + 2;
  const onlineMin = k + 1;
  const map = wordMap(lang, cats);
  const readyLocal = players.length >= min && Object.keys(map).length > 0;
  const snap = online.snap;
  const livePicks = picks.filter((id) => snap?.seats.some((seat) => seat.id === id));
  const left = useLeft(local?.step === "discuss" ? local.endsAt : snap?.phase === "discuss" ? snap.discussEndsAt : null);

  // The last ten seconds are heard as well as seen, each beat on its own digit.
  const talking = local?.step === "discuss" || (snap?.phase === "discuss" && !!snap.discussEndsAt);
  const secondsLeft = Math.ceil(left / 1000);
  const lastBeat = useRef(99);
  useEffect(() => {
    if (!talking) {
      if (lastBeat.current === 1) play("time");
      lastBeat.current = 99;
      return;
    }
    if (secondsLeft === lastBeat.current) return;
    lastBeat.current = secondsLeft;
    if (secondsLeft === 0) play("time");
    else if (secondsLeft <= 10) play("tick");
  }, [talking, secondsLeft]);

  useEffect(() => {
    if (!snap) return;
    if (snap.phase === "vote") setPicks([]);
    if (snap.phase === "discuss" || snap.phase === "vote") setHideRole(true);
    if (snap.phase === "roles" || snap.phase === "lobby") setHideRole(false);
    if (snap.phase !== "lobby") setDressing(null);
  }, [snap?.phase]);

  function changeLang(next: Lang) {
    if (local || (snap?.status === "in-room" && snap.phase !== "lobby")) return;
    setLang(next);
    localStorage.setItem("imposterLang", next);
    setCats(Object.keys(WORDS[next]));
  }

  const rosterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = rosterRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [players.length]);

  function addPlayer() {
    const next = cleanName(draft);
    if (!next || players.length >= LOCAL_MAX) return;
    if (players.some((player) => player.name.toLocaleLowerCase() === next.toLocaleLowerCase())) return;
    const before = lookFor(next);
    const free = HOODS.filter((paint) => !players.some((player) => player.hood === paint.id));
    const hood = (free.find((paint) => paint.id === before?.hood) ?? free[0])?.id;
    if (!hood) return;
    setPlayers((list) => [...list, { name: next, hood, outfit: before?.outfit ?? "hoodie" }]);
    setDraft("");
  }

  function dressPlayer(name: string, look: Look) {
    const now = players.find((player) => player.name === name);
    if (!now) return;
    const next = { outfit: look.outfit, hood: look.hood ?? now.hood };
    if (players.some((player) => player.name !== name && player.hood === next.hood)) return;
    setPlayers((list) => list.map((player) => (player.name === name ? { ...player, ...next } : player)));
    keepLookFor(name, next);
  }

  function dressMe(look: Look) {
    setMine(look);
    keepMyLook(look);
    online.dress(look);
  }

  function startLocal() {
    if (!readyLocal) return;
    const round = pickRound(players.map((player) => player.name), k, freshWords(map));
    if (!round) return;
    keepPlayed(round.word);
    setLocal({
      step: "pass",
      players: players.map((player) => ({ ...player })),
      index: 0,
      seen: [],
      category: round.category,
      word: round.word,
      imposters: round.imposterIds,
      k,
      endsAt: null,
      first: "",
      crewWon: null,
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

  const dressed = (() => {
    if (!dressing) return null;
    if (dressing !== "me") {
      const player = players.find((item) => item.name === dressing.name);
      return player && { look: player, hood: player.hood, taken: players.filter((item) => item !== player).map((item) => item.hood) };
    }
    if (!snap || snap.status === "error") return { look: mine, hood: mine.hood ?? "cyan", taken: [] };
    // Locked from the moment the host starts until the game is over, and while the connection is out.
    if (snap.status !== "in-room" || snap.phase !== "lobby") return null;
    const hoods = seatHoods(snap);
    return { look: mine, hood: hoods.get(snap.selfId) ?? "cyan", taken: snap.seats.filter((seat) => seat.id !== snap.selfId).map((seat) => hoods.get(seat.id) ?? "cyan") };
  })();

  // The account keeps the character: its own comes first, then every later change is saved to it.
  const playing = !!snap && snap.status !== "error" && snap.phase !== "lobby";
  const { status: accountStatus, profile: ownProfile, saveLook } = account;
  const pulled = useRef(false);
  useEffect(() => {
    if (accountStatus !== "ready" || !ownProfile) {
      pulled.current = false;
      return;
    }
    if (playing) return;
    const saved = ownProfile.look;
    if (!pulled.current) {
      pulled.current = true;
      if (saved) {
        dressMe(saved);
        return;
      }
    }
    if (mine.outfit === (saved?.outfit ?? "hoodie") && mine.hood === saved?.hood) return;
    const id = setTimeout(() => void saveLook(mine), 600);
    return () => clearTimeout(id);
    // dressMe only stores and sends the look it is given.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accountStatus, ownProfile, mine, playing, saveLook]);

  const atHome = !splash && !local && !(snap && snap.status !== "error");
  const greeting = atHome && mode !== "friends" && !dressing && !rulesOpen && !settingsOpen && !catOpen && account.status !== "loading" && !(greet === "tip" && account.status !== "out") ? greet : null;
  const showGuide = guide ?? greeting;

  // Friends are looked up while you could still answer them.
  const { refresh, invite, endInvites, closeInvite } = account;
  const inLobby = snap?.status === "in-room" && snap.phase === "lobby";
  const roomCode = inLobby ? snap.code : "";
  useEffect(() => {
    if (accountStatus !== "ready" || !(atHome || inviteOpen)) return;
    const look = () => { if (!document.hidden) void refresh(); };
    look();
    const id = setInterval(look, 10_000);
    document.addEventListener("visibilitychange", look);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", look);
    };
  }, [accountStatus, atHome, inviteOpen, refresh]);

  useEffect(() => {
    if (!roomCode || calling.length === 0) return;
    setCalling([]);
    void invite(calling, roomCode).then((sent) => {
      if (sent) setInvited(calling);
      else setInviteOpen(true);
    });
  }, [roomCode, calling, invite]);

  // Once the room is left or the game starts nobody can walk in, so the invites go too.
  const shut = !snap || snap.status === "error" || snap.phase !== "lobby";
  useEffect(() => {
    if (!shut) return;
    setInviteOpen(false);
    if (snap?.status === "error") setCalling([]);
    if (invited.length === 0) return;
    setInvited([]);
    void endInvites();
  }, [shut, snap?.status, invited, endInvites]);

  const hearing = snap?.status === "in-room" && snap.seats.some((seat) => seat.id !== snap.selfId && seat.mic);
  useEffect(() => setVoicesLive(hearing), [hearing]);

  const playWith = (handles: string[]) => {
    setMode("online");
    setCalling(handles);
    online.create(remember(name) || remember(account.profile?.name ?? "") || "Host");
  };
  const joinFriend = (friend: Friend) => {
    if (!friend.room) return;
    setMode("online");
    setCode(friend.room);
    online.join(remember(name) || remember(account.profile?.name ?? "") || "Player", friend.room);
    void closeInvite(friend.handle);
  };
  const signIn = () => {
    keepRoomCode(code);
    void account.signIn();
  };

  const settings = (
    <div className="grid grid-cols-3 gap-2">
      <button type="button" className="flex min-h-14 flex-col items-center justify-center rounded-card border border-line bg-surface px-2 py-1.5 text-center" onClick={() => setK((n) => (n === 1 ? 2 : 1))}>
        <span className="text-lg font-bold leading-none">{k}</span>
        <span className="mt-1 text-xs leading-tight text-muted">{imposterLabel(lang, k)}</span>
      </button>
      <button type="button" className="flex min-h-14 flex-col items-center justify-center rounded-card border border-line bg-surface px-2 py-1.5 text-center" onClick={() => setCatOpen(true)}>
        <span className="text-lg font-bold leading-none">{cats.length}</span>
        <span className="mt-1 text-xs leading-tight text-muted">{t(lang, "categories")}</span>
      </button>
      <button type="button" className="flex min-h-14 flex-col items-center justify-center rounded-card border border-line bg-surface px-2 py-1.5 text-center" onClick={() => setSeconds((s) => (s === 120 ? 180 : s === 180 ? 60 : 120))}>
        <span className="text-lg font-bold leading-none">{clock(seconds * 1000)}</span>
        <span className="mt-1 text-xs leading-tight text-muted">{t(lang, "discuss")}</span>
      </button>
    </div>
  );

  return (
    <main className="app-shell mx-auto flex w-full max-w-md flex-col overflow-hidden px-4 pt-[calc(max(0.75rem,env(safe-area-inset-top))+0.7rem)] pb-[max(0.75rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {splash && (door === "open"
        ? <Intro out={splashOut} onSkip={() => setSplash(false)} />
        : <IntroDoors label={door === "tap" ? t(lang, "tapEnter") : null} onEnter={() => { unlockAudio(); setDoor("open"); }} />)}

      {!local && !(snap && snap.status !== "error") && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <header className="mb-2 shrink-0 pe-14">
            <h1 dir="ltr" className="rtl:text-right text-3xl font-extrabold tracking-widest text-primary">IMPOSTER</h1>
          </header>

          <div className="mb-2 grid shrink-0 grid-cols-3 gap-1.5">
            {(["local", "online", "friends"] as const).map((tab) => (
              <button key={tab} type="button" aria-current={mode === tab ? "page" : undefined} className={`relative min-h-12 min-w-0 rounded-card px-1 text-sm font-semibold ${mode === tab ? "bg-primary text-bg" : "border border-line bg-surface text-muted"}`} onClick={() => setMode(tab)}>
                {t(lang, tab === "local" ? "onePhone" : tab)}
                {tab === "friends" && account.friends.some((friend) => friend.state === "asked_me" || friend.room) ? <span className="absolute -end-1 -top-1 size-3.5 rounded-full border-2 border-bg bg-danger" /> : null}
              </button>
            ))}
          </div>

          {mode === "local" ? (
            <section className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto [scrollbar-width:none] [&>*]:shrink-0">
              <p className={`shrink-0 text-xs text-muted ${lang === "en" ? "tracking-widest" : ""}`}>{players.length}/{LOCAL_MAX} {t(lang, "players")}</p>
              <div ref={rosterRef} className="-m-1 grid min-h-20 !shrink grid-cols-2 content-start gap-2 overflow-y-auto p-1">
                {players.map((player) => {
                  const paint = hoodOf(player.hood);
                  return (
                    <div key={player.name} className="flex min-w-0 items-center rounded-card border border-line bg-surface">
                      <button type="button" aria-label={`${t(lang, "character")}: ${player.name}`} onClick={() => setDressing({ name: player.name })} className="flex min-h-14 min-w-0 flex-1 items-center gap-1.5 ps-2 text-start">
                        <Hoodie color={paint.hex} eye={paint.eye} outfit={player.outfit} className="h-12 shrink-0" />
                        <span className="min-w-0">
                          <span dir="auto" className="block truncate text-sm font-semibold">{player.name}</span>
                          <Shirt className="size-3.5 text-primary" />
                        </span>
                      </button>
                      <button type="button" aria-label={t(lang, "remove")} className="grid size-9 shrink-0 place-items-center text-muted" onClick={() => setPlayers((list) => list.filter((p) => p.name !== player.name))}>
                        <X className="size-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
              {players.length >= LOCAL_MAX ? (
                <p className="text-center text-sm text-muted">{t(lang, "maxSix")}</p>
              ) : (
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addPlayer(); }}>
                  <label className="sr-only" htmlFor="player">{t(lang, "addPlayer")}</label>
                  <input id="player" value={draft} maxLength={20} onChange={(e) => setDraft(e.target.value)} placeholder={t(lang, "addPlayer")} className="min-h-11 min-w-0 flex-1 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary" />
                  <button type="submit" aria-label={t(lang, "addPlayer")} disabled={!draft.trim()} className="grid size-11 shrink-0 place-items-center rounded-card bg-primary text-bg disabled:opacity-40"><Plus /></button>
                </form>
              )}
              {settings}
              {!readyLocal && <p className="text-center text-xs text-muted">{Object.keys(map).length === 0 ? t(lang, "pickCategory") : t(lang, "needPlayers", { n: min })}</p>}
              <Btn disabled={!readyLocal} onClick={startLocal}>{t(lang, "startGame")}</Btn>
            </section>
          ) : mode === "friends" ? (
            <FriendsPage lang={lang} account={account} look={mine} onDress={() => setDressing("me")} onPlay={playWith} onJoin={joinFriend} onSignIn={signIn} />
          ) : (
            <section className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none]">
              <div className="my-auto flex flex-col gap-3 py-2">
              {snap?.status === "error" && <p className="text-center text-sm text-danger">{errText(lang, snap.error)}</p>}
              {snap?.error === "media" && <p className="text-center text-sm text-danger">{t(lang, "mediaDenied")}</p>}
              <label className="sr-only" htmlFor="name">{t(lang, "yourName")}</label>
              <div className="flex gap-2">
                <button type="button" aria-label={t(lang, "character")} onClick={() => setDressing("me")} className="look-button relative grid h-16 w-14 shrink-0 place-items-center rounded-card border border-line bg-surface">
                  <Hoodie color={hoodOf(mine.hood ?? "cyan").hex} eye={hoodOf(mine.hood ?? "cyan").eye} outfit={mine.outfit} className="h-14" />
                  <span className="absolute -end-1.5 -top-1.5 grid size-6 place-items-center rounded-full border border-line bg-bg text-primary"><Shirt className="size-3" /></span>
                </button>
                <input id="name" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder={t(lang, "yourName")} className="min-h-11 min-w-0 flex-1 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary" />
              </div>
              {settings}
              <Btn onClick={() => { const n = remember(name); online.create(n || (lang === "ar" ? "المضيف" : lang === "ur" ? "ہوسٹ" : "Host")); }}>{snap?.status === "connecting" ? t(lang, "connecting") : t(lang, "createRoom")}</Btn>
              <p className="text-center text-sm text-muted">{t(lang, "or")}</p>
              <label className="sr-only" htmlFor="code">{t(lang, "roomCode")}</label>
              <input id="code" value={code} maxLength={4} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); online.join(remember(name) || (lang === "ar" ? "لاعب" : lang === "ur" ? "کھلاڑی" : "Player"), code); } }} placeholder={t(lang, "roomCode")} autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" className="min-h-11 rounded-card border border-line bg-bg px-3 text-center text-base tracking-[0.3em] outline-none focus:border-primary" />
              <Btn tone="surface" onClick={() => online.join(remember(name) || (lang === "ar" ? "لاعب" : lang === "ur" ? "کھلاڑی" : "Player"), code)}>{t(lang, "joinRoom")}</Btn>
              </div>
            </section>
          )}

          <div hidden={mode === "friends"} className={mode === "friends" ? undefined : "flex shrink-0 flex-col gap-2 pt-2"}>
            {mode === "online" ? <AgreeLine lang={lang} text="agreePlay" /> : null}
            <Btn tone="ghost" onClick={() => setRulesOpen(true)}><span className="inline-flex items-center gap-2"><BookOpen className="size-4" />{t(lang, "howToPlay")}</span></Btn>
            {!installed && <div className={mode === "online" ? "grid [@media(max-height:700px)]:hidden" : "grid"}><Btn tone="ghost" onClick={() => setGuide("steps")}><span className="inline-flex items-center gap-2"><Share className="size-4" />{t(lang, "addHome")}</span></Btn></div>}
          </div>
        </div>
      )}

      {local && <LocalScreen lang={lang} round={local} setRound={setLocal} left={left} seconds={seconds} onHome={() => setLocal(null)} />}

      {snap && snap.status !== "error" && (
        <OnlineScreen
          lang={lang}
          snap={withoutBlocked(snap, blocked, t(lang, "blockedPlayer"))}
          muted={muted}
          onAbout={setAbout}
          onDress={() => setDressing("me")}
          left={left}
          hideRole={hideRole}
          picks={livePicks}
          setPicks={setPicks}
          copied={copied}
          canStart={snap.seats.length >= onlineMin && Object.keys(map).length > 0}
          need={onlineMin}
          settings={settings}
          onCopy={() => void copyCode()}
          invited={invited.length}
          onInvite={() => setInviteOpen(true)}
          onLeave={online.leave}
          onMic={() => online.mic(!snap.micOn)}
          onCam={() => online.cam(!snap.camOn)}
          onStart={() => { online.start({ k, discussMs: seconds * 1000, categories: freshWords(map) }); }}
          onReady={online.ready}
          onForce={online.forceDiscuss}
          onBegin={online.beginTalk}
          onSkip={online.skip}
          onVote={() => online.vote(livePicks)}
          onAgain={online.again}
          onHide={() => setHideRole((v) => !v)}
        />
      )}

      {about && snap?.status === "in-room" && snap.seats.some((seat) => seat.id === about) && (
        <PlayerSheet
          lang={lang}
          name={snap.seats.find((seat) => seat.id === about)?.name ?? ""}
          room={snap.code}
          muted={muted.includes(about)}
          blocked={blocked.includes(about)}
          onMute={() => setMuted(flipIn(about))}
          onBlock={() => setBlocked(flipIn(about))}
          onKick={snap.isHost ? () => { online.kick(about); setAbout(null); } : undefined}
          onClose={() => setAbout(null)}
        />
      )}

      {dressing && dressed && (
        <CharacterSheet
          lang={lang}
          name={dressing === "me" ? "" : dressing.name}
          look={dressed.look}
          hood={dressed.hood}
          taken={dressed.taken}
          onChange={(look) => (dressing === "me" ? dressMe(look) : dressPlayer(dressing.name, look))}
          onClose={() => setDressing(null)}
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
      {showGuide && (
        <HomeGuide
          lang={lang}
          steps={showGuide === "steps"}
          signedIn={account.status !== "out"}
          onAdd={canPrompt ? () => void addHome() : undefined}
          onSignIn={() => { closeGuide(showGuide); signIn(); }}
          onClose={() => closeGuide(showGuide)}
        />
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
          <div className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
            <h2 className="mb-4 text-xl font-bold text-primary">{t(lang, "settings")}</h2>
            <div className="mb-4 flex gap-2">
              {(["en", "ur", "ar"] as const).map((item) => {
                const locked = !!local || (snap?.status === "in-room" && snap.phase !== "lobby");
                return (
                  <button key={item} type="button" disabled={locked} onClick={() => changeLang(item)} className={`min-h-11 flex-1 rounded-card border px-2 text-sm disabled:opacity-45 ${lang === item ? "border-primary bg-primary text-bg" : "border-line text-muted"}`}>
                    {item === "en" ? "EN" : item === "ur" ? "اردو" : "عربي"}
                  </button>
                );
              })}
            </div>
            <button type="button" className="mb-4 flex min-h-11 w-full items-center justify-between rounded-card border border-line px-3 text-sm" onClick={() => { const next = !dim; setDim(next); localStorage.setItem("imposterDim", next ? "1" : "0"); }}>
              <span>{t(lang, "darkMode")}</span>
              {dim ? <Moon className="size-4 text-primary" /> : <Sun className="size-4 text-muted" />}
            </button>
            <div className="mb-4 text-sm">
              <button type="button" role="switch" aria-checked={musicVol > 0} className="flex min-h-11 w-full items-center justify-between gap-3 text-start" onClick={() => { flip("imposterMusicVol", musicVol, 0.35, changeMusic); }}>
                <span className="flex items-center gap-2 font-semibold">{musicVol > 0 ? <Music className="size-4 text-primary" /> : <Music className="size-4 text-muted" />}{t(lang, "musicVolume")}</span>
                <span className="switch" aria-hidden />
              </button>
              {musicVol > 0 ? <input type="range" aria-label={t(lang, "musicVolume")} min={0} max={100} value={Math.round(musicVol * 100)} onChange={(e) => changeMusic(Number(e.target.value) / 100)} className="mt-1 w-full accent-[var(--color-primary)]" /> : null}
            </div>
            <div className="mb-4 text-sm">
              <button type="button" role="switch" aria-checked={effectsVol > 0} className="flex min-h-11 w-full items-center justify-between gap-3 text-start" onClick={() => { flip("imposterEffectsVol", effectsVol, 1, changeEffects); if (effectsVol === 0) play("ding"); }}>
                <span className="flex items-center gap-2 font-semibold">{effectsVol > 0 ? <Volume2 className="size-4 text-primary" /> : <VolumeX className="size-4 text-muted" />}{t(lang, "effectsVolume")}</span>
                <span className="switch" aria-hidden />
              </button>
              {effectsVol > 0 ? <input type="range" aria-label={t(lang, "effectsVolume")} min={0} max={100} value={Math.round(effectsVol * 100)} onChange={(e) => changeEffects(Number(e.target.value) / 100)} onPointerUp={() => play("ding")} className="mt-1 w-full accent-[var(--color-primary)]" /> : null}
            </div>
            {voiceWorks && (
              <label className="mb-4 block text-sm">
                <span className="mb-2 flex justify-between"><span>{t(lang, "playerVolume")}</span><span className="text-muted">{Math.round(voiceVol * 100)}</span></span>
                <input type="range" min={0} max={100} value={Math.round(voiceVol * 100)} onChange={(e) => changeVoice(Number(e.target.value) / 100)} className="w-full accent-[var(--color-primary)]" />
              </label>
            )}
            <Btn onClick={() => setSettingsOpen(false)}>{t(lang, "gotIt")}</Btn>
            <div className="mt-4"><LegalLinks lang={lang} /></div>
          </div>
        </div>
      )}

      {atHome && account.status === "ready" && !showGuide && mode !== "friends" && !dressing && !rulesOpen && !settingsOpen && !catOpen && <FriendNews lang={lang} account={account} onJoin={joinFriend} />}

      {inviteOpen && roomCode && (
        <InviteSheet
          lang={lang}
          account={account}
          code={roomCode}
          invited={invited}
          onSent={(handles) => { setInvited((list) => [...new Set([...list, ...handles])]); setInviteOpen(false); }}
          onClose={() => setInviteOpen(false)}
        />
      )}

      {!splash && (
        <button type="button" aria-label={t(lang, "settings")} className="fixed top-[calc(max(0.75rem,env(safe-area-inset-top))+0.35rem)] end-4 z-30 grid size-11 place-items-center rounded-full border border-line bg-bg text-primary" onClick={() => setSettingsOpen(true)}>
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

function GhostCall({ lang, name, hood, outfit, children }: { lang: Lang; name: string; hood: HoodId; outfit: OutfitId; children?: ReactNode }) {
  const paint = hoodOf(hood);
  useEffect(() => play("pick"), []);
  return (
    <section className="pick-screen">
      <span className="reveal-flash pick-flash" />
      <span className="reveal-ring pick-ring" />
      <span className="reveal-ring reveal-ring-2 pick-ring" />
      {SPARKS.map(([x, y, color], index) => (
        <span key={index} className="reveal-spark" style={{ ["--x" as string]: x, ["--y" as string]: y, background: color, animationDelay: `${index * 25}ms` }} />
      ))}
      <span className="splash-smoke" aria-hidden>
        <img src={SMOKE_A} alt="" className="smoke-side smoke-left" />
        <img src={SMOKE_A} alt="" className="smoke-side smoke-right" />
      </span>
      <span className="float-face">
        <Ghost className="pick-ghost" />
      </span>
      <p className={`pick-kicker ${lang === "en" ? "pick-kicker-en uppercase" : ""}`}>{t(lang, "ghostPicks")}</p>
      <Hoodie color={paint.hex} eye={paint.eye} outfit={outfit} className="pick-hood" />
      <p className="pick-name" dir="auto">{name}</p>
      <p className={`pick-label ${lang === "en" ? "pick-label-en uppercase" : ""}`}>{t(lang, "speaksFirst")}</p>
      {children ? <div className="relative z-10 mt-3 w-full max-w-xs">{children}</div> : null}
    </section>
  );
}

function seatHoods(snap: RoomSnap) {
  return assignHoods(snap.seats.map((seat) => ({ key: seat.id, name: seat.name, want: seat.want })), snap.phase !== "lobby");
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
  const crew = round.players[round.index];
  const name = crew?.name ?? "";
  const imp = round.imposters.includes(name);
  const speaker = round.players.find((player) => player.name === round.first);
  const speakerPaint = speaker ? hoodOf(speaker.hood) : null;
  const patch = (next: Partial<LocalRound>) => setRound({ ...round, ...next });

  useEffect(() => {
    if (round.step !== "ride") return;
    const id = setTimeout(() => {
      setRound((cur) => (cur && cur.step === "ride" ? { ...cur, step: "pass" } : cur));
    }, 3000);
    return () => clearTimeout(id);
  }, [round.step, setRound]);

  if (round.step === "pass" || round.step === "seen" || round.step === "ride") {
    return (
      <Elevator
        lang={lang}
        players={round.players}
        seen={round.seen}
        phase={round.step}
        active={name}
        imposter={imp}
        word={round.word}
        category={round.category}
        onPick={(picked) => patch({ step: "seen", index: round.players.findIndex((player) => player.name === picked) })}
        onHide={() => {
          const seen = round.seen.includes(name) ? round.seen : [...round.seen, name];
          patch(seen.length === round.players.length ? { step: "cover", seen } : { step: "ride", seen });
        }}
      />
    );
  }

  if (round.step === "cover") {
    return (
      <section key="cover" className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-5xl font-extrabold text-primary">{t(lang, "wordHidden")}</p>
        <p className="max-w-xs text-sm text-muted">{t(lang, "tableHint")}</p>
        <Btn onClick={() => {
          const first = round.players[Math.floor(Math.random() * round.players.length)]?.name ?? "";
          patch({ step: "table", first });
        }}>{t(lang, "startGame")}</Btn>
      </section>
    );
  }

  if (round.step === "table") {
    return (
      <GhostCall lang={lang} name={round.first} hood={speaker?.hood ?? "cyan"} outfit={speaker?.outfit ?? "hoodie"}>
        <Btn onClick={() => patch({ step: "ready" })}>{t(lang, "next")}</Btn>
      </GhostCall>
    );
  }

  if (round.step === "ready") {
    return (
      <section key="ready" className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        {speakerPaint ? <Hoodie color={speakerPaint.hex} eye={speakerPaint.eye} outfit={speaker?.outfit} className="h-40" /> : null}
        <p dir="auto" className="text-4xl font-extrabold">{round.first}</p>
        <p className="text-sm text-muted">{t(lang, "speaksFirst")}</p>
        <Btn onClick={() => patch({ step: "discuss", endsAt: Date.now() + seconds * 1000 })}>{t(lang, "startDiscuss")}</Btn>
      </section>
    );
  }

  if (round.step === "discuss") {
    return (
      <section key="discuss" className="stage-in flex min-h-0 flex-1 flex-col items-center gap-2 text-center">
        <h2 className="shrink-0 text-2xl font-bold text-primary">{t(lang, "discussion")}</h2>
        <GhostCircle players={round.players} first={round.first} left={left} total={seconds * 1000} label={clock(left)} />
        <p className="relative shrink-0 text-sm text-muted">
          <span dir="auto" className="font-bold text-fg">{round.first}</span> · {t(lang, "speaksFirst")}
        </p>
        <div className="relative w-full shrink-0"><Btn onClick={() => patch({ step: "verdict", endsAt: null })}>{t(lang, "revealNow")}</Btn></div>
      </section>
    );
  }

  if (round.step === "verdict") {
    return (
      <section key="verdict" className="stage-in flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="text-4xl font-extrabold">{t(lang, "whoWon")}</p>
        <Btn onClick={() => patch({ step: "reveal", crewWon: true })}>{t(lang, "crewWins")}</Btn>
        <Btn tone="danger" onClick={() => patch({ step: "reveal", crewWon: false })}>{t(lang, "imposterWins")}</Btn>
      </section>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <RevealLift
        title={round.crewWon ? t(lang, "crewWins") : t(lang, "imposterWins")}
        players={round.players}
        imposters={round.imposters}
        crewWins={round.crewWon === true}
        word={round.word}
        category={round.category}
        wordLabel={t(lang, "theWord")}
        mark={t(lang, "imposter")}
      >
        <Btn onClick={onHome}>{t(lang, "playAgain")}</Btn>
      </RevealLift>
    </div>
  );
}

function OnlineScreen(props: {
  lang: Lang;
  snap: RoomSnap;
  left: number;
  hideRole: boolean;
  muted: string[];
  onAbout: (id: string) => void;
  picks: string[];
  setPicks: (next: string[]) => void;
  copied: boolean;
  canStart: boolean;
  need: number;
  settings: ReactNode;
  onDress: () => void;
  onCopy: () => void;
  invited: number;
  onInvite: () => void;
  onLeave: () => void;
  onMic: () => void;
  onCam: () => void;
  onStart: () => void;
  onReady: () => void;
  onForce: () => void;
  onBegin: () => void;
  onSkip: () => void;
  onVote: () => void;
  onAgain: () => void;
  onHide: () => void;
}) {
  const { lang, snap } = props;
  const me = snap.seats.find((s) => s.id === snap.selfId);
  const faces = assignPortraits(snap.seats.map((seat) => ({ key: seat.id, name: seat.name })));
  const hoods = seatHoods(snap);
  const roleReady = snap.role?.kind === "imposter" || !!snap.role?.word;
  const iAmReady = !!me?.ready;
  const firstSeat = snap.seats.find((seat) => seat.id === snap.firstId);
  const tight = snap.phase === "roles" || snap.phase === "results" || snap.phase === "vote";
  const pack = snap.phase === "vote" || snap.phase === "results";
  const myFloor = Math.max(1, snap.seats.findIndex((seat) => seat.id === snap.selfId) + 1);

  return (
    <section className={`flex min-h-0 flex-1 flex-col ${tight ? "gap-1 overflow-hidden" : "gap-2 overflow-y-auto [scrollbar-width:none] [&>*]:shrink-0"}`}>
      <div className="flex shrink-0 items-center justify-between gap-2 pe-12">
        <div className="min-w-0">
          <p className="text-xs leading-tight text-muted">{t(lang, "roomCode")}</p>
          <p dir="ltr" className={`truncate font-extrabold tracking-[0.18em] text-primary ${tight ? "text-xl" : "text-2xl"}`}>{snap.code || "····"}</p>
        </div>
        <button type="button" aria-label={props.copied ? t(lang, "copied") : t(lang, "copy")} onClick={props.onCopy} className="grid size-11 shrink-0 place-items-center rounded-card border border-line text-primary">
          {props.copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      </div>

      {snap.status === "connecting" && <p className="text-center text-muted">{snap.code ? t(lang, "reconnecting") : t(lang, "connecting")}</p>}
      {snap.banner === "left" && <p className="text-center text-sm text-danger">{t(lang, "someoneLeft")}</p>}
      {snap.error === "media" && <p className="text-center text-sm text-danger">{t(lang, "mediaDenied")}</p>}

      <div
        className={`shrink-0 ${pack ? "grid gap-1" : tight || snap.seats.length >= 7 ? "grid grid-cols-4 gap-1" : snap.seats.length < 2 ? "mx-auto w-full max-w-56" : snap.seats.length >= 5 ? "grid grid-cols-3 gap-2" : `grid grid-cols-2 gap-2 ${snap.seats.length >= 3 ? "[@media(max-height:700px)]:grid-cols-3" : ""}`}`}
        style={pack ? { gridTemplateColumns: `repeat(${Math.max(snap.seats.length, 1)}, minmax(0, 1fr))` } : undefined}
      >
        {snap.seats.map((seat, index) => (
          <Tile key={seat.id} seat={seat} self={seat.id === snap.selfId} youLabel={t(lang, "you")} hood={hoods.get(seat.id) ?? "cyan"} delay={index} compact={tight || snap.seats.length >= 7} dressLabel={t(lang, "character")} onDress={seat.id === snap.selfId && snap.phase === "lobby" && snap.status === "in-room" ? props.onDress : undefined} quiet={props.muted.includes(seat.id)} aboutLabel={`${t(lang, "aboutPlayer")}: ${seat.name}`} aboutIcon={!pack} onAbout={seat.id === snap.selfId ? undefined : () => props.onAbout(seat.id)} />
        ))}
      </div>

      <div className="grid shrink-0 grid-cols-3 gap-1">
        <button type="button" onClick={props.onMic} className={`flex h-10 min-h-0 items-center justify-center gap-1 overflow-hidden rounded-card px-1 text-center text-[11px] font-semibold leading-tight ${snap.micOn ? "bg-primary text-bg" : "border border-line text-muted"}`}>
          {snap.micOn ? <Mic className="size-4 shrink-0" /> : <MicOff className="size-4 shrink-0" />}
          <span className="truncate">{snap.micOn ? t(lang, "micOn") : t(lang, "micOff")}</span>
        </button>
        <button type="button" onClick={props.onCam} className={`flex h-10 min-h-0 items-center justify-center gap-1 overflow-hidden rounded-card px-1 text-center text-[11px] font-semibold leading-tight ${snap.camOn ? "bg-primary text-bg" : "border border-line text-muted"}`}>
          {snap.camOn ? <Video className="size-4 shrink-0" /> : <VideoOff className="size-4 shrink-0" />}
          <span className="truncate">{snap.camOn ? t(lang, "camOn") : t(lang, "camOff")}</span>
        </button>
        <button type="button" onClick={props.onLeave} className="flex h-10 min-h-0 items-center justify-center gap-1 overflow-hidden rounded-card border border-line px-1 text-center text-[11px] leading-tight text-fg">
          <LogOut className="size-4 shrink-0" />
          <span className="truncate">{t(lang, "leave")}</span>
        </button>
      </div>

      {snap.status === "in-room" && snap.phase === "lobby" && (
        <button type="button" onClick={props.onInvite} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-card border border-primary px-4 text-sm font-semibold text-primary active:scale-95">
          <UserPlus className="size-4" />{t(lang, "inviteFriends")}{props.invited > 0 ? <span className="text-good">· {t(lang, "invitedCount", { n: props.invited })}</span> : null}
        </button>
      )}

      {snap.status === "in-room" && snap.phase === "lobby" && snap.isHost && (
        <>
          {props.settings}
          {!props.canStart && <p className="text-center text-sm text-muted">{t(lang, "needPlayers", { n: props.need })}</p>}
          <Btn disabled={!props.canStart} onClick={props.onStart}>{t(lang, "startGame")}</Btn>
        </>
      )}
      {snap.status === "in-room" && snap.phase === "lobby" && !snap.isHost && <p className="text-center text-muted">{t(lang, "waiting")}</p>}
      {snap.status === "in-room" && snap.phase === "lobby" && !snap.isHost && <p className="text-center text-sm text-muted">{t(lang, "hostPicks")}</p>}

      {snap.phase === "roles" && snap.role && (
        <div className="flex min-h-0 flex-1 flex-col">
          <RoleLift
            lang={lang}
            floor={myFloor}
            name={me?.id === snap.selfId ? t(lang, "you") : me?.name ?? ""}
            hood={hoods.get(snap.selfId) ?? "cyan"}
            outfit={me?.outfit ?? "hoodie"}
            imposter={snap.role.kind === "imposter"}
            word={snap.role.word}
            category={snap.role.category}
          />
          <p className="mt-2 shrink-0 text-center text-sm text-muted">{snap.seats.filter((s) => s.ready).length}/{snap.seats.length} {t(lang, "ready")}</p>
          <Btn disabled={!roleReady || iAmReady} onClick={props.onReady}>{iAmReady ? t(lang, "readyBang") : t(lang, "ready")}</Btn>
          {snap.isHost && <button type="button" onClick={props.onForce} className="mt-1 text-sm text-muted">{t(lang, "forceDiscuss")}</button>}
        </div>
      )}

      {snap.phase === "discuss" && !snap.discussEndsAt && firstSeat && (
        <div className="flex min-h-fit flex-1 flex-col items-center justify-center gap-3 text-center [@media(max-height:700px)]:gap-1">
          <div className="flex items-end justify-center" dir="ltr">
            <Hoodie color={hoodOf(hoods.get(firstSeat.id) ?? "cyan").hex} eye={hoodOf(hoods.get(firstSeat.id) ?? "cyan").eye} outfit={firstSeat.outfit} className="h-28 [@media(max-height:820px)]:h-24 [@media(max-height:700px)]:h-14" />
            <Ghost className="-ml-2 mb-4 h-28 [@media(max-height:820px)]:h-24 [@media(max-height:700px)]:mb-2 [@media(max-height:700px)]:h-14" />
          </div>
          <p dir="auto" className="text-4xl font-extrabold">{firstSeat.id === snap.selfId ? t(lang, "you") : firstSeat.name}</p>
          <p className="text-sm text-muted">{t(lang, "speaksFirst")}</p>
          {snap.isHost ? <Btn onClick={props.onBegin}>{t(lang, "startDiscuss")}</Btn> : <p className="text-muted">{t(lang, "waiting")}</p>}
        </div>
      )}

      {snap.phase === "discuss" && snap.discussEndsAt && (
        <div key="discuss" className="stage-in flex min-h-fit flex-1 flex-col items-center justify-center text-center">
          {firstSeat && (
            <p className="mb-2 flex items-center justify-center gap-2 text-sm">
              <Ghost className="h-10 w-7" />
              <Hoodie color={hoodOf(hoods.get(firstSeat.id) ?? "cyan").hex} eye={hoodOf(hoods.get(firstSeat.id) ?? "cyan").eye} outfit={firstSeat.outfit} className="h-10 w-7" />
              <span className="font-bold">{firstSeat.id === snap.selfId ? t(lang, "you") : firstSeat.name}</span>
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
        <div key="vote" className="stage-in flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
          <h2 className="shrink-0 truncate text-center text-base font-bold leading-tight text-primary">{t(lang, "who")}</h2>
          <p className="shrink-0 text-center text-xs leading-tight text-muted">{t(lang, "voteNeed", { n: snap.k })}</p>
          <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-hidden">
            {snap.seats.map((seat) => {
              const self = seat.id === snap.selfId;
              const on = props.picks.includes(seat.id);
              return (
                <button key={seat.id} type="button" disabled={self} onClick={() => props.setPicks(on ? props.picks.filter((id) => id !== seat.id) : props.picks.length >= snap.k ? props.picks : [...props.picks, seat.id])} className={`flex min-h-0 flex-1 items-center gap-2 overflow-hidden rounded-card border px-2 leading-tight [container-type:size] ${on ? "border-primary bg-primary text-bg" : "border-line bg-surface text-fg"} disabled:opacity-40`}>
                  <Hoodie color={hoodOf(hoods.get(seat.id) ?? "cyan").hex} eye={hoodOf(hoods.get(seat.id) ?? "cyan").eye} outfit={seat.outfit} className="h-[min(88cqh,4.5rem)] shrink-0" />
                  <span dir="auto" className="truncate">{self ? t(lang, "you") : seat.name}</span>
                </button>
              );
            })}
          </div>
          <Btn compact disabled={props.picks.length !== snap.k} onClick={props.onVote}>{t(lang, "vote")}</Btn>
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
          players={snap.seats.map((seat) => ({ id: seat.id, name: seat.name, hood: hoods.get(seat.id) ?? "cyan", outfit: seat.outfit }))}
          imposters={snap.results.imposters.map((imposter) => imposter.id)}
          rows={snap.results.tally}
          accused={snap.results.accused}
          faces={faces}
          compact
          onAgain={snap.isHost ? props.onAgain : undefined}
        />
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
  players,
  imposters,
  rows,
  accused,
  faces,
  compact = false,
  onAgain,
}: {
  lang: Lang;
  crewWins: boolean;
  inconclusive: boolean;
  word: string | null;
  category: string;
  players: { name: string; hood: HoodId; outfit: OutfitId; id?: string }[];
  imposters: string[];
  rows: { id: string; name: string; votes: number }[];
  accused: string[];
  faces: Map<string, string>;
  compact?: boolean;
  onAgain?: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <RevealLift
        title={crewWins ? t(lang, "crewWins") : t(lang, "imposterWins")}
        players={players}
        imposters={imposters}
        crewWins={crewWins}
        word={word ?? "—"}
        category={category}
        wordLabel={t(lang, "theWord")}
        mark={t(lang, "imposter")}
        compact={compact}
      >
        {inconclusive && <p className="mb-2 text-center text-sm text-muted">{t(lang, "inconclusive")}</p>}
        {!compact && rows.length > 0 && <TallyList rows={rows} accused={accused} faces={faces} />}
        {onAgain && <Btn onClick={onAgain}>{t(lang, "playAgain")}</Btn>}
      </RevealLift>
    </div>
  );
}
