import type { CallOption, DataConnection, MediaConnection, Peer } from "peerjs";
import { setMicLive } from "./ambience";
import { assignHoods, hoodFrom, outfitFrom, type HoodId, type Look, type OutfitId } from "./hoodies";
import { shuffle, tallyVotes } from "./rules";
import { MAX_PLAYERS, mediaBudget, shouldOffer } from "./mesh";
import { cleanWords } from "./words";

const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

export type Phase = "lobby" | "roles" | "discuss" | "vote" | "results";
export type RoomError = "room" | "join" | "media" | "host" | "full" | "busy" | "left" | "out" | null;

export type Seat = {
  id: string;
  name: string;
  outfit: OutfitId;
  /** The color they asked for, if any. */
  want?: HoodId;
  ready: boolean;
  cam: boolean;
  mic: boolean;
  stream: MediaStream | null;
};

export type RoleView = { kind: "imposter" | "crew"; category: string; word: string | null };

export type ResultView = {
  crewWins: boolean;
  inconclusive: boolean;
  imposters: { id: string; name: string }[];
  tally: { id: string; name: string; votes: number }[];
  accused: string[];
  word: string | null;
  category: string;
};

export type RoomSnap = {
  status: "connecting" | "in-room" | "error";
  error: RoomError;
  code: string;
  selfId: string;
  isHost: boolean;
  seats: Seat[];
  phase: Phase;
  role: RoleView | null;
  discussEndsAt: number | null;
  firstId: string | null;
  myVote: string[] | null;
  votesIn: number;
  voters: number;
  results: ResultView | null;
  camOn: boolean;
  micOn: boolean;
  k: number;
  banner: "left" | null;
};

export type StartOpts = { k: 1 | 2; discussMs: number; categories: Record<string, string[]> };

type Person = { id: string; name: string; look: Look };

/* Phones on an older version leave the look out, and skip the messages they do not know. */
type Wire =
  | { t: "hello"; name: string; look: Look; phone?: string }
  | { t: "look"; look: Look }
  | { t: "roster"; players: Person[] }
  | { t: "role"; kind: "imposter" | "crew"; category: string; k: 1 | 2; round?: number; again?: boolean }
  | { t: "need-word" }
  | { t: "share-word"; id: string }
  | { t: "bye" }
  | { t: "deal"; category: string; words: string[]; crewIds: string[] }
  | { t: "secret"; word: string }
  | { t: "ready" }
  | { t: "ready-set"; ids: string[] }
  | { t: "phase"; phase: "discuss" | "vote" | "lobby"; remainingMs?: number; notice?: "left"; firstId?: string; picks?: string[] }
  | { t: "vote"; picks: string[] }
  | { t: "progress"; votesIn: number; voters: number }
  | {
      t: "results";
      crewWins: boolean;
      inconclusive: boolean;
      imposters: { id: string; name: string }[];
      tally: { id: string; name: string; votes: number }[];
      accused: string[];
      category: string;
    }
  | { t: "request-reveal" }
  | { t: "reveal-word"; word: string }
  | { t: "media"; id: string; cam: boolean; mic: boolean }
  | { t: "full" }
  /** The host took you out of the room. */
  | { t: "out" }
  | { t: "busy" };

export function cleanName(raw: string): string {
  return raw.replace(/[<>\u0000-\u001F]/g, "").trim().slice(0, 20);
}

const PHONE_KEY = "imposterPhone";

/** A random number this phone gives itself. Only the host gets it, so that someone they removed stays out. */
function phoneMark(): string {
  try {
    const saved = localStorage.getItem(PHONE_KEY);
    if (saved) return saved;
    const made = [...crypto.getRandomValues(new Uint8Array(8))].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(PHONE_KEY, made);
    return made;
  } catch {
    return "";
  }
}

export function roomCodeFrom(raw: string): string {
  const text = raw.trim();
  const fromQuery = text.match(/[?&]room=([a-z0-9]+)/i)?.[1];
  const source = fromQuery ?? text;
  return source.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 4);
}

function makeCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let s = "";
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length]!;
  return s;
}

function rec(raw: unknown): Record<string, unknown> | null {
  return raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
}

function strs(v: unknown): string[] | null {
  return Array.isArray(v) && v.every((x) => typeof x === "string") ? v : null;
}

function lookOf(v: unknown): Look {
  const row = rec(v);
  return { outfit: outfitFrom(row?.outfit), hood: hoodFrom(row?.hood) };
}

function roster(v: unknown): Person[] | null {
  const list = people(v);
  return list && list.map((row, index) => ({ ...row, look: lookOf(rec((v as unknown[])[index])?.look) }));
}

function people(v: unknown): { id: string; name: string }[] | null {
  if (!Array.isArray(v)) return null;
  const out: { id: string; name: string }[] = [];
  for (const item of v) {
    const row = rec(item);
    if (!row || typeof row.id !== "string" || typeof row.name !== "string") return null;
    out.push({ id: row.id, name: cleanWords(cleanName(row.name)) || "Player" });
  }
  return out;
}

function parseWire(raw: unknown): Wire | null {
  const m = rec(raw);
  if (!m || typeof m.t !== "string") return null;
  switch (m.t) {
    case "hello":
      return typeof m.name === "string" ? { t: "hello", name: cleanWords(cleanName(m.name)) || "Player", look: lookOf(m.look), phone: typeof m.phone === "string" ? m.phone.slice(0, 32) : undefined } : null;
    case "look":
      return { t: "look", look: lookOf(m.look) };
    case "roster": {
      const players = roster(m.players);
      return players ? { t: "roster", players } : null;
    }
    case "role":
      if ((m.kind !== "imposter" && m.kind !== "crew") || typeof m.category !== "string" || typeof m.k !== "number") return null;
      return {
        t: "role",
        kind: m.kind,
        category: m.category,
        k: m.k === 2 ? 2 : 1,
        round: typeof m.round === "number" ? m.round : undefined,
        again: m.again === true,
      };
    case "need-word":
      return { t: "need-word" };
    case "share-word":
      return typeof m.id === "string" && m.id ? { t: "share-word", id: m.id } : null;
    case "bye":
      return { t: "bye" };
    case "deal": {
      const words = strs(m.words);
      const crewIds = strs(m.crewIds);
      if (typeof m.category !== "string" || !words?.length || !crewIds) return null;
      return { t: "deal", category: m.category, words, crewIds };
    }
    case "secret":
      return typeof m.word === "string" && m.word ? { t: "secret", word: m.word } : null;
    case "ready":
      return { t: "ready" };
    case "ready-set": {
      const ids = strs(m.ids);
      return ids ? { t: "ready-set", ids } : null;
    }
    case "phase":
      if (m.phase !== "discuss" && m.phase !== "vote" && m.phase !== "lobby") return null;
      return {
        t: "phase",
        phase: m.phase,
        remainingMs: typeof m.remainingMs === "number" ? m.remainingMs : undefined,
        notice: m.notice === "left" ? "left" : undefined,
        firstId: typeof m.firstId === "string" ? m.firstId : undefined,
        picks: strs(m.picks) ?? undefined,
      };
    case "vote": {
      const picks = strs(m.picks);
      return picks ? { t: "vote", picks } : null;
    }
    case "progress":
      if (typeof m.votesIn !== "number" || typeof m.voters !== "number") return null;
      return { t: "progress", votesIn: m.votesIn, voters: m.voters };
    case "results": {
      const imposters = people(m.imposters);
      const accused = strs(m.accused);
      if (!imposters || !accused || typeof m.crewWins !== "boolean" || typeof m.inconclusive !== "boolean" || typeof m.category !== "string" || !Array.isArray(m.tally)) return null;
      const tally: { id: string; name: string; votes: number }[] = [];
      for (const item of m.tally) {
        const row = rec(item);
        if (!row || typeof row.id !== "string" || typeof row.name !== "string" || typeof row.votes !== "number") return null;
        tally.push({ id: row.id, name: cleanWords(cleanName(row.name)), votes: row.votes });
      }
      return { t: "results", crewWins: m.crewWins, inconclusive: m.inconclusive, imposters, tally, accused, category: m.category };
    }
    case "request-reveal":
      return { t: "request-reveal" };
    case "reveal-word":
      return typeof m.word === "string" && m.word ? { t: "reveal-word", word: m.word } : null;
    case "media":
      if (typeof m.id !== "string" || typeof m.cam !== "boolean" || typeof m.mic !== "boolean") return null;
      return { t: "media", id: m.id, cam: m.cam, mic: m.mic };
    case "full":
      return { t: "full" };
    case "out":
      return { t: "out" };
    case "busy":
      return { t: "busy" };
    default:
      return null;
  }
}

type PeerCtor = typeof import("peerjs").Peer;

async function loadPeer(): Promise<PeerCtor> {
  const mod = await import("peerjs");
  return mod.Peer;
}

const BROKERS = ["1.peerjs.com", "0.peerjs.com"];

/** How long guests keep looking for a host who vanished without saying goodbye. */
const HOST_PATIENCE_MS = 60_000;
const HOST_REDIAL_MS = 8_000;
const LOST_LINK_MS = 8_000;
const CALL_ANSWER_MS = 8_000;
const CALL_RETRY_MS = 1_500;

/** Always negotiate both directions, so whoever answers can send a camera the caller does not have. */
const CALL_OPTIONS = { constraints: { offerToReceiveAudio: true, offerToReceiveVideo: true } };

function peerOpts(host: string) {
  return {
    host,
    port: 443,
    path: "/",
    secure: true,
    debug: 0 as const,
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" },
        { urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp" },
      ],
    },
  };
}

export class OnlineRoom {
  private listeners = new Set<(s: RoomSnap) => void>();
  private peer: Peer | null = null;
  private hostConn: DataConnection | null = null;
  private conns = new Map<string, DataConnection>();
  private extra = new Map<string, DataConnection>();
  private links = new Map<string, MediaConnection>();
  private outgoing = new WeakSet<MediaConnection>();
  /** The last call each player sent us. Our next call names it, so they know we did not miss it. */
  private lastCall = new Map<string, string>();
  private look: Look = { outfit: "hoodie" };
  private roster: Person[] = [];
  /** Host only: the phone each guest plays on, and the guests and phones that were removed. */
  private phones = new Map<string, string>();
  private barred = new Set<string>();
  private flags = new Map<string, { cam: boolean; mic: boolean }>();
  private remotes = new Map<string, MediaStream>();
  private readyIds = new Set<string>();
  private votes = new Map<string, string[]>();
  private stream: MediaStream | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private joinTimer: ReturnType<typeof setTimeout> | null = null;
  private connectTimer: ReturnType<typeof setTimeout> | null = null;
  private hostGoneTimer: ReturnType<typeof setTimeout> | null = null;
  private hostGoneAt: number | null = null;
  private brokersTried = 1;
  private pendingDrops = new Map<string, ReturnType<typeof setTimeout>>();
  private closed = false;
  private opened = false;
  private recovering = false;
  private keepCode = false;
  private watching = false;
  private broker = 0;
  private attempt = 0;
  private name = "Player";
  private hostId = "";
  private status: RoomSnap["status"] = "connecting";
  private error: RoomError = null;
  private code = "";
  private selfId = "";
  private isHost = false;
  private phase: Phase = "lobby";
  private role: RoleView | null = null;
  private discussEndsAt: number | null = null;
  private firstId: string | null = null;
  private discussMs = 120_000;
  private myVote: string[] | null = null;
  private results: ResultView | null = null;
  private camOn = false;
  private micOn = false;
  private fitted = 0;
  private mediaGen = 0;
  private k: 1 | 2 = 1;
  private banner: "left" | null = null;
  private imposterIds: string[] = [];
  private crewIds: string[] = [];
  private dealerId: string | null = null;
  private dealtWord: string | null = null;
  private category = "";
  private expected: string[] = [];
  private round = 0;
  private earlyWord: string | null = null;
  private seenVotes = 0;
  private seenVoters = 0;

  subscribe(fn: (s: RoomSnap) => void) {
    this.listeners.add(fn);
    fn(this.snapshot());
    return () => this.listeners.delete(fn);
  }

  async create(name: string, look: Look) {
    this.look = look;
    this.name = cleanWords(cleanName(name)) || "Host";
    this.isHost = true;
    this.attempt = 0;
    this.keepCode = false;
    this.status = "connecting";
    this.watchVisibility();
    this.emit();
    await this.openHost();
  }

  async join(name: string, code: string, look: Look) {
    this.look = look;
    this.name = cleanWords(cleanName(name)) || "Player";
    this.code = roomCodeFrom(code);
    this.isHost = false;
    this.keepCode = false;
    this.status = "connecting";
    this.watchVisibility();
    this.emit();
    if (!this.code) {
      this.fail("join");
      return;
    }
    try {
      const PeerCtor = await loadPeer();
      if (this.closed) return;
      const peer = new PeerCtor(this.opts());
      this.attach(peer);
      this.armConnectTimeout(12000);
    } catch {
      this.fail("join");
    }
  }

  async resume(saved: { name: string; code: string; isHost: boolean; selfId: string }, look: Look) {
    this.look = look;
    this.name = cleanName(saved.name) || "Player";
    this.code = saved.code.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 4);
    this.selfId = saved.selfId;
    this.isHost = saved.isHost;
    this.keepCode = true;
    this.attempt = 0;
    this.recovering = true;
    this.status = "connecting";
    this.watchVisibility();
    this.emit();
    if (!this.code) {
      this.fail(saved.isHost ? "room" : "join");
      return;
    }
    if (saved.isHost) await this.openHost(this.code);
    else {
      this.hostGoneAt = Date.now();
      await this.rejoin();
    }
  }

  /** Characters can change until the game starts. */
  setLook(look: Look) {
    if (this.phase !== "lobby") return;
    this.look = look;
    if (this.isHost) this.dress(this.selfId, look);
    else if (this.hostConn?.open) this.hostConn.send({ t: "look", look });
  }

  /** Writes down the color each player has now, so nobody's changes while the game runs. */
  private lockLooks() {
    const hoods = assignHoods(this.roster.map((p) => ({ key: p.id, name: p.name, want: p.look.hood })));
    this.roster = this.roster.map((p) => ({ ...p, look: { ...p.look, hood: hoods.get(p.id) } }));
    this.broadcastRoster();
  }

  private dress(id: string, look: Look) {
    this.roster = this.roster.map((p) => (p.id === id ? { ...p, look } : p));
    this.broadcastRoster();
  }

  /** The host takes a player out. They can't come back to this room on the same phone. */
  kick(id: string) {
    if (!this.isHost || id === this.selfId) return;
    this.barred.add(id);
    const phone = this.phones.get(id);
    if (phone) this.barred.add(phone);
    this.cancelDrop(id);
    this.turnAway(id, { t: "out" });
    this.removePlayer(id);
  }

  leave() {
    this.closed = true;
    this.listeners.clear();
    this.unwatch();
    this.clearTimer();
    this.clearConnectTimer();
    this.clearDrops();
    this.stopStream();
    if (this.isHost) this.broadcast({ t: "bye" });
    else if (this.hostConn?.open) this.hostConn.send({ t: "bye" });
    const peer = this.peer;
    this.peer = null;
    setTimeout(() => peer?.destroy(), 300);
  }

  async setMic(on: boolean) {
    this.micOn = on;
    await this.ensureStream();
  }

  async setCam(on: boolean) {
    this.camOn = on;
    await this.ensureStream();
  }

  start(opts: StartOpts) {
    if (!this.isHost || this.phase !== "lobby") return;
    const ids = this.roster.map((p) => p.id);
    const keys = Object.keys(opts.categories).filter((c) => (opts.categories[c]?.length ?? 0) > 0);
    if (ids.length < opts.k + 1 || keys.length === 0) return;
    this.lockLooks();
    const category = keys[Math.floor(Math.random() * keys.length)]!;
    const words = opts.categories[category]!;
    const imposterIds = shuffle(ids).slice(0, opts.k);
    const crewIds = ids.filter((id) => !imposterIds.includes(id));
    const hostIsImp = imposterIds.includes(this.selfId);
    const dealerId = hostIsImp ? crewIds[Math.floor(Math.random() * crewIds.length)]! : this.selfId;
    this.k = opts.k;
    this.discussMs = opts.discussMs;
    this.imposterIds = imposterIds;
    this.crewIds = crewIds;
    this.dealerId = dealerId;
    this.category = category;
    this.dealtWord = null;
    this.round = Date.now();
    this.readyIds.clear();
    this.votes.clear();
    this.myVote = null;
    this.results = null;
    this.expected = [...ids];
    this.phase = "roles";
    this.banner = null;
    this.discussEndsAt = null;
    for (const id of ids) {
      const kind = imposterIds.includes(id) ? "imposter" : "crew";
      if (id === this.selfId) this.role = { kind, category, word: null };
      else this.send(id, { t: "role", kind, category, k: opts.k, round: this.round });
    }
    if (dealerId === this.selfId) this.deal(words, category, crewIds);
    else this.send(dealerId, { t: "deal", category, words, crewIds });
    this.emit();
  }

  ready() {
    if (this.phase !== "roles" || this.readyIds.has(this.selfId)) return;
    if (this.role?.kind === "crew" && !this.role.word) return;
    if (this.isHost) this.noteReady(this.selfId);
    else {
      this.readyIds.add(this.selfId);
      this.hostConn?.send({ t: "ready" });
      this.emit();
    }
  }

  forceDiscuss() {
    if (this.isHost && this.phase === "roles") this.armDiscuss();
  }

  beginTalk() {
    if (!this.isHost || this.phase !== "discuss" || this.discussEndsAt) return;
    this.clearTimer();
    this.discussEndsAt = Date.now() + this.discussMs;
    this.broadcast({ t: "phase", phase: "discuss", remainingMs: this.discussMs, firstId: this.firstId ?? undefined });
    this.timer = setTimeout(() => {
      if (this.phase === "discuss") this.startVote();
    }, this.discussMs);
    this.emit();
  }

  skipToVote() {
    if (this.isHost && this.phase === "discuss") this.startVote();
  }

  castVote(picks: string[]) {
    if (this.phase !== "vote" || this.myVote) return;
    const unique = [...new Set(picks)].filter((id) => id !== this.selfId && this.roster.some((p) => p.id === id));
    if (unique.length !== this.k) return;
    this.myVote = unique;
    if (this.isHost) this.noteVote(this.selfId, unique);
    else this.hostConn?.send({ t: "vote", picks: unique });
    this.emit();
  }

  playAgain() {
    if (!this.isHost || this.phase !== "results") return;
    this.clearRound();
    this.phase = "lobby";
    this.broadcast({ t: "phase", phase: "lobby" });
    this.emit();
  }

  private async openHost(reuse?: string) {
    try {
      const PeerCtor = await loadPeer();
      if (this.closed) return;
      const code = reuse || makeCode();
      const peer = new PeerCtor(code, this.opts());
      this.attach(peer);
      this.armConnectTimeout(this.keepCode ? 8000 : 7000);
    } catch {
      this.fail("room");
    }
  }

  private async rejoin() {
    try {
      const PeerCtor = await loadPeer();
      if (this.closed) return;
      const peer = this.selfId ? new PeerCtor(this.selfId, this.opts()) : new PeerCtor(this.opts());
      this.attach(peer);
      this.armConnectTimeout(12000);
    } catch {
      this.fail("join");
    }
  }

  private armConnectTimeout(ms: number) {
    this.clearConnectTimer();
    this.connectTimer = setTimeout(() => {
      if (this.closed || (this.status !== "connecting" && !this.recovering)) return;
      const limit = this.keepCode ? 6 : this.isHost ? 2 : 0;
      if (this.attempt < limit) {
        this.attempt += 1;
        this.dropPeer();
        if (this.isHost) void this.openHost(this.keepCode ? this.code : undefined);
        else void this.rejoin();
        return;
      }
      this.recovering = false;
      this.fail(this.isHost ? "room" : "join");
    }, ms);
  }

  private clearConnectTimer() {
    if (this.connectTimer) clearTimeout(this.connectTimer);
    this.connectTimer = null;
  }

  private beginRecover() {
    if (this.dead() || this.recovering || !this.keepCode) return;
    if (this.peer && this.opened && !this.peer.destroyed && !this.peer.disconnected) return;
    this.recovering = true;
    this.keepCode = true;
    this.attempt = 0;
    this.opened = false;
    this.status = "connecting";
    this.emit();
    const peer = this.peer;
    if (peer && !peer.destroyed && peer.disconnected) {
      try {
        peer.reconnect();
        this.armConnectTimeout(12000);
        return;
      } catch {
        /* the old peer is dead, open a new one with the same id */
      }
    }
    this.dropPeer();
    if (this.isHost) void this.openHost(this.code);
    else void this.rejoin();
  }

  private watchVisibility() {
    if (this.watching || typeof document === "undefined") return;
    this.watching = true;
    document.addEventListener("visibilitychange", this.onVisible);
    window.addEventListener("pageshow", this.onVisible);
  }

  private unwatch() {
    if (!this.watching || typeof document === "undefined") return;
    document.removeEventListener("visibilitychange", this.onVisible);
    window.removeEventListener("pageshow", this.onVisible);
    this.watching = false;
  }

  private onVisible = () => {
    if (this.dead() || document.visibilityState === "hidden") return;
    this.beginRecover();
    if (!this.isHost && this.hostConn && !this.hostConn.open && this.status === "in-room") this.noteHostGone();
  };

  private dead() {
    return this.closed || this.status === "error";
  }

  private clearHostGone() {
    if (this.hostGoneTimer) clearTimeout(this.hostGoneTimer);
    this.hostGoneTimer = null;
    this.hostGoneAt = null;
  }

  private clearDrops() {
    this.clearHostGone();
    for (const timer of this.pendingDrops.values()) clearTimeout(timer);
    this.pendingDrops.clear();
  }

  private cancelDrop(id: string) {
    const timer = this.pendingDrops.get(id);
    if (!timer) return;
    clearTimeout(timer);
    this.pendingDrops.delete(id);
  }

  private opts() {
    return peerOpts(BROKERS[this.broker] ?? BROKERS[0]!);
  }

  private rotateBroker() {
    this.broker = (this.broker + 1) % BROKERS.length;
  }

  private dropPeer() {
    const peer = this.peer;
    this.peer = null;
    this.opened = false;
    this.links.clear();
    this.lastCall.clear();
    this.remotes.clear();
    this.extra.clear();
    peer?.destroy();
  }

  private attach(peer: Peer) {
    this.peer = peer;
    peer.on("open", (id) => {
      if (this.closed || peer !== this.peer) return;
      this.clearConnectTimer();
      this.opened = true;
      this.recovering = false;
      this.selfId = id;
      if (this.isHost) {
        this.keepCode = true;
        this.code = id;
        if (!this.roster.some((p) => p.id === id)) this.roster.unshift({ id, name: this.name, look: this.look });
        this.status = "in-room";
        this.broadcastRoster();
        return;
      }
      if (this.keepCode && !this.hostGoneAt) this.hostGoneAt = Date.now();
      this.dialHost(peer);
      if (this.hostGoneAt) this.armRedial(HOST_REDIAL_MS);
      else this.armConnectTimeout(20000);
    });
    peer.on("connection", (conn) => this.bindData(conn, false));
    peer.on("call", (call) => this.onCall(call));
    peer.on("disconnected", () => {
      if (this.closed || peer !== this.peer) return;
      this.opened = false;
      this.beginRecover();
    });
    peer.on("error", (err) => this.onPeerError(err.type, peer));
  }

  private dialHost(peer: Peer) {
    const old = this.hostConn;
    const conn = peer.connect(this.code, { reliable: true, serialization: "json" });
    if (!conn) return;
    this.hostConn = conn;
    this.hostId = this.code;
    old?.close();
    this.bindData(conn, true);
    conn.on("open", () => conn.send({ t: "hello", name: this.name, look: this.look, phone: phoneMark() }));
  }

  private onPeerError(type: string, peer: Peer) {
    if (this.closed || peer !== this.peer) return;
    if (!this.opened && type === "unavailable-id" && this.keepCode && this.attempt < 8) {
      this.attempt += 1;
      this.dropPeer();
      setTimeout(() => {
        if (this.dead()) return;
        if (this.isHost) void this.openHost(this.code);
        else void this.rejoin();
      }, 1500);
      return;
    }
    if (!this.opened && this.isHost && type === "unavailable-id" && this.attempt < 2) {
      this.attempt += 1;
      this.dropPeer();
      void this.openHost();
      return;
    }
    if (!this.opened && this.attempt < 4 && (type === "network" || type === "socket-error" || type === "socket-closed" || type === "server-error" || type === "ssl-unavailable")) {
      this.attempt += 1;
      this.rotateBroker();
      this.dropPeer();
      setTimeout(() => {
        if (this.dead()) return;
        if (this.isHost) void this.openHost(this.keepCode ? this.code : undefined);
        else void this.rejoin();
      }, 400);
      return;
    }
    if (this.recovering) return;
    if (type === "peer-unavailable" && this.hostGoneAt) return;
    if (type === "peer-unavailable" && this.opened && !this.isHost && this.status === "connecting" && this.brokersTried < BROKERS.length) {
      /* the host may have landed on the other room server */
      this.brokersTried += 1;
      this.rotateBroker();
      this.selfId = "";
      this.dropPeer();
      void this.rejoin();
      return;
    }
    if (!this.opened || this.status === "connecting") {
      this.fail(type === "peer-unavailable" || !this.isHost ? "join" : "room");
      return;
    }
    if (type === "peer-unavailable") return;
    if (type === "network" || type === "socket-closed" || type === "socket-error" || type === "server-error") {
      this.opened = false;
      this.beginRecover();
    }
  }

  private bindData(conn: DataConnection, hostLink: boolean) {
    conn.on("data", (raw) => this.onData(conn.peer, raw));
    /* A phone that dies or loses signal never closes its side. Browsers can sit on "disconnected" forever. */
    let lost: ReturnType<typeof setTimeout> | null = null;
    conn.on("iceStateChanged", (state) => {
      if (lost) clearTimeout(lost);
      lost = state === "disconnected" || state === "failed" ? setTimeout(() => conn.close(), LOST_LINK_MS) : null;
    });
    conn.on("close", () => {
      if (lost) clearTimeout(lost);
      if (this.isHost) {
        if (this.conns.get(conn.peer) === conn) this.dropPlayer(conn.peer);
        return;
      }
      if (hostLink && this.hostConn === conn) this.noteHostGone();
      else this.extra.delete(conn.peer);
    });
    if (this.isHost) this.conns.set(conn.peer, conn);
    else if (!hostLink) this.extra.set(conn.peer, conn);
  }

  /** The link to the host broke. Keep redialing, then say so instead of waiting forever. */
  private noteHostGone() {
    if (this.hostGoneAt || this.dead() || !this.keepCode) return;
    this.hostGoneAt = Date.now();
    this.armRedial(1200);
  }

  private armRedial(ms: number) {
    if (this.hostGoneTimer) clearTimeout(this.hostGoneTimer);
    this.hostGoneTimer = setTimeout(() => {
      this.hostGoneTimer = null;
      if (this.dead() || !this.hostGoneAt) return;
      if (Date.now() - this.hostGoneAt > HOST_PATIENCE_MS) return this.fail("host");
      const peer = this.peer;
      if (!peer || !this.opened || peer.destroyed || peer.disconnected) this.beginRecover();
      else {
        this.status = "connecting";
        this.dialHost(peer);
        this.emit();
      }
      this.armRedial(HOST_REDIAL_MS);
    }, ms);
  }

  /** Let the refusal reach them before the line closes. */
  private turnAway(id: string, msg: Wire) {
    const conn = this.conns.get(id);
    this.send(id, msg);
    this.conns.delete(id);
    setTimeout(() => conn?.close(), 500);
  }

  private onData(from: string, raw: unknown) {
    const msg = parseWire(raw);
    if (!msg || this.dead()) return;
    if (msg.t === "hello" && this.isHost) {
      if (this.barred.has(from) || (msg.phone && this.barred.has(msg.phone))) {
        this.turnAway(from, { t: "out" });
        return;
      }
      if (msg.phone) this.phones.set(from, msg.phone);
      this.cancelDrop(from);
      const returning = this.roster.some((p) => p.id === from);
      if (!returning && this.phase !== "lobby") {
        this.turnAway(from, { t: "busy" });
        return;
      }
      if (!returning && this.roster.length >= MAX_PLAYERS) {
        this.turnAway(from, { t: "full" });
        return;
      }
      // Someone who drops out and comes back during a game keeps the character they started with.
      const locked = this.phase !== "lobby";
      if (returning) this.roster = this.roster.map((p) => (p.id === from ? { ...p, name: msg.name, look: locked ? p.look : msg.look } : p));
      else this.roster.push({ id: from, name: msg.name, look: msg.look });
      this.broadcastRoster();
      if (this.phase !== "lobby") this.resendState(from);
      else this.send(from, { t: "phase", phase: "lobby" });
      return;
    }
    if (msg.t === "look") {
      if (this.isHost && this.phase === "lobby") this.dress(from, msg.look);
      return;
    }
    if (msg.t === "bye") {
      if (!this.isHost) {
        if (from === this.hostId) this.fail("host");
        return;
      }
      this.cancelDrop(from);
      this.conns.delete(from);
      this.removePlayer(from);
      return;
    }
    if (msg.t === "full") return this.fail("full");
    if (msg.t === "busy") return this.fail("busy");
    if (msg.t === "out") {
      if (from === this.hostId) this.fail("out");
      return;
    }
    if (msg.t === "roster") {
      this.clearConnectTimer();
      this.clearHostGone();
      this.recovering = false;
      this.opened = true;
      this.keepCode = true;
      this.roster = msg.players;
      this.status = "in-room";
      this.noteRoster();
      this.emit();
      return;
    }
    if (msg.t === "role") {
      this.k = msg.k;
      const known = msg.round && msg.round === this.round ? this.role?.word : null;
      this.round = msg.round ?? 0;
      this.role = { kind: msg.kind, category: msg.category, word: msg.kind === "crew" ? (known ?? this.earlyWord) : null };
      this.earlyWord = null;
      if (msg.again && msg.kind === "crew" && !this.role.word) this.hostConn?.send({ t: "need-word" });
      this.phase = "roles";
      this.myVote = null;
      this.results = null;
      this.banner = null;
      this.emit();
      return;
    }
    if (msg.t === "deal") {
      if (this.role?.kind !== "crew") return;
      this.deal(msg.words, msg.category, msg.crewIds);
      return;
    }
    if (msg.t === "secret") {
      if (!this.role) this.earlyWord = msg.word;
      if (this.role?.kind !== "crew" || this.role.word) return;
      this.role = { ...this.role, word: msg.word };
      this.emit();
      return;
    }
    if (msg.t === "need-word" && this.isHost) return this.resendWord(from);
    if (msg.t === "share-word") {
      if (from !== this.hostId || this.role?.kind !== "crew" || !this.role.word) return;
      this.extra.get(msg.id)?.close();
      this.extra.delete(msg.id);
      this.openDirect(msg.id, { t: "secret", word: this.role.word });
      return;
    }
    if (msg.t === "ready" && this.isHost) return this.noteReady(from);
    if (msg.t === "ready-set") {
      this.readyIds = new Set(msg.ids);
      this.emit();
      return;
    }
    if (msg.t === "phase") {
      if (msg.phase === "lobby") {
        this.clearRound();
        this.phase = "lobby";
        this.banner = msg.notice ?? null;
      } else if (msg.phase === "discuss") {
        this.phase = "discuss";
        this.discussEndsAt = typeof msg.remainingMs === "number" ? Date.now() + msg.remainingMs : null;
        this.firstId = msg.firstId ?? null;
      } else {
        this.phase = "vote";
        this.discussEndsAt = null;
        this.firstId = null;
        this.myVote = msg.picks?.length ? msg.picks : null;
      }
      this.emit();
      return;
    }
    if (msg.t === "vote" && this.isHost) return this.noteVote(from, msg.picks);
    if (msg.t === "progress") {
      this.seenVotes = msg.votesIn;
      this.seenVoters = msg.voters;
      this.emit();
      return;
    }
    if (msg.t === "results") {
      this.phase = "results";
      this.discussEndsAt = null;
      this.results = { ...msg, word: this.role?.kind === "crew" ? this.role.word : null };
      this.emit();
      return;
    }
    if (msg.t === "request-reveal") {
      if (from === this.hostId && this.role?.kind === "crew" && this.role.word) this.hostConn?.send({ t: "reveal-word", word: this.role.word });
      return;
    }
    if (msg.t === "reveal-word") {
      if (this.isHost) {
        if (!this.results || this.results.word || !this.crewIds.includes(from)) return;
        this.broadcast({ t: "reveal-word", word: msg.word });
      }
      if (this.results) this.results = { ...this.results, word: msg.word };
      this.emit();
      return;
    }
    if (msg.t === "media") {
      const id = this.isHost ? from : msg.id;
      this.flags.set(id, { cam: msg.cam, mic: msg.mic });
      if (this.isHost) this.broadcast({ t: "media", id, cam: msg.cam, mic: msg.mic });
      this.emit();
    }
  }

  private deal(words: string[], category: string, crewIds: string[]) {
    const word = words[Math.floor(Math.random() * words.length)]!;
    this.dealtWord = word;
    this.category = category;
    if (this.role?.kind === "crew") this.role = { ...this.role, category, word };
    for (const id of crewIds) {
      if (id === this.selfId) continue;
      if (this.isHost) this.send(id, { t: "secret", word });
      else if (id === this.hostId) this.hostConn?.send({ t: "secret", word });
      else this.openDirect(id, { t: "secret", word });
    }
    this.emit();
  }

  private noteReady(id: string) {
    this.readyIds.add(id);
    this.broadcast({ t: "ready-set", ids: [...this.readyIds] });
    this.emit();
    this.maybeDiscuss();
  }

  private maybeDiscuss() {
    if (this.phase === "roles" && this.expected.length > 0 && this.expected.every((pid) => this.readyIds.has(pid))) this.armDiscuss();
  }

  private armDiscuss() {
    this.clearTimer();
    const pool = this.expected.length > 0 ? this.expected : this.roster.map((p) => p.id);
    this.firstId = pool[Math.floor(Math.random() * pool.length)] ?? null;
    this.phase = "discuss";
    this.discussEndsAt = null;
    this.broadcast({ t: "phase", phase: "discuss", firstId: this.firstId ?? undefined });
    this.emit();
  }

  private startVote() {
    this.clearTimer();
    this.phase = "vote";
    this.votes.clear();
    this.myVote = null;
    this.discussEndsAt = null;
    this.firstId = null;
    this.broadcast({ t: "phase", phase: "vote" });
    this.emit();
  }

  private noteVote(id: string, picks: string[]) {
    if (this.phase !== "vote" || this.votes.has(id) || !this.expected.includes(id)) return;
    const unique = [...new Set(picks)].filter((p) => p !== id && this.expected.includes(p));
    if (unique.length !== this.k) {
      /* they named someone who just left, so let them vote again */
      if (id !== this.selfId) this.send(id, { t: "phase", phase: "vote" });
      return;
    }
    this.votes.set(id, unique);
    if (id === this.selfId) this.myVote = unique;
    this.broadcast({ t: "progress", votesIn: this.votes.size, voters: this.expected.length });
    this.maybeFinish();
    this.emit();
  }

  private maybeFinish() {
    if (this.phase !== "vote") return;
    const alive = this.expected.filter((id) => this.roster.some((p) => p.id === id));
    if (alive.length > 0 && alive.every((id) => this.votes.has(id))) this.finish();
  }

  private finish() {
    const names = new Map(this.roster.map((p) => [p.id, p.name]));
    const result = tallyVotes(this.expected, [...this.votes.values()], this.imposterIds, this.k);
    const imposters = this.imposterIds.map((id) => ({ id, name: names.get(id) ?? "Player" }));
    const tally = result.tally.map((row) => ({ ...row, name: names.get(row.id) ?? "Player" }));
    this.results = {
      crewWins: result.crewWins,
      inconclusive: result.inconclusive,
      imposters,
      tally,
      accused: result.accused,
      word: this.dealtWord,
      category: this.category,
    };
    this.phase = "results";
    this.discussEndsAt = null;
    this.broadcast({
      t: "results",
      crewWins: result.crewWins,
      inconclusive: result.inconclusive,
      imposters,
      tally,
      accused: result.accused,
      category: this.category,
    });
    if (this.dealtWord) this.broadcast({ t: "reveal-word", word: this.dealtWord });
    else for (const id of this.crewIds) this.send(id, { t: "request-reveal" });
    this.emit();
  }

  private resendState(id: string) {
    const kind = this.imposterIds.includes(id) ? "imposter" : "crew";
    if (!this.category) return;
    this.send(id, { t: "role", kind, category: this.category, k: this.k, round: this.round, again: true });
    this.send(id, { t: "ready-set", ids: [...this.readyIds] });
    if (this.phase === "discuss") {
      this.send(id, {
        t: "phase",
        phase: "discuss",
        ...(this.discussEndsAt ? { remainingMs: Math.max(0, this.discussEndsAt - Date.now()) } : {}),
        firstId: this.firstId ?? undefined,
      });
    } else if (this.phase === "vote") {
      this.send(id, { t: "phase", phase: "vote", picks: this.votes.get(id) });
      this.send(id, { t: "progress", votesIn: this.votes.size, voters: this.expected.length });
    } else if (this.phase === "results" && this.results) {
      this.send(id, {
        t: "results",
        crewWins: this.results.crewWins,
        inconclusive: this.results.inconclusive,
        imposters: this.results.imposters,
        tally: this.results.tally,
        accused: this.results.accused,
        category: this.results.category,
      });
      if (this.results.word) this.send(id, { t: "reveal-word", word: this.results.word });
    }
  }

  /** An imposter host never holds the word, so another crew member has to pass it on. */
  private resendWord(id: string) {
    if (!this.crewIds.includes(id) || this.phase === "lobby" || this.phase === "results") return;
    if (this.dealtWord) return this.send(id, { t: "secret", word: this.dealtWord });
    const holders = this.crewIds.filter((other) => other !== id && this.conns.get(other)?.open);
    if (holders.length === 0) return this.endRound();
    for (const other of holders) this.send(other, { t: "share-word", id });
  }

  private endRound() {
    this.clearRound();
    this.phase = "lobby";
    this.banner = "left";
    this.broadcast({ t: "phase", phase: "lobby", notice: "left" });
    this.broadcastRoster();
  }

  private dropPlayer(id: string) {
    if (id === this.selfId || this.pendingDrops.has(id) || !this.roster.some((p) => p.id === id)) return;
    const timer = setTimeout(() => {
      this.pendingDrops.delete(id);
      this.removePlayer(id);
    }, 20000);
    this.pendingDrops.set(id, timer);
  }

  private removePlayer(id: string) {
    const live = this.conns.get(id);
    if (live?.open) return;
    const wasHere = this.roster.some((p) => p.id === id);
    this.conns.delete(id);
    if (!wasHere) return;
    this.roster = this.roster.filter((p) => p.id !== id);
    this.readyIds.delete(id);
    this.flags.delete(id);
    this.remotes.delete(id);
    this.links.get(id)?.close();
    this.links.delete(id);
    this.expected = this.expected.filter((x) => x !== id);
    const playing = this.phase !== "lobby" && this.phase !== "results";
    const keyGone = id === this.dealerId || this.imposterIds.includes(id);
    if (playing && (this.roster.length < 2 || keyGone)) return this.endRound();
    this.maybeDiscuss();
    if (this.phase === "vote") this.maybeFinish();
    this.broadcastRoster();
  }

  private async ensureStream() {
    const gen = ++this.mediaGen;
    if (!this.micOn && !this.camOn) {
      this.dropCalls();
      this.stopStream();
      this.pushMedia();
      this.emit();
      return;
    }
    const audioLive = this.stream?.getAudioTracks().some((t) => t.readyState === "live") ?? false;
    const videoLive = this.stream?.getVideoTracks().some((t) => t.readyState === "live") ?? false;
    if (this.micOn !== audioLive || this.camOn !== videoLive) {
      const prev = this.stream;
      setMicLive(this.micOn);
      const stream = await this.capture(this.micOn, this.camOn);
      if (this.closed || gen !== this.mediaGen) {
        stream?.getTracks().forEach((t) => t.stop());
        return;
      }
      prev?.getTracks().forEach((t) => t.stop());
      if (!stream) {
        this.micOn = false;
        this.camOn = false;
        this.stream = null;
        setMicLive(false);
        this.dropCalls();
        this.error = "media";
        this.emit();
        return;
      }
      this.stream = stream;
      this.fitted = mediaBudget(this.roster.length).width;
      if (this.camOn && stream.getVideoTracks().length === 0) this.camOn = false;
      if (this.micOn && stream.getAudioTracks().length === 0) this.micOn = false;
      this.error = this.error === "media" ? null : this.error;
      if (!this.micOn && !this.camOn) this.stopStream();
      setMicLive(this.micOn);
    }
    this.retie();
    this.publish();
    this.pushMedia();
    this.emit();
  }

  private async capture(audio: boolean, video: boolean): Promise<MediaStream | null> {
    if (!navigator.mediaDevices?.getUserMedia) return null;
    const budget = mediaBudget(Math.max(this.roster.length, 1));
    const audioLive = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, voiceIsolation: true } as MediaTrackConstraints;
    const videoLive = video
      ? { facingMode: "user", width: { ideal: budget.width, max: budget.width }, height: { ideal: budget.height, max: budget.height }, frameRate: { ideal: budget.fps, max: budget.fps } }
      : false;
    const tries: MediaStreamConstraints[] = [{ audio: audio ? audioLive : false, video: videoLive }];
    if (audio || video) tries.push({ audio, video });
    if (audio && video) tries.push({ audio: true, video: false }, { audio: false, video: true });
    for (const constraints of tries) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        for (const track of stream.getAudioTracks()) track.contentHint = "speech";
        for (const track of stream.getVideoTracks()) track.contentHint = "motion";
        return stream;
      } catch {
        /* try the next shape */
      }
    }
    return null;
  }

  private limit(pc: RTCPeerConnection) {
    const budget = mediaBudget(this.roster.length);
    for (const sender of pc.getSenders()) {
      const track = sender.track;
      if (!track) continue;
      const params = sender.getParameters();
      if (!params.encodings?.length) params.encodings = [{}];
      const encoding = params.encodings[0]!;
      if (track.kind === "video") {
        encoding.maxBitrate = budget.videoBitrate;
        encoding.maxFramerate = budget.fps;
        encoding.priority = "low";
        params.degradationPreference = "maintain-framerate";
      } else {
        encoding.maxBitrate = budget.audioBitrate;
        encoding.priority = "high";
      }
      void sender.setParameters(params).catch(() => {});
    }
    for (const receiver of pc.getReceivers()) {
      const live = receiver as RTCRtpReceiver & { playoutDelayHint?: number; jitterBufferTarget?: number };
      live.playoutDelayHint = 0;
      try {
        live.jitterBufferTarget = 0.02;
      } catch {
        /* some browsers reject a tiny target */
      }
    }
  }

  private retie() {
    if (!this.stream) return;
    for (const [id, call] of [...this.links]) {
      const pc = call.peerConnection;
      const senders = pc?.getSenders() ?? [];
      let reopen = false;
      for (const track of this.stream.getTracks()) {
        const sender = senders.find((item) => item.track?.kind === track.kind);
        if (!sender) reopen = true;
        else void sender.replaceTrack(track);
      }
      if (reopen) {
        call.close();
        this.links.delete(id);
      } else if (pc) this.limit(pc);
    }
  }

  private noteRoster() {
    const width = mediaBudget(this.roster.length).width;
    if (this.camOn && this.stream && this.fitted !== width) {
      void this.ensureStream();
      return;
    }
    this.publish();
  }

  private publish() {
    if (!this.peer || !this.stream || (!this.micOn && !this.camOn)) return;
    for (const seat of this.roster) {
      if (!shouldOffer(this.selfId, seat.id, true, this.links.has(seat.id))) continue;
      const call = this.peer.call(seat.id, this.stream, { ...CALL_OPTIONS, metadata: { seen: this.lastCall.get(seat.id) } } as CallOption);
      if (!call) continue;
      this.outgoing.add(call);
      this.links.set(seat.id, call);
      this.wireCall(seat.id, call);
      setTimeout(() => {
        if (this.dead() || call.open || this.links.get(seat.id) !== call) return;
        this.links.delete(seat.id);
        call.close();
        this.publish();
      }, CALL_ANSWER_MS);
    }
  }

  private onCall(call: MediaConnection) {
    const id = call.peer;
    const existing = this.links.get(id);
    this.lastCall.set(id, call.connectionId);
    if (existing && existing !== call) {
      /* Only two calls that crossed on the way are a clash. Anything else replaces the old call. */
      const crossed = this.outgoing.has(existing) && !existing.open && rec(call.metadata)?.seen !== existing.connectionId;
      if (crossed && this.selfId > id) {
        call.close();
        return;
      }
      this.links.delete(id);
      existing.close();
    }
    this.links.set(id, call);
    if (this.stream && (this.micOn || this.camOn)) call.answer(this.stream);
    else call.answer();
    this.wireCall(id, call);
  }

  private wireCall(id: string, call: MediaConnection) {
    const cap = () => {
      const pc = call.peerConnection;
      if (pc) this.limit(pc);
    };
    cap();
    setTimeout(cap, 500);
    call.on("stream", (stream) => {
      if (this.links.get(id) !== call) return;
      cap();
      this.remotes.set(id, stream);
      this.emit();
    });
    const forget = () => {
      if (this.links.get(id) !== call) return;
      this.links.delete(id);
      setTimeout(() => {
        if (!this.dead()) this.publish();
      }, CALL_RETRY_MS);
    };
    call.on("close", forget);
    call.on("error", forget);
  }

  private pushMedia() {
    const msg: Wire = { t: "media", id: this.selfId, cam: this.camOn, mic: this.micOn };
    this.flags.set(this.selfId, { cam: this.camOn, mic: this.micOn });
    if (this.isHost) this.broadcast(msg);
    else this.hostConn?.send(msg);
  }

  private openDirect(id: string, msg: Wire) {
    if (!this.peer) return;
    let conn = this.extra.get(id);
    if (!conn) {
      conn = this.peer.connect(id, { reliable: true, serialization: "json" });
      this.extra.set(id, conn);
      this.bindData(conn, false);
    }
    if (conn.open) conn.send(msg);
    else conn.once("open", () => conn.send(msg));
  }

  private send(id: string, msg: Wire) {
    const conn = this.conns.get(id);
    if (!conn) return;
    if (conn.open) conn.send(msg);
    else conn.once("open", () => conn.send(msg));
  }

  private broadcast(msg: Wire) {
    for (const id of this.conns.keys()) this.send(id, msg);
  }

  private broadcastRoster() {
    this.broadcast({ t: "roster", players: this.roster.map((p) => ({ id: p.id, name: p.name, look: p.look })) });
    this.noteRoster();
    this.emit();
  }

  private clearRound() {
    this.clearTimer();
    this.role = null;
    this.results = null;
    this.readyIds.clear();
    this.votes.clear();
    this.myVote = null;
    this.dealtWord = null;
    this.imposterIds = [];
    this.crewIds = [];
    this.dealerId = null;
    this.expected = [];
    this.category = "";
    this.discussEndsAt = null;
    this.firstId = null;
    this.earlyWord = null;
    this.seenVotes = 0;
    this.seenVoters = 0;
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private dropCalls() {
    for (const call of this.links.values()) call.close();
    this.links.clear();
  }

  private stopStream() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    setMicLive(false);
  }

  private fail(error: Exclude<RoomError, null>) {
    if (this.closed) return;
    this.status = "error";
    this.error = error;
    this.recovering = false;
    this.unwatch();
    this.emit();
    this.clearTimer();
    this.clearConnectTimer();
    this.clearDrops();
    this.stopStream();
    this.dropPeer();
  }

  private snapshot(): RoomSnap {
    const seats: Seat[] = this.roster.map((p) => {
      const flags = p.id === this.selfId ? { cam: this.camOn, mic: this.micOn } : (this.flags.get(p.id) ?? { cam: false, mic: false });
      return {
        id: p.id,
        name: p.name,
        outfit: p.look.outfit,
        want: p.look.hood,
        ready: this.readyIds.has(p.id),
        cam: flags.cam,
        mic: flags.mic,
        stream: p.id === this.selfId ? this.stream : (this.remotes.get(p.id) ?? null),
      };
    });
    return {
      status: this.status,
      error: this.error,
      code: this.code,
      selfId: this.selfId,
      isHost: this.isHost,
      seats,
      phase: this.phase,
      role: this.role,
      discussEndsAt: this.discussEndsAt,
      firstId: this.firstId,
      myVote: this.myVote,
      votesIn: this.isHost ? this.votes.size : this.seenVotes,
      voters: this.isHost ? this.expected.length : this.seenVoters,
      results: this.results,
      camOn: this.camOn,
      micOn: this.micOn,
      k: this.k,
      banner: this.banner,
    };
  }

  private emit() {
    const snap = this.snapshot();
    for (const fn of this.listeners) fn(snap);
  }
}
