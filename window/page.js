(() => {
  var __defProp = Object.defineProperty;
  var __returnValue = (v) => v;
  function __exportSetter(name, newValue) {
    this[name] = __returnValue.bind(null, newValue);
  }
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, {
        get: all[name],
        enumerable: true,
        configurable: true,
        set: __exportSetter.bind(all, name)
      });
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/rare.ts
  var PLAIN = { kind: "small", skin: "#f3c49b", mark: "plain", hair: "bald", hairColor: "#33283a", outfit: "bare", main: "#4a5270", second: "#f4efe2", legs: "#4a5270", hat: "none", hatColor: "#4a5270", extra: "none", eyes: "dot", role: "#e07a45", isOld: false, spin: 10 };
  var RARE = [
    { id: "ghost", name: "Bé ma", when: "night", odds: 5, line: "Boo! Sorry, is this seat taken?", person: { ...PLAIN, kind: "ghost", skin: "#e4e8f2", main: "#e4e8f2", extra: "bowtie", role: "#8a7fc0" } },
    { id: "gold", name: "Robot vàng", when: "any", odds: 1, line: "All that glitters is overtime.", person: { ...PLAIN, kind: "box", skin: "#d4b060", main: "#d4b060", outfit: "gilt", hat: "shine", role: "#c4504e", legs: "#b08a42" } },
    { id: "alien", name: "Người ngoài hành tinh", when: "night", odds: 3, line: "Take me to your coffee machine.", person: { ...PLAIN, kind: "alien", skin: "#a3c496", main: "#a3a6c0", role: "#8a66ac", legs: "#7f82a3" } },
    { id: "ninja", name: "Ninja", when: "any", odds: 5, line: "You did not see me. Good.", person: { ...PLAIN, outfit: "ninja", hat: "hood", main: "#4d5273", legs: "#43476a", role: "#c2524a" } },
    { id: "skeleton", name: "Bộ xương", when: "night", odds: 4, line: "I skipped lunch for 200 years.", person: { ...PLAIN, kind: "skeleton", skin: "#ece3cc", main: "#ece3cc", legs: "#ece3cc" } },
    { id: "dragon", name: "Rồng con", when: "any", odds: 3, line: "I only burn the bad commits.", person: { ...PLAIN, kind: "dragon", skin: "#5e96a0", main: "#5e96a0", second: "#d3a27a", legs: "#5e96a0", eyes: "big" } },
    { id: "wizard", name: "Phù thủy", when: "any", odds: 4, line: "It works. Do not ask me why.", person: { ...PLAIN, isOld: true, outfit: "robe", mark: "stars", hat: "wizard", hatColor: "#4c5c9c", main: "#4c5c9c", legs: "#4c5c9c", hairColor: "#eceaf2", role: "#d8a63e" } },
    { id: "snowman", name: "Người tuyết", when: "noel", odds: 6, line: "Who turned the heating on?!", person: { ...PLAIN, kind: "snowman", skin: "#edf1f5", main: "#7d5c45", legs: "#edf1f5", hat: "tophat", extra: "scarf", role: "#bf4f48" } },
    { id: "reindeer", name: "Tuần lộc", when: "noel", odds: 6, line: "My nose is on call tonight.", person: { ...PLAIN, kind: "reindeer", skin: "#a77850", outfit: "stripes", main: "#54805f", second: "#f4efe2", legs: "#8a5f44" } },
    { id: "lion", name: "Lân con", when: "tet", odds: 6, line: "Red envelope first, then I dance.", person: { ...PLAIN, kind: "lion", skin: "#be4d43", main: "#be4d43", legs: "#dba945", role: "#dba945" } }
  ];
  var BOSS = { ...PLAIN, kind: "wide", hairColor: "#54434a", skin: "#eebb95", outfit: "suit", main: "#474b5f", legs: "#3f4256", role: "#b5473f", extra: "stern", spin: 3 };
  var COURIER = { ...PLAIN, hair: "short", skin: "#dba071", outfit: "jacket", main: "#4fb0a2", hat: "cap", hatColor: "#4fb0a2", role: "#f0b94a", legs: "#4a5270" };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/describe.ts
  var LABEL_LENGTH = 24;
  function clean(text, length) {
    const line = text.replace(/[\p{C}\s]+/gu, " ").trim();
    const letters = [...line];
    return letters.length > length ? `${letters.slice(0, length - 1).join("").trimEnd()}…` : line;
  }
  var textOf = (value) => typeof value === "string" ? value : "";
  var fileOf = (path) => textOf(path).split(/[\\/]/).pop() || "file";
  function programOf(command) {
    const word = command.trim().split(/\s+/)[0] ?? "";
    return /^[\w.\-/\\:]+$/.test(word) ? fileOf(word) : "chạy lệnh";
  }
  function actOf(tool, input) {
    switch (tool) {
      case "Edit":
      case "Write":
        return { icon: "type", label: fileOf(input.file_path) };
      case "NotebookEdit":
        return { icon: "type", label: fileOf(input.notebook_path) };
      case "Read":
        return { icon: "read", label: fileOf(input.file_path) };
      case "Grep":
      case "Glob":
        return { icon: "search", label: "tìm code" };
      case "WebSearch":
      case "WebFetch":
        return { icon: "search", label: "tìm web" };
      case "ToolSearch":
        return { icon: "search", label: "tìm công cụ" };
      case "Bash":
      case "PowerShell":
      case "Monitor":
        return { icon: "run", label: textOf(input.description) || programOf(textOf(input.command)) };
      case "Agent":
        return { icon: "type", label: "giao việc" };
      case "SendMessage":
      case "SubagentHandback":
        return { icon: "type", label: "nhắn tin" };
      case "Skill":
        return { icon: "read", label: "đọc skill" };
      default:
        return { icon: "type", label: tool.replace(/^mcp__.*?__/, "").replaceAll("_", " ") };
    }
  }
  function describeCall(tool, input) {
    if (tool.startsWith("mcp__ccd_"))
      return null;
    const act = actOf(tool, input);
    return { ...act, label: clean(act.label, LABEL_LENGTH) };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/tone.ts
  function hsl(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
    if (d === 0)
      return [0, 0, l];
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  function hex([h, s, l]) {
    h = (h % 360 + 360) % 360;
    s = Math.max(0, Math.min(1, s));
    l = Math.max(0, Math.min(1, l));
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
  var toward = (h, goal, by) => {
    const gap = (goal - h + 540) % 360 - 180;
    return h + Math.sign(gap) * Math.min(Math.abs(gap), by);
  };
  function tone(color, step = 1) {
    const [h, s, l] = hsl(color);
    return {
      deep: hex([toward(h, 260, 20), Math.min(1, s * 1.02), l - 0.24 * step]),
      shade: hex([toward(h, 260, 10), s, l - 0.115 * step]),
      base: color,
      light: hex([toward(h, 55, 8), Math.min(1, s * 1.04), l + 0.1 * step]),
      glint: hex([toward(h, 55, 12), s, l + 0.19 * step])
    };
  }
  var lineOf = (color) => {
    const [h, s] = hsl(color);
    return hex([toward(h, 275, 22), Math.min(0.5, s * 0.75), 0.2]);
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/roll.ts
  var KINDS = { small: 10, tall: 9, wide: 9, kid: 7, box: 5, dome: 5, column: 5, tv: 5, cat: 6, dog: 5, bear: 5, rabbit: 4, frog: 4, bird: 5, octopus: 4, elephant: 3, dino: 3, mushroom: 3, cactus: 3 };
  var OUTFITS = { tee: 8, stripes: 7, hoodie: 9, suit: 8, overalls: 8, turtleneck: 6, flannel: 7, hivis: 5, tracksuit: 7, apron: 5, hawaii: 7, labcoat: 5, dress: 5, baba: 4, hero: 4, space: 3 };
  var HATS = { none: 36, beanie: 7, cap: 7, nonla: 6, headphones: 7, tophat: 4, hardhat: 5, beret: 5, bow: 5, chef: 4, party: 3, crown: 3, viking: 3, flower: 5 };
  var EXTRAS = { none: 45, glasses: 12, shades: 4, moustache: 6, beard: 5, bowtie: 6, straps: 8, scarf: 8 };
  var HAIRS = { short: 6, side: 6, bob: 5, long: 5, afro: 3, bun: 4, spiky: 4, tails: 4, bald: 1 };
  var SKIN = ["#fbdcc0", "#f3c49b", "#dba071", "#b97a4e", "#96603f", "#7d4d35"];
  var HAIR = ["#33283a", "#5a3a2a", "#8f5a34", "#c98a3c", "#e6c56e", "#b5482f", "#8f93a5", "#bd8a9c", "#6d8f98"];
  var FUR = {
    box: ["#a9b2c0", "#d8d4c8", "#8fa7b8", "#c9a27a"],
    dome: ["#b8bec9", "#d9b98a", "#9db5a5", "#c98f86"],
    column: ["#c2c8d2", "#8e9bb0", "#d6c49a"],
    tv: ["#b98a5c", "#d8cfbf", "#7f8a99", "#c47a6a"],
    cat: ["#d99a5e", "#8d93a3", "#f3ece0", "#4d4759", "#b98e66", "#a08a78"],
    dog: ["#d0a068", "#f0e4d0", "#8a5f44", "#6d6672", "#b88a5a"],
    bear: ["#9a6a47", "#6b4b3a", "#efe9dd", "#c79a68", "#7d6a62"],
    rabbit: ["#f4ece4", "#b9a390", "#a9a3b3", "#a87e5c", "#d0ab84"],
    frog: ["#7fb45a", "#5a9d78", "#b3b84f", "#d08a4a"],
    bird: ["#f1cd5a", "#7fb0cf", "#e8e4da", "#d98a7a", "#6f8f6a"],
    octopus: ["#d9828a", "#8f86c4", "#e09a62", "#5fa3a8"],
    elephant: ["#9aa3b5", "#b7a6a8", "#7f8ea6"],
    dino: ["#7fae62", "#5f9c74", "#a0a852"],
    mushroom: ["#b8584c", "#b98a52", "#8a6f5a", "#a86a5e"],
    cactus: ["#6fa35f", "#4f8f6d"]
  };
  var CLOTH = ["#b8604f", "#6f8f6a", "#5f7da0", "#c79a52", "#4d587a", "#8a6350", "#4f8a88", "#a95f78", "#474b5a", "#8a9c55", "#d98d74", "#7fb0cf", "#d9c08a"];
  var PLAIN2 = ["#f4efe2", "#e9d9b8", "#3f4254", "#dfe5ea"];
  var LEGS = ["#4a5270", "#5d4a44", "#6f7686", "#3f4050", "#8a7a5e"];
  function dice(seed) {
    let a = 2166136261;
    for (const c of seed)
      a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = a + 1831565813 | 0;
      let v = Math.imul(a ^ a >>> 15, 1 | a);
      v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v;
      return ((v ^ v >>> 14) >>> 0) / 4294967296;
    };
  }
  var oneOf = (roll, list) => list[Math.floor(roll() * list.length)];
  var weighed = (roll, list, ok = () => true) => {
    const all = Object.entries(list).filter(([name]) => ok(name));
    let at = roll() * all.reduce((sum, [, w]) => sum + w, 0);
    for (const [name, w] of all)
      if ((at -= w) < 0)
        return name;
    return all[0][0];
  };
  var rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  var apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
  var muted = (c) => {
    const [h, s, l] = hsl(c);
    return hex([h, Math.min(s, 0.5), l]);
  };
  var isPale = (c) => hsl(c)[2] > 0.6;
  var isPerson = (kind) => ["small", "tall", "wide", "kid"].includes(kind);
  var isRobot = (kind) => ["box", "dome", "column", "tv"].includes(kind);
  var hasBareTop = (kind) => ["rabbit", "mushroom", "frog", "box", "tv", "dino"].includes(kind);
  function fits(p, extra) {
    if (extra === "none" || extra === "straps")
      return true;
    if (extra === "glasses" || extra === "shades")
      return !["frog", "dino", "cactus", "dome", "column", "box", "tv"].includes(p.kind);
    if (extra === "beard")
      return isPerson(p.kind) && p.kind !== "kid" && ["short", "side", "bald", "spiky"].includes(p.hair);
    if (extra === "moustache")
      return ["small", "tall", "wide", "bear", "dog", "cactus"].includes(p.kind);
    return !["suit", "turtleneck", "space", "hoodie", "baba", "labcoat"].includes(p.outfit);
  }
  function draw(seed, role, isOld = false) {
    const roll = dice(seed);
    const kind = weighed(roll, KINDS, (name) => !isOld || ["small", "tall", "wide", "box", "cat", "dog", "bear", "rabbit"].includes(name));
    const skins = isPerson(kind) ? SKIN : FUR[kind].filter((c) => apart(c, role) > 70), fur = oneOf(roll, skins.length ? skins : FUR[kind]), skin = isPerson(kind) ? fur : muted(fur);
    const isWhite = !isPerson(kind) && hsl(skin)[2] > 0.85;
    const hat = isOld ? "none" : weighed(roll, HATS, (name) => name === "none" || !(isWhite && ["chef", "hardhat"].includes(name)) && (!hasBareTop(kind) || name === "headphones" && kind !== "mushroom" && kind !== "frog" || name === "bow"));
    const outfit = isOld ? "robe" : weighed(roll, OUTFITS, (name) => !(isWhite && ["labcoat", "space"].includes(name)));
    const main = oneOf(roll, CLOTH.filter((c) => apart(c, skin) > 60 && apart(c, role) > 55));
    const second = oneOf(roll, PLAIN2.filter((c) => isPale(c) !== isPale(main)).concat(isPale(main) ? [] : ["#f4efe2"]));
    const hair = isOld ? oneOf(roll, ["bald", "side"]) : weighed(roll, HAIRS);
    return {
      kind,
      hat,
      outfit,
      skin,
      main: isOld ? "#8a76c8" : main,
      second,
      role,
      isOld,
      mark: oneOf(roll, ["plain", "spots", "stripes", "patch"]),
      hair,
      hairColor: isOld ? "#eceaf2" : oneOf(roll, HAIR.filter((c) => apart(c, skin) > 75)),
      legs: oneOf(roll, LEGS.filter((c) => apart(c, main) > 40)),
      hatColor: roll() < 0.6 ? role : oneOf(roll, CLOTH.filter((c) => apart(c, main) > 60)),
      extra: isOld ? "glasses" : weighed(roll, EXTRAS, (name) => fits({ kind, outfit, hat, hair }, name)),
      eyes: oneOf(roll, isPerson(kind) ? ["dot", "dot", "big"] : ["dot", "dot", "big", "wide"]),
      spin: Math.floor(roll() * 1000)
    };
  }
  var ROLES = ["#e07a45", "#3fa796", "#5b8bd0", "#e0b341", "#b5573c", "#c95f7b", "#6f9b4f", "#9a7b5f", "#5f6b8a", "#6d5aa6"];
  var ADVISOR_LOOK = ROLES.length - 1;
  var MEMORY = 400;
  var known = new Map;
  function personOf(roomId, { id, look, tint }) {
    const key = `${roomId}/${id}/${tint}/${look}`;
    const old = known.get(key);
    if (old !== undefined)
      return old;
    if (known.size >= MEMORY)
      known.clear();
    const person = draw(`${roomId}/${id}/${tint}`, ROLES[look] ?? ROLES[0], look === ADVISOR_LOOK);
    known.set(key, person);
    return person;
  }
  var isAlike = (a, b) => a.kind === b.kind || a.outfit === b.outfit || a.hat === b.hat && a.hat !== "none";
  var TRIES = 400;
  function saltFor(roomId, id, look, others) {
    for (let tint = 0;tint < TRIES; tint += 1)
      if (!others.some((one) => isAlike(one, personOf(roomId, { id, look, tint }))))
        return tint;
    return TRIES;
  }
  var leadOf = (roomId) => personOf(roomId, { id: "lead", look: 0, tint: 0 });
  var advisorSalt = (roomId) => saltFor(roomId, "advisor", ADVISOR_LOOK, [leadOf(roomId)]);
  var newcomerSalt = (roomId, id, look, present) => saltFor(roomId, id, look, [leadOf(roomId), personOf(roomId, { id: "advisor", look: ADVISOR_LOOK, tint: advisorSalt(roomId) }), ...present.map((one) => personOf(roomId, one))]);

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/record.ts
  var SEATS = 8;
  var REST_MS = 20000;
  var FAILED_MS = 5 * 60000;
  var HANDOFF_MS = 30000;
  var SAME_TRIP_MS = 5000;
  var LOOKS = 8;
  var KNOWN = ["Explore", "Plan", "general-purpose", "claude", "web-fetch", "code-reviewer"];
  var NAME_LENGTH = 40;
  var STEP_LENGTH = 90;
  var newRecord = (id, name, now) => ({
    v: 1,
    id,
    name: clean(name, NAME_LENGTH),
    startedAt: now,
    beatAt: now,
    activeAt: now,
    turn: "fresh",
    isBlocked: false,
    calls: [],
    left: null,
    steps: [],
    agents: [],
    tasks: [],
    given: [],
    handoffs: [],
    advisor: null
  });
  var turnStarted = (r, now) => ({ ...r, turn: "working", isStuck: false, turnAt: now, activeAt: now });
  var DAY_MS = 24 * 60 * 60000;
  function workAfter(r, now) {
    if (r.turn !== "working" || r.turnAt === undefined)
      return {};
    const before = r.work ?? [];
    const start = Math.max(r.turnAt, before.at(-1)?.[0] ?? 0);
    return { work: [...before.filter(([at]) => now - at < DAY_MS), [now, now - start]] };
  }
  var turnEnded = (r, isFailed, now) => ({
    ...r,
    ...!isFailed && workAfter(r, now),
    turn: isFailed ? "failed" : "ended",
    calls: [],
    advisor: quiet(r),
    activeAt: now
  });
  var blocked = (r, isBlocked, now) => r.isBlocked === isBlocked ? r : { ...r, isBlocked, activeAt: now };
  var leftOf = (used, size) => size ? Math.max(0, Math.min(100, Math.round((1 - used / size) * 20) * 5)) : null;
  function started(calls, callId, act) {
    return [...calls.filter((one) => one.endedAt === null && one.callId !== callId), { icon: act.icon, label: act.label, callId, endedAt: null }];
  }
  function finished(calls, callId, now) {
    const ending = calls.find((one) => one.callId === callId && one.endedAt === null);
    if (ending === undefined)
      return calls;
    const open = calls.filter((one) => one !== ending && one.endedAt === null);
    return open.length > 0 ? open : [{ ...ending, endedAt: now }];
  }
  function withCalls(r, agentId, now, change) {
    if (agentId === undefined)
      return { ...r, calls: change(r.calls), activeAt: now };
    if (!r.agents.some((one) => one.id === agentId))
      return r;
    return { ...r, activeAt: now, agents: r.agents.map((one) => one.id === agentId ? { ...one, calls: change(one.calls) } : one) };
  }
  var callStarted = (r, agentId, callId, act, now) => withCalls(r, agentId, now, (calls) => started(calls, callId, act));
  var callEnded = (r, agentId, callId, now) => withCalls(r, agentId, now, (calls) => finished(calls, callId, now));
  function seated(agents) {
    const taken = new Set(agents.filter((one) => one.phase !== "ended").map((one) => one.seat));
    return agents.map((one) => {
      if (one.phase === "ended")
        return one.seat === -1 ? one : { ...one, seat: -1 };
      if (one.seat !== -1)
        return one;
      const seat = Array.from({ length: SEATS }, (_, i) => i).find((i) => !taken.has(i)) ?? -1;
      taken.add(seat);
      return seat === -1 ? one : { ...one, seat };
    });
  }
  function hash(text) {
    let sum = 7;
    for (const letter of text)
      sum = sum * 31 + letter.codePointAt(0) >>> 0;
    return sum;
  }
  var lookOf = (type) => 1 + (KNOWN.includes(type) ? KNOWN.indexOf(type) : hash(type) % LOOKS);
  function newcomer(r, id, type, now) {
    const look = lookOf(type);
    const tint = newcomerSalt(r.id, id, look, r.agents.filter((one) => one.phase !== "ended"));
    return { id, type: clean(type, NAME_LENGTH), look, tint, seat: -1, phase: "running", calls: [], left: null, startedAt: now, endedAt: null };
  }
  var awake = (one) => ({ ...one, phase: "running", endedAt: null });
  function agentStarted(r, id, type, now) {
    const isKnown = r.agents.some((one) => one.id === id);
    const agents = isKnown ? r.agents.map((one) => one.id === id ? awake(one) : one) : [...r.agents, newcomer(r, id, type, now)];
    return { ...r, activeAt: now, agents: seated(agents) };
  }
  function handedOver(r, from, to, kind, now) {
    if (from === to || r.handoffs.some((one) => one.from === from && one.to === to && now - one.at < SAME_TRIP_MS))
      return r;
    return { ...r, handoffs: [...r.handoffs, { id: `${from}>${to}@${now}`, from, to, kind, at: now }] };
  }
  var quiet = (r) => r.advisor === null ? null : { ...r.advisor, callId: null };
  var PHASES = {
    pending: "running",
    running: "running",
    waiting: "waiting",
    idle: "waiting"
  };
  function agentsListed(r, list, now, asked = r.agents) {
    let isChanged = false;
    const agents = r.agents.map((one) => {
      if (!asked.some((other) => other.id === one.id))
        return one;
      const found = list.find((other) => other.id === one.id);
      const phase = PHASES[found?.status ?? ""] ?? "ended";
      const left = found ? leftOf(found.tokenCount, found.contextWindowSize) : one.left;
      if (phase === one.phase && left === one.left)
        return one;
      isChanged = true;
      if (phase !== "ended")
        return { ...one, phase, left, endedAt: null };
      return { ...one, phase, left, calls: [], endedAt: one.endedAt ?? now };
    });
    if (!isChanged)
      return r;
    const before = new Map(r.agents.map((one) => [one.id, one.phase]));
    const reporting = agents.filter((one) => one.phase === "ended" && before.get(one.id) !== "ended");
    return reporting.reduce((all, { id }) => {
      const found = list.find((other) => other.id === id);
      return found?.status === "killed" ? all : handedOver(all, id, found?.parentId ?? "lead", "report", now);
    }, { ...r, agents: seated(agents) });
  }
  var STATUSES = ["pending", "in_progress", "completed"];
  var isItem = (item) => typeof item === "object" && item !== null && ("content" in item) && typeof item.content === "string" && ("status" in item) && STATUSES.includes(item.status);
  function planChanged(r, input) {
    if (Array.isArray(input.items)) {
      return { ...r, steps: input.items.filter(isItem).map((item) => ({ text: clean(item.content, STEP_LENGTH), status: item.status })) };
    }
    const steps = r.steps.map((step) => ({ ...step }));
    if (input.advance === true) {
      const current = steps.find((step) => step.status === "in_progress");
      if (current)
        current.status = "completed";
      const next = steps.find((step) => step.status === "pending");
      if (next)
        next.status = "in_progress";
    }
    if (Array.isArray(input.done)) {
      for (const n of input.done) {
        const step = steps[Number(n) - 1];
        if (step)
          step.status = "completed";
      }
    }
    const chosen = steps[Number(input.start) - 1];
    if (chosen)
      chosen.status = "in_progress";
    return { ...r, steps };
  }
  var FILES = 20;
  function filesGiven(r, files) {
    const before = new Map(r.given.map((file) => [file.path, file.at]));
    const fresh = files.filter(({ path, at }) => at > (before.get(path) ?? -1)).map(({ path, at }) => ({ path, at, isAgain: before.has(path) }));
    const rest = r.given.filter(({ path }) => !fresh.some((file) => file.path === path));
    return { ...r, given: [...fresh, ...rest].slice(0, FILES) };
  }
  function pruned(r, now) {
    const agents = r.agents.filter((one) => one.endedAt === null || now - one.endedAt < REST_MS);
    const tasks = r.tasks.filter((one) => one.endedAt === null || now - one.endedAt < (one.status === "fail" ? FAILED_MS : REST_MS));
    const handoffs = r.handoffs.filter((one) => now - one.at < HANDOFF_MS);
    const isSame = agents.length === r.agents.length && tasks.length === r.tasks.length && handoffs.length === r.handoffs.length;
    return isSame ? r : { ...r, agents, tasks, handoffs };
  }
  function limitsRead(r, list, now) {
    if (list.length === 0)
      return r;
    const windows = list.map((one) => ({ kind: one.kind, used: one.percentUsed, resetsAt: Date.parse(one.resetsAt ?? "") || null }));
    const isSame = JSON.stringify(windows) === JSON.stringify(r.limits?.windows);
    return isSame && r.turn !== "working" ? r : { ...r, limits: { at: now, windows } };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/settings.ts
  var DEFAULTS = { done: 24, open: 72, lang: 0, auto: false, looks: {} };
  var LONGEST_HOURS = 7 * 24;

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/english.ts
  var EN = {
    "Văn phòng. Lăn chuột để xem, phím mũi tên để sang khu bên cạnh.": "Office. Scroll to look around, arrow keys to move to the next area.",
    "Các phòng ở đầu văn phòng": "Rooms at the top of the office",
    "File của session": "Session files",
    "Danh sách session": "Session list",
    "Tìm session": "Find a session",
    "Tùy chọn": "Options",
    "Đóng tùy chọn": "Close options",
    "Nhóm tùy chọn": "Option groups",
    "Đóng shop": "Close shop",
    "Thư viện": "Library",
    "Đóng thư viện": "Close library",
    "Giám đốc": "Director",
    "Đóng bảng giám đốc": "Close director board",
    "Các session": "Sessions",
    "Cửa sổ": "Window",
    "Luôn ở trên cùng": "Always on top",
    "Di chuyển và đóng": "Move and close",
    "Giữ và kéo để di chuyển cửa sổ": "Hold and drag to move the window",
    "Đóng cửa sổ": "Close window",
    "Đang mở cửa văn phòng…": "Opening the office…",
    "Phòng làm việc": "Office",
    "chạy lệnh": "running command",
    "tìm code": "searching code",
    "tìm web": "searching web",
    "tìm công cụ": "finding tools",
    "giao việc": "handing off work",
    "nhắn tin": "sending message",
    "đọc skill": "reading skill",
    "Bé ma": "Little ghost",
    "Robot vàng": "Gold robot",
    "Người ngoài hành tinh": "Alien",
    Ninja: "Ninja",
    "Bộ xương": "Skeleton",
    "Rồng con": "Baby dragon",
    "Phù thủy": "Wizard",
    "Người tuyết": "Snowman",
    "Tuần lộc": "Reindeer",
    "Lân con": "Lion dancer",
    "đang nghĩ": "thinking",
    "chờ bạn!": "waiting for you!",
    "bị lỗi": "error",
    "đợi agent": "waiting for agent",
    "+{n} agent": "+{n} {n|agent|agents}",
    "sẵn sàng": "ready",
    "đã xong": "done",
    xong: "done",
    "đang đợi": "waiting",
    "đang góp ý": "giving advice",
    "đang ngủ gật": "dozing off",
    "Cố vấn {model}": "Advisor {model}",
    "Xong cả {n} khâu": "All done: {n} {n|step|steps}",
    "cần bạn": "needs you",
    "đang làm": "working",
    "đang nghỉ": "resting",
    "Tên trên đầu nhân vật": "Name above the character",
    "Xem nhân vật khác": "More characters",
    "Để trống thì không hiện tên": "Leave empty to hide the name",
    "Nhân vật đặc biệt": "Special characters",
    "Nhân viên và khách": "Staff and guests",
    "Nhân vật {n}": "Character {n}",
    "{n} file": "{n} {n|file|files}",
    "Mở danh sách {n} file của {name}": "Open the list of {n} {n|file|files} of {name}",
    "Bấm để mở": "Click to open",
    "Bỏ {name} khỏi danh sách": "Remove {name} from the list",
    "Bỏ tất cả {n} file": "Remove all {n} files",
    "Đã bỏ {n} file khỏi danh sách. File trên máy vẫn còn.": "Removed {n} files from the list. The files stay on your computer.",
    "Bỏ khỏi danh sách": "Remove from the list",
    "File trên máy vẫn còn": "The file is not deleted",
    "Đóng danh sách file": "Close the file list",
    "File của {name}": "Files of {name}",
    "{name}: bớt": "{name}: previous",
    "{name}: thêm": "{name}: next",
    "Sếp ria mép": "Moustache boss",
    Shipper: "Delivery rider",
    "Mèo bán hàng": "Shop cat",
    "Cú thủ thư": "Owl librarian",
    "Gỗ ấm": "Warm wood",
    "Trà đá": "Iced tea",
    "Nhà kính": "Greenhouse",
    Arcade: "Arcade",
    "Biển": "Seaside",
    "Xưởng": "Workshop",
    "Tết": "Tet",
    "Gọi ngay": "Call now",
    "Đồ cho hội chợ ở cuối văn phòng": "Fair items at the end of the office",
    "UFO chỉ bay ban đêm": "UFO flies only at night",
    "Bày ra": "Set out",
    "Cất đi": "Put away",
    "Mua · {n} xu": "Buy · {n} {n|coin|coins}",
    "Đã gặp {met}/{all}. Bấm vào khách đi dạo để làm quen.": "Met {met}/{all}. Click a walking guest to say hi.",
    "Đã gặp {n} lần": "Met {n} {n|time|times}",
    "Chuyển động": "Animation",
    "Tiết kiệm": "Saver",
    "Tự động": "Auto",
    "Mượt nhất": "Smoothest",
    "Khách": "Guests",
    "Khách đi dạo": "Walking guests",
    "Không": "None",
    "Ít": "Few",
    "Vừa": "Some",
    "Đông": "Many",
    "Khách trò chuyện": "Guest chatter",
    "Tắt": "Off",
    "Thỉnh thoảng": "Sometimes",
    "Nhiều": "Often",
    "Khách nghịch nhau": "Guest pranks",
    "Chuyện bất ngờ": "Surprise events",
    "Cảnh": "Scene",
    "Ngoài cửa sổ": "Window view",
    "Theo giờ thật": "Real time",
    "Luôn là ngày": "Always day",
    "Trang trí mùa": "Season decor",
    Noel: "Christmas",
    "Bảng trên tường": "Wall board",
    "Luân phiên": "Rotate",
    "Hạn mức": "Limits",
    "Hôm nay": "Today",
    "Tiệc khi xong": "Party when done",
    Chung: "General",
    "Ngôn ngữ": "Language",
    "Tiếng Việt": "Tiếng Việt",
    English: "English",
    "Tự mở cùng Claude": "Open with Claude",
    "Âm báo": "Alert sounds",
    "Phòng đã xong": "Finished rooms",
    "Giữ 1 giờ": "Keep 1 hour",
    "Giữ 4 giờ": "Keep 4 hours",
    "Giữ 12 giờ": "Keep 12 hours",
    "Giữ 1 ngày": "Keep 1 day",
    "Giữ 3 ngày": "Keep 3 days",
    "Giữ 7 ngày": "Keep 7 days",
    "Phòng còn việc": "Unfinished rooms",
    "{n} xu": "{n} {n|coin|coins}",
    "Khách hiếm! Lần đầu gặp {name}: +{n} xu": "Rare guest! You met {name}: +{n} {n|coin|coins}",
    "Lần đầu gặp {name}: +{n} xu": "You met {name}: +{n} {n|coin|coins}",
    "Đã bỏ {name} khỏi danh sách. File trên máy vẫn còn.": "Removed {name} from the list. The file stays on your computer.",
    "Bấm “Mở văn phòng” trong Claude một lần, rồi thử lại.": "Click “Open office” in Claude once, then try again.",
    "Đã mở {name}": "Opened {name}",
    "Đã chỉ ra trong thư mục: {name}": "Shown in its folder: {name}",
    "File không còn ở đó. Đã mở thư mục của {name}": "The file is gone. Opened the folder of {name}",
    "Không còn thấy {name}": "Can't find {name} any more",
    "Không mở được {name}": "Couldn't open {name}",
    "Đang mở {name}…": "Opening {name}…",
    "Chưa mở được {name}.": "Couldn't open {name} yet.",
    "Đang mở {name} trong {app}…": "Opening {name} in {app}…",
    "Đã mở {name} trong {app}.": "Opened {name} in {app}.",
    "Không thấy {name} trong app {app}.": "Can't find {name} in the {app} app.",
    "{n} session": "{n} {n|session|sessions}",
    "Chưa lưu được cho mọi session.": "Not saved for all sessions yet.",
    "Đã mua. Hội chợ không hiện khi cửa sổ là dải trên hoặc dưới.": "Bought. The fair is hidden when the window is a top or bottom strip.",
    "Chưa có session nào đang mở.": "No session is open yet.",
    "Mọi session đều đang được ẩn.": "All sessions are hidden.",
    "Các session đang mở còn chạy bản cũ. Hãy nhắn một câu ở một session để nó lên bản mới.": "Open sessions still run the old version. Send a message in one to update it.",
    'Hãy mở cửa sổ này bằng nút "Mở văn phòng" trong pane agent-office.': 'Open this window with the "Open office" button in the agent-office pane.',
    "chưa có số liệu": "no data yet",
    "Kiểu cửa sổ": "Window type",
    "Vị trí": "Position",
    "Dải mép": "Edge strip",
    "Trái": "Left",
    "Nửa màn hình": "Half screen",
    "Góc": "Corner",
    "Trên trái": "Top left",
    "Trên phải": "Top right",
    "Dưới trái": "Bottom left",
    "Dưới phải": "Bottom right",
    "Toàn màn hình": "Full screen",
    "Kín màn hình": "Fill screen",
    "Đang ẩn": "Hidden",
    "Không có session nào tên như vậy.": "No session has that name.",
    "Mở {name} trong {app}": "Open {name} in {app}",
    "Mở trong {app}": "Open in {app}",
    "Phòng Codex": "Codex rooms",
    "Hạn mức token của Codex": "Codex token limits",
    "Hiện": "Show",
    "Hiện lại phòng {name}": "Show {name}'s room",
    "Tạm ẩn phòng {name}": "Hide {name}'s room",
    "Hiện lại phòng này": "Show this room again",
    "Tạm ẩn phòng này": "Hide for now",
    "Session không bị ảnh hưởng. Phòng hiện lại khi bạn nhắn tiếp.": "The session is not affected. The room comes back when you send a message.",
    "Đèn dung nham": "Lava lamp",
    "Khách đứng ngắm rồi nảy ra ý tưởng": "Guests stop to look and get an idea",
    "Máy kẹo": "Gumball machine",
    "Ai đi ngang cũng xin một viên": "Everyone passing by asks for one",
    "Nhà cây cho mèo": "Cat tree",
    "Mèo có chỗ ngủ trưa": "A napping spot for the cat",
    "Bể cá": "Fish tank",
    "Chỗ để thư giãn": "A place to relax",
    "Bao cát": "Punching bag",
    "Xả giận sau khi test lỗi": "Let off steam after failed tests",
    "Xe bỏng ngô": "Popcorn cart",
    "Thơm cả sảnh": "Smells great",
    "Máy nghe nhạc": "Jukebox",
    "Khách nhảy trước máy": "Guests dance in front of it",
    "Máy gắp thú": "Claw machine",
    "Suýt được rồi": "So close",
    "Bàn bóng bàn": "Ping-pong table",
    "Hai người chơi": "For two players",
    "Đàn piano": "Piano",
    "Có khách biết đàn thật": "Some guests can really play",
    "Bể bóng": "Ball pit",
    "Nhảy vào nghịch": "Jump in and play",
    "Bàn bi-a": "Pool table",
    "Tượng robot vàng": "Gold bot statue",
    "Để khoe": "For showing off",
    "Cúp điện": "Power cut",
    "Thả chuột": "Loose mouse",
    "Đi kiểm tra": "Boss inspects",
    "Rồng rắn": "Conga line",
    "Gọi pizza": "Order pizza",
    "Gọi UFO": "Call a UFO",
    "Dân văn phòng": "Office worker",
    "Người cao": "Tall one",
    "Người tròn": "Round one",
    "Nhóc": "Kid",
    "Robot hộp": "Box robot",
    "Robot vòm": "Dome robot",
    "Robot cột": "Column robot",
    "Robot tivi": "TV robot",
    "Mèo": "Cat",
    "Chó": "Dog",
    "Gấu": "Bear",
    "Thỏ": "Rabbit",
    "Ếch": "Frog",
    Chim: "Bird",
    "Bạch tuộc": "Octopus",
    Voi: "Elephant",
    "Khủng long": "Dinosaur",
    "Nấm": "Mushroom",
    "Xương rồng": "Cactus",
    "Khách thường": "Regular guest",
    Shop: "Shop",
    "Bấm để xem nó ở đâu": "Click to see where it is",
    "Bấm để xem cách ủng hộ": "Click to see how to support",
    "Văn phòng này miễn phí. Nếu nó làm bạn vui, bạn có thể mời tác giả một ly trà đá.": "This office is free. If it makes you smile, you can treat the author to an iced tea.",
    "Quét bằng app ngân hàng hoặc MoMo": "Scan with your bank app or MoMo (Vietnam bank accounts only)",
    "Ủng hộ qua GitHub": "Support on GitHub",
    "Đóng bảng ủng hộ": "Close support sheet",
    "Về như ban đầu": "Reset to default",
    "Đóng bảng trang trí": "Close the decor board",
    "Nhân vật": "Character",
    "Phòng": "Room",
    "Trang trí phòng {name}": "Decorate the room of {name}",
    "vừa rồi": "just now",
    "{n} phút trước": "{n} min ago",
    "{n} giờ trước": "{n} {n|hour|hours} ago",
    "Mới": "New",
    "Mới update": "Updated",
    "Đã mở": "Opened",
    "Bị lỗi": "Error",
    "Cần bạn": "Needs you",
    "Đang làm": "Working",
    "Đang nghỉ": "Resting",
    "Sẵn sàng": "Ready",
    "xong {ago}": "done {ago}",
    "Đã xong": "Done",
    "{n} cần bạn": "{n} waiting",
    "{n} đang làm": "{n} working",
    "Bấm để mở trong {app}. Chuột phải để trang trí.": "Click to open in {app}. Right-click to decorate.",
    "Khâu {at}/{all}: {text}": "Step {at}/{all}: {text}",
    "App đã tạm tắt session này. Nhắn tiếp là nó chạy lại.": "The app paused this session. Send a message to start it again.",
    "Context đã dùng": "Context used",
    "Bạn có {n} xu": "You have {n} {n|coin|coins}",
    "Bấm để mua đồ cho hội chợ, hoặc gọi pizza": "Click to buy fair items or order pizza",
    "Đã gặp {met}/{all} khách": "Met {met}/{all} guests",
    "Bấm để mở sổ khách": "Click for guest book",
    "Phòng giám đốc": "Director's room",
    "Chưa có session nào cần bạn": "No session needs you yet",
    "Bấm để đặt tên và chọn nhân vật của bạn": "Click to choose your name and character",
    "{n} session cần bạn": "{n} {n|session needs|sessions need} you",
    "Bấm để tới, bấm nữa để sang session kế. Chuột phải để đổi tên và nhân vật.": "Click to go there, again for the next one. Right-click to set name and look.",
    "Đã mở hết": "All opened",
    "Mới nhất: {name}": "Latest: {name}",
    "Bấm để xem danh sách": "Click to see the list",
    "5 giờ": "5 hrs",
    "Tuần": "Week",
    "Chi phí": "Costs",
    CN: "Sun",
    T2: "Mon",
    T3: "Tue",
    T4: "Wed",
    T5: "Thu",
    T6: "Fri",
    T7: "Sat",
    "{n}p": "{n}m",
    "{h}g{m}": "{h}h{m}",
    "Hạn mức token của tài khoản": "Account token limits",
    "Chưa có số liệu, sẽ có sau lượt trả lời tới": "No data yet. It shows after the next reply",
    "làm mới lúc {time} {day}": "resets {time} {day}",
    "Hôm nay: {turns} lượt xong, {time} làm việc, {files} file": "Today: {turns} {turns|turn|turns} done, {time} of work, {files} {files|file|files}",
    "Lâu nhất: {name}, {time}": "Longest: {name}, {time}",
    "Không mở được Edge. Bạn mở tệp này bằng trình duyệt: {url}": "Couldn't open Edge. Open this file in a browser: {url}",
    "(lỗi)": "(error)",
    "Mở phòng làm việc của các agent": "Open the office of your agents",
    'Đã mở phòng làm việc cạnh chat. Bấm "Mở văn phòng" để xem cả văn phòng ở cửa sổ riêng.': 'Office opened next to the chat. Click "Open office" to see it all in its own window.',
    "Mở văn phòng": "Open office",
    "chưa có kế hoạch": "no plan yet",
    "+{n} session khác trong văn phòng": "+{n} more {n|session|sessions} in the office",
    "Bật": "On",
    "Phải": "Right",
    "Hiếm": "Rare",
    "Chỉ ban đêm": "Night only",
    "Chỉ dịp Noel": "Christmas only",
    "Chỉ dịp Tết": "Tet only",
    "Trên": "Top",
    "Dưới": "Bottom"
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/tongue.ts
  var tongue = "vi";
  var setTongue = (next) => void (tongue = next);
  var spoken = () => tongue;
  function filled(text, values) {
    return text.replace(/\{(\w+)(?:\|([^|{}]*)\|([^|{}]*))?\}/g, (_, name, one, many) => one === undefined || many === undefined ? String(values[name] ?? "") : values[name] === 1 ? one : many);
  }
  var tr = (text, values = {}) => filled(tongue === "en" ? EN[text] : text, values);
  var trIfOurs = (text) => tongue === "en" && Object.hasOwn(EN, text) ? EN[text] : text;

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/rooms.ts
  var LOOK = 45;
  var DARK_MS = 10 * 60000;
  var GONE_MS = 20 * 60000;
  var SILENT_MS = 60000;
  var HOUR_MS = 60 * 60000;
  var LINGER_MS = 3000;
  var MAX_RACKS = 3;
  var SOFA = 2;
  var THEMES = 4;
  var LIMITS = ["seven_day", "five_hour"];
  var THINKING = { icon: "think", label: "đang nghĩ" };
  function busyAct(calls, now) {
    const last = calls.at(-1);
    const isFresh = last !== undefined && (last.endedAt === null || now - last.endedAt <= LINGER_MS);
    return isFresh ? { icon: last.icon, label: last.label } : THINKING;
  }
  var WAITING = { icon: "wait", label: "chờ bạn!" };
  var needsPerson = (r) => r.isBlocked || r.turn === "ended" && r.isStuck === true;
  function leadAct(r, isHelped, isLit, now) {
    if (needsPerson(r))
      return WAITING;
    if (r.turn === "working")
      return busyAct(r.calls, now);
    if (r.turn === "failed")
      return { icon: "error", label: "bị lỗi" };
    if (isHelped)
      return { icon: "hold", label: "đợi agent" };
    if (r.turn === "fresh")
      return { icon: "ready", label: "sẵn sàng" };
    return isLit && r.steps.some((step) => step.status !== "completed") ? WAITING : { icon: "done", label: "đã xong" };
  }
  var spokenAct = (act) => ({ ...act, label: trIfOurs(act.label) });
  function figureOf(one, now) {
    const act = one.phase === "ended" ? { icon: "done", label: "xong" } : one.phase === "waiting" ? { icon: "hold", label: "đang đợi" } : busyAct(one.calls, now);
    return { id: one.id, name: clean(one.type.split(":").pop(), 15), seat: one.seat, look: one.look, tint: one.tint, act: spokenAct(act), left: one.left };
  }
  var isAdvisor = (one) => /\badvis[oe]r\b/i.test(one.type);
  function advisorOf(r, now) {
    const agent = r.agents.findLast((one) => isAdvisor(one) && one.phase !== "ended");
    const model = /fable|opus|sonnet|haiku/i.exec(r.advisor?.model ?? "")?.[0].toLowerCase() ?? "";
    const own = r.advisor?.callId ? { icon: "think", label: "đang góp ý" } : { icon: "sleep", label: "đang ngủ gật" };
    return {
      id: "advisor",
      name: tr("Cố vấn {model}", { model: `${model.charAt(0).toUpperCase()}${model.slice(1)}` }).trim(),
      seat: -1,
      look: ADVISOR_LOOK,
      tint: advisorSalt(r.id),
      act: spokenAct(agent ? busyAct(agent.calls, now) : own),
      left: agent?.left ?? null
    };
  }
  function tripsOf(r) {
    const advisors = r.agents.filter(isAdvisor).map((one) => one.id);
    const nameOf = (id) => advisors.includes(id) ? "advisor" : id;
    return r.handoffs.map(({ id, from, to, kind }) => ({ id, from: nameOf(from), to: nameOf(to), kind })).filter((one) => one.from !== one.to);
  }
  function boardOf(steps) {
    if (steps.length === 0)
      return null;
    const marks = steps.map((step) => step.status);
    const active = marks.indexOf("in_progress");
    const current = active === -1 ? marks.indexOf("pending") : active;
    if (current === -1)
      return { text: tr("Xong cả {n} khâu", { n: steps.length }), next: null, at: steps.length, marks };
    const next = steps.find((step, i) => step.status === "pending" && i !== current);
    return { text: steps[current].text, next: next?.text ?? null, at: current + 1, marks };
  }
  var URGENCY = { fail: 0, run: 1, ok: 2 };
  function cardOf({ path, at, isAgain }) {
    const cut = path.lastIndexOf("/");
    return { key: `${hash(path).toString(36)}${path.length.toString(36)}`, name: path.slice(cut + 1), folder: path.slice(0, cut), at, isAgain };
  }
  var isAway = (r, now) => now - r.beatAt > SILENT_MS;
  var hasWorkLeft = (r) => needsPerson(r) || r.turn !== "ended" || r.steps.some((step) => step.status !== "completed");
  var hasRoom = (r, now, { done, open }) => r.turn === "fresh" ? !isAway(r, now) && r.isReopened !== true : now - r.activeAt < (hasWorkLeft(r) ? open : done) * HOUR_MS;
  var stopped = (r) => ({ ...r, calls: [], agents: [], tasks: [], turn: r.turn === "working" ? "failed" : r.turn });
  function roomOf(known2, now, { looks }) {
    const look = looks[known2.id];
    const r = isAway(known2, now) ? stopped(known2) : known2;
    const live = r.agents.filter((one) => one.phase !== "ended");
    const isLit = needsPerson(r) || r.turn === "working" || live.length > 0 || now - r.activeAt < DARK_MS;
    const tasks = [...r.tasks].sort((a, b) => URGENCY[a.status] - URGENCY[b.status] || a.startedAt - b.startedAt);
    return {
      id: r.id,
      name: r.name,
      theme: hash(r.id) % THEMES,
      kit: look?.kit ?? null,
      isLit,
      lead: { id: "lead", name: "Claude", seat: -1, look: 0, tint: look?.tint ?? 0, act: spokenAct(leadAct(r, live.length > 0, isLit, now)), left: r.left },
      helpers: live.filter((one) => one.seat !== -1 && !isAdvisor(one)).sort((a, b) => a.seat - b.seat).map((one) => figureOf(one, now)),
      waitingSeats: live.filter((one) => one.seat === -1 && !isAdvisor(one)).length,
      resting: r.agents.filter((one) => !isAdvisor(one) && one.phase === "ended" && one.endedAt !== null && now - one.endedAt < REST_MS).sort((a, b) => a.endedAt - b.endedAt).slice(-SOFA).map((one) => figureOf(one, now)),
      racks: tasks.slice(0, MAX_RACKS).map(({ id, label, status }) => ({ id, label, status })),
      moreRacks: Math.max(0, tasks.length - MAX_RACKS),
      agentCount: 1 + live.length,
      taskCount: tasks.filter((one) => one.status === "run").length,
      board: boardOf(r.steps),
      files: r.given.map(cardOf),
      handoffs: tripsOf(r),
      advisor: advisorOf(r, now),
      isAsking: r.advisor?.callId != null,
      isAway: r !== known2,
      turnAt: r.turnAt ?? 0,
      since: r.turn === "working" && !r.isBlocked ? null : r.activeAt
    };
  }
  function limitsOf(records, now) {
    const [latest] = records.flatMap((r) => r.limits ?? []).sort((a, b) => b.at - a.at);
    const windows = [...latest?.windows ?? []].sort((a, b) => LIMITS.indexOf(b.kind) - LIMITS.indexOf(a.kind));
    return windows.map(({ kind, used, resetsAt }) => resetsAt !== null && resetsAt <= now ? { kind, used: 0, resetsAt: null } : { kind, used: Math.min(100, Math.round(used)), resetsAt });
  }
  var workOf = (records, now) => records.flatMap(({ name, work = [], given }) => {
    const turns = work.filter(([at]) => now - at < 24 * HOUR_MS);
    return turns.length === 0 ? [] : [{ name, turns, files: given.map((file) => file.at).filter((at) => now - at < 24 * HOUR_MS) }];
  });
  var floorOf = (records, now, settings = DEFAULTS) => ({
    rooms: records.filter((r) => hasRoom(r, now, settings)).sort((a, b) => a.startedAt - b.startedAt || (a.id < b.id ? -1 : 1)).map((r) => roomOf(r, now, settings)),
    moreRooms: 0,
    limits: limitsOf(records, now),
    work: workOf(records, now)
  });
  function moodOf({ isLit, lead }) {
    if (lead.act.icon === "wait" || lead.act.icon === "error")
      return "needs";
    if (!isLit)
      return "asleep";
    return lead.act.icon === "done" || lead.act.icon === "ready" ? "done" : "works";
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/dom.ts
  var make = (tag, className = "", text = "") => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  function reword(say) {
    for (const name of ["aria-label", "placeholder"])
      for (const node of document.querySelectorAll(`[${name}]`))
        node.setAttribute(name, say(node.getAttribute(name)));
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const node = texts.currentNode;
      const words = node.nodeValue.trim();
      if (words !== "" && node.parentElement?.tagName !== "SCRIPT")
        node.nodeValue = say(words);
    }
  }
  var write = (node, text) => {
    if (node.textContent !== text)
      node.textContent = text;
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/room.ts
  var exports_room = {};
  __export(exports_room, {
    wingLoad: () => wingLoad,
    wingFront: () => wingFront,
    wingBack: () => wingBack,
    windows: () => windows,
    wall: () => wall,
    treeIn: () => treeIn,
    tome: () => tome,
    sofaFront: () => sofaFront,
    sofaBack: () => sofaBack,
    skyIn: () => skyIn,
    shutLoad: () => shutLoad,
    shut: () => shut,
    shelf: () => shelf,
    server: () => server,
    screen: () => screen2,
    rug: () => rug,
    roll: () => roll,
    plant: () => plant,
    plainChair: () => plainChair,
    pileRing: () => pileRing,
    pile: () => pile,
    paperBubble: () => paperBubble,
    paper: () => paper,
    mug: () => mug,
    load: () => load,
    levelOf: () => levelOf,
    leafAt: () => leafAt,
    laptop: () => laptop,
    lamp: () => lamp,
    hillsIn: () => hillsIn,
    frames: () => frames,
    framed: () => framed,
    floor: () => floor,
    door: () => door,
    dial: () => dial,
    desk: () => desk,
    crestsAt: () => crestsAt,
    cooler: () => cooler,
    coffee: () => coffee,
    cloudsIn: () => cloudsIn,
    clock: () => clock,
    chair: () => chair,
    cat: () => cat,
    bubble: () => bubble,
    book: () => book,
    between: () => between,
    WOOD: () => WOOD,
    SPINES: () => SPINES,
    PAPER: () => PAPER,
    METAL: () => METAL,
    LEAF: () => LEAF,
    FAIR: () => FAIR,
    DARK: () => DARK,
    BRASS: () => BRASS
  });

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/kit.ts
  class Pix {
    w;
    h;
    dots;
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.dots = new Array(w * h).fill(null);
    }
    get(x, y) {
      return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.dots[y * this.w + x];
    }
    set(x, y, color) {
      x = Math.round(x);
      y = Math.round(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h)
        this.dots[y * this.w + x] = color;
      return this;
    }
    rect(x, y, w, h, color) {
      for (let j = 0;j < h; j += 1)
        for (let i = 0;i < w; i += 1)
          this.set(x + i, y + j, color);
      return this;
    }
    box(x, y, w, h, color, r = 1) {
      for (let j = 0;j < h; j += 1) {
        const edge = Math.min(j, h - 1 - j);
        const cut = edge < r ? [0, 1, 2, 4, 6][r - edge] : 0;
        this.rect(x + cut, y + j, w - 2 * cut, 1, color);
      }
      return this;
    }
    oval(cx, cy, rx, ry, color) {
      for (let y = Math.floor(cy - ry);y <= cy + ry; y += 1)
        for (let x = Math.floor(cx - rx);x <= cx + rx; x += 1) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy > 1)
            continue;
          const c = typeof color === "string" ? color : color(dx, dy, x, y);
          if (c)
            this.set(x, y, c);
        }
      return this;
    }
    line(x0, y0, x1, y1, color) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0;i <= n; i += 1)
        this.set(x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), color);
      return this;
    }
    rows(x, y, rows, colors) {
      rows.forEach((row, j) => [...row].forEach((letter, i) => colors[letter] && this.set(x + i, y + j, colors[letter])));
      return this;
    }
    put(other, x, y, isFlipped = false) {
      for (let j = 0;j < other.h; j += 1)
        for (let i = 0;i < other.w; i += 1) {
          const c = other.get(isFlipped ? other.w - 1 - i : i, j);
          if (c)
            this.set(x + i, y + j, c);
        }
      return this;
    }
    over(x, y, w, h, change) {
      for (let j = y;j < y + h; j += 1)
        for (let i = x;i < x + w; i += 1) {
          const c = this.get(i, j);
          if (c)
            this.set(i, j, change(c, i, j));
        }
      return this;
    }
  }
  var speck = (x, y, seed = 1) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/brush.ts
  var t = (color, step = 1) => tone(color, step);
  var pick = (c, n, steps) => n > 0.8 && steps === 4 ? c.glint : n > 0.52 ? c.light : n < -0.46 ? c.deep : n < -0.14 ? c.shade : c.base;
  function ball(pix, cx, cy, rx, ry, c, o = {}) {
    const { flat = 1, steps = 3 } = o;
    return pix.oval(cx, cy, rx, ry, (dx, dy) => pick(c, 1 - Math.hypot(dx + 0.36, dy + 0.46) * (flat < 1 ? 0.96 : 1.04), steps));
  }
  function slab(pix, x, y, w, h, c, r = 2) {
    pix.box(x, y, w, h, c.base, r);
    const edge = (i, j) => pix.get(i, j) !== null;
    for (let i = x + r;i < x + w - r; i += 1) {
      pix.set(i, y, c.light);
      pix.set(i, y + h - 1, c.shade);
      if (h > 7)
        pix.set(i, y + h - 2, c.shade);
    }
    for (let j = y + r;j < y + h - r; j += 1) {
      pix.set(x, j, c.light);
      for (let k = 1;k <= (w > 9 ? 3 : 2); k += 1)
        if (edge(x + w - k, j))
          pix.set(x + w - k, j, c.shade);
    }
    return pix;
  }
  function bar(pix, x0, y0, x1, y1, w, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), isFlat = Math.abs(x1 - x0) > Math.abs(y1 - y0);
    for (let i = 0;i <= n; i += 1) {
      const [x, y] = [Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)];
      for (let k = 0;k < w; k += 1)
        pix.set(x + (isFlat ? 0 : k - Math.floor(w / 2)), y + (isFlat ? k - Math.floor(w / 2) : 0), k === 0 ? c.light : k === w - 1 && w > 2 ? c.shade : c.base);
    }
    return pix;
  }
  function edge(pix, isOpen = true) {
    const before = [...pix.dots], at = (x, y) => x < 0 || y < 0 || x >= pix.w || y >= pix.h ? null : before[y * pix.w + x];
    for (let y = 0;y < pix.h; y += 1)
      for (let x = 0;x < pix.w; x += 1) {
        if (at(x, y))
          continue;
        const near = at(x, y + 1) ?? at(x + 1, y) ?? at(x - 1, y) ?? (isOpen ? null : at(x, y - 1));
        if (near)
          pix.set(x, y, lineOf(near));
      }
    return pix;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/signs.ts
  var INK = "#3a2a3f";
  var CREAM = "#fffaf0";
  var RED = { paper: "#e2512f", edge: "#7a2415", foot: "#c23f20" };
  function shape(w, h, isAlert) {
    const pix = new Pix(w, h);
    const [paper, line, foot] = isAlert ? [RED.paper, RED.edge, RED.foot] : [CREAM, INK, "#eadfc8"];
    const [body, middle] = [h - 4, w / 2];
    pix.box(0, 0, w, body, line, 2);
    for (let i = 0;i < 4; i += 1)
      pix.rect(middle - 4 + i, body + i, 8 - 2 * i, 1, line);
    pix.box(1, 1, w - 2, body - 2, paper, 2);
    for (let i = 0;i < 3; i += 1)
      pix.rect(middle - 3 + i, body - 1 + i, 6 - 2 * i, 1, paper);
    return pix.rect(3, body - 3, w - 6, 1, foot);
  }
  var DRAW = {
    wait: (pix) => void pix.box(11, 4, 4, 9, "#ffffff", 1).box(11, 15, 4, 4, "#ffffff", 1),
    error(pix) {
      for (let i = 0;i < 3; i += 1)
        pix.line(7 + i, 5, 16 + i, 16, "#ffffff").line(16 + i, 5, 7 + i, 16, "#ffffff");
    },
    wake(pix) {
      for (const x of [7, 15])
        pix.box(x, 4, 4, 9, "#d8412f", 1).rect(x + 1, 5, 1, 6, "#f08a6a").box(x, 15, 4, 4, "#d8412f", 1).set(x + 1, 16, "#f08a6a");
    },
    think0: (pix) => dots(pix, 0),
    think1: (pix) => dots(pix, 1),
    think2: (pix) => dots(pix, 2),
    done(pix) {
      for (let i = 0;i < 3; i += 1) {
        const green = i === 2 ? "#1f7a4e" : "#36b377";
        pix.line(6, 11 + i, 10, 15 + i, green).line(10, 15 + i, 19, 6 + i, green);
      }
    },
    run(pix) {
      pix.box(4, 4, 18, 14, "#2a2740", 1).rect(5, 4, 16, 3, "#57527a").set(6, 5, "#ff7a66").set(8, 5, "#f2c14e").set(10, 5, "#4fd894");
      for (const x of [7, 8])
        pix.line(x, 9, x + 3, 12, "#4fd894").line(x + 3, 12, x, 15, "#4fd894");
      pix.rect(13, 15, 6, 1, "#d9f7e6");
    },
    search(pix) {
      pix.oval(11, 9.5, 6.4, 6.4, INK).oval(11, 9.5, 4.6, 4.6, "#9fd8ea").rect(8, 7, 3, 1, "#ffffff").rect(8, 8, 1, 2, "#ffffff");
      ["#6d432c", "#c9824c", "#8a5638"].forEach((wood, i) => pix.line(15 + i, 13, 19 + i, 17, wood));
    },
    type(pix) {
      ["#f7d77a", "#f2b93b", "#f2b93b", "#c98a1e"].forEach((yellow, i) => pix.line(8 + i, 14 + (i > 2 ? 1 : 0), 16 + i, 6 + (i > 2 ? 1 : 0), yellow));
      pix.rect(17, 4, 4, 4, "#e98a8a").rect(16, 6, 2, 2, "#b9c0cc").rect(6, 15, 4, 2, "#f3d3a6").rect(5, 17, 2, 2, INK).line(7, 15, 9, 17, "#c9a06a");
    },
    read(pix) {
      pix.box(3, 6, 20, 12, "#a8432f", 1).rect(4, 5, 8, 11, "#fffdf6").rect(14, 5, 8, 11, "#fffdf6").rect(12, 6, 2, 11, "#d8c9ac");
      for (const y of [7, 9, 11, 13])
        pix.rect(5, y, 5, 1, "#9a8f86").rect(16, y, 5, 1, "#9a8f86");
    },
    hold(pix) {
      const [wood, sand, glass] = [tone("#a8683e"), "#efb23e", "#dcecf0"];
      for (let j = 0;j < 12; j += 1) {
        const half = Math.max(1, Math.abs(j - 5.5) - 0.5);
        pix.rect(13 - half - 1, 5 + j, half * 2 + 2, 1, INK).rect(13 - half, 5 + j, half * 2, 1, glass);
      }
      pix.rect(10, 8, 6, 1, sand).rect(11, 9, 4, 1, sand).rect(12, 10, 2, 3, sand).rect(11, 14, 4, 1, sand).rect(9, 15, 8, 2, sand).rect(9, 16, 8, 1, "#d1922a");
      for (const y of [3, 17])
        pix.box(7, y, 12, 2, wood.base, 0).rect(7, y, 12, 1, wood.light).rect(17, y, 2, 2, wood.shade);
    },
    ready(pix) {
      const cup = tone("#7d9db5", 0.8);
      pix.rect(5, 9, 13, 10, INK).rect(17, 10, 4, 7, INK).rect(18, 12, 1, 3, CREAM);
      pix.rect(6, 9, 11, 9, cup.base).rect(6, 9, 11, 2, "#6b4030").rect(6, 11, 2, 7, cup.light).rect(14, 11, 3, 7, cup.shade);
      for (const [x, y] of [[8, 4], [13, 3]])
        pix.rect(x, y, 1, 2, "#b9aebf").rect(x + 1, y + 2, 1, 2, "#b9aebf").rect(x, y + 4, 1, 1, "#b9aebf");
    }
  };
  function dots(pix, lit) {
    for (const i of [0, 1, 2])
      pix.box(5 + i * 6, i === lit ? 8 : 9, 4, 4, i === lit ? INK : "#c4bac8", 1);
  }
  function bubble(sign) {
    const pix = shape(26, 27, sign === "wait" || sign === "error");
    DRAW[sign](pix);
    return pix;
  }
  var WHITE = tone("#fbf4e2", 0.6);
  function sheet(pix, isTinted = false) {
    const c = isTinted ? tone("#fdf0c8", 0.6) : WHITE;
    pix.rect(3, 2, 16, 20, c.base).rect(3, 2, 1, 20, c.glint).rect(18, 2, 1, 20, c.shade).rect(3, 21, 16, 1, c.shade);
    for (let j = 0;j < 5; j += 1)
      pix.rect(14, 2 + j, 5, 1, null).rect(14, 2 + j, j + 1, 1, c.deep);
  }
  var PAPERS = {
    task(pix) {
      const [board, steel] = [tone("#e0803f"), tone("#a3abbd")];
      pix.box(2, 3, 18, 20, board.base, 1).rect(3, 3, 16, 1, board.light).rect(2, 4, 1, 18, board.light).rect(18, 4, 2, 18, board.shade).rect(3, 22, 16, 1, board.shade);
      pix.rect(4, 6, 14, 14, WHITE.base).rect(4, 6, 1, 14, WHITE.glint);
      for (const y of [9, 12, 15])
        pix.rect(6, y, 2, 2, "#e0803f").rect(9, y, 7, 1, "#9a8f86");
      pix.box(7, 1, 8, 5, steel.base, 1).rect(8, 1, 6, 1, steel.glint).rect(10, 2, 2, 1, steel.deep).rect(8, 5, 6, 1, steel.shade);
    },
    report(pix) {
      sheet(pix);
      for (const [y, w] of [[5, 7], [7, 7], [9, 11]])
        pix.rect(5, y, w, 1, "#a99e92");
      for (let i = 0;i < 3; i += 1) {
        const green = i === 2 ? "#1f7a4e" : "#36b377";
        pix.line(6, 14 + i, 9, 17 + i, green).line(9, 17 + i, 16, 10 + i, green);
      }
    },
    note(pix) {
      pix.box(1, 5, 20, 14, WHITE.base, 1).rect(2, 5, 18, 1, WHITE.glint).rect(2, 18, 18, 1, WHITE.shade);
      pix.line(2, 17, 8, 12, WHITE.shade).line(19, 17, 13, 12, WHITE.shade);
      pix.line(2, 6, 10, 13, WHITE.deep).line(19, 6, 11, 13, WHITE.deep).oval(11, 12.5, 2.6, 2.6, "#d0573f").set(10, 11, "#f0977f");
    },
    question(pix) {
      sheet(pix);
      pix.rows(6, 8, [".bbbbbb.", "bbbbbbbb", "bb....bb", ".....bbb", "...bbbb.", "...bb...", "........", "...bb...", "...bb..."], { b: "#3d6fb8" });
    },
    advice(pix) {
      sheet(pix, true);
      pix.rows(6, 9, [".....y.....", "....yyy....", "....yyy....", "lyyyyyyyyyd", ".lyyyyyyyd.", "..lyyyyyd..", "..yyyyyyd..", "..yyy.ddd..", "..y.....d.."], { l: "#f9dc84", y: "#eeb43a", d: "#c98a1e" });
    }
  };
  function paper(kind) {
    const pix = new Pix(22, 24);
    PAPERS[kind](pix);
    return edge(pix, false);
  }
  var paperBubble = (kind) => shape(32, 33, false).put(paper(kind), 5, 2);

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/room.ts
  var WOOD = tone("#c9824c");
  var DARK = tone("#9c5a36");
  var RAIL = tone("#b98a5e");
  var SOFA2 = "#5f8aa6";
  var PAD = tone("#e6b95a");
  var METAL = tone("#a3abbd", 0.9);
  var LEAF = tone("#5aa85f");
  var POT = tone("#c9704c");
  var BRASS = tone("#e2b04a");
  var VIOLET = tone("#6a569c");
  var PAPER = tone("#fbf4e2", 0.6);
  var CURTAIN = tone("#c96f5a");
  var BOARDS = ["#e6d6b4", "#e1cfaa", "#eadcbe"];
  var RUGS = ["#8fb39a", "#8f9cc9", "#cf9f68", "#c98a8a", "#82a7ad", "#aba37e"];
  var SPINES = ["#b5483a", "#e6b95a", "#5f8aa6", "#6f9b5a", "#d9d3e4", "#8a5a7a", "#d98a5f", "#3f7d6e", "#e9d8b0", "#4d5a8a"];
  var lighter = (color, by) => {
    const [h, s, l] = hsl(color);
    return hex([h, s, l + by]);
  };
  var between = (a, b) => {
    const [h, s, l] = hsl(a);
    return hex([h, s, (l * 2 + hsl(b)[2]) / 3]);
  };
  function floor() {
    const [w, h, long, high] = [640, 200, 64, 10];
    const pix = new Pix(w, h);
    for (let y = 0;y < h; y += 1) {
      const row = Math.floor(y / high);
      const shift = row * 29 % long;
      const j = y % high;
      for (let x = 0;x < w; x += 1) {
        const plank = Math.floor((x + shift) / long) % (w / long);
        const tint = speck(plank, row, 5);
        const i = (x + shift) % long;
        const bright = j === 0 ? 0.022 : j === high - 1 ? -0.06 : i === 0 ? -0.05 : i === 1 ? 0.015 : 0;
        const grain = (j === 3 || j === 6) && speck(Math.floor(x / 10), row * 3 + j, 9) > 0.8 ? -0.018 : 0;
        const board = tint < 0.33 ? BOARDS[0] : tint < 0.7 ? BOARDS[1] : BOARDS[2];
        pix.set(x, y, bright || grain ? lighter(board, bright + grain) : board);
      }
    }
    return pix;
  }
  function wall() {
    const [w, h, panels] = [688, 76, 28];
    const pix = new Pix(w, h);
    const [plain, panel] = [tone("#f4e8cf", 0.5), tone("#e4cfa9", 0.6)];
    pix.rect(0, 0, w, h, plain.base);
    const speckled = between(plain.base, plain.shade);
    for (let y = 0;y < 6; y += 1)
      for (let x = y % 2;x < w; x += 2)
        pix.set(x, y, speckled);
    pix.rect(0, 46, w, 4, RAIL.base).rect(0, 46, w, 1, RAIL.glint).rect(0, 49, w, 1, RAIL.shade).rect(0, 50, w, 20, panel.base).rect(0, 50, w, 1, panel.shade);
    for (let i = 0;i < panels; i += 1) {
      const x = 2 + Math.round(i * w / panels);
      pix.rect(x, 53, 20, 14, panel.light).rect(x, 53, 20, 1, panel.shade).rect(x, 53, 1, 14, panel.shade).rect(x + 1, 66, 19, 1, panel.glint).rect(x + 19, 54, 1, 13, panel.glint);
    }
    return pix.rect(0, 70, w, 6, RAIL.shade).rect(0, 70, w, 1, RAIL.light).rect(0, 75, w, 1, RAIL.deep);
  }
  function frames() {
    const pix = new Pix(50, 30);
    pix.box(1, 1, 24, 28, DARK.base, 1).rect(2, 1, 22, 1, DARK.light).rect(4, 4, 18, 22, "#f6ecd6").rect(6, 6, 14, 18, "#9fc9b4").rect(6, 17, 14, 7, "#5f9a7a").oval(15, 11, 3, 3, "#f2b95a").rect(6, 20, 6, 4, "#3f7d6e");
    pix.box(29, 7, 20, 18, DARK.base, 1).rect(30, 7, 18, 1, DARK.light).rect(32, 10, 14, 12, "#f6ecd6").rect(35, 15, 3, 5, "#d8604a").rect(39, 12, 3, 8, "#e6b95a").rect(43, 17, 2, 3, "#5f8aa6");
    return edge(pix, false);
  }
  function screen2() {
    const [w, h] = [640, 62];
    const pix = new Pix(w, h);
    const cloth = tone("#7f9aa0", 0.7);
    pix.rect(1, 8, w - 2, 48, cloth.base);
    for (let y = 9;y < 55; y += 1)
      for (let x = 1 + (y * 2 + 3) % 4;x < w - 1; x += 4)
        pix.set(x, y, cloth.light);
    pix.rect(1, 8, w - 2, 1, cloth.shade);
    for (let x = 80;x < w; x += 80)
      pix.rect(x, 8, 3, 48, WOOD.shade).rect(x, 8, 1, 48, WOOD.light);
    for (const x of [1, w - 5])
      pix.rect(x, 8, 4, 48, WOOD.base).rect(x, 8, 1, 48, WOOD.light).rect(x + 3, 8, 1, 48, WOOD.shade);
    pix.rect(5, 9, 1, 47, cloth.shade).rect(w - 6, 9, 1, 47, cloth.shade);
    pix.rect(1, 1, w - 2, 5, WOOD.light).rect(1, 1, w - 2, 1, WOOD.glint).rect(1, 6, w - 2, 2, WOOD.shade);
    pix.rect(1, 56, w - 2, 6, WOOD.shade).rect(1, 56, w - 2, 1, WOOD.light).rect(1, 60, w - 2, 2, WOOD.deep);
    return edge(pix);
  }
  function rug(kind) {
    const pix = new Pix(122, 66);
    const c = tone(RUGS[kind % RUGS.length], 0.8);
    pix.rect(3, 1, 116, 62, c.base).rect(3, 1, 116, 2, c.light).rect(3, 61, 116, 2, c.shade);
    pix.rect(7, 5, 108, 1, c.glint).rect(7, 58, 108, 1, c.glint).rect(7, 5, 1, 54, c.glint).rect(114, 5, 1, 54, c.glint).rect(10, 8, 102, 48, c.light).rect(12, 10, 98, 44, c.base);
    for (let x = 14;x < 108; x += 8)
      for (const y of [13, 49])
        pix.rows(x, y, ["..d..", ".dDd.", "..d.."], { d: c.glint, D: c.deep });
    for (let y = 1;y < 63; y += 3)
      pix.rect(0, y, 3, 1, c.glint).rect(119, y, 3, 1, c.glint);
    const weave = between(c.base, c.shade);
    for (let y = 4;y < 60; y += 2)
      for (let x = 4 + y % 4;x < 118; x += 4)
        if (pix.get(x, y) === c.base)
          pix.set(x, y, weave);
    return pix;
  }
  function roll() {
    const pix = new Pix(56, 16);
    const c = tone("#b9836c");
    pix.rect(4, 2, 42, 12, c.base).rect(4, 2, 42, 2, c.light).rect(4, 3, 30, 1, c.glint).rect(4, 11, 42, 3, c.shade);
    for (const x of [10, 13, 36, 39])
      pix.rect(x, 2, 1, 12, c.glint);
    pix.oval(46, 8, 7, 6.4, c.light).oval(46, 8, 5.4, 4.8, c.shade).oval(46, 8, 4, 3.4, c.light).oval(46, 8, 2.4, 1.8, c.deep);
    for (const x of [20, 28])
      pix.rect(x, 2, 2, 12, "#efe2c4").rect(x, 11, 2, 3, "#cdbb95");
    edge(pix, false);
    for (let y = 3;y < 13; y += 3)
      pix.rect(0, y, 3, 1, c.glint);
    return pix;
  }
  var place = () => new Pix(74, 72);
  function table(pix, x, y) {
    pix.box(x, y, 64, 21, WOOD.light, 1);
    for (let j = 2;j < 20; j += 6)
      for (let i = 2;i < 62; i += 1)
        if (speck(Math.floor(i / 7), j, 3) > 0.25)
          pix.set(x + i, y + j + (speck(Math.floor(i / 11), j) > 0.6 ? 1 : 0), WOOD.base);
    pix.rect(x + 1, y, 62, 1, WOOD.glint).rect(x, y + 1, 1, 19, WOOD.glint).rect(x + 63, y + 1, 1, 19, WOOD.base);
    pix.rect(x, y + 20, 64, 1, WOOD.glint).rect(x, y + 21, 64, 1, WOOD.base).rect(x + 1, y + 22, 62, 2, WOOD.deep);
    pix.rect(x + 1, y + 24, 62, 12, WOOD.shade).rect(x + 1, y + 24, 2, 12, WOOD.base).rect(x + 60, y + 24, 3, 12, WOOD.deep);
    for (const at of [x + 5, x + 34]) {
      pix.rect(at, y + 25, 25, 1, WOOD.deep).rect(at, y + 25, 1, 9, WOOD.deep).rect(at + 1, y + 33, 24, 1, WOOD.base).rect(at + 24, y + 26, 1, 8, WOOD.base);
      pix.rect(at + 10, y + 29, 6, 2, BRASS.base).rect(at + 10, y + 29, 5, 1, BRASS.glint).rect(at + 10, y + 31, 6, 1, WOOD.deep);
    }
    pix.rect(x + 2, y + 36, 60, 2, DARK.deep);
  }
  function chair(color) {
    const [pix, c] = [place(), tone(color)];
    pix.box(16, 8, 42, 28, c.base, 4).rect(17, 13, 2, 20, c.light).rect(20, 8, 34, 2, c.light).rect(52, 12, 6, 22, c.shade);
    return edge(pix);
  }
  function plainChair() {
    const [pix, c] = [place(), tone("#5a6480")];
    pix.box(21, 14, 32, 22, c.base, 3).rect(22, 17, 2, 15, c.light).rect(24, 14, 24, 1, c.light).rect(47, 17, 6, 17, c.shade);
    return edge(pix);
  }
  function desk() {
    const pix = place();
    table(pix, 5, 34);
    pix.box(9, 38, 11, 13, WOOD.base, 0).rect(8, 37, 11, 13, PAPER.base).rect(10, 40, 6, 1, PAPER.deep).rect(10, 42, 7, 1, PAPER.deep).rect(10, 44, 5, 1, PAPER.deep);
    return edge(pix);
  }
  function shaded(pix, x, y, w) {
    edge(pix);
    for (let j = 0;j < 2; j += 1)
      for (let i = x;i < x + w; i += 1)
        if (!pix.get(i, y + j))
          pix.set(i, y + j, WOOD.base);
    return pix;
  }
  function laptop(glow) {
    const [pix, x, y] = [place(), 23, 31];
    pix.box(x, y, 28, 17, METAL.base, 1).rect(x, y + 1, 1, 15, METAL.light).rect(x + 1, y + 1, 26, 1, METAL.light).rect(x + 26, y + 2, 2, 14, METAL.shade).rect(x + 1, y + 15, 26, 1, METAL.shade).rect(x + 1, y + 16, 26, 1, METAL.deep);
    pix.rect(x + 1, y, 26, 1, glow ?? METAL.glint).rect(x + 12, y + 7, 4, 4, glow ?? METAL.light).set(x + 12, y + 7, "#ffffff").set(x + 15, y + 6, METAL.light);
    return shaded(pix, x + 2, y + 17, 29);
  }
  var lid = (pix, x, y) => pix.box(x, y, 28, 6, METAL.base, 1).rect(x + 1, y, 26, 1, METAL.glint).rect(x + 1, y + 5, 26, 1, METAL.shade).rect(x + 12, y + 2, 4, 2, METAL.light);
  var shut = () => shaded(lid(place(), 23, 39), 25, 45, 28);
  function book() {
    const [pix, x, y] = [place(), 21, 28];
    const cover = tone("#b5483a");
    pix.box(x, y + 1, 32, 15, cover.base, 1).rect(x + 1, y + 15, 30, 1, cover.deep);
    pix.rect(x + 2, y, 13, 14, PAPER.base).rect(x + 17, y, 13, 14, PAPER.base).rect(x + 15, y + 1, 2, 14, PAPER.deep).rect(x + 13, y, 2, 14, PAPER.shade).rect(x + 2, y, 12, 1, PAPER.glint).rect(x + 17, y, 12, 1, PAPER.glint);
    for (let j = 3;j < 12; j += 2)
      pix.rect(x + 4, y + j, 5 + j * 3 % 4, 1, PAPER.deep).rect(x + 19, y + j, 5 + j * 5 % 4, 1, PAPER.deep);
    return edge(pix);
  }
  function cup(pix, x, y, color) {
    const c = tone(color, 0.8);
    pix.rect(x + 7, y + 3, 2, 1, c.shade).rect(x + 8, y + 4, 1, 2, c.shade).rect(x + 7, y + 6, 2, 1, c.shade);
    return pix.box(x, y, 7, 9, c.base, 1).rect(x + 1, y, 5, 2, c.glint).rect(x + 2, y + 1, 3, 1, "#6b4030").rect(x + 5, y + 2, 2, 6, c.shade).rect(x + 1, y + 3, 1, 4, c.glint);
  }
  var mug = (color) => edge(cup(place(), 56, 37, color));
  function load() {
    const pix = new Pix(66, 42);
    table(pix, 1, 3);
    return edge(pix, false);
  }
  function shutLoad() {
    const pix = lid(new Pix(32, 12), 2, 3);
    pix.box(1, 9, 30, 2, METAL.shade, 0).rect(1, 9, 30, 1, METAL.light);
    return edge(pix, false);
  }
  function sofaBack(color = SOFA2) {
    const [pix, y, c] = [new Pix(92, 62), 16, tone(color)];
    pix.box(8, y, 76, 24, c.shade, 3);
    for (const x of [11, 47])
      pix.box(x, y + 1, 34, 20, c.base, 3).rect(x + 3, y + 1, 26, 2, c.light).rect(x + 1, y + 4, 1, 12, c.light).rect(x + 29, y + 4, 4, 15, c.shade).rect(x + 3, y + 18, 28, 2, c.shade).set(x + 16, y + 10, c.deep).set(x + 17, y + 11, c.light);
    pix.box(15, y + 7, 17, 14, PAD.base, 2).rect(17, y + 7, 12, 1, PAD.glint).rect(16, y + 9, 1, 9, PAD.light).rect(29, y + 9, 3, 11, PAD.shade).rect(20, y + 11, 7, 1, PAD.shade).rect(20, y + 14, 7, 1, PAD.shade);
    return edge(pix);
  }
  function sofaFront(color = SOFA2) {
    const [pix, y, c] = [new Pix(92, 62), 16, tone(color)];
    pix.rect(10, y + 20, 72, 6, c.light).rect(10, y + 20, 72, 1, c.glint).rect(10, y + 26, 72, 7, c.base).rect(10, y + 33, 72, 3, c.shade).rect(76, y + 21, 6, 15, c.shade).rect(45, y + 20, 2, 16, c.deep).rect(10, y + 36, 72, 2, c.deep);
    for (const x of [2, 80])
      pix.box(x, y + 8, 11, 30, c.base, 3).rect(x + 3, y + 8, 5, 2, c.light).rect(x + 1, y + 11, 2, 22, c.light).rect(x + 8, y + 11, 3, 25, c.shade).rect(x + 2, y + 35, 8, 3, c.deep);
    for (const x of [5, 83])
      pix.rect(x, y + 38, 5, 3, DARK.shade).rect(x, y + 38, 2, 3, DARK.base);
    return edge(pix);
  }
  var wing = () => new Pix(50, 66);
  function wingBehind(pix) {
    const y = 6;
    pix.box(8, y + 1, 34, 44, VIOLET.base, 4).rect(13, y, 24, 2, VIOLET.light).box(12, y + 4, 26, 34, VIOLET.shade, 3);
    pix.box(4, y + 10, 8, 26, VIOLET.base, 2).rect(5, y + 12, 1, 20, VIOLET.light).box(38, y + 10, 8, 26, VIOLET.shade, 2);
    for (const [x, j] of [[17, 8], [31, 8], [24, 12]])
      pix.rect(x, y + j, 2, 2, BRASS.base).set(x, y + j, BRASS.glint);
    return pix.rect(13, y + 1, 24, 1, BRASS.base).rect(14, y + 1, 12, 1, BRASS.glint);
  }
  var wingSeat = (pix) => pix.rect(12, 44, 26, 5, VIOLET.light).rect(12, 49, 26, 11, VIOLET.shade).rect(12, 44, 26, 1, VIOLET.glint);
  function wingArms(pix) {
    const y = 6;
    for (const [x, light, base, shade] of [[3, VIOLET.light, VIOLET.base, VIOLET.shade], [37, VIOLET.base, VIOLET.shade, VIOLET.deep]]) {
      pix.box(x, y + 28, 10, 26, base, 3).rect(x + 3, y + 28, 5, 2, light).rect(x + 1, y + 31, 1, 20, light).rect(x + 7, y + 31, 3, 22, shade);
      pix.rect(x + 3, y + 31, 4, 1, BRASS.base).box(x + 3, y + 33, 4, 4, shade, 1);
    }
    for (const x of [6, 40])
      pix.rect(x, y + 54, 4, 4, DARK.deep).rect(x, y + 54, 1, 4, DARK.base);
    return pix;
  }
  var wingBack = () => edge(wingBehind(wing())).put(edge(wingSeat(wing())), 0, 0);
  var wingFront = () => edge(wingArms(wing()));
  var wingLoad = () => edge(wingArms(wingSeat(wingBehind(wing()))), false).put(wingBack(), 0, 0).put(wingFront(), 0, 0);
  function tome() {
    const [pix, y] = [wing(), 36];
    const cover = tone("#7a3d52");
    pix.box(14, y + 1, 22, 12, cover.base, 1).rect(15, y, 9, 11, PAPER.base).rect(26, y, 9, 11, PAPER.base).rect(24, y + 1, 2, 11, PAPER.deep);
    for (let j = 3;j < 10; j += 2)
      pix.rect(17, y + j, 5, 1, PAPER.deep).rect(28, y + j, 5, 1, PAPER.deep);
    return edge(pix, false);
  }
  function lamp(isOn) {
    const pix = new Pix(28, 54);
    const cloth = tone(isOn ? "#f4cd6a" : "#b39a6a");
    for (let j = 0;j < 15; j += 1) {
      const half = 5 + Math.round(j * 0.42);
      pix.rect(14 - half, 2 + j, half * 2, 1, cloth.base).rect(14 - half, 2 + j, 3, 1, isOn ? "#fff3c2" : cloth.light).rect(14 + half - 4, 2 + j, 4, 1, cloth.shade);
    }
    pix.rect(9, 2, 10, 1, cloth.glint).rect(3, 16, 22, 1, cloth.deep).rect(13, 17, 2, 9, BRASS.shade).rect(13, 17, 1, 9, BRASS.light).box(9, 25, 10, 3, BRASS.base, 1);
    pix.box(2, 28, 24, 5, WOOD.light, 1).rect(3, 28, 22, 1, WOOD.glint).rect(2, 32, 24, 1, WOOD.shade);
    pix.rect(12, 33, 4, 13, WOOD.shade).rect(12, 33, 1, 13, WOOD.light).line(12, 45, 6, 50, WOOD.shade).line(15, 45, 21, 50, WOOD.deep).line(12, 46, 7, 51, WOOD.shade).line(15, 46, 20, 51, WOOD.deep);
    pix.rect(18, 25, 7, 3, "#b5483a").rect(18, 25, 7, 1, "#d9705c").rect(19, 23, 6, 2, "#5f8aa6");
    return edge(pix);
  }
  var LIGHTS = { yellow: "#f2c14e", green: "#4fd894", red: "#ff6b57" };
  function server(status, beat) {
    const pix = new Pix(28, 50);
    const box = tone("#4b5270", 0.8);
    pix.box(2, 2, 24, 8, box.light, 1).rect(3, 2, 22, 1, box.glint).rect(2, 9, 24, 39, box.shade).rect(3, 10, 1, 37, box.light).rect(23, 10, 3, 38, box.deep);
    for (let i = 0;i < 5; i += 1) {
      const y = 12 + i * 7;
      const lit = (side) => status === "ok" ? LIGHTS.green : status === "fail" ? LIGHTS.red : (i + side + beat) % 2 === 0 ? LIGHTS.green : LIGHTS.yellow;
      pix.rect(5, y, 17, 5, "#23263a").rect(5, y, 17, 1, box.base).rect(7, y + 2, 7, 1, "#3f4561").rect(7, y + 3, 5, 1, "#3f4561").rect(16, y + 2, 2, 2, lit(0)).rect(19, y + 2, 2, 2, lit(1));
    }
    pix.rect(8, 4, 12, 1, box.shade).rect(8, 6, 12, 1, box.shade).rect(3, 47, 22, 1, box.deep);
    return edge(pix);
  }
  function leafAt(pix, cx, cy, long, wide, angle, c, isBack = false) {
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    for (let y = -long;y <= long; y += 1)
      for (let x = -long;x <= long; x += 1) {
        const [u, v] = [x * cos + y * sin, y * cos - x * sin];
        const taper = wide * (1 - 0.35 * Math.max(0, u / long));
        if ((u / long) ** 2 + (v / taper) ** 2 > 1)
          continue;
        pix.set(cx + x, cy + y, isBack || Math.abs(v) < 0.55 ? c.shade : v < 0 === cos >= 0 ? c.light : c.base);
      }
  }
  function plant() {
    const pix = new Pix(36, 46);
    const back = tone(LEAF.shade);
    for (const [x, y, a] of [[18, 12, -1.57], [9, 16, -2.5], [27, 16, -0.6]])
      leafAt(pix, x, y, 9, 4, a, back, true);
    for (const [x, y, a, l] of [[13, 11, -1.95, 8], [23, 10, -1.2, 8], [7, 22, -2.95, 7], [29, 22, -0.2, 7], [18, 18, -1.57, 8], [11, 26, 2.7, 6], [25, 26, 0.5, 6]])
      leafAt(pix, x, y, l, 3.6, a, LEAF);
    const vase = new Pix(36, 46);
    for (let j = 0;j < 13; j += 1) {
      const half = 8 - Math.floor(j / 4.5);
      vase.rect(18 - half, 31 + j, half * 2, 1, POT.base).rect(18 - half, 31 + j, 3, 1, POT.light).rect(18 + half - 4, 31 + j, 4, 1, POT.shade);
    }
    vase.box(8, 28, 20, 4, POT.light, 1).rect(9, 28, 18, 1, POT.glint).rect(9, 32, 18, 1, POT.deep).rect(24, 29, 4, 3, POT.base).rect(12, 37, 11, 1, POT.glint);
    edge(pix, false).put(edge(vase), 0, 0);
    for (const [x, y, a] of [[10, 30, 2.6], [26, 30, 0.55]])
      leafAt(pix, x, y, 5, 3, a, LEAF);
    return pix;
  }
  function cooler() {
    const pix = new Pix(26, 52);
    const [water, white] = [tone("#8fc9e0", 0.8), tone("#e9e6dc", 0.8)];
    pix.box(5, 1, 16, 18, water.base, 3).rect(8, 1, 10, 2, water.light).rect(7, 4, 2, 12, "#e8f7fc").rect(17, 4, 3, 13, water.shade).rect(6, 8, 14, 1, water.light).rect(9, 12, 2, 2, "#e8f7fc").rect(13, 10, 1, 1, "#e8f7fc").rect(9, 18, 8, 3, water.shade);
    pix.box(3, 20, 20, 30, white.base, 2).rect(5, 20, 16, 2, white.glint).rect(4, 23, 1, 24, white.glint).rect(19, 22, 4, 28, white.shade);
    pix.box(6, 25, 13, 11, white.shade, 1).rect(7, 26, 11, 9, white.deep).rect(9, 26, 2, 3, "#4d7fd0").rect(14, 26, 2, 3, "#d8604a").rect(8, 33, 9, 1, white.light).rect(9, 30, 3, 3, "#fffaf0");
    pix.rect(7, 40, 11, 1, white.shade).rect(7, 43, 11, 1, white.shade).rect(4, 48, 18, 2, white.deep);
    return edge(pix);
  }
  function shelf() {
    const pix = new Pix(46, 56);
    pix.box(1, 1, 44, 6, WOOD.light, 1).rect(2, 1, 42, 1, WOOD.glint).rect(2, 6, 42, 1, WOOD.shade);
    pix.rect(3, 7, 40, 46, DARK.deep).rect(3, 7, 3, 46, WOOD.base).rect(3, 7, 1, 46, WOOD.light).rect(40, 7, 3, 46, WOOD.shade);
    let n = 0;
    for (const [y, tall] of [[7, 13], [23, 13], [39, 11]]) {
      pix.rect(6, y, 34, 2, "#2a1c2e");
      const base = y + tall + 1;
      for (let x = 7;x < 36; n += 1) {
        const [w, h, c] = [3 + n * 7 % 3, tall - 2 - n * 5 % 4, tone(SPINES[n % 10], 0.9)];
        if (n % 9 === 5 && x < 30) {
          for (let k = 0;k < 3; k += 1) {
            const flat = tone(SPINES[(n + k) % 10]);
            pix.rect(x, base - 3 * (k + 1), 9 - k, 3, flat.base).rect(x, base - 3 * (k + 1), 9 - k, 1, flat.light);
          }
          x += 10;
        } else if (n % 8 === 3)
          x += 3;
        else {
          pix.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade).rect(x + 1, base - h + 2, w - 1, 1, c.glint);
          x += w;
        }
      }
      pix.rect(6, base, 34, 2, WOOD.light).rect(6, base + 1, 34, 1, WOOD.shade);
    }
    pix.rect(3, 52, 40, 2, WOOD.shade);
    return edge(pix);
  }
  function coffee() {
    const pix = new Pix(72, 64);
    const [top, steel, black] = [tone("#e8dcc4", 0.8), tone("#8d93a6", 0.9), tone("#3d3a50", 0.7)];
    pix.rect(3, 32, 66, 9, top.base).rect(3, 32, 66, 1, top.glint).rect(3, 40, 66, 2, top.shade).rect(4, 42, 64, 2, DARK.deep).rect(4, 44, 64, 17, DARK.base).rect(4, 44, 2, 17, DARK.light).rect(63, 44, 5, 17, DARK.shade).rect(4, 60, 64, 2, DARK.deep);
    for (const x of [8, 28, 48])
      pix.rect(x, 46, 16, 12, DARK.shade).rect(x, 46, 16, 1, DARK.deep).rect(x, 46, 1, 12, DARK.deep).rect(x + 1, 57, 15, 1, DARK.light).rect(x + 15, 47, 1, 11, DARK.light).rect(x + 7, 49, 2, 2, BRASS.base);
    pix.box(8, 6, 30, 30, black.base, 2).rect(10, 6, 26, 2, black.glint).rect(9, 9, 1, 24, black.light).rect(33, 8, 5, 28, black.shade).rect(11, 10, 21, 6, steel.base).rect(11, 10, 21, 1, steel.glint).rect(13, 12, 3, 3, "#f6f2e8").set(14, 13, "#d8412f").rect(19, 12, 2, 2, "#4fd894").rect(23, 12, 2, 2, "#f2c14e").rect(27, 12, 3, 2, steel.deep);
    pix.rect(12, 18, 19, 13, "#241f33").rect(15, 18, 5, 3, steel.base).rect(24, 18, 5, 3, steel.base).rect(17, 21, 1, 2, steel.light).rect(26, 21, 1, 2, steel.light).rect(14, 25, 6, 5, "#fffaf0").rect(18, 25, 2, 5, "#dcd3c0").rect(11, 31, 21, 2, steel.shade);
    cup(pix, 43, 25, "#d9705c");
    cup(pix, 53, 25, "#f1ead8");
    pix.box(61, 20, 7, 13, "#c4dfe2", 1).rect(62, 24, 5, 8, "#7a4a34").rect(61, 19, 7, 2, WOOD.base).rect(62, 22, 1, 8, "#ffffff");
    return edge(pix);
  }
  function door() {
    const pix = new Pix(48, 68);
    const glass = tone("#a9d6e5", 0.8);
    pix.rect(1, 1, 46, 67, RAIL.base).rect(1, 1, 46, 1, RAIL.glint).rect(1, 1, 2, 67, RAIL.light).rect(44, 1, 3, 67, RAIL.shade).rect(5, 5, 38, 63, RAIL.deep);
    pix.rect(6, 6, 36, 62, DARK.base).rect(6, 6, 36, 1, DARK.light).rect(6, 6, 1, 62, DARK.light).rect(39, 6, 3, 62, DARK.shade);
    pix.rect(10, 10, 26, 22, DARK.deep).rect(11, 11, 24, 20, glass.base).rect(22, 11, 2, 20, DARK.base).rect(11, 20, 24, 2, DARK.base).line(12, 18, 19, 11, "#eefafd").line(13, 18, 20, 11, "#eefafd").line(25, 29, 32, 22, "#eefafd");
    for (const x of [10, 24])
      pix.rect(x, 38, 12, 24, DARK.shade).rect(x, 38, 12, 1, DARK.deep).rect(x, 38, 1, 24, DARK.deep).rect(x + 1, 61, 11, 1, DARK.light).rect(x + 11, 39, 1, 23, DARK.light);
    pix.box(36, 34, 5, 5, BRASS.base, 1).set(37, 35, BRASS.glint).rect(37, 39, 3, 1, DARK.deep);
    return edge(pix);
  }
  function skyIn(view, bands) {
    let from = 0;
    for (const [end, color] of bands) {
      view.rect(0, from, 56, end - from, color);
      from = end;
    }
  }
  var FAIR = [[5, 5, 14], [8, 3, 8], [35, 8, 14], [39, 6, 7]];
  function cloudsIn(view, clouds, top, under) {
    for (const [x, y, w] of clouds)
      view.rect(x, y, w, 3, top).rect(x + 1, y + 3, w - 3, 1, under);
  }
  var crestsAt = (x) => [29 - Math.round(4 + 2.5 * Math.sin(x / 9)), 36 - Math.round(7 + 3 * Math.sin(x / 13 + 2))];
  function hillsIn(view, far, near) {
    for (let x = 0;x < 56; x += 1) {
      const [top, nearer] = crestsAt(x);
      view.rect(x, top, 1, 36 - top, far).rect(x, nearer, 1, 36 - nearer, near);
    }
  }
  var treeIn = (view, leaves, lit, trunk) => view.oval(45, 23, 5, 6, leaves).oval(43, 21, 2.5, 3, lit).rect(44, 28, 2, 5, trunk);
  function framed(view) {
    const pix = new Pix(86, 56);
    pix.rect(12, 4, 62, 42, PAPER.base).rect(12, 4, 62, 1, PAPER.glint).rect(12, 4, 1, 42, PAPER.glint).rect(72, 4, 2, 42, PAPER.shade).put(view, 15, 7);
    pix.rect(42, 7, 3, 36, PAPER.base).rect(44, 7, 1, 36, PAPER.shade).rect(15, 24, 56, 2, PAPER.base).rect(15, 26, 56, 1, PAPER.shade);
    for (const [x, isRight] of [[5, false], [68, true]])
      for (let j = 0;j < 42; j += 1) {
        const w = j < 24 ? 14 - Math.floor(j / 4) : 8 + Math.floor((j - 24) / 5);
        const left = isRight ? x + 13 - w : x;
        for (let i = 0;i < w; i += 1)
          pix.set(left + i, 3 + j, (i + (isRight ? 1 : 0)) % 4 === 0 ? CURTAIN.shade : i % 4 === 1 ? CURTAIN.light : CURTAIN.base);
        if (j === 23 || j === 24)
          pix.rect(left, 3 + j, w, 1, BRASS.base);
      }
    pix.rect(2, 1, 82, 3, DARK.base).rect(2, 1, 82, 1, DARK.light).rect(1, 0, 3, 5, BRASS.base).rect(82, 0, 3, 5, BRASS.base);
    pix.rect(9, 46, 68, 4, WOOD.light).rect(9, 46, 68, 1, WOOD.glint).rect(9, 50, 68, 2, WOOD.shade);
    return edge(pix, false);
  }
  function windows() {
    const view = new Pix(56, 36);
    skyIn(view, [[9, "#7fc0e4"], [18, "#98cfe9"], [25, "#b6e0ee"], [36, "#cfeaf0"]]);
    cloudsIn(view, FAIR, "#f7fcfd", "#d9eef4");
    hillsIn(view, "#9ccfa0", "#6fb274");
    treeIn(view, "#4f9a5a", "#7cc276", "#7a4a34");
    return framed(view);
  }
  function dial() {
    const pix = new Pix(28, 28);
    pix.oval(14, 14, 12.4, 12.4, WOOD.shade).oval(13.5, 13.5, 11.9, 11.9, WOOD.base).oval(14, 14, 10, 10, "#fffaf0");
    pix.over(4, 4, 20, 20, (c, x, y) => c === "#fffaf0" && x + y > 34 ? "#ebe1cc" : c).rect(5, 5, 3, 1, WOOD.glint);
    for (const [x, y] of [[13, 5], [13, 21], [5, 13], [21, 13]])
      pix.rect(x, y, 2, 2, "#7a5a48");
    return pix;
  }
  function clock() {
    const pix = dial();
    pix.rect(13, 8, 2, 7, "#3a2a3f").rect(13, 13, 6, 2, "#3a2a3f").rect(13, 13, 2, 2, "#d8604a");
    return edge(pix, false);
  }
  var [FUR2, CREAM2, EYE] = [tone("#e59a52"), "#fbe6c4", "#2c2338"];
  function cat(pose) {
    const pix = new Pix(38, 24);
    if (pose === "asleep")
      return curled(pix);
    const [isFirst, lift] = [pose === "a", pose === "b" ? 1 : 0];
    for (const x of isFirst ? [11, 23] : [7, 27])
      pix.rect(x, 18, 3, 4, FUR2.shade);
    pix.box(6, 9 - lift, 22, 11, FUR2.base, 4).rect(9, 9 - lift, 14, 2, FUR2.light).rect(8, 17 - lift, 19, 3, FUR2.shade);
    for (const x of [11, 15, 19])
      pix.rect(x, 9 - lift, 2, 5, FUR2.shade);
    const tip = isFirst ? 2 : 3;
    for (const i of [0, 1])
      pix.line(6, 15 + i, tip, 11 + i, FUR2.base).rect(tip + i, 6, 1, 6, i === 0 ? FUR2.base : FUR2.light);
    pix.rect(tip, 5, 2, 2, CREAM2);
    for (const x of isFirst ? [6, 25] : [11, 21])
      pix.rect(x, 18, 3, 5, FUR2.base).rect(x, 22, 3, 1, CREAM2);
    const y = 2 - lift;
    pix.box(22, y + 3, 13, 12, FUR2.base, 2).rect(23, y, 3, 4, FUR2.base).rect(31, y, 3, 4, FUR2.base).rect(24, y + 1, 1, 2, "#f2a7a0").rect(32, y + 1, 1, 2, "#f2a7a0").rect(24, y + 3, 8, 1, FUR2.light).rect(27, y + 3, 1, 3, FUR2.shade).rect(29, y + 3, 1, 3, FUR2.shade);
    pix.box(25, y + 10, 8, 5, CREAM2, 1).rect(25, y + 7, 2, 3, EYE).rect(31, y + 7, 2, 3, EYE).set(25, y + 7, "#ffffff").set(31, y + 7, "#ffffff").rect(28, y + 10, 2, 1, "#d8706a");
    return edge(pix);
  }
  function curled(pix) {
    pix.oval(17, 17, 14, 7.5, (dx, dy) => dx * 0.5 + dy > 0.45 ? FUR2.shade : dx * 0.4 + dy < -0.5 ? FUR2.light : FUR2.base).rect(0, 23, 38, 1, null);
    for (const x of [10, 14, 18])
      pix.rect(x, 11, 2, 4, FUR2.shade);
    const [head, tail] = [new Pix(38, 24), new Pix(38, 24)];
    head.box(21, 11, 13, 11, FUR2.base, 2).rect(22, 8, 3, 4, FUR2.base).rect(30, 8, 3, 4, FUR2.base).rect(23, 9, 1, 2, "#f2a7a0").rect(31, 9, 1, 2, "#f2a7a0").rect(23, 11, 8, 1, FUR2.light).rect(26, 11, 1, 3, FUR2.shade).rect(28, 11, 1, 3, FUR2.shade);
    head.box(24, 17, 8, 4, CREAM2, 1).rect(23, 16, 3, 1, EYE).rect(29, 16, 3, 1, EYE).rect(27, 17, 2, 1, "#d8706a");
    tail.box(6, 19, 19, 4, FUR2.base, 1).rect(7, 19, 15, 1, FUR2.light).rect(22, 19, 3, 4, CREAM2);
    return edge(pix).put(edge(head, false), 0, 0).put(edge(tail), 0, 0);
  }
  var levelOf = (files) => files < 3 ? 0 : files < 10 ? 1 : 2;
  function pile(level) {
    const pix = new Pix(36, 50);
    const sheet2 = tone("#f4ead2", 0.7);
    const folders = ["#c98a4a", "#6f93a8", "#b5685a", "#7f9f78"].map((color) => tone(color, 0.8));
    const layers = [4, 6, 9][level];
    for (let i = 0;i < layers; i += 1) {
      const [x2, y2] = [6 + [0, 1, -1, 2, 0, 1, -1, 0, 1][i], 43 - i * 3];
      const c = i % 3 === 1 ? folders[Math.floor(i / 3) % 4] : sheet2;
      pix.rect(x2, y2, 23, 3, c.base).rect(x2, y2, 23, 1, c.light).rect(x2, y2 + 2, 23, 1, c.shade).rect(x2 + 20, y2, 3, 3, c.shade);
    }
    const [x, y] = [6, 43 - layers * 3 - 8];
    pix.rect(x, y, 23, 11, sheet2.base).rect(x, y, 23, 1, sheet2.glint).rect(x, y, 1, 11, sheet2.glint).rect(x, y + 10, 23, 1, sheet2.shade);
    pix.rect(x + 3, y + 2, 9, 2, "#b5483a");
    for (const j of [5, 7])
      pix.rect(x + 3, y + j, 17 - j, 1, sheet2.deep);
    pix.rect(x + 16, y + 2, 4, 4, "#7fb0a0");
    return edge(pix);
  }
  function pileRing(level) {
    const shape2 = pile(level);
    const pix = new Pix(shape2.w, shape2.h);
    for (let y = 0;y < pix.h; y += 1)
      for (let x = 0;x < pix.w; x += 1) {
        if (shape2.get(x, y))
          continue;
        const isWithin = (far) => [-2, -1, 0, 1, 2].some((dx) => [-2, -1, 0, 1, 2].some((dy) => Math.abs(dx) + Math.abs(dy) <= far && shape2.get(x + dx, y + dy)));
        if (isWithin(3))
          pix.set(x, y, isWithin(1) ? "#fffbe8" : "#ffb923");
      }
    return pix;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/words.ts
  var MINUTE = 60000;
  function agoOf(ms) {
    const minutes = Math.floor(ms / MINUTE);
    if (minutes < 1)
      return tr("vừa rồi");
    return minutes < 60 ? tr("{n} phút trước", { n: minutes }) : tr("{n} giờ trước", { n: Math.floor(minutes / 60) });
  }
  var FILE_WORDS = { new: "Mới", updated: "Mới update", opened: "Đã mở" };
  function fileStateOf({ at, isAgain }, openedAt) {
    if (openedAt !== undefined && openedAt >= at)
      return "opened";
    return isAgain ? "updated" : "new";
  }
  var isListed = ({ at }, removedAt) => removedAt === undefined || at > removedAt;
  var isHidden = ({ turnAt }, hiddenAt) => hiddenAt !== undefined && turnAt <= hiddenAt;
  function statusOf(room, now) {
    const { act } = room.lead;
    const ago = room.since === null ? "" : agoOf(now - room.since);
    const mood = moodOf(room);
    if (mood === "needs")
      return { tone: "needs", mark: "!", words: tr(act.icon === "error" ? "Bị lỗi" : "Cần bạn"), more: ago };
    if (mood === "works")
      return { tone: "works", mark: "", words: tr("Đang làm"), more: room.agentCount > 1 ? `${act.label} · ${tr("+{n} agent", { n: room.agentCount - 1 })}` : act.label };
    if (act.icon === "ready")
      return { tone: mood === "asleep" ? "rest" : "done", mark: "", words: tr(mood === "asleep" ? "Đang nghỉ" : "Sẵn sàng"), more: "" };
    if (mood === "asleep")
      return { tone: "rest", mark: "", words: tr("Đang nghỉ"), more: tr("xong {ago}", { ago }) };
    return { tone: "done", mark: "✓", words: tr("Đã xong"), more: ago };
  }
  var URGENCY2 = ["needs", "works", "done", "rest"];
  function inOrder(rooms, now) {
    const urgency = (room) => URGENCY2.indexOf(statusOf(room, now).tone);
    const time = (room) => room.since ?? room.turnAt;
    return [...rooms].sort((a, b) => urgency(a) - urgency(b) || time(b) - time(a));
  }
  var plain = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d").replaceAll("Đ", "D").toLowerCase();
  var matches = (name, wanted) => plain(name).includes(plain(wanted.trim()));
  function summaryOf(rooms, now) {
    const count = tr("{n} session", { n: rooms.length });
    const countOf = (tone2) => rooms.filter((room) => statusOf(room, now).tone === tone2).length;
    const [needing, working] = [countOf("needs"), countOf("works")];
    if (needing > 0)
      return { count, tone: "needs", badge: tr("{n} cần bạn", { n: needing }) };
    return working > 0 ? { count, tone: "works", badge: tr("{n} đang làm", { n: working }) } : { count, tone: null, badge: "" };
  }
  var appOf = ({ app }) => app === "codex" ? "Codex" : "Claude";
  var howOf = (room) => tr("Bấm để mở trong {app}. Chuột phải để trang trí.", { app: appOf(room) });
  function tipOfRoom(room, now) {
    const { tone: tone2, words, more } = statusOf(room, now);
    const { board, racks } = room;
    const isOpen = board?.marks.some((mark) => mark !== "completed");
    return {
      title: room.name,
      tone: tone2,
      state: more ? `${words} · ${more}` : words,
      ...board && { marks: board.marks, step: isOpen ? tr("Khâu {at}/{all}: {text}", { at: board.at, all: board.marks.length, text: board.text }) : board.text },
      racks,
      ...room.isAway && { note: tr("App đã tạm tắt session này. Nhắn tiếp là nó chạy lại.") }
    };
  }
  var tipOfFigure = ({ name, act, left }) => ({
    title: name,
    state: act.label,
    ...left !== null && { bars: [{ name: tr("Context đã dùng"), used: 100 - left, more: "" }] }
  });
  function tipOfSuite(id, { waiting, coins, met, all }) {
    if (id === "shop")
      return { title: tr("Shop"), state: tr("Bạn có {n} xu", { n: coins }), note: tr("Bấm để mua đồ cho hội chợ, hoặc gọi pizza") };
    if (id === "library")
      return { title: tr("Thư viện"), state: tr("Đã gặp {met}/{all} khách", { met, all }), note: tr("Bấm để mở sổ khách") };
    if (waiting.length === 0)
      return { title: tr("Phòng giám đốc"), state: tr("Chưa có session nào cần bạn"), note: tr("Bấm để đặt tên và chọn nhân vật của bạn") };
    return { title: tr("Phòng giám đốc"), tone: "needs", state: tr("{n} session cần bạn", { n: waiting.length }), step: waiting.join(`
`), note: tr("Bấm để tới, bấm nữa để sang session kế. Chuột phải để đổi tên và nhân vật.") };
  }
  function tipOfFiles(files, stateOf) {
    const unseen = ["new", "updated"].map((state) => ({ state, count: files.filter((file) => stateOf(file) === state).length })).filter(({ count }) => count > 0);
    return {
      title: tr("{n} file", { n: files.length }),
      tone: unseen.length > 0 ? "works" : "rest",
      state: unseen.length > 0 ? unseen.map(({ state, count }) => `${count} ${tr(FILE_WORDS[state])}`).join(" · ") : tr("Đã mở hết"),
      step: tr("Mới nhất: {name}", { name: files[0]?.name ?? "" }),
      note: tr("Bấm để xem danh sách")
    };
  }
  var LIMITS2 = { five_hour: "5 giờ", seven_day: "Tuần", spend_limit: "Chi phí" };
  var limitName = (kind) => {
    const name = LIMITS2[kind];
    return name === undefined ? kind : tr(name);
  };
  var DAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  var dayOf = (at) => tr(DAYS[at.getDay()]);
  var clock2 = (at) => `${at.getHours()}:${String(at.getMinutes()).padStart(2, "0")}`;
  var spanOf = (minutes) => minutes < 60 ? tr("{n}p", { n: minutes }) : tr("{h}g{m}", { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, "0") });
  function shortReset(resetsAt, now) {
    const minutes = Math.max(0, Math.ceil((resetsAt - now) / MINUTE));
    if (minutes >= 24 * 60)
      return dayOf(new Date(resetsAt));
    return spanOf(minutes);
  }
  function tipOfLimits(limits, title = tr("Hạn mức token của tài khoản")) {
    if (limits.length === 0)
      return { title, note: tr("Chưa có số liệu, sẽ có sau lượt trả lời tới") };
    return {
      title,
      bars: limits.map(({ kind, used, resetsAt }) => {
        const at = resetsAt === null ? null : new Date(resetsAt);
        return { name: limitName(kind), used, more: at === null ? "" : tr("làm mới lúc {time} {day}", { time: clock2(at), day: dayOf(at) }) };
      })
    };
  }
  function todayOf(work, now) {
    const start = new Date(now).setHours(0, 0, 0, 0);
    const each = work.map(({ name, turns, files }) => {
      const own = turns.filter(([at]) => at >= start);
      return { name, turns: own.length, files: files.filter((at) => at >= start).length, ms: own.reduce((sum2, [, ms]) => sum2 + ms, 0) };
    });
    const sum = (part) => each.reduce((all, one) => all + one[part], 0);
    const [most] = each.filter((one) => one.ms > 0).sort((a, b) => b.ms - a.ms);
    return { turns: sum("turns"), files: sum("files"), ms: sum("ms"), most: most === undefined ? null : { name: most.name, ms: most.ms } };
  }
  function lengthOf(ms) {
    const minutes = Math.round(ms / MINUTE);
    return spanOf(minutes);
  }
  function tipOfBoard(limits, { turns, files, ms, most }, title) {
    const tip = tipOfLimits(limits, title);
    const day = [tr("Hôm nay: {turns} lượt xong, {time} làm việc, {files} file", { turns, time: lengthOf(ms), files }), ...most === null ? [] : [tr("Lâu nhất: {name}, {time}", { name: most.name, time: lengthOf(most.ms) })]].join(`
`);
    return { ...tip, note: [tip.note, day].filter(Boolean).join(`
`) };
  }
  var gaugeColor = (used) => used >= 90 ? "#ff6b57" : used >= 70 ? "#ffc24a" : "#5fe0a0";

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/tips.ts
  var WAIT_MS = 350;
  var EDGE = 8;
  var asked = new WeakMap;
  function explain(node, tip) {
    asked.set(node, tip);
  }
  function partsOf({ title, tone: tone2, state, marks, step, racks = [], bars = [], note }) {
    const parts = [make("b", "tip-title", title)];
    if (state !== undefined)
      parts.push(make("span", "tip-state", state));
    if (marks !== undefined) {
      const blocks = make("span", "tip-steps");
      blocks.append(...marks.map((mark) => make("i", `is-${mark}`)));
      parts.push(blocks);
    }
    if (step !== undefined)
      parts.push(make("span", "tip-step", step));
    for (const { label, status } of racks)
      parts.push(make("span", `tip-rack is-${status}`, label));
    for (const { name, used, more } of bars) {
      const [bar2, line, fill] = [make("span", "tip-bar"), make("span"), make("i")];
      fill.style.cssText = `width:${Math.min(100, used)}%;background:${gaugeColor(used)}`;
      line.append(fill);
      bar2.append(make("span", "", name), make("span", "", `${used}%`), line);
      if (more !== "")
        bar2.append(make("small", "", more));
      parts.push(bar2);
    }
    if (note !== undefined)
      parts.push(make("small", "tip-note", note));
    return parts;
  }
  function newTips(node) {
    let shown = "";
    let over = null;
    document.addEventListener("pointerover", (event) => {
      let target = event.target instanceof Element ? event.target : null;
      while (target !== null && !asked.has(target))
        target = target.parentElement;
      if (target !== over?.node)
        over = target && { node: target, at: performance.now() };
    });
    document.documentElement.addEventListener("pointerleave", () => over = null);
    document.addEventListener("pointerdown", () => over && (over.at = Infinity));
    function draw2(tip) {
      const key = JSON.stringify(tip);
      if (key !== shown) {
        shown = key;
        node.className = tip.tone === undefined ? "" : `is-${tip.tone}`;
        node.replaceChildren(...partsOf(tip));
      }
      node.hidden = false;
    }
    function put(x, y) {
      node.style.left = `${Math.round(Math.max(EDGE, Math.min(x, innerWidth - node.offsetWidth - EDGE)))}px`;
      node.style.top = `${Math.round(Math.max(EDGE, Math.min(y, innerHeight - node.offsetHeight - EDGE)))}px`;
    }
    return {
      show(found) {
        const box = over?.node.getBoundingClientRect();
        if (over !== null && box !== undefined && box.width > 0) {
          const tip = performance.now() - over.at < WAIT_MS ? null : asked.get(over.node)();
          if (tip === null)
            return node.hidden = true;
          draw2(tip);
          return put(box.left + box.width / 2 - node.offsetWidth / 2, box.top > innerHeight / 2 ? box.top - node.offsetHeight - 10 : box.bottom + 10);
        }
        if (found === null)
          return node.hidden = true;
        draw2(found.tip);
        put(found.x, found.y);
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/cards.ts
  var RUN = 18;
  var REST = 3;
  var INSET = 1.6;
  function newNeon() {
    const [root, band] = [make("div", "neon"), make("div", "band")];
    root.append(band);
    let shown = "";
    let one = 1;
    let start = 0;
    function light(name, tube, wide, letter) {
      const key = JSON.stringify([name, tube, wide, letter]);
      if (key === shown)
        return;
      shown = key;
      root.className = `neon neon-${tube}`;
      band.replaceChildren(make("span", "", name));
      one = Math.ceil(band.getBoundingClientRect().width);
      start = Math.round(INSET * letter) - one;
      band.replaceChildren(...Array.from({ length: Math.ceil(wide / one) + 2 }, () => make("span", "", name)));
    }
    function run(time) {
      const gone = Math.floor(Math.max(0, time % (REST + one / RUN) - REST) * RUN);
      const place2 = `translateX(${start - gone}px)`;
      if (band.style.transform !== place2)
        band.style.transform = place2;
    }
    return { root, light, run };
  }
  function newCard(showAll) {
    const [root, neon] = [make("article", "card"), newNeon()];
    root.append(neon.root);
    const [pile2, count] = [make("button", "pile"), make("b")];
    pile2.type = "button";
    pile2.append(count);
    pile2.onclick = showAll;
    function fill(room, tube, wide, letter) {
      if (root.getAttribute("aria-label") !== room.name)
        root.setAttribute("aria-label", room.name);
      neon.light(room.name, tube, wide, letter);
      root.toggleAttribute("data-codex", room.app === "codex");
      pile2.hidden = room.files.length === 0;
      if (pile2.hidden)
        return;
      const words = tr("{n} file", { n: room.files.length });
      if (count.textContent !== "" && count.textContent !== words && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        count.animate([{ marginBottom: "0" }, { marginBottom: "4px" }, { marginBottom: "0" }], { duration: 500, iterations: 3 });
      write(count, words);
      const kind = `pile pile-${levelOf(room.files.length)}`;
      if (pile2.className !== kind)
        pile2.className = kind;
      pile2.setAttribute("aria-label", tr("Mở danh sách {n} file của {name}", { n: room.files.length, name: room.name }));
    }
    return { root, pile: pile2, fill, run: neon.run };
  }
  function fileButton(file, state, open) {
    const button = make("button", `file is-${state}`);
    button.type = "button";
    explain(button, () => ({ title: file.name, step: file.folder, note: tr("Bấm để mở") }));
    button.append(make("i"), make("span", "", file.name), make("small", "", file.folder.split("/").slice(-3).join("/")), make("b", "", tr(FILE_WORDS[state])));
    button.onclick = () => open(file);
    return button;
  }
  function removeButton(file, remove) {
    const button = make("button", "remove", "×");
    button.type = "button";
    button.setAttribute("aria-label", tr("Bỏ {name} khỏi danh sách", { name: file.name }));
    explain(button, () => ({ title: tr("Bỏ khỏi danh sách"), note: tr("File trên máy vẫn còn") }));
    button.onclick = () => remove([file]);
    return button;
  }
  var LIST = { wide: 520, letter: 16 };
  function newList(panel, open, remove, close2) {
    const [head, neon, shut2, list, all] = [make("header"), newNeon(), make("button", "", "×"), make("ul"), make("button", "remove-all")];
    shut2.type = all.type = "button";
    shut2.setAttribute("aria-label", tr("Đóng danh sách file"));
    shut2.onclick = close2;
    head.append(neon.root, shut2);
    panel.append(head, list, all);
    explain(all, () => ({ title: tr("File trên máy vẫn còn") }));
    let shown = "";
    function fill(room, tube, stateOf) {
      neon.light(room.name, tube, LIST.wide, LIST.letter);
      const states = room.files.map(stateOf);
      const key = JSON.stringify([room.name, room.files, states]);
      if (key === shown)
        return;
      shown = key;
      panel.setAttribute("aria-label", tr("File của {name}", { name: room.name }));
      all.hidden = room.files.length < 2;
      write(all, tr("Bỏ tất cả {n} file", { n: room.files.length }));
      all.onclick = () => remove(room.files);
      list.replaceChildren(...room.files.map((file, i) => {
        const item = make("li");
        item.append(fileButton(file, states[i], open), removeButton(file, remove));
        return item;
      }));
    }
    return { fill, run: neon.run };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/people/crowd.ts
  var geo = (hw, hh, bw, bh, leg, sink, show, eye, gap, mouth) => ({ hw, hh, bw, bh, leg, sink, show, eye, gap, mouth });
  var GEO = {
    small: geo(22, 18, 14, 13, 7, 3, 10, 8, 5, 14),
    tall: geo(16, 16, 14, 20, 9, -2, 11, 6, 4, 12),
    wide: geo(20, 16, 26, 17, 7, 3, 12, 6, 5, 12),
    kid: geo(20, 17, 12, 9, 5, 2, 7, 8, 5, 13),
    box: geo(24, 16, 20, 12, 7, 0, 8, 5, 5, 12),
    dome: geo(24, 15, 24, 15, 3, 1, 9, 6, 5, 12),
    column: geo(13, 13, 13, 22, 5, 0, 13, 4, 0, 11),
    tv: geo(26, 18, 9, 12, 10, 0, 7, 6, 5, 11),
    cat: geo(24, 16, 14, 13, 7, 3, 9, 6, 6, 11),
    dog: geo(20, 17, 16, 13, 7, 3, 9, 6, 5, 12),
    bear: geo(22, 18, 26, 19, 6, 4, 13, 6, 5, 12),
    rabbit: geo(18, 16, 14, 13, 7, 3, 9, 6, 5, 11),
    frog: geo(28, 13, 20, 14, 6, 2, 9, -2, 8, 7),
    bird: geo(20, 16, 22, 17, 5, 5, 11, 6, 5, 11),
    octopus: geo(26, 21, 15, 8, 6, 2, 7, 11, 5, 16),
    elephant: geo(18, 17, 24, 18, 6, 3, 11, 6, 5, 13),
    dino: geo(20, 17, 18, 15, 7, 3, 10, 5, 5, 13),
    mushroom: geo(16, 11, 14, 11, 6, 1, 8, 3, 4, 8),
    cactus: geo(16, 16, 16, 13, 4, 1, 9, 6, 4, 11),
    ghost: geo(22, 18, 22, 10, 11, 3, 10, 7, 5, 12),
    alien: geo(28, 21, 12, 13, 7, 3, 9, 8, 7, 17),
    skeleton: geo(20, 18, 17, 13, 7, 1, 10, 7, 5, 14),
    dragon: geo(22, 17, 18, 14, 6, 3, 10, 5, 6, 12),
    snowman: geo(20, 18, 22, 13, 11, 3, 9, 5, 4, 13),
    reindeer: geo(18, 18, 16, 14, 7, 3, 10, 6, 5, 13),
    lion: geo(28, 21, 20, 13, 7, 4, 9, 9, 6, 16)
  };
  var INK2 = "#2c2338";
  var PINK = "#e88f8f";
  var STEEL = t("#97a1b2", 0.9);
  var GOLD = "#c9962e";
  var WHITE2 = "#fbf8f0";
  var LED = "#a8fff0";
  var GILT = t("#caa252", 0.95);
  var CLOTHES = { labcoat: "#eceff2", space: "#eceff2", hivis: "#cfdc58", baba: "#4a4258" };
  var dressed = (p) => ({ p, g: GEO[p.kind], s: t(p.kind === "mushroom" ? "#f0dfc0" : p.skin, 0.85), m: t(CLOTHES[p.outfit] ?? p.main, 0.9), n: t(p.second, 0.7), a: t(p.role, 0.9) });
  var metalOf = (p) => p.outfit === "gilt" ? GILT : STEEL;
  var topOf = (g, neck) => neck - g.hh + g.sink;
  function behind(pix, all, cx, neck, hasLegs) {
    const { p, g, s, m, a } = all, top = topOf(g, neck), end = neck + g.bh, put = (b2, isOpen = false) => pix.put(edge(b2, isOpen), 0, 0), L = Math.round(cx - g.bw / 2);
    if (hasLegs && ["cat", "dog", "dino", "elephant"].includes(p.kind)) {
      const b2 = new Pix(pix.w, pix.h);
      if (p.kind === "cat") {
        bar(b2, cx + 5, end - 2, cx + 12, end - 5, 3, s);
        bar(b2, cx + 12, end - 5, cx + 13, end - 14, 3, s);
      } else if (p.kind === "dog")
        bar(b2, cx + 6, end - 4, cx + 12, end - 11, 4, s);
      else if (p.kind === "dino")
        for (let i = 0;i < 15; i += 1)
          b2.rect(cx + 6 + i, end - 5 + Math.floor(i / 3), 1, Math.max(2, 8 - Math.floor(i / 2)), i > 9 ? s.shade : s.base);
      else
        bar(b2, cx + 10, end - 8, cx + 15, end - 3, 2, s);
      put(b2);
    }
    if (p.outfit === "hero") {
      const b2 = new Pix(pix.w, pix.h);
      for (let j = 0;j < g.bh + 3; j += 1) {
        const half = g.bw / 2 + 3 + j * 0.22;
        b2.rect(Math.round(cx - half), neck + 1 + j, Math.round(half * 2), 1, j % 7 === 6 ? a.shade : a.base);
      }
      put(b2);
    }
    if (p.outfit === "hoodie") {
      const b2 = new Pix(pix.w, pix.h), w = Math.max(g.bw, Math.min(g.hw + 4, g.bw + 8));
      b2.box(Math.round(cx - w / 2), neck - 4, w, 11, m.shade, 3).rect(Math.round(cx - w / 2) + 3, neck - 4, w - 6, 1, m.light);
      put(b2);
    }
    OWN[p.kind]?.back?.(pix, all, cx, neck, hasLegs);
    if (p.outfit === "ninja") {
      const b2 = new Pix(pix.w, pix.h);
      bar(b2, cx - 20, neck - 13, cx - 10, neck - 1, 3, t("#6a5560", 0.8));
      bar(b2, cx - 18, neck - 4, cx - 11, neck - 10, 2, t(GOLD));
      put(b2);
    }
    if (p.extra === "straps") {
      const b2 = new Pix(pix.w, pix.h);
      slab(b2, L - 3, neck + 1, g.bw + 6, Math.min(14, g.bh - 1), a, 3);
      put(b2);
    }
    if (!isPerson(p.kind))
      return;
    const h = t(p.hairColor, 0.8), b = new Pix(pix.w, pix.h), isFree = p.hat === "none" || p.hat === "bow" || p.hat === "flower" || p.hat === "headphones";
    if (p.hair === "long")
      b.box(Math.round(cx - g.hw / 2) - 2, top + 1, g.hw + 4, g.hh + 7, h.base, 4).rect(Math.round(cx + g.hw / 2) - 2, top + 5, 3, g.hh, h.shade);
    if (p.hair === "afro" && isFree)
      ball(b, cx, top + 5, g.hw / 2 + 5, 11, h);
    if (p.hair === "tails")
      for (const x of [-1, 1])
        ball(b, cx + x * (g.hw / 2 + 3), top + 9, 4, 7, h);
    if (p.hair === "bun" && isFree)
      ball(b, cx, top - 3, 5, 4.4, h);
    put(b);
  }
  function legs(pix, all, cx, base, frame) {
    const own = OWN[all.p.kind]?.legs;
    if (own) {
      own(pix, all, cx, base, frame);
      return;
    }
    const { p, g, s, m } = all, b = new Pix(pix.w, pix.h), top = base - g.leg - 2, cloth = t(p.legs, 0.8);
    const up = (side) => frame === 1 && side > 0 ? 2 : 0;
    if (p.kind === "octopus") {
      for (const [i, x] of [-9, -3, 3, 9].entries()) {
        const h = (i + frame) % 2 ? 1 : 0;
        bar(b, cx + x * 0.6, top - 1, cx + x, base - 3 - h, 5, s);
        b.rect(cx + x + (x < 0 ? -4 : 0), base - 3 - h, 5, 3, s.base).set(cx + x, base - 1 - h, s.light);
      }
    } else if (p.kind === "cactus") {
      const c = t("#c9774f");
      b.box(cx - 9, top - 1, 18, 3, c.light, 0).rect(cx - 8, top + 2, 16, 4, c.base).rect(cx + 4, top + 2, 4, 4, c.shade).rect(cx - 7, base - 1, 14, 1, c.deep);
    } else if (p.kind === "dome") {
      const c = t("#454b5e", 0.7);
      slab(b, cx - 12, base - 6, 24, 6, c, 3);
      for (let i = frame * 2;i < 22; i += 5)
        b.rect(cx - 10 + i, base - 6, 2, 1, c.glint).rect(cx - 10 + i, base - 1, 2, 1, c.glint);
    } else if (p.kind === "column") {
      const c = t("#454b5e", 0.7);
      slab(b, cx - 2, top, 4, 4, STEEL, 0);
      ball(b, cx, base - 3.6, 4.6, 3.8, c);
      b.rect(cx - 1, base - 5, 2, 2, STEEL.glint);
    } else if (isRobot(p.kind))
      for (const x of [-1, 1]) {
        const at = cx + x * Math.max(4, g.bw / 2 - 4), thin = p.kind === "tv" ? 2 : 3, k = metalOf(p);
        b.rect(Math.round(at) - 1, top, thin, g.leg - up(x), k.shade).rect(Math.round(at) - 1, top, 1, g.leg - up(x), k.light);
        slab(b, Math.round(at) - 3, base - 3 - up(x), 7, 3, t(p.skin, 0.8), 1);
      }
    else if (p.kind === "bird")
      for (const x of [-4, 4]) {
        const c = t("#e08a3a");
        b.rect(cx + x - 1, top, 2, g.leg + 1 - up(x), c.base).rect(cx + x - 3, base - 2 - up(x), 6, 2, c.light);
      }
    else
      for (const x of [-1, 1]) {
        const w = g.bw > 20 ? 8 : g.bw > 13 ? 6 : 5, at = Math.round(cx + x * (g.bw / 2 - w / 2 - 0.5) - w / 2), bare = p.outfit === "dress" || p.kind === "elephant" || p.kind === "mushroom", shoe = isPerson(p.kind) ? t("#4a3a44", 0.7) : s;
        slab(b, at, top, w, g.leg - up(x), bare ? s : p.outfit === "overalls" || p.outfit === "space" || p.outfit === "tracksuit" || p.outfit === "baba" ? m : cloth, 0);
        slab(b, at - 1, base - 3 - up(x), w + (p.kind === "frog" ? 4 : 2), 3, shoe, 1);
      }
    pix.put(edge(b, true), 0, 0);
  }
  function torso(pix, all, cx, neck) {
    const own = OWN[all.p.kind]?.trunk;
    if (own) {
      own(pix, all, cx, neck);
      return;
    }
    const { p, g, s, m, n, a } = all, b = new Pix(pix.w, pix.h), L = Math.round(cx - g.bw / 2), low = neck + g.bh, c0 = neck + Math.max(0, g.sink), shirt = p.outfit === "overalls" || p.outfit === "apron" ? n : m;
    const isRound = ["bear", "elephant", "bird"].includes(p.kind);
    if (isRound) {
      ball(b, cx, neck + g.bh / 2 + 1, g.bw / 2, g.bh / 2 + 2, shirt, { flat: 0.9 });
      b.rect(0, low, pix.w, pix.h - low, null);
    } else
      slab(b, L, neck, g.bw, g.bh, shirt, isRobot(p.kind) ? 1 : 3);
    if (p.outfit === "dress" || p.outfit === "robe")
      for (let j = Math.floor(g.bh * 0.5);j < g.bh; j += 1) {
        const more = Math.floor((j - g.bh * 0.5) * 0.7);
        b.rect(L - more, neck + j, more, 1, m.light).rect(L + g.bw, neck + j, more, 1, m.shade);
      }
    const on = (x, y, w, h, c) => b.over(Math.round(x), Math.round(y), Math.round(w), Math.round(h), () => c);
    const collar = (c, w = 8, h = 4) => {
      for (let j = 0;j < h; j += 1) {
        const k = w - j * (w / h);
        on(cx - k / 2, c0 + j, k, 1, c);
      }
    };
    switch (p.outfit) {
      case "tee": {
        collar(s.shade, 8, 2);
        const y = c0 + 4;
        const mark = p.spin % 4;
        if (mark === 0) {
          on(cx - 3, y, 2, 2, a.base);
          on(cx + 1, y, 2, 2, a.base);
          on(cx - 3, y + 1, 6, 2, a.base);
          on(cx - 2, y + 3, 4, 1, a.base);
          on(cx - 1, y + 4, 2, 1, a.base);
        } else if (mark === 1) {
          on(cx - 1, y - 1, 2, 6, a.base);
          on(cx - 3, y + 1, 6, 2, a.base);
        } else if (mark === 2) {
          on(L, y, g.bw, 3, a.base);
        } else
          on(cx - 2, y, 4, 4, a.base);
        break;
      }
      case "stripes":
        for (let j = 2;j < g.bh; j += 4) {
          on(L - 1, neck + j, g.bw + 2, 2, n.base);
          on(L + g.bw - 3, neck + j, 4, 2, n.shade);
        }
        collar(s.shade, 8, 2);
        break;
      case "hoodie":
        collar(m.deep, 10, 3);
        on(cx - 3, c0 + 2, 1, 5, a.light);
        on(cx + 2, c0 + 2, 1, 4, a.light);
        on(cx - 5, low - 5, 10, 1, m.shade);
        on(cx - 5, low - 5, 1, 5, m.shade);
        on(cx + 4, low - 5, 1, 5, m.shade);
        break;
      case "suit":
        collar(WHITE2, 10, 8);
        on(cx - 1, c0, 2, 7, a.base);
        on(cx - 1, c0, 2, 1, a.shade);
        for (let j = 0;j < 8; j += 1) {
          const k = 5 - j * 0.62;
          on(cx - k - 1.5, c0 + j, 1.6, 1, m.deep);
          on(cx + k, c0 + j, 1.6, 1, m.deep);
        }
        on(cx - 1, c0 + 9, 1, 1, GOLD);
        on(cx + 3, c0 + 3, 3, 1, a.light);
        break;
      case "overalls":
        on(cx - 6, neck, 3, 9, m.base);
        on(cx + 3, neck, 3, 9, m.shade);
        on(cx - 6, c0 + 4, 12, g.bh, m.base);
        on(cx + 3, c0 + 4, 3, g.bh, m.shade);
        on(L, neck + g.bh * 0.62, g.bw, g.bh, m.base);
        on(cx - 6, c0 + 4, 3, 2, GOLD);
        on(cx + 3, c0 + 4, 3, 2, GOLD);
        on(cx - 2, c0 + 6, 4, 3, m.light);
        break;
      case "flannel":
        b.over(L - 1, neck, g.bw + 2, g.bh, (c, x, y) => {
          const v = (x - L) % 6 < 2, h = (y - neck) % 6 < 2;
          return v && h ? m.deep : v || h ? m.shade : (x - L) % 6 === 3 || (y - neck) % 6 === 4 ? a.light : c;
        });
        collar(n.base, 8, 4);
        on(cx - 0.5, c0 + 3, 1, g.bh, m.deep);
        break;
      case "hivis":
        on(cx - 3, c0, 6, g.bh, n.base);
        on(cx - 6, neck, 2, g.bh, WHITE2);
        on(cx + 4, neck, 2, g.bh, WHITE2);
        on(L - 1, neck + g.bh * 0.6, g.bw + 2, 2, WHITE2);
        on(cx - 1, c0, 1, g.bh, m.deep);
        break;
      case "tracksuit":
        on(cx - 0.5, c0, 1, g.bh, WHITE2);
        on(L, neck, 3, g.bh, a.base);
        on(L + g.bw - 3, neck, 3, g.bh, a.shade);
        on(L + 3, c0 + 5, g.bw - 6, 1, WHITE2);
        collar(m.deep, 8, 2);
        break;
      case "apron":
        on(cx - 4, neck, 1, 9, a.base);
        on(cx + 3, neck, 1, 9, a.base);
        on(cx - 5, c0 + 3, 10, g.bh, a.base);
        on(L + 1, neck + g.bh * 0.6, g.bw - 2, g.bh, a.base);
        on(cx - 3, c0 + 6, 6, 1, a.deep);
        on(cx + 3, c0 + 4, 2, g.bh, a.shade);
        break;
      case "hawaii":
        for (let j = 1;j < g.bh; j += 5)
          for (let i = j % 2 * 3 + 1;i < g.bw; i += 6) {
            on(L + i, neck + j, 3, 1, n.base);
            on(L + i + 1, neck + j - 1, 1, 3, n.base);
            on(L + i + 1, neck + j, 1, 1, a.base);
          }
        collar(s.base, 8, 5);
        break;
      case "labcoat":
        collar(t(p.main).base, 9, 7);
        on(cx - 0.5, c0 + 6, 1, g.bh, m.deep);
        for (let j = 0;j < 6; j += 1) {
          on(cx - 5.5 + j * 0.6, c0 + j, 1, 1, m.deep);
          on(cx + 4.5 - j * 0.6, c0 + j, 1, 1, m.deep);
        }
        on(cx + 3, c0 + 5, 4, 1, m.shade);
        on(cx + 4, c0 + 3, 1, 3, a.base);
        break;
      case "dress":
        on(cx - 5, c0, 4, 2, WHITE2);
        on(cx + 1, c0, 4, 2, WHITE2);
        on(L - 6, neck + g.bh * 0.5, g.bw + 12, 2, a.base);
        for (let j = 3;j < g.bh; j += 4)
          for (let i = j % 8 === 3 ? 1 : 4;i < g.bw; i += 6)
            on(L + i, neck + j, 1, 1, n.base);
        break;
      case "baba":
        on(cx - 0.5, c0, 1, g.bh, m.deep);
        for (let j = 2;j < g.bh; j += 3)
          on(cx, c0 + j, 1, 1, m.glint);
        break;
      case "hero":
        on(cx - 4, c0 + 2, 8, 5, GOLD);
        on(cx - 3, c0 + 3, 6, 3, a.base);
        on(cx - 1, c0 + 3, 2, 3, WHITE2);
        on(L, low - 4, g.bw, 2, GOLD);
        break;
      case "space":
        on(cx - 5, c0 + 4, 10, 5, m.shade);
        on(cx - 4, c0 + 5, 2, 2, "#d8503a");
        on(cx - 1, c0 + 5, 2, 2, "#4f9ad8");
        on(cx + 2, c0 + 5, 2, 2, "#58b868");
        on(L, neck + 1, 2, g.bh, a.base);
        on(L + g.bw - 2, neck + 1, 2, g.bh, a.shade);
        break;
      case "robe":
        for (let j = 0;j < g.bh; j += 1) {
          const k = 4 - j * 0.45;
          if (k > 0)
            on(cx - k, c0 + j, k * 2, 1, "#efe8dc");
        }
        for (let j = 0;j < g.bh; j += 1)
          on(cx + 3 - j * 0.6, c0 + j, 2, 1, m.glint);
        on(L - 6, neck + g.bh * 0.7, g.bw + 12, 2, GOLD);
        break;
      case "gilt":
        for (let j = 0;j < g.bh; j += 1) {
          on(L + 7 - j * 0.5, neck + j, 3, 1, m.glint);
          on(L + 12 - j * 0.5, neck + j, 1, 1, m.light);
        }
        b.over(cx + 1, c0 + 3, 7, 6, (c, x, y) => [".aa.aa.", "aaaaaab", "aaaaaab", ".aaaab.", "..aab..", "...b..."][y - c0 - 3][x - cx - 1] === "." ? c : a.base);
        on(cx + 2, c0 + 4, 1, 1, a.glint);
        break;
      case "ninja":
        for (let j = 0;j < 7; j += 1) {
          on(cx - 5 + j * 0.8, c0 + j, 2, 1, m.light);
          on(cx + 3 - j * 0.8, c0 + j, 2, 1, m.deep);
        }
        on(L, low - 5, g.bw, 3, a.base);
        on(L, low - 3, g.bw, 1, a.shade);
        on(cx - 2, low - 5, 4, 3, a.light);
        break;
      case "jacket":
        collar(WHITE2, 7, 2);
        on(cx - 4, c0, 2, 3, m.shade);
        on(cx + 2, c0, 2, 3, m.deep);
        on(cx - 0.5, c0 + 2, 1, g.bh, m.deep);
        on(L, low - 2, g.bw, 2, m.shade);
        on(cx + 2, c0 + 4, 4, 1, a.shade);
        on(cx + 2, c0 + 5, 3, 1, a.light);
        on(cx + 3, c0 + 6, 1, 1, a.light);
        break;
      default:
        break;
    }
    if (p.extra === "straps") {
      on(L + 2, neck, 3, g.bh * 0.8, a.base);
      on(L + g.bw - 5, neck, 3, g.bh * 0.8, a.shade);
    }
    if (p.outfit === "hero")
      on(L, neck, g.bw, 2, a.base);
    if (p.mark === "stars")
      for (const [x, y] of [[-5, 8], [4, 5], [-1, 11]]) {
        on(cx + x - 1, neck + y, 3, 1, "#efc65a");
        on(cx + x, neck + y - 1, 1, 3, "#efc65a");
      }
    pix.put(edge(b, true), 0, 0);
  }
  var isBareArm = (p) => ["tee", "hawaii", "dress", "hivis"].includes(p.outfit);
  var sleeve = (all) => isRobot(all.p.kind) ? metalOf(all.p) : all.p.outfit === "overalls" || all.p.outfit === "apron" ? all.n : isBareArm(all.p) ? all.s : all.m;
  function palm(b, all, x, y) {
    const { p, s } = all;
    const k = metalOf(p);
    if (p.kind === "skeleton") {
      b.rect(x - 2, y - 2, 5, 3, s.base).rect(x - 2, y - 2, 5, 1, s.light);
      for (const [i, c] of [s.light, s.base, s.shade].entries())
        b.rect(x - 2 + i * 2, y + 1, 1, 2, c);
      return;
    }
    if (isRobot(p.kind))
      b.rect(x - 3, y - 2, 6, 2, k.base).rect(x - 3, y, 2, 3, k.light).rect(x + 1, y, 2, 3, k.shade);
    else
      slab(b, x - 3, y - 2, 6, 5, p.outfit === "space" ? t("#d6dbe2", 0.7) : p.kind === "snowman" ? all.a : s, 1);
  }
  function arm(pix, all, pts, hasPalm = true) {
    const b = new Pix(pix.w, pix.h), c = sleeve(all), w = all.p.kind === "skeleton" ? 2 : ["column", "tv", "snowman", "alien"].includes(all.p.kind) ? 3 : 4;
    for (let i = 1;i < pts.length; i += 1)
      bar(b, ...pts[i - 1], ...pts[i], w, c);
    if (isBareArm(all.p) || isRobot(all.p.kind)) {
      const [x, y] = pts[0], [x1, y1] = pts[1], k = all.m;
      bar(b, x, y, Math.round(x + (x1 - x) * 0.4), Math.round(y + (y1 - y) * 0.4), w + 1, k);
    }
    if (hasPalm)
      palm(b, all, ...pts[pts.length - 1]);
    pix.put(edge(b, false), 0, 0);
  }
  function eyes(b, all, cx, y, mood) {
    const { p, g } = all, isDark = !isRobot(p.kind) && !isPerson(p.kind) && hsl(p.skin)[2] < 0.38, ink = isRobot(p.kind) ? LED : isDark && mood !== "calm" ? "#17101f" : INK2, look = isRobot(p.kind) ? "dot" : isDark || p.kind === "frog" ? "wide" : p.eyes;
    if (p.kind === "column") {
      b.oval(cx, y + 2.5, 5, 5, "#232738");
      if (mood === "asleep")
        b.rect(cx - 3, y + 3, 6, 1, ink);
      else if (mood === "happy")
        b.rect(cx - 3, y + 2, 6, 1, ink).set(cx - 4, y + 3, ink).set(cx + 3, y + 3, ink);
      else
        b.oval(cx, y + 2.5, 3, 3, ink).rect(cx - 1, y + 2, 2, 2, "#232738").set(cx - 2, y + 1, "#ffffff");
      return;
    }
    for (const side of [-1, 1]) {
      const x = cx + side * g.gap;
      if (mood === "asleep")
        b.set(x - 2, y + 2, ink).rect(x - 1, y + 3, 2, 1, ink).set(x + 1, y + 2, ink);
      else if (mood === "happy")
        b.set(x - 2, y + 2, ink).rect(x - 1, y + 1, 2, 1, ink).set(x + 1, y + 2, ink);
      else if (look === "dot")
        b.rect(x - 1, y, 2, 4, ink);
      else if (look === "big")
        b.box(x - 2, y - 1, 4, 5, ink, 1).set(x - 1, y, "#ffffff");
      else
        b.box(x - 2, y - 1, 5, 5, "#ffffff", 1).rect(x, y, 2, 3, INK2);
    }
  }
  function head(pix, all, cx, neck, mood) {
    const { p, g, s } = all, top = topOf(g, neck), x0 = Math.round(cx - g.hw / 2), b = new Pix(pix.w, pix.h), y = top + g.eye, my = top + g.mouth, lip = isRobot(p.kind) ? LED : s.deep;
    const put = (q, isOpen = false) => pix.put(edge(q, isOpen), 0, 0), own = OWN[p.kind];
    if (own) {
      own.head(pix, all, cx, top, mood);
      return;
    }
    const smile = (c = lip, w = 2) => b.rect(cx - w, my, w * 2, 1, c).set(cx - w - 1, my - 1, c).set(cx + w, my - 1, c);
    const spots = (list, c) => list.forEach(([x, j, r]) => b.oval(cx + x, top + j, r, r * 0.8, (_a, _b, i, k) => b.get(i, k) ? c : null));
    if (isPerson(p.kind)) {
      if (g.sink < 0)
        b.rect(cx - 4, neck - 5, 8, 7, s.base).rect(cx - 4, neck - 3, 8, 1, s.shade).rect(cx + 2, neck - 3, 2, 4, s.shade);
      b.rect(x0 - 2, y + 1, 3, 4, s.base).rect(x0 + g.hw - 1, y + 1, 3, 4, s.shade);
      slab(b, x0, top, g.hw, g.hh, s, p.kind === "wide" ? 3 : 4);
      eyes(b, all, cx, y, mood);
      if (p.spin % 3)
        b.rect(cx - g.gap - 3, y + 5, 3, 1, t(PINK).base).rect(cx + g.gap, y + 5, 3, 1, t(PINK).base);
      if (p.spin % 5 < 2)
        smile();
      else if (p.spin % 5 < 4)
        b.rect(cx - 2, my, 4, 1, lip);
      else
        b.rect(cx - 1, my - 1, 3, 2, "#8a3f45");
      if (p.spin % 7 === 0)
        for (const x of [-6, -4, 4, 6])
          b.set(cx + x, y + 4, s.deep);
    } else if (p.kind === "cat") {
      for (const x of [-1, 1])
        for (let j = 0;j < 8; j += 1)
          b.rect(x < 0 ? x0 + 1 : x0 + g.hw - 2 - j, top - 5 + j, j + 1, 1, j > 3 && j < 7 ? x < 0 && j > 4 ? s.base : s.base : s.base);
      b.rect(x0 + 2, top - 1, 2, 3, PINK).rect(x0 + g.hw - 4, top - 1, 2, 3, PINK);
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 });
      if (p.mark === "stripes")
        for (const x of [-4, 0, 4])
          b.rect(cx + x - 1, top, 2, x ? 3 : 4, s.shade);
      if (p.mark === "patch")
        spots([[7, 5, 5]], "#e08a45");
      if (p.mark === "spots")
        spots([[-7, 4, 4], [8, 9, 3]], s.shade);
      b.oval(cx, my, 4.6, 3, s.glint).rect(cx - 1, my - 2, 2, 1, PINK).set(cx - 2, my, s.deep).set(cx + 1, my, s.deep).rect(cx - 1, my - 1, 2, 1, s.deep);
      eyes(b, all, cx, y, mood);
    } else if (p.kind === "dog") {
      slab(b, x0, top, g.hw, g.hh, s, 4);
      if (p.mark !== "plain")
        spots([[6, 6, 5]], s.shade);
      eyes(b, all, cx, y, mood);
      slab(b, cx - 5, my - 3, 10, 7, t(s.glint, 0.6), 2);
      b.rect(cx - 2, my - 3, 4, 3, INK2).set(cx - 1, my - 3, "#8a82a0").rect(cx - 0, my, 1, 2, s.deep);
      if (mood === "happy" || p.spin % 3 === 0)
        b.rect(cx - 1, my + 2, 3, 3, "#e0707a");
    } else if (p.kind === "bear") {
      for (const x of [-1, 1])
        ball(b, cx + x * 8, top + 1, 4.4, 4.2, s).oval(cx + x * 8, top + 1.6, 2, 2, s.shade);
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2 + 0.5, s, { flat: 0.9 });
      b.oval(cx, my, 5.6, 4.2, s.glint).box(cx - 2, my - 3, 4, 3, INK2, 0).rect(cx, my, 1, 2, INK2).rect(cx - 2, my + 2, 4, 1, INK2);
      eyes(b, all, cx, y, mood);
    } else if (p.kind === "rabbit") {
      const isLop = p.spin % 3 === 0;
      for (const x of [-1, 1]) {
        const bent = isLop && x > 0;
        if (bent) {
          slab(b, cx + 3, top - 7, 5, 9, s, 1);
          slab(b, cx + 5, top - 7, 9, 5, s, 2);
        } else {
          slab(b, cx + x * 5 - 3, top - 12, 6, 15, s, 2);
          b.rect(cx + x * 5 - 1, top - 9, 2, 10, PINK);
        }
      }
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 });
      b.oval(cx, my, 4.4, 3, s.glint).rect(cx - 1, my - 2, 2, 1, PINK).rect(cx - 1, my + 1, 2, 2, "#ffffff").rect(cx - 2, my, 4, 1, s.deep);
      eyes(b, all, cx, y, mood);
    } else if (p.kind === "frog") {
      for (const x of [-1, 1])
        ball(b, cx + x * 8, top - 0.5, 4.8, 4.8, s);
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 });
      b.oval(cx, top + g.hh - 2, 10, 3, s.glint);
      eyes(b, all, cx, y, mood);
      b.rect(cx - 8, my, 16, 1, s.deep).set(cx - 9, my - 1, s.deep).set(cx + 8, my - 1, s.deep).set(cx - 2, top + 4, s.deep).set(cx + 1, top + 4, s.deep);
      if (p.mark !== "plain")
        spots([[-3, 2, 1.8], [2, 3, 1.4]], s.shade);
    } else if (p.kind === "bird") {
      if (p.spin % 3 !== 1 && p.hat === "none")
        b.rect(cx - 2, top - 4, 2, 6, s.shade).rect(cx, top - 5, 2, 7, s.base).rect(cx + 2, top - 3, 2, 5, s.shade);
      ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2 + 1, s, { flat: 0.9 });
      if (p.mark !== "plain")
        b.oval(cx, my, 7, 5, s.glint);
      eyes(b, all, cx, y, mood);
      const beak = t("#f0a63a");
      if (p.spin % 2) {
        slab(b, cx - 5, my - 2, 10, 4, beak, 1);
        b.rect(cx - 4, my, 8, 1, beak.deep);
      } else
        for (let j = 0;j < 5; j += 1)
          b.rect(cx - 3 + Math.floor(j / 1.5), my - 2 + j, Math.max(1, 6 - Math.floor(j / 1.5) * 2), 1, j < 1 ? beak.light : j > 2 ? beak.shade : beak.base);
    } else if (p.kind === "octopus") {
      b.oval(cx, top + 10.5, g.hw / 2, 11, (dx, dy) => Math.hypot(dx + 0.36, dy + 0.46) < 0.45 ? s.light : Math.hypot(dx + 0.36, dy + 0.46) > 1.15 ? s.shade : s.base);
      spots([[-6, 4, 2.4], [1, 2.5, 1.8], [7, 6, 2]], s.shade);
      eyes(b, all, cx, y, mood);
      b.rect(cx - 8, y + 4, 3, 1, PINK).rect(cx + 5, y + 4, 3, 1, PINK).box(cx - 2, my - 1, 4, 3, s.deep, 1);
    } else if (p.kind === "elephant") {
      for (const x of [-1, 1]) {
        ball(b, cx + x * 13, top + 8, 7, 8, s).oval(cx + x * 13, top + 9, 4, 5, t(PINK, 0.8).base);
      }
      ball(b, cx, top + g.hh / 2, g.hw / 2 + 1, g.hh / 2, s, { flat: 0.9 });
      eyes(b, all, cx, y, mood);
      put(b);
      const q = new Pix(pix.w, pix.h);
      bar(q, cx, top + 9, cx, top + 19, 6, s);
      bar(q, cx, top + 20, cx + 5, top + 21, 5, s);
      for (const j of [12, 15, 18])
        q.rect(cx - 3, top + j, 5, 1, s.shade);
      put(q);
      return;
    } else if (p.kind === "dino") {
      for (const [x, h] of [[-7, 4], [-2, 6], [3, 5]])
        for (let j = 0;j < h; j += 1)
          b.rect(cx + x + Math.floor((h - j) / 2), top - h + 1 + j, Math.max(1, 5 - Math.floor((h - j) * 5 / h)), 2, "#e8a24a");
      slab(b, x0 + 1, top, g.hw - 1, g.hh, s, 4);
      slab(b, x0 - 5, top + 7, 17, g.hh - 7, s, 3);
      b.rect(x0 - 4, my, 15, 1, s.deep);
      for (const x of [-3, 1, 5, 9])
        b.rect(x0 + x, my + 1, 2, 2, "#ffffff");
      b.rect(x0 - 2, top + 9, 2, 1, s.deep);
      eyes(b, all, cx, y, mood);
    } else if (p.kind === "mushroom") {
      const f = t("#f6ead0", 0.7), cap = t(p.skin);
      slab(b, x0, top - 2, g.hw, g.hh + 2, f, 2);
      eyes(b, { ...all, p: { ...p, skin: "#f6ead0" } }, cx, y, mood);
      b.rect(cx - 7, y + 4, 2, 1, PINK).rect(cx + 5, y + 4, 2, 1, PINK).rect(cx - 1, my, 3, 1, f.deep);
      put(b, true);
      const q = new Pix(pix.w, pix.h);
      q.oval(cx, top + 2, 15, 13, (dx, dy) => dy > 0.05 ? null : Math.hypot(dx + 0.36, dy + 0.6) < 0.4 ? cap.light : dx > 0.5 ? cap.shade : cap.base).rect(cx - 13, top + 2, 26, 1, cap.deep);
      for (const [x, j, w] of [[-9, -4, 4], [-2, -8, 5], [6, -4, 4]])
        q.box(cx + x, top + j, w, 3, WHITE2, 1);
      put(q);
      return;
    } else if (p.kind === "cactus") {
      slab(b, x0, top, g.hw, g.hh + 2, s, 5);
      for (const [x, j] of [[-5, 3], [4, 4], [-6, 10], [5, 11], [0, 2]])
        b.set(cx + x, top + j, WHITE2);
      eyes(b, all, cx, y, mood);
      smile(s.deep);
      if (p.hat === "none" && !p.isOld)
        b.oval(cx + 1, top - 1, 3.4, 2.6, "#e87a9a").rect(cx, top - 2, 2, 2, "#f6d05a");
    } else {
      const c = s, plate = (r) => {
        b.box(x0, top, g.hw, g.hh, c.base, r).box(x0 + 1, top, g.hw - 2, 3, c.light, Math.min(r, 2)).rect(x0 + g.hw - 4, top + r, 4, g.hh - 2 * r, c.shade).rect(x0 + r, top + g.hh - 2, g.hw - 2 * r, 2, c.shade);
      };
      if (p.kind === "box") {
        b.rect(cx - 1, top - 6, 2, 7, "#6a6478").oval(cx, top - 6, 2.6, 2.6, all.a.base).rect(x0 - 2, top + 5, 3, 6, metalOf(p).base).rect(x0 + g.hw - 1, top + 5, 3, 6, metalOf(p).shade);
        plate(2);
        b.box(x0 + 3, top + 4, g.hw - 6, 8, "#232738", 2);
        if (p.spin % 2)
          b.rect(cx - 5, top + 13, 10, 1, c.deep);
        else
          for (let i = -4;i < 5; i += 2)
            b.rect(cx + i, top + 13, 1, 2, c.deep);
      }
      if (p.kind === "dome") {
        b.oval(cx, top + g.hh, g.hw / 2, g.hh, (dx, dy) => dy > 0 ? null : Math.hypot(dx + 0.4, dy + 0.65) < 0.35 ? c.light : dx > 0.55 ? c.shade : c.base).rect(x0, top + g.hh - 1, g.hw, 2, c.deep).box(cx - 9, top + 4, 18, 8, "#232738", 3).rect(cx - 6, top + 5, 4, 1, "#5a6280").rect(cx - 1, top - 3, 2, 4, STEEL.base).rect(cx - 3, top - 4, 6, 2, all.a.base);
      }
      if (p.kind === "column") {
        plate(3);
        b.rect(x0 - 2, top + 4, 2, 5, STEEL.light).rect(x0 + g.hw, top + 4, 2, 5, STEEL.shade);
      }
      if (p.kind === "tv") {
        b.line(cx - 1, top, cx - 7, top - 7, "#5a5468").line(cx, top, cx - 6, top - 7, "#5a5468").line(cx + 1, top, cx + 6, top - 6, "#5a5468").line(cx + 2, top, cx + 7, top - 6, "#5a5468").rect(cx - 8, top - 8, 3, 3, all.a.base).rect(cx + 6, top - 7, 3, 3, all.a.base);
        plate(3);
        b.box(x0 + 3, top + 3, 16, 12, "#26304a", 2).rect(x0 + 5, top + 4, 4, 1, "#5a6a92").rect(x0 + 21, top + 5, 3, 3, all.a.base).rect(x0 + 21, top + 10, 3, 1, c.deep).rect(x0 + 21, top + 12, 3, 1, c.deep);
        const at = { ...all, g: { ...g, gap: 4 } };
        eyes(b, at, cx - 2, y - 1, mood);
        b.rect(cx - 4, my + 1, 4, 1, LED).set(cx - 5, my, LED).set(cx, my, LED);
      } else
        eyes(b, all, cx, y, mood);
    }
    put(b);
  }
  function hair(pix, all, cx, neck) {
    const { p, g } = all;
    if (!isPerson(p.kind) || p.hair === "bald") {
      if (p.hair === "bald" && isPerson(p.kind))
        pix.rect(cx - g.hw / 2 + 4, topOf(g, neck) + 2, 5, 1, t(p.skin).glint);
      return;
    }
    const h = t(p.hairColor, 0.8), b = new Pix(pix.w, pix.h), top = topOf(g, neck), x0 = Math.round(cx - g.hw / 2), deep = Math.max(3, g.eye - 3);
    b.box(x0 - 1, top - 2, g.hw + 2, deep + 2, h.base, 3).rect(x0 + 3, top - 2, g.hw * 0.4, 1, h.glint).rect(x0 + 2, top - 1, g.hw * 0.5, 1, h.light).rect(x0 + g.hw - 3, top + 1, 4, deep - 1, h.shade);
    b.rect(x0 - 1, top + deep - 1, 3, 4, h.base).rect(x0 + g.hw - 2, top + deep - 1, 3, 4, h.shade);
    if (p.hair === "short")
      for (let i = 3;i < g.hw - 4; i += 4)
        b.rect(x0 + i, top + deep, 2, 1, h.base);
    if (p.hair === "side")
      for (let i = 0;i < g.hw - 6; i += 1)
        b.rect(x0 + 2 + i, top + deep, 1, Math.max(0, 3 - Math.floor(i / 4)), h.base);
    if (p.hair === "bob" || p.hair === "long" || p.hair === "tails") {
      b.rect(x0 + 2, top + deep, g.hw - 4, 1, h.base);
      if (p.hair === "bob")
        b.box(x0 - 3, top + 2, 5, g.hh - 3, h.base, 1).box(x0 + g.hw - 2, top + 2, 5, g.hh - 3, h.shade, 1);
    }
    if (p.hair === "spiky" && p.hat === "none")
      for (let i = 0;i < 4; i += 1)
        for (let j = 0;j < 5; j += 1)
          b.rect(x0 + i * (g.hw / 4) + Math.floor(j / 2) + 1, top - 2 - j, Math.max(1, 5 - j), 1, i > 2 ? h.shade : h.base);
    pix.put(edge(b, false), 0, 0);
  }
  function beard(pix, all, cx, neck) {
    const { p, g } = all;
    if (p.extra !== "beard" && !p.isOld)
      return;
    const h = t(p.isOld ? "#eceaf2" : p.hairColor, 0.7), b = new Pix(pix.w, pix.h), my = topOf(g, neck) + g.mouth, half = Math.min(9, g.hw / 2 - 1);
    for (let j = 0;j < (p.isOld ? 10 : 7); j += 1) {
      const k = half - Math.max(0, j - 2) * (p.isOld ? 1 : 1.4);
      if (k > 0)
        b.rect(Math.round(cx - k), my - 1 + j, Math.round(k * 2), 1, j === 0 ? h.light : h.base).rect(Math.round(cx + k) - 2, my - 1 + j, 2, 1, h.shade);
    }
    b.rect(cx - 2, my + 1, 4, 1, "#a8606a").rect(cx - 6, my - 2, 5, 2, h.light).rect(cx + 1, my - 2, 5, 2, h.light);
    pix.put(edge(b, false), 0, 0);
  }
  var layer = (pix, draw2, isOpen = false) => {
    const b = new Pix(pix.w, pix.h);
    draw2(b);
    pix.put(edge(b, isOpen), 0, 0);
  };
  function shape2(b, cx, y, h, half, c) {
    for (let j = 0;j < h; j += 1) {
      const k = half(j), x = Math.round(cx - k), w = Math.round(k * 2);
      b.rect(x, y + j, w, 1, c.base);
      if (w > 7)
        b.rect(x, y + j, 2, 1, c.light).rect(x + w - 3, y + j, 3, 1, c.shade);
    }
  }
  var arch = (r, wide) => (j) => j < r ? wide * Math.sqrt(1 - ((r - j - 0.5) / r) ** 2) : wide;
  var COAL = t("#3a3547", 0.8);
  var IVORY = t("#efe3c8", 0.75);
  var BLOOM = t(PINK, 0.8).base;
  var stride = (frame, side) => frame === 1 && side > 0 ? 2 : 0;
  var OWN = {
    ghost: {
      legs: (pix, { s }, cx, base, frame) => layer(pix, (b) => {
        for (let i = 0;i < 26; i += 1) {
          const wave = [2, 0, 0, 0, 0, 2, 4, 3][(i + frame * 4) % 8], c = i < 2 ? s.light : i > 21 || wave > 2 ? s.shade : s.base;
          b.rect(cx - 13 + i, base - 11, 1, 9 - wave, c);
        }
      }),
      trunk: (pix, { g, s }, cx, neck) => layer(pix, (b) => {
        shape2(b, cx, neck, g.bh, (j) => 11 + j * 0.15, s);
        b.rect(cx - 5, neck + 8, 1, 2, s.shade).rect(cx + 3, neck + 8, 1, 2, s.shade);
      }, true),
      head: (pix, all, cx, top, mood) => layer(pix, (b) => {
        const { g, s } = all, y = top + g.eye;
        shape2(b, cx, top, g.hh, arch(10, 11), s);
        b.rect(cx - 5, top, 6, 1, s.light).rect(cx - 7, top + 2, 4, 1, s.glint).rect(cx - 8, top + 3, 2, 3, s.glint);
        if (mood === "calm")
          for (const x of [cx - g.gap, cx + g.gap])
            b.box(x - 2, y - 2, 4, 7, INK2, 1).set(x - 1, y - 1, "#ffffff");
        else
          eyes(b, all, cx, y, mood);
        b.rect(cx - 9, y + 5, 3, 2, BLOOM).rect(cx + 6, y + 5, 3, 2, BLOOM);
        if (mood === "happy")
          b.rect(cx - 3, top + g.mouth, 6, 1, "#6a4a6c").rect(cx - 2, top + g.mouth + 1, 4, 1, "#6a4a6c").rect(cx - 1, top + g.mouth + 2, 2, 1, BLOOM);
        else
          b.box(cx - 1, top + g.mouth, 3, 3, "#6a4a6c", 0);
      }, true),
      lap: (pix, { s }) => {
        for (let i = 0;i < 22; i += 1) {
          const wave = [2, 0, 0, 0, 0, 2, 3, 3][i % 8];
          pix.rect(9 + i, 0, 1, 10 - wave, i < 2 ? s.light : i > 18 || wave > 2 ? s.shade : s.base);
        }
      }
    },
    alien: {
      trunk: (pix, { g, m, a }, cx, neck) => layer(pix, (b) => {
        slab(b, cx - g.bw / 2, neck, g.bw, g.bh, m, 2);
        b.rect(cx - g.bw / 2, neck + g.bh - 4, g.bw, 2, a.base).rect(cx - 1, neck + g.bh - 4, 2, 2, a.glint);
        b.rect(cx - 6, neck + 3, 12, 1, m.glint).rect(cx - 1, neck + 5, 2, 2, a.glint);
      }, true),
      head: (pix, all, cx, top, mood) => {
        const { g, s, a } = all, y = top + g.eye;
        layer(pix, (b) => {
          for (const x of [-1, 1]) {
            b.line(cx + x * 4, top + 1, cx + x * 7, top - 5, s.shade).line(cx + x * 4 + 1, top + 1, cx + x * 7 + 1, top - 5, s.shade);
            ball(b, cx + x * 7.5, top - 6, 2.4, 2.4, a);
          }
        });
        layer(pix, (b) => {
          shape2(b, cx, top, g.hh, (j) => j < 9 ? arch(9, 14)(j) : 14 - (j - 8) ** 1.35 * 0.3, s);
          b.rect(cx - 7, top, 9, 1, s.light).rect(cx - 9, top + 2, 5, 1, s.glint).rect(cx - 10, top + 3, 2, 2, s.glint);
          const eye = [".kkk....", "kwwkkk..", "kwkkkkk.", ".kkkkkkk", "..kkkkkk", "...kkkk."];
          if (mood === "calm")
            eye.forEach((row, j) => [...row].forEach((dot, i) => {
              if (dot !== ".")
                b.set(cx - 11 + i, y - 1 + j, dot === "k" ? INK2 : "#ffffff").set(cx + 10 - i, y - 1 + j, dot === "w" && i === 1 ? "#8a86a8" : INK2);
            }));
          else
            for (const x of [-7, 7])
              for (let i = -3;i < 4; i += 1)
                b.rect(cx + x + i - (x > 0 ? 1 : 0), y + 2 + (mood === "happy" ? 1 : -1) * Math.floor(Math.abs(i) / 1.6), 1, 2, INK2);
          b.rect(cx - 2, top + g.mouth, 4, 1, s.deep);
          if (mood === "happy")
            b.set(cx - 3, top + g.mouth - 1, s.deep).set(cx + 2, top + g.mouth - 1, s.deep);
        });
      }
    },
    skeleton: {
      legs: (pix, { s }, cx, base, frame) => {
        for (const x of [-1, 1])
          layer(pix, (b) => {
            const up = stride(frame, x), at = cx + x * 4 - 1;
            b.rect(at, base - 10, 2, 8 - up, s.base).rect(at + 1, base - 10, 1, 8 - up, s.shade).rect(at - 1, base - 7 - (up >> 1), 4, 2, s.light);
            slab(b, at - (x < 0 ? 3 : 1), base - 3 - up, 6, 3, s, 1);
          }, true);
      },
      trunk: (pix, { g, s }, cx, neck) => layer(pix, (b) => {
        b.box(cx - 6, neck + 1, 12, g.bh - 4, COAL.shade, 2).rect(cx - 1, neck - 2, 2, g.bh + 1, s.shade);
        for (const [j, k] of [[1, 6], [4, 6], [7, 5]])
          b.rect(cx - k, neck + j, k * 2, 2, s.base).rect(cx - k, neck + j, k, 1, s.light).rect(cx + k - 2, neck + j, 2, 2, s.shade).rect(cx - 1, neck + j, 2, 2, s.glint);
        b.box(cx - 5, neck + g.bh - 3, 10, 3, s.base, 1).rect(cx - 4, neck + g.bh - 3, 5, 1, s.light);
      }, true),
      head: (pix, all, cx, top, mood) => layer(pix, (b) => {
        const { g, s } = all, y = top + g.eye;
        b.box(cx - 6, top + 11, 12, 7, s.base, 1).rect(cx + 3, top + 12, 3, 5, s.shade);
        shape2(b, cx, top, 13, (j) => j > 11 ? 9 : arch(8, 10)(j), s);
        b.rect(cx - 5, top, 6, 1, s.light).rect(cx - 7, top + 2, 4, 1, s.glint).rect(cx - 7, top + 3, 2, 2, s.glint);
        for (const x of [cx - g.gap, cx + g.gap]) {
          b.box(x - 3, y - 2, 6, 6, COAL.base, 1);
          if (mood === "calm")
            b.rect(x - 1, y, 2, 2, "#ffffff");
          else
            for (let i = -2;i < 2; i += 1)
              b.set(x + i, y + (mood === "happy" ? i === -2 || i === 1 ? 1 : 0 : i === -2 || i === 1 ? 1 : 2), "#ffffff");
        }
        b.rect(cx - 1, top + 11, 2, 2, COAL.base).rect(cx - 5, top + g.mouth, 10, 1, s.deep);
        for (const x of [-3, 0, 3])
          b.rect(cx + x - (x > 0 ? 1 : 0), top + g.mouth, 1, 3, s.deep);
      })
    },
    dragon: {
      back: (pix, { g, s, n }, cx, neck, hasLegs) => {
        layer(pix, (b) => {
          for (const x of [-1, 1])
            for (let i = 0;i < 16; i += 1) {
              const at = x < 0 ? cx - 8 - i : cx + 7 + i, high = neck + (i < 7 ? 1 - i * 1.4 : -9 + (i - 7) * 0.6), low = neck + 11 - i * 0.7 - 3 * Math.abs(Math.sin(i / 16 * Math.PI * 3));
              b.rect(at, Math.round(high), 1, Math.max(3, Math.round(low - high)), i % 5 === 4 ? n.deep : x < 0 ? n.base : n.shade).rect(at, Math.round(high), 1, 2, x < 0 ? s.light : s.base);
            }
        });
        if (hasLegs)
          layer(pix, (b) => {
            const end = neck + g.bh;
            bar(b, cx + 6, end - 1, cx + 15, end + 1, 4, s);
            bar(b, cx + 15, end + 1, cx + 18, end - 4, 3, s);
            b.rows(cx + 15, end - 9, ["...n..", "..nnn.", ".nnnnn", "..nnn."], { n: n.base });
          });
      },
      trunk: (pix, { g, s }, cx, neck) => layer(pix, (b) => {
        slab(b, cx - g.bw / 2, neck, g.bw, g.bh, s, 4);
        const belly = t("#ecd6a2", 0.7);
        b.box(cx - 5, neck + 2, 10, g.bh - 2, belly.base, 2);
        for (let j = 5;j < g.bh; j += 3)
          b.rect(cx - 5, neck + j, 10, 1, belly.shade);
      }, true),
      head: (pix, all, cx, top, mood) => {
        const { g, s, n } = all, y = top + g.eye;
        layer(pix, (b) => {
          for (const x of [-1, 1]) {
            bar(b, cx + x * 6, top + 2, cx + x * 8, top - 3, 4, IVORY);
            bar(b, cx + x * 8, top - 3, cx + x * 7, top - 7, 2, IVORY);
            for (let i = 0;i < 5; i += 1)
              b.rect(x < 0 ? cx - 12 - i : cx + 11 + i, top + 7 - (i >> 1), 1, 5 - i, x < 0 ? s.light : s.base);
          }
          b.rect(cx - 1, top - 4, 2, 6, n.base).rect(cx - 2, top - 2, 4, 3, n.base);
        });
        layer(pix, (b) => {
          slab(b, cx - g.hw / 2, top, g.hw, g.hh, s, 5);
          const nose = t("#ecd6a2", 0.7);
          slab(b, cx - 8, top + 9, 16, 8, nose, 3);
          b.rect(cx - 4, top + 10, 2, 2, nose.deep).rect(cx + 2, top + 10, 2, 2, nose.deep).rect(cx - 6, top + 13, 12, 1, nose.deep).set(cx - 7, top + 12, nose.deep).set(cx + 6, top + 12, nose.deep);
          b.rect(cx - 5, top + 14, 2, 2, "#ffffff").rect(cx + 3, top + 14, 2, 2, "#ffffff");
          eyes(b, all, cx, y, mood);
        });
      }
    },
    snowman: {
      legs: (pix, { s }, cx, base, frame) => layer(pix, (b) => {
        ball(b, cx, base - 7 + frame, 14, 8 - frame, s, { flat: 0.9 });
        b.rect(0, base, pix.w, 3, null).rect(cx - 1, base - 6, 2, 2, COAL.base).set(cx - 1, base - 6, COAL.glint);
      }, true),
      trunk: (pix, { g, s }, cx, neck) => layer(pix, (b) => {
        ball(b, cx, neck + g.bh / 2, g.bw / 2, g.bh / 2 + 1, s, { flat: 0.9 });
        b.rect(cx - 1, neck + 9, 2, 2, COAL.base).set(cx - 1, neck + 9, COAL.glint);
      }),
      head: (pix, all, cx, top, mood) => {
        const { g, s } = all, y = top + g.eye;
        layer(pix, (b) => {
          ball(b, cx, top + g.hh / 2, g.hw / 2, g.hh / 2, s, { flat: 0.9 });
          eyes(b, all, cx, y, mood);
          for (const [x, j] of [[-5, 0], [-3, 1], [-1, 2], [1, 2], [3, 1], [5, 0]])
            b.rect(cx + x - (x > 0 ? 1 : 0), top + g.mouth + j, 1, 1, COAL.base);
          b.rect(cx - 8, y + 5, 2, 1, BLOOM).rect(cx + 6, y + 5, 2, 1, BLOOM);
        });
        layer(pix, (b) => {
          const c = t("#e08a42", 0.9);
          b.rect(cx - 1, y + 5, 3, 3, c.base).rect(cx - 5, y + 6, 4, 2, c.base).rect(cx - 8, y + 7, 3, 1, c.base).rect(cx - 1, y + 5, 3, 1, c.light).rect(cx - 5, y + 6, 4, 1, c.light);
        });
      },
      lap: (pix, { s }) => {
        ball(pix, 20, 7, 13, 7, s, { flat: 0.9 });
        pix.rect(0, 11, 40, 1, null);
      }
    },
    reindeer: {
      head: (pix, all, cx, top, mood) => {
        const { g, s } = all, y = top + g.eye, horn = t("#b28d62", 0.8);
        layer(pix, (b) => {
          for (const x of [-1, 1]) {
            bar(b, cx + x * 4, top + 2, cx + x * 9, top - 6, 3, horn);
            bar(b, cx + x * 9, top - 6, cx + x * 8, top - 11, 2, horn);
            bar(b, cx + x * 8, top - 4, cx + x * 14, top - 7, 2, horn);
            bar(b, cx + x * 14, top - 7, cx + x * 14, top - 9, 2, horn);
          }
        });
        layer(pix, (b) => {
          for (const x of [-1, 1]) {
            bar(b, cx + x * 7, top + 5, cx + x * 14, top + 4, 4, s);
            b.rect(x < 0 ? cx - 13 : cx + 9, top + 5, 4, 1, BLOOM);
          }
        });
        layer(pix, (b) => {
          ball(b, cx, top + g.hh / 2, g.hw / 2 + 0.5, g.hh / 2, s, { flat: 0.9 });
          b.rect(cx - 3, top, 2, 3, s.deep).rect(cx - 1, top, 2, 4, s.shade).rect(cx + 1, top, 2, 2, s.deep).oval(cx, top + 13.5, 6.4, 4.6, t("#ecdcc0").base);
          eyes(b, all, cx, y, mood);
          b.rect(cx - 2, top + 16, 4, 1, s.deep);
        });
        layer(pix, (b) => ball(b, cx, top + 12, 3.6, 3, t("#cc4c42"), { steps: 4 }));
      }
    },
    lion: {
      legs: (pix, { m, a }, cx, base, frame) => {
        for (const x of [-1, 1])
          layer(pix, (b) => {
            const up = stride(frame, x), at = cx + x * 6 - 4;
            slab(b, at, base - 9, 8, 7 - up, a, 0);
            b.rect(at - 1, base - 5 - up, 10, 3, IVORY.base).rect(at + 6, base - 5 - up, 3, 3, IVORY.shade);
            slab(b, at - 1, base - 2 - up, 10, 2, m, 0);
          }, true);
      },
      trunk: (pix, { g, m, a }, cx, neck) => layer(pix, (b) => {
        const L = cx - g.bw / 2;
        slab(b, L, neck, g.bw, g.bh, m, 3);
        for (let i = 0;i < g.bw; i += 1)
          b.rect(L + i, neck + g.bh - 5, 1, 1 + [0, 1, 2, 2, 1][i % 5], i > 15 ? a.shade : a.base);
      }, true),
      head: (pix, all, cx, top, mood) => {
        const { g, m, a } = all, y = top + g.eye;
        layer(pix, (b) => {
          for (let i = 0;i < 10; i += 1) {
            const r = Math.PI * (-0.12 + i * 1.24 / 9);
            ball(b, cx + 14 * Math.cos(r), top + 11 + 9 * Math.sin(r), 4, 4, IVORY);
          }
        });
        layer(pix, (b) => {
          for (const x of [-1, 1]) {
            ball(b, cx + x * 12, top + 2, 4.4, 4.4, m);
            b.rect(cx + x * 13 - 1, top + 1, 2, 3, BLOOM);
          }
        });
        layer(pix, (b) => {
          ball(b, cx, top + 10.5, 13.5, 10.5, m, { flat: 0.9 });
          b.rect(cx - 12, y + 5, 3, 2, a.base).rect(cx + 9, y + 5, 3, 2, a.base);
          b.box(cx - 7, top + 15, 14, 5, "#5f2a36", 1).rect(cx - 6, top + 15, 12, 2, "#ffffff").rect(cx - 2, top + 18, 4, 1, BLOOM);
          for (let i = 0;i < 20; i += 1)
            b.rect(cx - 10 + i, top + 13 - (i < 3 || i > 16 ? 1 : 0), 1, 2 + i % 2, i > 13 ? IVORY.shade : IVORY.base);
        });
        layer(pix, (b) => {
          for (const x of [cx - g.gap, cx + g.gap]) {
            b.oval(x, y, 5, 5, a.base).oval(x, y, 4, 4, mood === "asleep" ? m.light : "#ffffff");
            if (mood === "calm")
              b.box(x - 2, y - 2, 4, 5, INK2, 1).set(x - 1, y - 1, "#ffffff");
            else
              for (let i = -3;i < 3; i += 1)
                b.rect(x + i, y + (mood === "happy" ? -1 : 1) + (mood === "happy" ? 1 : -1) * [1, 0, 0, 0, 0, 1][i + 3], 1, 2, INK2);
          }
        });
        layer(pix, (b) => {
          for (const x of [-1, 1])
            for (let i = 0;i < 11; i += 1)
              b.rect(x < 0 ? cx - 3 - i : cx + 2 + i, y - [6, 7, 8, 8, 8, 8, 7, 7, 6, 5, 4][i], 1, i % 3 === 2 ? 4 : 3, x < 0 ? IVORY.light : i > 6 ? IVORY.shade : IVORY.base);
        });
        layer(pix, (b) => {
          ball(b, cx, top + 12, 3, 2.4, t("#dd9aa0", 0.8));
          for (let j = 0;j < 8; j += 1)
            b.rect(cx - 1 - (j >> 2), top - 5 + j, 2 + (j >> 2) * 2, 1, j % 3 === 2 ? a.shade : a.light);
          b.rect(cx - 2, top + 3, 4, 3, "#cfe3e4").rect(cx - 2, top + 3, 2, 1, "#ffffff");
        });
      }
    }
  };
  function hood(b, all, cx, top) {
    const { g, m, a } = all, x = Math.round(cx - g.hw / 2) - 1, y = top + g.eye;
    slab(b, x, top - 3, g.hw + 2, g.hh + 4, m, 4);
    b.rect(x + 6, top - 2, 6, 1, m.glint).rect(cx - 9, y - 2, 18, 7, null);
    b.rect(x, top + 1, g.hw + 2, 3, a.base).rect(x, top + 1, 12, 1, a.light).rect(x + g.hw - 1, top + 1, 3, 3, a.shade);
    bar(b, cx + 12, top + 2, cx + 19, top - 1, 3, a);
    bar(b, cx + 12, top + 3, cx + 18, top + 7, 3, a);
  }
  function cone(b, all, cx, top) {
    const c = t(all.p.hatColor, 0.9), star = "#efc65a";
    for (let j = 0;j < 15; j += 1) {
      const half = 1.2 + j * 0.62, mid = cx + Math.max(0, 7 - j) * 0.9, x = Math.round(mid - half), w = Math.round(half * 2);
      b.rect(x, top - 14 + j, w, 1, c.base).rect(x, top - 14 + j, Math.max(1, Math.round(w * 0.3)), 1, c.light).rect(x + w - Math.round(w * 0.25), top - 14 + j, Math.round(w * 0.25), 1, c.shade);
    }
    b.rect(cx - 9, top - 1, 18, 2, all.a.base).rect(cx + 5, top - 1, 4, 2, all.a.shade);
    slab(b, cx - 17, top + 1, 34, 3, c, 1);
    for (const [x, y] of [[-2, -5], [5, -3]])
      b.rect(cx + x - 1, top + y, 3, 1, star).rect(cx + x, top + y - 1, 1, 3, star);
  }
  function shine(pix, cx, top) {
    for (const [x, y, r] of [[-16, 0, 3], [18, 9, 2]])
      layer(pix, (b) => b.rect(cx + x - r, top + y, r * 2 + 1, 1, "#fff3c0").rect(cx + x, top + y - r, 1, r * 2 + 1, "#fff3c0").rect(cx + x - 1, top + y - 1, 3, 3, "#fff3c0"));
    for (let j = 0;j < 3; j += 1)
      pix.rect(cx - 5 - j, top + j, 4, 1, GILT.glint);
  }
  function stern(pix, all, cx, top) {
    const { p, g, s } = all, h = t(p.hairColor, 0.7), y = top + g.eye, my = top + g.mouth + 1, r = g.hw / 2;
    layer(pix, (b) => b.box(cx - 8, top - 2, 16, 5, s.base, 2).rect(cx - 6, top - 2, 9, 1, s.light).rect(cx - 5, top - 1, 4, 1, s.glint).rect(cx + 4, top - 1, 3, 3, s.shade), true);
    layer(pix, (b) => b.box(cx - r - 2, top + 1, 4, 6, h.base, 1).box(cx + r - 2, top + 1, 4, 6, h.shade, 1));
    for (let i = 0;i < 7; i += 1)
      for (const x of [cx - 9 + i, cx + 8 - i])
        pix.rect(x, y - 4 + (i >> 1), 1, 2, h.deep);
    layer(pix, (b) => b.rect(cx - 4, my - 3, 8, 1, h.light).rect(cx - 6, my - 2, 12, 2, h.base).rect(cx - 8, my - 1, 5, 2, h.base).rect(cx + 3, my - 1, 5, 2, h.shade).rect(cx - 9, my - 2, 1, 2, h.light).rect(cx + 8, my - 2, 1, 2, h.shade));
    for (const [i, j] of [0, 1, 2, 2, 2, 1, 0].entries())
      pix.rect(cx - 9 + i, top + g.hh + 7 + j, 1, 1, "#e3bd62");
  }
  function hat(pix, all, cx, neck) {
    const { p, g, a } = all;
    if (p.hat === "none")
      return;
    const b = new Pix(pix.w, pix.h), top = topOf(g, neck), c = t(p.hatColor, 0.9), w = Math.min(24, p.kind === "cat" ? g.hw - 9 : p.kind === "bear" ? g.hw - 5 : g.hw) + (isPerson(p.kind) ? 2 : 0), x = Math.round(cx - w / 2);
    if (p.hat === "beanie") {
      b.box(x, top - 5, w, 9, c.base, 4).rect(x + 4, top - 4, w * 0.35, 1, c.glint).rect(x + w - 4, top - 2, 3, 5, c.shade);
      slab(b, x - 1, top + 1, w + 2, 4, c, 1);
      for (let i = 1;i < w; i += 3)
        b.rect(x + i, top + 2, 1, 2, c.shade);
      ball(b, cx, top - 6, 3, 2.6, t(WHITE2, 0.5));
    }
    if (p.hat === "cap") {
      b.box(x, top - 4, w, 8, c.base, 3).rect(x + 3, top - 4, w * 0.4, 1, c.glint).rect(x + w - 4, top - 2, 3, 5, c.shade).rect(cx - 2, top - 2, 4, 4, WHITE2);
      slab(b, x - 4, top + 3, Math.round(w * 0.75), 3, t(c.shade, 0.8), 1);
    }
    if (p.hat === "nonla") {
      const k = t("#e6c98a"), half = Math.max(13, g.hw / 2 + 4);
      for (let j = 0;j < 11; j += 1) {
        const r = 1 + j / 10 * half;
        b.rect(Math.round(cx - r), top - 7 + j, Math.round(r * 2), 1, j % 3 === 2 ? k.shade : k.base).rect(Math.round(cx - r), top - 7 + j, Math.round(r * 0.7), 1, j % 3 === 2 ? k.base : k.light);
      }
      b.rect(Math.round(cx - half) - 1, top + 4, Math.round(half * 2) + 2, 1, k.deep);
    }
    if (p.hat === "headphones") {
      const k = t(p.role, 0.9), y = top + Math.max(3, g.eye) - 2, e = Math.round(g.hw / 2) + (p.kind === "elephant" ? 1 : 0);
      b.box(cx - e - 1, top - 3, e * 2 + 2, 3, "#4a4658", 1).rect(cx - e - 2, top - 1, 2, y - top + 1, "#4a4658").rect(cx + e, top - 1, 2, y - top + 1, "#4a4658");
      slab(b, cx - e - 4, y, 5, 8, k, 1);
      slab(b, cx + e - 1, y, 5, 8, k, 1);
    }
    if (p.hat === "tophat") {
      const k = t("#4a4458", 0.8), v = Math.min(w - 4, 14);
      slab(b, Math.round(cx - v / 2), top - 9, v, 11, k, 1);
      b.rect(Math.round(cx - v / 2), top - 2, v, 3, a.base);
      slab(b, Math.round(cx - v / 2) - 4, top + 1, v + 8, 2, k, 0);
    }
    if (p.hat === "hardhat") {
      const k = t(p.spin % 2 ? "#f0c23e" : "#f2f0e8", 0.8);
      b.box(x, top - 5, w, 9, k.base, 4).rect(x + 4, top - 4, w * 0.35, 1, k.glint).rect(x + w - 4, top - 2, 3, 5, k.shade).rect(cx - 2, top - 6, 4, 8, k.light);
      slab(b, x - 2, top + 3, w + 4, 2, k, 0);
    }
    if (p.hat === "beret") {
      ball(b, cx - 2, top, w / 2 + 2, 4.6, c);
      b.rect(cx - 3, top - 6, 2, 3, c.deep);
    }
    if (p.hat === "bow") {
      const y = top - (p.kind === "frog" ? 1 : 0);
      for (const s of [-1, 1])
        for (let i = 1;i < 6; i += 1)
          b.rect(cx + 5 + s * i, y - Math.ceil(i * 0.7), 1, Math.ceil(i * 0.7) * 2, s < 0 ? a.light : a.base);
      b.rect(cx + 4, y - 1, 3, 3, a.shade);
    }
    if (p.hat === "chef") {
      const k = t("#f8f6f0", 0.5);
      for (const i of [-5, 0, 5])
        ball(b, cx + i, top - 6, 5, 4.4, k);
      slab(b, cx - 7, top - 4, 14, 6, k, 0);
    }
    if (p.hat === "party") {
      for (let j = 0;j < 11; j += 1) {
        const r = 0.6 + j * 0.55;
        b.rect(Math.round(cx - r), top - 9 + j, Math.max(1, Math.round(r * 2)), 1, j % 4 < 2 ? a.base : WHITE2);
      }
      b.oval(cx, top - 9, 2, 2, "#f6d05a");
    }
    if (p.hat === "crown") {
      const k = t("#efc04a"), v = Math.min(w - 4, 16), at = Math.round(cx - v / 2);
      b.rect(at, top - 2, v, 4, k.base).rect(at, top + 1, v, 1, k.shade);
      for (const i of [0, v / 2 - 1.5, v - 3])
        b.rect(Math.round(at + i), top - 5, 3, 4, k.light).set(Math.round(at + i) + 1, top - 6, k.glint);
      b.rect(cx - 1, top - 1, 2, 2, "#d8503a").rect(at + 2, top - 1, 1, 2, a.base).rect(at + v - 3, top - 1, 1, 2, a.base);
    }
    if (p.hat === "viking") {
      const k = t("#a4adbd", 0.9), horn = t("#f1e6cc", 0.7);
      for (const s of [-1, 1]) {
        bar(b, cx + s * (w / 2 - 1), top, cx + s * (w / 2 + 3), top - 2, 4, horn);
        bar(b, cx + s * (w / 2 + 3), top - 2, cx + s * (w / 2 + 4), top - 8, 3, horn);
      }
      b.box(x, top - 5, w, 9, k.base, 4).rect(x + 4, top - 4, w * 0.3, 1, k.glint).rect(cx - 1, top - 5, 3, 8, k.shade).rect(x - 1, top + 2, w + 2, 2, "#c9962e");
    }
    if (p.hat === "flower") {
      const [fx, fy] = [cx + g.hw / 2 - 4, top + 1];
      for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2]])
        b.oval(fx + i, fy + j, 1.8, 1.8, WHITE2);
      b.oval(fx, fy, 1.4, 1.4, "#f0b93a");
    }
    if (p.hat === "santa") {
      const fur = t("#f3ecdd", 0.6);
      for (let j = 0;j < 11; j += 1) {
        const half = w / 2 * (0.2 + 0.8 * Math.sqrt(j / 10)), mid = cx + (10 - j) * 0.45;
        b.rect(Math.round(mid - half), top - 9 + j, Math.round(half * 2), 1, c.base).rect(Math.round(mid - half), top - 9 + j, Math.round(half * 0.7), 1, c.light).rect(Math.round(mid + half) - 4, top - 9 + j, 4, 1, c.shade);
      }
      bar(b, cx + 5, top - 7, x + w, top - 3, 4, c);
      slab(b, x - 1, top, w + 2, 4, fur, 1);
      ball(b, x + w + 1, top - 1, 3, 3, fur);
    }
    if (p.hat === "khanxep") {
      const l = x - 1, v = w + 2;
      b.box(l, top - 6, v, 10, c.base, 3).rect(l + 3, top - 6, v - 6, 1, c.light).rect(l + 4, top - 5, v - 8, 2, c.deep).rect(l + 3, top - 3, v - 6, 1, GOLD);
      for (let i = 1;i < v - 1; i += 1) {
        const y = top - 2 + Math.min(2, Math.floor(Math.abs(l + i + 0.5 - cx) / 2.5)), isLit = i < v * 0.45;
        for (const j of [0, 3])
          if (y + j < top + 4)
            b.over(l + i, y + j, 1, 1, () => c.deep).over(l + i, y + j + 1, 1, 1, () => isLit ? c.light : c.base);
      }
      b.over(l + v - 3, top - 3, 3, 7, (now) => now === c.base || now === c.light ? c.shade : now);
    }
    if (p.hat === "hood")
      hood(b, all, cx, top);
    if (p.hat === "wizard")
      cone(b, all, cx, top);
    if (p.hat === "shine")
      shine(pix, cx, top);
    pix.put(edge(b, false), 0, 0);
  }
  function extra(pix, all, cx, neck, mood) {
    const { p, g, a } = all, top = topOf(g, neck), y = top + g.eye, chin = Math.max(top + g.hh - 1, neck), b = new Pix(pix.w, pix.h), w = Math.min(g.bw + 2, g.hw), x = Math.round(cx - w / 2);
    if (p.extra === "glasses") {
      const c = p.isOld ? GOLD : "#4a3a4e";
      for (const side of [-1, 1]) {
        const q = cx + side * g.gap;
        pix.rect(q - 3, y - 2, 6, 1, c).rect(q - 3, y + 4, 6, 1, c).rect(q - 4, y - 1, 1, 5, c).rect(q + 3, y - 1, 1, 5, c);
      }
      pix.rect(cx - g.gap + 4, y, Math.max(1, g.gap * 2 - 8), 1, c);
    }
    if (p.extra === "shades") {
      for (const s of [-1, 1])
        pix.box(cx + s * g.gap - 4, y - 1, 8, 5, "#2a2636", 1).rect(cx + s * g.gap - 2, y, 2, 1, "#8a86a8");
      pix.rect(cx - 1, y, 2, 1, "#2a2636");
    }
    if (p.extra === "moustache") {
      const c = isPerson(p.kind) && p.hair !== "bald" ? t(p.hairColor).base : "#4a3530", my = top + g.mouth;
      pix.rect(cx - 5, my - 2, 10, 2, c).rect(cx - 6, my - 1, 2, 2, c).rect(cx + 4, my - 1, 2, 2, c);
    }
    if (p.extra === "stern")
      stern(pix, all, cx, top);
    if (p.extra === "bowtie") {
      for (const s of [-1, 1])
        for (let i = 1;i < 6; i += 1)
          b.rect(cx + s * i - (s < 0 ? 1 : 0), chin + 2 - Math.ceil(i * 0.55), 1, Math.ceil(i * 0.55) * 2, s < 0 ? a.light : a.base);
      b.rect(cx - 1, chin + 1, 2, 2, a.deep);
    }
    if (p.extra === "scarf" || p.outfit === "baba") {
      const isCheck = p.outfit === "baba";
      slab(b, x, chin, w, 5, isCheck ? t("#f4efe2", 0.6) : a, 1);
      slab(b, cx + 2, chin + 3, 5, 8, isCheck ? t("#f4efe2", 0.6) : a, 0);
      if (isCheck)
        b.over(x, chin, w + 4, 12, (c, i, j) => (i + j) % 4 < 2 ? c : "#3d3a48");
      else
        b.rect(cx + 2, chin + 9, 5, 1, a.light);
    }
    if (p.outfit === "turtleneck") {
      slab(b, Math.round(cx - w / 2) + 1, chin, w - 2, 4, all.m, 1);
      for (let i = 2;i < w - 3; i += 2)
        b.rect(Math.round(cx - w / 2) + 1 + i, chin + 1, 1, 2, all.m.shade);
    }
    if (p.outfit === "space") {
      slab(b, x - 1, chin, w + 2, 4, STEEL, 1);
      b.rect(x + 1, chin + 1, w - 2, 1, "#d8503a");
    }
    pix.put(edge(b, false), 0, 0);
  }
  var SPREAD = { wide: 18, small: 10 };
  function figure(pix, all, cx, neck, mood, { base, frame = 0, load: load2 = "hidden", reach = 0, tilt = 0, dip = 0 } = {}) {
    const { g } = all, half = g.bw / 2;
    behind(pix, all, cx, neck, base !== undefined);
    if (base !== undefined)
      legs(pix, all, cx, base, frame);
    torso(pix, all, cx, neck);
    if (load2 === "none") {
      const len = Math.min(12, g.bh - 2);
      for (const s of [-1, 1])
        arm(pix, all, [[Math.round(cx + s * (half + 0.5)), neck + 3], [Math.round(cx + s * (half + 2)), neck + 3 + len + (frame && s > 0 ? -2 : 0)]]);
    }
    if (load2 === "wide" || load2 === "small") {
      const out = load2 === "wide" ? SPREAD.wide : Math.min(18, Math.round(Math.max(half, g.hw / 2)) + 4);
      for (const s of [-1, 1])
        arm(pix, all, [[Math.round(cx + s * half), neck + 4], [cx + s * out, Math.round((neck + reach) / 2) + 2], [cx + s * SPREAD[load2], reach + 3]], false);
    }
    const [hx, hy] = [cx + tilt, neck + Math.abs(tilt) + dip];
    head(pix, all, hx, hy, mood);
    hair(pix, all, hx, hy);
    beard(pix, all, hx, hy);
    extra(pix, all, hx, hy, mood);
    hat(pix, all, hx, hy);
  }
  var shoe = ({ p, s }) => isPerson(p.kind) ? t("#4a3a44", 0.7) : s;
  var HIDDEN = 35;
  function bust(p, mood) {
    const all = dressed(p), room = 20, tall = new Pix(74, 62 + room), pix = new Pix(74, 62);
    figure(tall, all, 37, HIDDEN + room - all.g.show, mood);
    const top = Math.floor(tall.dots.findIndex(Boolean) / tall.w);
    return pix.put(tall, 0, Math.max(1 - top, -room));
  }
  function knees(p) {
    const all = dressed(p), pix = new Pix(40, 12), own = OWN[p.kind]?.lap;
    if (own) {
      own(pix, all);
      return edge(pix);
    }
    for (const s of [-1, 1]) {
      slab(pix, 20 + s * 5 - 3, 1, 6, 6, t(p.legs, 0.8), 1);
      slab(pix, 20 + s * 5 - 4, 6, 8, 3, shoe(all), 1);
    }
    return edge(pix);
  }
  function hand(p, isRight) {
    const all = dressed(p), pix = new Pix(20, 12);
    slab(pix, isRight ? 11 : 4, 3, 5, 5, sleeve(all), 1);
    palm(pix, all, 10, 5);
    return edge(pix);
  }
  function raised(p) {
    const pix = new Pix(24, 36);
    arm(pix, dressed(p), [[5, 29], [11, 20], [11, 11]]);
    return pix;
  }
  var standing = (pix, all, frame, load2, mood, reach = 0) => figure(pix, all, 37, 88 - all.g.leg - all.g.bh, mood, { base: 88, frame, load: load2, reach });
  var lifts = new WeakMap;
  function liftOf(p) {
    const known2 = lifts.get(p);
    if (known2 !== undefined)
      return known2;
    const pix = new Pix(74, 88);
    standing(pix, dressed(p), 0, "none", "calm");
    const lift = Math.floor(pix.dots.findIndex(Boolean) / pix.w);
    lifts.set(p, lift);
    return lift;
  }
  function body(p, frame, load2, mood) {
    const pix = new Pix(74, 88);
    standing(pix, dressed(p), frame, load2, mood, load2 === "none" ? 0 : liftOf(p));
    return pix;
  }
  function grip(p, load2) {
    const all = dressed(p), pix = new Pix(74, 88);
    for (const s of [-1, 1])
      palm(pix, all, 37 + s * SPREAD[load2], liftOf(p));
    return edge(pix);
  }
  function dozer(p, pose) {
    const all = dressed(p), pix = new Pix(50, 66), feet = new Pix(50, 66), isAwake = pose === "awake";
    figure(pix, all, 25, isAwake ? 33 : 39, isAwake ? "calm" : "asleep", { tilt: isAwake ? 0 : -2, dip: pose === "nod" ? 1 : 0 });
    for (const s of [-1, 1])
      slab(feet, 25 + s * 5 - 4, 57, 8, 4, shoe(all), 1);
    return pix.put(edge(feet), 0, 0);
  }
  function paws(p, isAwake) {
    const all = dressed(p), pix = new Pix(50, 66);
    for (const s of [-1, 1])
      palm(pix, all, 25 + s * (isAwake ? 12 : 13), isAwake ? 42 : 35);
    return edge(pix);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/kits.ts
  var lay = (w, h) => (...shapes) => () => {
    const all = new Pix(w, h);
    for (const draw2 of shapes) {
      const one = new Pix(w, h);
      draw2(one, all);
      all.put(edge(one, false), 0, 0);
    }
    return all;
  };
  var corner = lay(40, 60);
  var side = lay(34, 44);
  var hang = lay(320, 62);
  var seat = lay(92, 62);
  var GOLD2 = tone("#bfa05c");
  var WALNUT = tone("#7d5644");
  var RED2 = tone("#a8504a");
  var PLASTIC = tone("#c2665a", 0.9);
  var STRAW = tone("#d6c493", 0.8);
  var BARK = tone("#9c7d5c", 0.8);
  var CLAY = tone("#b9785c");
  var GREEN = tone(LEAF.shade);
  var GREENS = [LEAF.base, LEAF.light, LEAF.shade];
  var NIGHT = "#241f38";
  var cloth = (color, step, paint) => () => {
    const [pix, c] = [screen2(), tone(color, step)];
    for (let y = 8;y < 56; y += 1)
      for (let x = 5;x < 635; x += 1)
        if (x < 80 || x % 80 > 2)
          pix.set(x, y, y === 8 || x === 5 || x === 634 ? c.shade : paint(x, y, c));
    return pix;
  };
  var BLOCKS = ["....................", "..aa........b.......", "...aa.......bbb.....", "....................", "........c.......dd..", ".......ccc......dd..", "....................", ".e..................", ".e.....aaaa......b..", ".ee.............bb..", "................b...", "...................."];
  var mat = (color, step, paint, fringe) => () => {
    const [pix, c] = [new Pix(122, 66), tone(color, step)];
    pix.rect(3, 1, 116, 62, c.base);
    paint(pix, c);
    const all = [...pix.dots];
    const isBare = (x, y) => y < 0 || y > 65 || all[y * 122 + x] === null;
    pix.over(0, 0, 122, 66, (now, x, y) => isBare(x, y - 1) || isBare(x, y - 2) ? tone(now, step).light : isBare(x, y + 1) || isBare(x, y + 2) ? tone(now, step).shade : now);
    if (fringe)
      for (let y = 1;y < 63; y += 3)
        pix.rect(0, y, 3, 1, fringe).rect(119, y, 3, 1, fringe);
    return pix;
  };
  var ring = (pix, by, color, w = 1) => pix.rect(3 + by, 1 + by, 116 - 2 * by, w, color).rect(3 + by, 63 - by - w, 116 - 2 * by, w, color).rect(3 + by, 1 + by, w, 62 - 2 * by, color).rect(119 - by - w, 1 + by, w, 62 - 2 * by, color);
  var weave = (pix, c) => {
    const thread = between(c.base, c.shade);
    for (let y = 2;y < 62; y += 2)
      for (let x = 4 + y % 4;x < 118; x += 4)
        if (pix.get(x, y) === c.base)
          pix.set(x, y, thread);
  };
  function straw(pix, c) {
    const [red, green, dark] = [tone("#a8605a"), tone("#7d9468"), between(c.base, c.shade)];
    for (let y = 1;y < 63; y += 2)
      pix.rect(3, y, 116, 1, dark);
    for (let x = 9;x < 119; x += 8)
      for (let y = 1;y < 63; y += 1)
        pix.set(x, y, y % 2 ? c.shade : dark);
    ring(pix, 0, green.base, 3);
    ring(pix, 6, red.base, 2);
    ring(pix, 10, green.base);
    for (let y = 15;y < 48; y += 8)
      for (const x of [16, 101])
        pix.rows(x, y, ["..r..", ".rgr.", "rgGgr", ".rgr.", "..r.."], { r: red.base, g: c.light, G: green.shade });
  }
  function gilded(pix, c) {
    ring(pix, 5, GOLD2.base);
    ring(pix, 8, c.light);
    weave(pix, c);
    for (const [x, flip] of [[13, 1], [108, -1]])
      for (const [y, turn] of [[11, 1], [52, -1]])
        for (let i = 0;i < 9; i += 1)
          pix.set(x + i * flip, y, GOLD2.shade).set(x, y + i * turn, GOLD2.shade).set(x + Math.min(i, 5) * flip, y + Math.min(i, 5) * turn, GOLD2.base);
    for (const x of [16, 105])
      for (let j = -7;j <= 7; j += 1)
        for (const s of [-1, 1])
          pix.set(x + s * Math.round((7 - Math.abs(j)) / 2), 32 + j, GOLD2.base);
  }
  function leafy(pix, c) {
    const far = (x, y, by) => Math.abs((x + 0.5 - 61) / (58 - by)) ** 3 + Math.abs((y + 0.5 - 32) / (31 - by)) ** 3;
    weave(pix, c);
    for (let i = 0;i < 26; i += 1) {
      const a = i * Math.PI * 2 / 26;
      leafAt(pix, Math.round(61 + 47 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7), Math.round(32 + 21 * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7), 4, 2, a + 1.57 + (i % 2 ? 0.6 : -0.6), tone(i % 3 ? c.shade : between(c.shade, c.deep), 0.5));
    }
    for (let y = 0;y < 66; y += 1)
      for (let x = 0;x < 122; x += 1)
        if (far(x, y, 0) > 1)
          pix.set(x, y, null);
        else if (far(x, y, 3) > 1 && far(x, y, 2) <= 1)
          pix.set(x, y, c.glint);
  }
  function grid(pix, c) {
    const [line, glow] = [tone("#565f8c").base, "#8a7bab"];
    for (let x = 11;x < 119; x += 10)
      pix.rect(x, 1, 1, 62, line);
    for (let y = 2;y < 63; y += 10)
      pix.rect(3, y, 116, 1, line);
    for (const [x, y] of [[1, 1], [2, 1], [2, 2], [8, 4], [9, 4], [9, 3], [1, 4], [8, 1]])
      pix.rect(2 + x * 10, 3 + y * 10, 9, 9, c.light);
    ring(pix, 3, glow);
    for (const x of [3, 116])
      for (const y of [1, 60])
        pix.rect(x, y, 3, 3, null);
  }
  function dunes(pix, c) {
    const blue = tone("#93b1ba", 0.6);
    for (const x of [8, 18, 28, 88, 98, 108])
      pix.rect(x, 1, x % 20 === 8 ? 6 : 3, 62, blue.base).rect(x, 1, 1, 62, blue.light);
    weave(pix, c);
  }
  function rubber(pix, c) {
    for (let y = 5;y < 60; y += 5)
      for (let x = 14 + y % 2 * 3;x < 108; x += 6)
        pix.rect(x, y, 2, 2, c.light).set(x + 1, y + 1, c.shade);
    for (const x of [4, 109])
      for (let y = 1;y < 63; y += 1)
        for (let i = 0;i < 9; i += 1)
          pix.set(x + i, y, (x + i + y) % 12 < 6 ? "#b8a266" : c.deep);
    for (let x = 3;x < 119; x += 12)
      pix.rect(x, 1, 6, 2, null).rect(x + 6, 61, 6, 2, null);
  }
  function brick(pix, c) {
    const cream = "#d9c39a";
    ring(pix, 4, cream);
    ring(pix, 11, cream);
    for (let x = 9;x < 112; x += 8)
      for (const y of [7, 54])
        pix.rows(x, y, ["aaaaa", "a...a", "a.a.a"], { a: GOLD2.base });
    for (let y = 15;y < 46; y += 8)
      for (const x of [9, 110])
        pix.rows(x, y, ["aaa", "a.a", "a..", "aaa"], { a: GOLD2.base });
    weave(pix, c);
    for (const x of [22, 98])
      pix.oval(x, 32, 7, 7, c.shade).rows(x - 4, 28, ["...pp...", "..pppp..", "pp.pp.pp", "pppggppp", ".ppggpp.", "..pppp..", ".ppp.ppp", ".pp...pp"], { p: "#d8a9a0", g: GOLD2.light });
  }
  var pot = (cx, y, w, h, c, taper = 0.18) => (pix) => {
    for (let j = 0;j < h; j += 1) {
      const half = Math.round(w / 2 - (j < 3 ? 0 : 1 + j * taper));
      pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, 2, 1, c.light).rect(cx + half - 3, y + j, 3, 1, c.shade);
    }
    pix.rect(cx - w / 2, y, w, 1, c.glint).rect(cx - w / 2 + 1, y + 3, w - 2, 1, c.deep);
  };
  function books(pix, x, end, base, tall, n) {
    for (;x < end - 1; n += 1) {
      const [w, h, c] = [Math.min(2 + n * 7 % 3, end - x), tall - n * 5 % 4, tone(SPINES[n % 10], 0.9)];
      if (n % 7 !== 4)
        pix.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade).rect(x, base - h + 2, w, 1, c.glint);
      x += w;
    }
  }
  var framed2 = (x, y, w, h, c, mount, wide = 3) => (pix) => slab(pix, x, y, w, h, c, 0).rect(x + wide - 1, y + wide - 1, w - 2 * wide + 2, h - 2 * wide + 2, c.deep).rect(x + wide, y + wide, w - 2 * wide, h - 2 * wide, mount);
  function stool(pix, cx, y, w, h, c) {
    const leg = Math.round(w / 5) + 1;
    for (let j = 3;j < h; j += 1) {
      const half = Math.round(w / 2 - 1 + j * 0.06);
      pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, 1, 1, c.light).rect(cx + half - leg, y + j, leg, 1, c.shade);
      if (j > h * 0.5)
        pix.rect(cx - half + leg, y + j, 2 * (half - leg), 1, null);
    }
    pix.rect(cx - w / 2 + leg, y + Math.floor(h * 0.5) + 1, 1, 1, c.base).rect(cx + w / 2 - leg - 1, y + Math.floor(h * 0.5) + 1, 1, 1, c.shade);
    for (let x = cx - w / 2 + leg;x < cx + w / 2 - leg; x += 3)
      pix.rect(x, y + 5, 1, Math.floor(h * 0.5) - 6, c.deep);
    return pix.box(cx - w / 2, y, w, 3, c.light, 1).rect(cx - w / 2 + 1, y, w - 2, 1, c.glint).rect(cx - w / 2 + 1, y + 3, w - 2, 1, c.deep);
  }
  var MONSTERA = ["...aaa...bbb...", ".aaaaaa.bbbbbb.", "aaaaaaagbbbbbbb", "a...aaagbbb...b", "aaaaaaagbbbbbbb", "aa....agb....bb", ".aaaaaagbbbbbb.", ".aa...agb...bb.", "..aaaaagbbbbb..", "....a.agb.b....", "....aaagbbb....", ".....aagbb.....", "......agb......", ".......g......."];
  var monstera = (x, y, c) => (pix) => pix.rows(x, y, MONSTERA, { a: c.light, b: c.base, g: c.shade });
  var stems = (pix) => {
    for (const [x, y] of [[20, 6], [9, 12], [30, 11], [10, 28], [30, 28]])
      bar(pix, 20, 45, x, y, 2, GREEN);
  };
  var lowShelf = (pix) => {
    pix.rect(2, 17, 30, 27, DARK.deep).rect(2, 17, 2, 27, WOOD.light).rect(30, 17, 2, 27, WOOD.shade);
    books(pix, 5, 29, 28, 9, 2);
    books(pix, 5, 29, 40, 9, 11);
    pix.rect(4, 28, 26, 2, WOOD.base).rect(4, 28, 26, 1, WOOD.light).rect(4, 40, 26, 4, WOOD.shade).rect(4, 40, 26, 1, WOOD.light);
    pix.rect(1, 14, 32, 4, WOOD.base).rect(1, 14, 32, 1, WOOD.glint).rect(1, 17, 32, 1, WOOD.shade);
  };
  var radio = (pix) => slab(pix, 3, 4, 17, 10, CLAY, 1).rect(5, 6, 6, 6, CLAY.deep).rect(6, 7, 1, 4, CLAY.shade).rect(8, 7, 1, 4, CLAY.shade).rect(13, 6, 5, 2, PAPER.base).rect(13, 9, 2, 2, BRASS.light).rect(16, 9, 2, 2, BRASS.light).line(17, 3, 19, 1, METAL.base);
  var dial2 = (pix) => {
    pix.oval(25, 30, 13, 13, WOOD.shade).oval(24.5, 29.5, 12.3, 12.3, WOOD.light).oval(25, 30, 10, 10, PAPER.base);
    pix.over(15, 20, 21, 21, (c, x, y) => c === PAPER.base && x + y > 61 ? PAPER.shade : c);
    for (const [x, y] of [[24, 21], [24, 37], [16, 29], [32, 29]])
      pix.rect(x, y, 2, 2, DARK.shade);
    pix.rect(24, 24, 2, 7, "#3a2a3f").rect(24, 29, 6, 2, "#3a2a3f").rect(24, 29, 2, 2, RED2.light);
  };
  var hills = (pix, all) => {
    framed2(278, 17, 35, 27, DARK, PAPER.base)(pix, all);
    pix.rect(283, 22, 25, 17, "#a9c6cc").oval(301, 27, 3, 3, "#f0d596");
    for (let x = 0;x < 25; x += 1)
      pix.rect(283 + x, 39 - Math.round(7 + 4 * Math.sin(x / 3.6 + 1)), 1, Math.round(7 + 4 * Math.sin(x / 3.6 + 1)), "#7f9a9c").rect(283 + x, 39 - Math.round(4 + 2 * Math.sin(x / 5 + 3)), 1, Math.round(4 + 2 * Math.sin(x / 5 + 3)), "#6f9270");
  };
  var pole = (pix) => {
    bar(pix, 35, 2, 35, 59, 3, tone("#a98f5e"));
    for (const y of [14, 28, 42])
      pix.rect(34, y, 3, 1, "#6f5a3c");
    bar(pix, 21, 3, 36, 3, 2, tone("#a98f5e"));
  };
  var nuts = (pix) => {
    const bag = tone("#d9c7a3", 0.8);
    pix.rect(26, 5, 1, 3, bag.deep).box(22, 8, 10, 13, bag.base, 2).rect(23, 9, 1, 9, bag.glint).rect(29, 10, 3, 10, bag.shade).rect(24, 7, 6, 2, "#b3aca6");
    for (const [x, y] of [[24, 11], [28, 11], [26, 13], [24, 15], [28, 15], [26, 17]])
      pix.rect(x, y, 2, 2, "#a9814f").set(x, y, "#c9a26c");
  };
  var jar = (pix) => {
    const [tea, glass] = [tone("#b5854f"), tone("#cfdedb", 0.7)];
    pix.box(4, 16, 21, 24, glass.base, 2).rect(5, 23, 19, 16, tea.base).rect(5, 23, 19, 2, tea.glint).rect(21, 25, 3, 14, tea.shade).rect(6, 37, 17, 2, tea.shade);
    pix.rect(6, 19, 1, 18, glass.glint).rect(7, 21, 1, 13, "#ffffff").rect(5, 16, 19, 1, "#ffffff").rect(5, 18, 19, 1, glass.shade);
    for (const [x, y] of [[10, 24], [15, 25], [18, 23]])
      pix.rect(x, y, 4, 3, "#e6d9bd").rect(x, y, 3, 1, "#ffffff");
  };
  var glassAt = (x, y, isFull) => (pix) => pix.rect(x, y, 7, 8, "#dbe7e4").rect(x + 1, y + 2, 5, 5, isFull ? "#b5854f" : "#c3d3d0").rect(x + 1, y, 1, 7, "#ffffff").rect(x + 5, y + 2, 1, 5, isFull ? "#94663c" : "#a9bdbb");
  var wheels = (all) => {
    for (const cx of [8.5, 25.5]) {
      all.oval(cx, 36, 8, 8, (dx, dy, x, y) => {
        const d = Math.hypot(dx, dy);
        return d > 0.74 ? "#352c3f" : d > 0.6 ? METAL.light : x === Math.floor(cx) || y === 35 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.09 ? "#b3aca6" : null;
      });
    }
  };
  var bicycle = (pix) => {
    const [frame, seatOf] = [tone("#6f9a94"), tone("#7d5644")];
    bar(pix, 8, 35, 13, 24, 2, frame);
    bar(pix, 13, 24, 16, 36, 2, frame);
    bar(pix, 16, 36, 24, 23, 2, frame);
    bar(pix, 13, 26, 24, 24, 2, frame);
    bar(pix, 24, 20, 26, 36, 2, frame);
    bar(pix, 8, 36, 16, 36, 2, frame);
    pix.rect(9, 21, 8, 3, seatOf.base).rect(9, 21, 8, 1, seatOf.light).rect(19, 17, 6, 2, METAL.base).rect(18, 18, 3, 2, seatOf.base).rect(15, 35, 4, 4, METAL.shade).rect(16, 36, 2, 2, METAL.light);
  };
  var basket = (pix) => {
    pix.rect(24, 16, 9, 8, STRAW.base).rect(24, 16, 9, 1, STRAW.glint);
    for (let y = 18;y < 24; y += 2)
      for (let x = 25;x < 32; x += 2)
        pix.set(x + y / 2 % 2, y, STRAW.deep);
  };
  var hat2 = (cx) => (pix, all) => {
    for (const s of [-1, 1])
      for (const i of [0, 1])
        all.line(cx + s * 10 + i, 34, cx + s * 4 + i, 47, "#a57f92").line(cx + s * 4 + i, 47, cx + i - 1, 49, "#8a6579");
    for (let j = 0;j < 21; j += 1) {
      const half = Math.round(1 + j * 0.82);
      for (let x = -half;x < half; x += 1)
        pix.set(cx + x, 16 + j, j % 4 === 3 ? STRAW.shade : x < -half * 0.35 ? STRAW.light : x > half * 0.45 ? STRAW.shade : STRAW.base);
    }
    pix.rect(cx - 15, 37, 30, 1, STRAW.shade).rect(cx - 11, 38, 22, 1, STRAW.deep).rect(cx - 1, 16, 2, 2, STRAW.deep);
  };
  var bulbs = (pix, all) => {
    for (let x = 6;x <= 314; x += 1)
      all.set(x, 2 + 4 * (1 - ((x - 6) % 44 / 22 - 1) ** 2), "#4a3a44");
    for (let x = 11;x < 314; x += 11)
      if ((x - 6) % 44 > 2) {
        const y = Math.round(3 + 4 * (1 - ((x - 6) % 44 / 22 - 1) ** 2));
        pix.rect(x - 1, y, 3, 4, "#f3dc9c").rect(x, y + 1, 1, 1, "#fffbe8").rect(x - 1, y, 3, 1, "#8a6a50");
      }
  };
  var benchBack = (pix) => {
    for (const x of [12, 44, 76])
      slab(pix, x, 19, 4, 22, WALNUT, 0);
    for (const y of [18, 26])
      pix.rect(9, y, 74, 6, WOOD.base).rect(9, y, 74, 1, WOOD.glint).rect(9, y + 5, 74, 1, WOOD.shade).rect(20 + y, y + 3, 14, 1, WOOD.shade).rect(12, y + 2, 9, 1, WOOD.shade);
  };
  var benchFront = (pix) => {
    pix.rect(7, 42, 78, 12, "#4a3038").rect(7, 48, 78, 2, WALNUT.shade);
    for (const x of [15, 71])
      pix.rect(x, 42, 6, 15, WOOD.shade).rect(x, 42, 2, 15, WOOD.base);
    pix.rect(6, 36, 80, 4, WOOD.light).rect(6, 36, 80, 1, WOOD.glint).rect(6, 40, 80, 3, WOOD.shade).rect(6, 42, 80, 1, WOOD.deep).rect(24, 38, 17, 1, WOOD.base).rect(53, 38, 12, 1, WOOD.base);
  };
  var tallShelf = (pix) => {
    pix.rect(2, 5, 33, 55, "#33202c").rect(2, 5, 3, 55, WALNUT.light).rect(32, 5, 3, 55, WALNUT.shade);
    for (let i = 0;i < 5; i += 1) {
      const y = 15 + i * 10;
      books(pix, 6, 31, y, 8, i * 6 + 1);
      pix.rect(5, y, 27, 2, WALNUT.base).rect(5, y, 27, 1, WALNUT.light);
    }
    pix.rect(5, 57, 27, 3, WALNUT.shade).box(1, 1, 35, 5, WALNUT.base, 1).rect(2, 1, 33, 1, WALNUT.glint).rect(1, 5, 35, 1, WALNUT.deep);
  };
  var ladder = (pix) => {
    for (let y = 11;y < 58; y += 8)
      pix.rect(26 - Math.round((y - 4) / 14), y, 12, 2, WOOD.base).rect(26 - Math.round((y - 4) / 14), y, 12, 1, WOOD.light);
    bar(pix, 26, 4, 22, 59, 2, WOOD);
    bar(pix, 37, 4, 36, 59, 2, WOOD);
  };
  var globe = (pix) => {
    const [sea, land] = [tone("#7f9da3"), tone("#b7a272")];
    ball(pix, 16, 15, 11, 11, sea);
    const isLand = (x, y) => [[11, 9, 5, 3.5], [14, 13, 2, 3], [15, 20, 3, 5], [23, 11, 4.5, 5], [22, 18, 2, 2.5]].some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
    pix.over(4, 3, 26, 26, (c, x, y) => !isLand(x, y) ? c : c === sea.light ? land.light : c === sea.base ? land.base : c === sea.shade ? land.shade : land.deep);
  };
  var globeStand = (pix) => {
    for (let i = -20;i <= 22; i += 1) {
      const a = i * 0.075;
      pix.rect(16 + 13.4 * Math.cos(a), 15 + 13.4 * Math.sin(a), 2, 2, i < 0 ? GOLD2.light : GOLD2.shade);
    }
    pix.rect(15, 28, 5, 2, GOLD2.base).rect(16, 30, 3, 8, WALNUT.base).rect(16, 30, 1, 8, WALNUT.light).rect(14, 33, 7, 2, WALNUT.light).rect(10, 38, 15, 2, WALNUT.base).rect(10, 38, 15, 1, WALNUT.light);
    pix.rect(7, 40, 21, 4, WALNUT.shade).rect(7, 40, 21, 1, WALNUT.light).rect(13, 42, 9, 2, null);
  };
  var chart = (pix, all) => {
    const [old, sea] = [tone("#d8c69c", 0.8), "#a5b3a3"];
    framed2(7, 13, 37, 33, WALNUT, old.base)(pix, all);
    pix.rect(10, 16, 31, 27, sea).oval(17, 23, 7, 6, old.base).oval(22, 28, 5, 4, old.base).oval(33, 34, 7, 7, old.base).oval(30, 21, 4, 3, old.base);
    for (const [x, y] of [[16, 21], [17, 20], [18, 21], [33, 37], [34, 36], [35, 37]])
      pix.set(x, y, old.deep).set(x, y + 1, old.shade);
    for (const [x, y] of [[19, 27], [21, 30], [23, 33], [26, 35], [29, 34]])
      pix.rect(x, y, 2, 1, RED2.shade);
    pix.line(32, 30, 36, 34, RED2.base).line(36, 30, 32, 34, RED2.base).rows(12, 34, ["..k..", "..k..", "kkwkk", "..k..", "..k.."], { k: WALNUT.deep, w: old.glint });
  };
  var sitter = (pix, all) => {
    framed2(281, 10, 30, 38, GOLD2, "#52604f")(pix, all);
    const [fur, coat] = [tone("#c28f5c"), tone("#6a4452")];
    pix.box(286, 35, 20, 10, coat.base, 3).rect(287, 37, 1, 8, coat.light).rect(302, 37, 3, 8, coat.shade).rect(295, 38, 2, 7, GOLD2.base);
    pix.rect(288, 18, 4, 5, fur.base).rect(300, 18, 4, 5, fur.shade).rect(288, 17, 2, 2, fur.light).rect(302, 17, 2, 2, fur.shade).box(288, 21, 16, 13, fur.base, 2).rect(290, 21, 11, 1, fur.light).rect(301, 23, 3, 9, fur.shade);
    pix.box(292, 28, 8, 6, PAPER.base, 1).rect(291, 25, 2, 3, NIGHT).rect(299, 25, 2, 3, NIGHT).rect(295, 28, 2, 1, RED2.light).rect(287, 34, 18, 3, PAPER.base);
    for (let x = 288;x < 305; x += 3)
      pix.rect(x, 34, 1, 3, PAPER.deep);
  };
  var frond = (x1, y1, lift, c, long) => (pix) => {
    const [x0, y0] = [20, 19];
    for (let i = 0;i <= 40; i += 1) {
      const at = i / 40;
      const x = x0 + (x1 - x0) * at, y = y0 + (y1 - y0) * at - lift * 4 * at * (1 - at);
      const drop = Math.max(1, Math.round(long * Math.sin(Math.PI * Math.min(1, 0.12 + at * 0.8))) - (Math.round(x) % 3 === 0 ? 2 : 0));
      for (let j = 0;j <= drop; j += 1)
        pix.set(x, y + j, j === 0 ? c.light : j < drop * 0.55 ? c.base : c.shade);
    }
  };
  var trunk = (pix) => {
    for (let y = 18;y < 50; y += 1)
      pix.rect(18 + Math.round(1.2 * Math.sin(y / 9)), y, 4, 1, y % 4 === 0 ? BARK.deep : BARK.shade).set(18 + Math.round(1.2 * Math.sin(y / 9)), y, BARK.base);
  };
  var wicker = (pix, all) => {
    pot(20, 45, 20, 15, STRAW, 0.12)(pix, all);
    pix.over(10, 49, 20, 10, (c, x, y) => (x + Math.floor(y / 2) % 2 * 2) % 4 === 0 ? STRAW.shade : c);
  };
  var bench = (pix) => {
    for (const x of [3, 27])
      pix.rect(x, 29, 4, 15, WOOD.shade).rect(x, 29, 1, 15, WOOD.light);
    pix.rect(1, 26, 32, 4, WOOD.light).rect(1, 26, 32, 1, WOOD.glint).rect(1, 29, 32, 1, WOOD.shade);
  };
  var can = (pix) => {
    const zinc = tone("#8fa6a3");
    for (const [a, b, c, d] of [[10, 12, 4, 13], [4, 13, 3, 18], [3, 18, 9, 23]])
      bar(pix, a, b, c, d, 2, zinc);
    bar(pix, 22, 22, 29, 11, 3, zinc);
    slab(pix, 9, 10, 14, 16, zinc, 1).rect(9, 14, 14, 1, zinc.shade).rect(10, 10, 12, 1, zinc.glint).rect(11, 16, 1, 7, zinc.glint);
    pix.rect(27, 8, 6, 2, zinc.light).rect(28, 10, 4, 1, zinc.shade);
    for (const [x, y] of [[11, 8], [12, 7], [19, 7], [20, 8]])
      pix.rect(x, y, 2, 2, zinc.base);
    pix.rect(13, 6, 7, 2, zinc.light);
  };
  var sprout = (cx, c) => (pix) => {
    for (const [x, y, a] of [[-2, 33, -2.4], [2, 33, -0.7], [0, 32, -1.57]])
      leafAt(pix, cx + x, y, 3, 1.6, a, c);
  };
  var ivy = (pix) => {
    const greens = [tone("#5f8a5f"), tone("#77a06c"), tone("#4d7455")];
    const leaf = (x, y, n) => {
      const c = greens[n % 3];
      pix.rows(x - 2, y, [".a.b.", "aabbb", "aabbs", ".abs.", "..s.."], { a: c.light, b: c.base, s: c.shade });
    };
    for (let x = 9, n = 0;x < 312; x += 4, n += 1)
      leaf(x, 1 + Math.floor(speck(n, 3) * 6), n * 5 + Math.floor(speck(n, 8) * 3));
    for (const [x, low] of [[9, 47], [16, 32], [22, 20], [29, 37], [36, 24], [41, 15], [280, 18], [286, 29], [292, 22], [298, 42], [305, 30], [311, 50]]) {
      pix.line(x, 4, x, low, GREEN.shade);
      for (let y = 7, n = x;y < low; y += 5, n += 1)
        leaf(Math.max(9, Math.min(311, x + (n % 2 ? 1 : -1))), y, n);
    }
  };
  var INVADER = ["..a.....a..", "...a...a...", "..aaaaaaa..", ".aa.aaa.aa.", "aaaaaaaaaaa", "a.aaaaaaa.a", "a.a.....a.a", "...aa.aa..."];
  var cabinet = (pix) => {
    const c = tone("#5b557d");
    slab(pix, 5, 8, 30, 52, c, 0).rect(5, 57, 30, 3, c.deep);
    pix.rect(8, 12, 24, 20, NIGHT).rect(10, 14, 20, 16, "#27355c").rect(10, 14, 20, 1, "#3d4f80").rect(10, 14, 1, 16, "#3d4f80");
    pix.rows(12, 16, ["a.a.a.a.a.a.a.a.", "aaa.aaa.aaa.aaa.", ".a...a...a...a.."], { a: "#9fe3d6" }).rows(12, 20, ["bbb.bbb.bbb.....", "b.b.b.b.b.b....."], { b: "#e8a9c0" }).rect(19, 23, 1, 3, "#f6e6a8").rows(17, 27, ["..g..", ".ggg.", "ggggg"], { g: "#f6e6a8" });
    pix.rect(9, 42, 4, 14, "#b77f98").rect(13, 42, 3, 14, "#7fa6ad").rect(20, 43, 11, 12, c.deep).rect(21, 44, 9, 10, c.shade).rect(23, 46, 5, 3, "#f0c27a").rect(24, 47, 3, 1, NIGHT).rect(22, 51, 7, 2, NIGHT);
  };
  var marquee = (pix) => pix.box(3, 1, 34, 10, "#d9a9bc", 1).rect(4, 1, 32, 1, "#f3d3de").rect(4, 10, 32, 1, "#a8738a").rows(12, 3, ["kkk.k...kkk.k.k", "k.k.k...k.k.k.k", "kkk.k...kkk.kkk", "k...k...k.k..k.", "k...kkk.k.k..k."], { k: "#5a3a5c" });
  var panel = (pix) => {
    const c = tone("#7a7299");
    pix.rect(3, 34, 34, 4, c.light).rect(3, 34, 34, 1, c.glint).rect(3, 38, 34, 3, c.shade).rect(10, 30, 2, 5, METAL.light).oval(11, 29, 2.6, 2.6, "#c9605a").set(10, 28, "#eba79b");
    for (const [x, y, color] of [[20, 35, "#9fe3d6"], [25, 35, "#f6e6a8"], [30, 35, "#e8a9c0"]])
      pix.rect(x, y, 3, 2, color);
  };
  var vending = (pix) => {
    const c = tone("#a85f5c");
    slab(pix, 3, 1, 28, 43, c, 1).rect(4, 41, 26, 3, c.deep).rect(6, 4, 17, 25, NIGHT).rect(7, 5, 15, 23, "#dfe8ea");
    for (let row = 0;row < 3; row += 1) {
      for (let i = 0;i < 4; i += 1) {
        const can2 = tone(["#6f97a8", "#b8645a", "#c9ac62", "#7d9a6c", "#8a7296"][(i * 2 + row * 3) % 5]);
        pix.rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 3, 5, can2.base).rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 1, 5, can2.light).rect(8 + i * 4 - (i > 2 ? 1 : 0), 6 + row * 8, 3, 1, METAL.glint);
      }
      pix.rect(7, 11 + row * 8, 15, 1, METAL.shade).rect(7, 12 + row * 8, 15, 1, "#c4d0d4");
    }
    pix.rect(25, 5, 4, 7, NIGHT).rect(26, 6, 2, 2, "#9fe3d6").rect(26, 10, 1, 1, "#f0c27a").rect(25, 15, 4, 2, METAL.light).rect(26, 18, 2, 4, METAL.shade).rect(6, 32, 17, 7, c.deep).rect(7, 33, 15, 5, NIGHT).rect(7, 36, 15, 2, "#4a4460");
  };
  var poster = (pix) => {
    pix.rect(8, 11, 35, 38, PAPER.base).rect(8, 11, 35, 1, PAPER.glint).rect(42, 11, 1, 38, PAPER.shade).rect(10, 13, 31, 28, "#3d4a6e");
    for (const [x, y] of [[12, 15], [37, 17], [14, 36], [34, 37], [25, 14]])
      pix.set(x, y, "#c9d3e6");
    INVADER.forEach((row, j) => [...row].forEach((dot, i) => {
      if (dot === "a")
        pix.rect(15 + i * 2, 19 + j * 2, 2, 2, j < 3 ? "#a9d8cc" : "#86bdb4");
    }));
    pix.rect(12, 43, 17, 3, "#b77f98").rect(32, 43, 7, 3, "#7fa6ad");
  };
  var joystick = (pix) => {
    const [board, base, knob] = [tone("#d4c9b4", 0.8), tone("#5b557d"), tone("#b8605a")];
    pix.box(278, 12, 35, 36, board.base, 3).rect(281, 12, 29, 1, board.glint).rect(278, 15, 1, 30, board.glint).rect(311, 15, 2, 30, board.shade).rect(281, 46, 29, 2, board.shade);
    pix.rect(294, 24, 4, 14, METAL.shade).rect(294, 24, 2, 14, METAL.light);
    slab(pix, 284, 36, 24, 7, base, 1).rect(290, 35, 12, 2, base.deep).rect(301, 38, 3, 2, "#f0c27a");
    ball(pix, 296, 21, 6, 6, knob, { steps: 4 });
  };
  var board = (pix) => {
    const c = tone("#e6dcc6", 0.7);
    for (let j = 0;j < 57; j += 1) {
      const half = Math.round(8.6 * (1 - Math.abs((j - 31) / (j < 31 ? 31.5 : 34)) ** 2.4));
      const color = (x) => {
        const d = j - Math.abs(x) * 0.5;
        return d > 17 && d < 24 ? "#7fa3aa" : d >= 26 && d < 28 ? "#cf9482" : d >= 40 && d < 43 ? "#7fa3aa" : x === 0 ? c.shade : x < -half + 2 ? c.glint : x > half - 4 ? c.shade : c.base;
      };
      for (let x = -half;x < half; x += 1)
        pix.set(17 + x, 1 + j, color(x));
    }
  };
  var sand = (pix) => {
    const c = tone("#dcc79c", 0.7);
    pix.oval(20, 60, 18.5, 7.5, (dx, dy, x, y) => dy < -0.75 ? c.light : speck(x, y, 4) > 0.86 ? c.shade : dx > 0.6 ? c.shade : c.base);
  };
  var shell = (pix) => {
    const c = tone("#d8a89c", 0.8);
    pix.rows(24, 49, [".....lbl.....", "..lb.lbl.bs..", ".lbsblblbsbs.", "lbsblbblbbsbs", "lbsblbblbbsbs", ".lbslbblbsbs.", "..bslbblbss..", "...slbblbs...", "....sbbbs....", "...bbsssbb...", "...ssssss...."], { l: c.glint, b: c.base, s: c.shade });
  };
  var coolBox = (pix) => {
    const [c, lid2] = [tone("#7398a6"), tone("#e6e0d0", 0.8)];
    slab(pix, 3, 28, 28, 16, c, 0).rect(3, 30, 28, 2, lid2.base).rect(3, 42, 28, 2, c.deep).rows(13, 33, ["...i...", ".i.i.i.", "..iii..", "iiiiiii", "..iii..", ".i.i.i.", "...i..."], { i: lid2.glint }).rect(4, 34, 3, 1, lid2.base).rect(4, 38, 3, 1, lid2.base).rect(4, 34, 1, 5, lid2.base).rect(27, 34, 3, 1, lid2.base).rect(27, 38, 3, 1, lid2.base).rect(29, 34, 1, 5, lid2.base);
    slab(pix, 1, 23, 32, 7, lid2, 2).rect(4, 26, 26, 1, lid2.shade);
  };
  var beachBall = (pix) => {
    const colors = ["#c47868", "#f1ead8", "#d9b86a", "#f1ead8", "#7398a6", "#f1ead8"].map((color) => tone(color, 0.8));
    pix.oval(17, 12.5, 10.5, 10.5, (dx, dy) => {
      const c = colors[Math.floor((Math.atan2(dy + 0.32, dx + 0.14) + Math.PI) / (Math.PI * 2) * 6 + 3.4) % 6];
      const n = Math.hypot(dx + 0.36, dy + 0.46);
      return Math.hypot(dx + 0.14, dy + 0.32) < 0.18 ? "#ffffff" : n > 1.2 ? c.shade : n < 0.5 ? c.light : c.base;
    });
  };
  var buoy = (pix) => {
    const [white, red] = [tone("#efe7d6", 0.8), tone("#b8605a")];
    pix.oval(25, 31, 16, 16, (dx, dy) => {
      const d = Math.hypot(dx, dy), turn = (Math.atan2(dy, dx) / Math.PI + 2.125) * 2 % 1, c = turn < 0.5 ? red : white;
      return d < 0.46 ? null : d > 0.88 && dx + dy > 0 ? c.shade : d < 0.58 && dx + dy < 0 ? c.shade : d > 0.6 && d < 0.8 && dx + dy < -0.3 ? c.light : c.base;
    });
  };
  var rope = (_pix, all) => all.line(25, 6, 14, 20, "#b39a74").line(25, 6, 36, 20, "#b39a74").rect(24, 5, 3, 2, BRASS.shade).line(289, 6, 289, 22, "#b39a74").line(301, 6, 301, 22, "#b39a74");
  var fish = (pix) => {
    const c = tone("#8fadb2");
    for (let j = -9;j <= 9; j += 1)
      pix.rect(304 + Math.round((9 - Math.abs(j)) * 0.7), 30 + j, 10 - Math.round((9 - Math.abs(j)) * 0.7) - (Math.abs(j) < 3 ? 3 - Math.abs(j) : 0), 1, j < 0 ? c.base : c.shade);
    for (let i = 0;i < 7; i += 1)
      pix.rect(288 + i * 2, 19 + Math.floor(Math.abs(i - 2) * 0.8), 2, 5, c.shade);
    pix.oval(293, 30, 15, 9, (dx, dy) => dx > 0.05 && dx < 0.2 ? "#cf9482" : dx > 0.42 && dx < 0.55 ? "#cf9482" : dy < -0.45 ? c.light : dy > 0.4 ? "#e4ddcb" : c.base);
    pix.rect(283, 26, 4, 4, PAPER.base).rect(284, 27, 2, 2, NIGHT).rect(279, 33, 5, 1, c.deep).line(289, 27, 289, 34, c.shade).box(293, 32, 6, 3, c.shade, 1);
  };
  var drawers = (pix) => {
    const c = tone("#9c5a54");
    for (const x of [5, 30])
      pix.rect(x, 55, 5, 5, "#3a3440").rect(x + 1, 56, 2, 2, METAL.shade);
    slab(pix, 2, 25, 36, 31, c, 1).rect(1, 22, 38, 3, METAL.base).rect(1, 22, 38, 1, METAL.glint).rect(2, 25, 36, 1, c.deep);
    for (const [y, h] of [[27, 5], [33, 5], [39, 6], [46, 8]])
      pix.rect(5, y, 30, h, c.light).rect(5, y + h - 1, 30, 1, c.deep).rect(34, y, 1, h, c.deep).rect(6, y + 1, 28, h - 2, c.base).rect(12, y + 1, 16, 2, METAL.light).rect(12, y + 2, 16, 1, METAL.shade);
  };
  var helmet = (pix) => {
    const c = tone("#cfae62");
    pix.oval(13, 21, 9, 10, (dx, dy) => dy > -0.1 ? null : Math.abs(dx + 0.05) < 0.14 ? c.glint : dx < -0.3 ? c.light : dx > 0.4 ? c.shade : c.base).rect(2, 19, 22, 2, c.light).rect(2, 20, 22, 1, c.shade);
  };
  var drivers = (pix) => {
    for (const [x, y, color] of [[27, 7, "#b8605a"], [30, 4, "#7398a6"], [33, 8, "#cfae62"]])
      pix.rect(x, y, 2, 7, color).rect(x, y + 7, 1, 6, METAL.light);
    slab(pix, 26, 14, 10, 8, tone("#7f8f86"), 0);
  };
  var carton = (x, y, w, h) => (pix) => {
    const [c, tape] = [tone("#bf9a6c"), tone("#dcc9a0", 0.8)];
    const middle = x + Math.floor(w / 2) - 2;
    pix.rect(x, y, w, h, c.base).rect(x, y, w, 5, c.light).rect(x, y, w, 1, c.glint).rect(x, y + 5, w, 1, c.shade).rect(x, y + 6, 1, h - 6, c.light).rect(x + w - 3, y + 6, 3, h - 6, c.shade);
    pix.rect(middle, y, 4, 5, tape.base).rect(middle, y + 5, 4, 4, tape.shade).rect(middle, y, 4, 1, tape.glint);
  };
  var marks = (_pix, all) => all.rows(7, 32, ["..a..", ".aaa.", "aaaaa", "..a..", "..a..", "..a.."], { a: "#7a5540" }).rect(6, 39, 7, 1, "#7a5540").rect(20, 33, 8, 6, PAPER.base).rect(21, 35, 6, 1, PAPER.deep).rect(21, 37, 4, 1, PAPER.deep);
  var saw = (pix) => {
    for (let i = 0;i < 25; i += 1) {
      const h = 10 - Math.floor(i / 5);
      pix.rect(18 + i, 14, 1, h, METAL.light).rect(18 + i, 14, 1, 1, METAL.glint).set(18 + i, 14 + h - 1, METAL.shade);
      if (i % 3 !== 2)
        pix.set(18 + i, 14 + h, METAL.shade);
    }
    pix.box(8, 12, 12, 15, WOOD.base, 2).rect(10, 12, 8, 1, WOOD.glint).rect(8, 14, 1, 11, WOOD.light).rect(17, 15, 3, 10, WOOD.shade).box(11, 16, 5, 7, WOOD.deep, 1).rect(12, 17, 3, 5, null);
  };
  var spanner = (pix) => {
    pix.rect(15, 38, 20, 4, METAL.base).rect(15, 38, 20, 1, METAL.glint).rect(15, 41, 20, 1, METAL.shade).rect(19, 39, 12, 1, METAL.shade);
    for (const [cx, dir] of [[12, -1], [38, 1]]) {
      ball(pix, cx, 40, 5, 6, METAL);
      pix.rect(dir < 0 ? 7 : 39, 38, 4, 4, null);
    }
  };
  var hammer = (pix) => {
    pix.rect(288, 22, 4, 29, WOOD.base).rect(288, 22, 1, 29, WOOD.light).rect(291, 22, 1, 29, WOOD.shade).rect(287, 40, 6, 11, RED2.base).rect(287, 40, 1, 11, RED2.light).rect(291, 40, 2, 11, RED2.shade);
    pix.rect(284, 14, 10, 8, METAL.base).rect(284, 14, 10, 1, METAL.glint).rect(284, 20, 10, 2, METAL.shade).rect(279, 13, 5, 10, METAL.light).rect(279, 21, 5, 2, METAL.shade);
    pix.rect(294, 14, 3, 5, METAL.base).rect(294, 14, 3, 1, METAL.glint).rect(297, 15, 2, 5, METAL.base).rect(299, 17, 1, 5, METAL.shade).rect(294, 19, 3, 1, METAL.shade);
  };
  var screwdriver = (pix) => pix.box(303, 13, 7, 15, "#cfae62", 2).rect(304, 15, 1, 10, "#ecd394").rect(307, 14, 2, 13, "#a3844a").rect(305, 28, 3, 2, METAL.shade).rect(306, 30, 2, 17, METAL.light).rect(307, 30, 1, 17, METAL.shade).rect(305, 47, 4, 3, METAL.base);
  var pegs = (_pix, all) => {
    for (const [x, y] of [[13, 9], [35, 9], [25, 34], [289, 10], [306, 9]])
      all.rect(x, y, 2, 5, METAL.deep);
  };
  var kumquat = (pix) => {
    const c = tone("#5c8458");
    for (let y = 2;y < 44; y += 1) {
      const half = 3.5 + 14.5 * Math.sin(Math.min(1, (y - 2) / 32) * Math.PI / 2) - Math.max(0, y - 36) * 1.2;
      for (let x = Math.ceil(20 - half - speck(1, y >> 1) * 1.6);x <= 20 + half - 1 + speck(2, y >> 1) * 1.6; x += 1) {
        const [n, side2] = [speck(x >> 1, y >> 1, 7), (x - 20) / half + (y - 24) / 40];
        pix.set(Math.max(1, Math.min(38, x)), y, n > 0.82 ? c.glint : n < 0.2 ? c.deep : side2 < -0.35 ? c.light : side2 > 0.45 ? c.shade : c.base);
      }
    }
  };
  var fruits = (_pix, all) => {
    const c = tone("#dd9d50");
    for (const [x, y] of [[18, 6], [13, 13], [23, 12], [18, 18], [9, 22], [27, 20], [14, 26], [22, 27], [31, 28], [5, 31], [10, 35], [18, 34], [26, 35], [33, 36], [21, 40]])
      all.box(x - 1, y - 1, 6, 6, "#3f5540", 1).box(x, y, 4, 4, c.base, 1).rect(x + 1, y, 1, 2, c.glint).rect(x + 1, y + 3, 2, 1, c.shade).set(x + 3, y + 2, c.shade);
  };
  var potOfLuck = (pix, all) => {
    pot(20, 45, 24, 15, RED2, 0.2)(pix, all);
    pix.rect(10, 49, 20, 1, GOLD2.light).oval(20, 55, 4, 4, GOLD2.base).rect(18, 51, 3, 1, GOLD2.light).rect(19, 54, 2, 2, RED2.deep);
  };
  var vase = (pix) => {
    const c = tone("#dfe3e0", 0.8);
    for (let j = 0;j < 19; j += 1) {
      const half = [4, 4, 3, 3, 3, 4, 6, 7, 8, 8, 8, 8, 8, 7, 7, 6, 6, 5, 6][j];
      pix.rect(17 - half, 25 + j, half * 2, 1, c.base).rect(17 - half, 25 + j, 2, 1, c.glint).rect(17 + half - 3, 25 + j, 3, 1, c.shade);
    }
    pix.rect(14, 28, 6, 1, "#6f8bac").rect(9, 33, 15, 1, "#6f8bac").rect(10, 39, 14, 1, "#6f8bac").rows(12, 34, [".b...b..b", "bbb.bbbb.", ".b.b.b..b", "..b...bb."], { b: "#6f8bac" });
  };
  var branch = (pix) => {
    for (const [a, b, c, d] of [[17, 27, 15, 17], [15, 17, 20, 8], [20, 8, 18, 3], [15, 18, 7, 12], [7, 12, 5, 5], [18, 13, 27, 9], [27, 9, 30, 4], [16, 21, 26, 18]])
      pix.line(a, b, c, d, WALNUT.base).line(a + 1, b, c + 1, d, WALNUT.shade);
    const pink = tone("#dfa0a8", 0.8);
    for (const [x, y] of [[18, 3], [5, 5], [30, 4], [11, 9], [23, 6], [27, 11], [6, 13], [15, 14], [27, 18], [12, 19], [21, 15]])
      pix.rows(x - 2, y - 2, [".pp..", "pplpp", "plglp", ".plp.", ".p.p."], { p: pink.base, l: pink.glint, g: RED2.base });
  };
  var couplet = (x) => (pix) => {
    pix.rect(x, 12, 14, 40, RED2.base).rect(x, 12, 1, 40, RED2.light).rect(x + 12, 12, 2, 40, RED2.shade).rect(x - 1, 10, 16, 3, GOLD2.shade).rect(x - 1, 10, 16, 1, GOLD2.light).rect(x - 1, 51, 16, 3, GOLD2.shade).rect(x - 1, 51, 16, 1, GOLD2.light);
    for (let i = 0;i < 4; i += 1)
      pix.rect(x + 3, 16 + i * 9, 1, 4 + i % 2 * 2, GOLD2.light).rect(x + 6, 15 + i * 9, 2, 7, GOLD2.light).rect(x + 10, 17 + i * 9 - i % 2, 1, 4 + (i + 1) % 2, GOLD2.light);
  };
  var lantern = (cx) => (pix, all) => {
    all.rect(cx, 6, 1, 12, WALNUT.deep);
    ball(pix, cx + 0.5, 25, 7, 6.5, tone("#b8564e"));
    for (const x of [-4, 0, 4])
      pix.over(cx + x, 19, 1, 13, () => RED2.shade);
    pix.rect(cx - 3, 17, 7, 2, GOLD2.base).rect(cx - 3, 31, 7, 2, GOLD2.base).rect(cx - 3, 17, 7, 1, GOLD2.light);
    for (const x of [-2, 0, 2])
      pix.rect(cx + x, 33, 1, 7, GOLD2.shade);
  };
  var garland = (pix, all) => {
    for (let x = 6;x <= 314; x += 1)
      all.set(x, 1 + 2 * (1 - ((x - 6) % 28 / 14 - 1) ** 2), WALNUT.deep);
    for (let x = 48;x < 276; x += 28)
      pix.rect(x - 2, 3, 5, 1, GOLD2.light).box(x - 4, 4, 9, 6, "#b8564e", 1).rect(x - 2, 4, 1, 6, "#d98578").rect(x, 4, 1, 6, RED2.shade).rect(x + 2, 4, 1, 6, RED2.shade).rect(x - 2, 10, 5, 1, GOLD2.base);
  };
  var KITS = [
    {
      name: "Gỗ ấm",
      rug: () => rug(4),
      sofa: "#5f8aa6",
      screen: screen2,
      hang: hang(dial2, hills),
      corner: corner(stems, monstera(12, 2, GREEN), monstera(1, 24, GREEN), monstera(24, 23, GREEN), pot(20, 43, 22, 17, tone("#d6c9b0", 0.8)), monstera(2, 9, LEAF), monstera(23, 8, LEAF), monstera(12, 21, LEAF)),
      leaves: { corner: GREENS },
      side: side(radio, pot(26, 8, 8, 6, CLAY), (pix) => leafAt(pix, 26, 5, 3, 2, -1.57, LEAF), lowShelf)
    },
    {
      name: "Trà đá",
      rug: mat("#c9bb8c", 0.7, straw),
      sofa: "#8f7a55",
      seat: { back: seat(benchBack), front: seat(benchFront, (pix) => stool(pix, 8, 41, 14, 19, PLASTIC), (pix) => stool(pix, 83, 41, 14, 19, PLASTIC)) },
      screen: cloth("#6b9476", 0.7, (x, y, c) => x % 16 < 2 ? "#d5dcc4" : x % 16 === 8 ? c.light : y === 24 || y === 40 ? c.shade : y === 25 || y === 41 ? c.light : (x + y) % 4 === 0 ? between(c.base, c.shade) : c.base),
      hang: hang(bulbs, hat2(25), hat2(295)),
      corner: corner(pole, nuts, (pix) => stool(pix, 19, 40, 34, 20, tone("#6489a8")), (pix) => bar(pix, 14, 26, 8, 3, 2, METAL), jar, glassAt(27, 32, true), glassAt(27, 24, false)),
      side: side((_, all) => wheels(all), bicycle, basket)
    },
    {
      name: "Thư viện",
      rug: mat("#46614f", 0.6, gilded, "#c9b98e"),
      sofa: "#8a5f48",
      screen: cloth("#81505a", 0.6, (x, y, c) => {
        const [i, j] = [(x + Math.floor((y - 8) / 12) % 2 * 8) % 16, (y - 8) % 12], d = Math.abs(i - 8) + Math.abs(j - 6);
        return d === 5 ? c.light : d === 0 ? GOLD2.base : d < 3 ? c.shade : c.base;
      }),
      hang: hang(chart, sitter),
      corner: corner(tallShelf, ladder),
      side: side(globeStand, globe)
    },
    {
      name: "Nhà kính",
      rug: mat("#adbd9f", 0.7, leafy),
      sofa: "#73875a",
      screen: cloth("#ddd5c0", 0.6, (x, y, c) => speck(x >> 3, y, 4) > 0.94 ? between(c.base, c.shade) : x % 2 === 0 && y % 2 === 0 ? c.light : (x + y) % 4 === 1 ? between(c.base, c.shade) : c.base),
      hang: hang(ivy),
      corner: corner(trunk, wicker, frond(11, 5, 6, GREEN, 5), frond(29, 5, 6, GREEN, 5), frond(9, 36, 15, GREEN, 5), frond(31, 36, 15, GREEN, 5), frond(2, 27, 14, LEAF, 5), frond(38, 27, 14, LEAF, 5), frond(4, 11, 7, LEAF, 5), frond(36, 11, 7, LEAF, 5)),
      leaves: { corner: GREENS, side: GREENS },
      side: side(can, bench, sprout(12, LEAF), sprout(22, GREEN), pot(12, 36, 9, 8, CLAY), pot(22, 36, 9, 8, tone("#8fa6a3")))
    },
    {
      name: "Arcade",
      rug: mat("#3d4569", 0.6, grid),
      sofa: "#6f6480",
      screen: cloth("#504f5f", 0.5, (x, y, c) => {
        const block = BLOCKS[Math.floor((y - 8) / 4)][Math.floor(x % 80 / 4)], [i, j] = [x % 4, (y - 8) % 4];
        return block !== "." ? i === 3 || j === 3 ? between(c.base, c.light) : c.light : i === 0 && j === 0 && x % 8 === 0 && y % 8 === 0 ? c.light : c.base;
      }),
      hang: hang(poster, joystick),
      corner: corner(cabinet, marquee, panel),
      side: side(vending)
    },
    {
      name: "Biển",
      rug: mat("#e6dcc6", 0.6, dunes, "#cdbf9f"),
      sofa: "#a3bcba",
      screen: cloth("#e3e6e0", 0.6, (x, y, c) => x % 20 < 10 ? y % 2 && x % 2 ? c.light : c.base : x % 20 === 10 ? "#92afbc" : y % 2 && x % 2 ? "#b2c9d1" : "#a6c0ca"),
      hang: hang(rope, buoy, fish),
      corner: corner(board, sand, shell),
      side: side(coolBox, beachBall)
    },
    {
      name: "Xưởng",
      rug: mat("#74777b", 0.6, rubber),
      sofa: "#85805a",
      screen: cloth("#c4a981", 0.7, (x, y, c) => {
        const [i, j] = [x % 8, y % 8];
        return (i === 3 || i === 4) && (j === 4 || j === 5) ? i === 4 && j === 5 ? c.shade : c.deep : i === 5 && j === 5 || j === 6 && i === 4 ? c.light : c.base;
      }),
      hang: hang(pegs, saw, spanner, hammer, screwdriver),
      corner: corner(helmet, drivers, drawers),
      side: side(carton(5, 4, 22, 18), carton(1, 21, 32, 23), marks)
    },
    {
      name: "Tết",
      rug: mat("#9a6156", 0.7, brick, "#d9c39a"),
      sofa: "#e2d6bc",
      screen: cloth("#e6dcc4", 0.6, (x, y, c) => y < 11 || y > 49 ? y === 50 ? GOLD2.base : y > 52 ? RED2.shade : RED2.base : x % 20 === 10 && Math.abs(y - 31) < 2 || y === 31 && Math.abs(x % 20 - 10) < 2 ? "#d9a79b" : (x + y) % 4 === 0 && y % 2 ? c.light : c.base),
      hang: hang(garland, lantern(36), lantern(284), couplet(11), couplet(296)),
      corner: corner(kumquat, fruits, potOfLuck),
      side: side(branch, vase),
      leaves: { corner: [...GREENS, "#f0913a"], side: ["#f4a9b8", "#e8839b", "#fbd3db"] }
    }
  ];
  var sign = lay(26, 36);
  var alarmBoard = sign((pix) => bar(pix, 12, 20, 12, 35, 4, WOOD), (pix) => pix.box(1, 1, 24, 24, "#ffffff", 2).box(2, 2, 22, 22, "#e8351f", 1).rect(3, 2, 20, 2, "#ff6a4a").rect(3, 22, 20, 2, "#b81f12").box(10, 4, 6, 9, "#ffffff", 1).rect(11, 12, 4, 4, "#ffffff").box(10, 17, 6, 5, "#ffffff", 1));
  function discoBall(beat) {
    const [pix, c] = [new Pix(28, 40), tone("#9aa3bd")];
    const [flash, glow] = [["#ffffff", "#ff8fd0", "#7fe9ff", "#ffe169"], [c.deep, c.shade, c.base, c.light, c.glint]];
    pix.oval(14, 27, 11.4, 11.4, (dx, dy) => {
      const [row, wide] = [Math.floor((Math.asin(dy) / Math.PI + 0.5) * 9), Math.sqrt(1 - dy * dy)];
      const column = Math.floor((Math.asin(Math.max(-1, Math.min(1, dx / wide))) / Math.PI + 0.5) * 9);
      const [n, far] = [speck(row, column, 3 + beat), Math.hypot(dx + 0.36, dy + 0.46)];
      return n > 0.76 && far < 1.3 ? flash[Math.floor(speck(column, row, 9 + beat) * 4)] : glow[Math.max(0, Math.min(4, Math.round(4 - far * 2.4 + ((row + column) % 2 ? 1 : -0.9))))];
    });
    pix.rect(11, 13, 6, 3, METAL.shade).rect(11, 13, 6, 1, METAL.light);
    edge(pix, false);
    pix.rect(13, 0, 2, 12, "#4a4458").rect(13, 0, 1, 12, "#8a849c");
    for (const [x, y, color] of beat ? [[23, 17, "#ffffff"], [4, 35, "#ffe169"]] : [[5, 18, "#ffffff"], [23, 35, "#7fe9ff"]])
      pix.rect(x, y - 3, 1, 7, color).rect(x - 3, y, 7, 1, color).rect(x - 1, y - 1, 3, 3, "#ffffff");
    return pix;
  }
  var limitBoard = lay(100, 44)((pix) => {
    const c = tone("#6a6580");
    pix.box(1, 1, 98, 42, c.base, 1).rect(2, 1, 96, 1, c.glint).rect(1, 2, 1, 40, c.light).rect(97, 2, 2, 40, c.shade).rect(2, 41, 96, 2, c.shade).rect(4, 4, 92, 36, "#120e1e").rect(5, 5, 91, 35, "#1e1a30").rect(89, 41, 4, 1, "#4fd894");
    for (const x of [2, 96])
      for (const y of [2, 40])
        pix.rect(x, y, 2, 2, c.glint).set(x + 1, y + 1, c.deep);
  });

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/suiteart.ts
  var SUITE = { w: 320, h: 164 };
  var NIGHT2 = "#2a2440";
  var PLUM = tone("#544c69", 0.85);
  var CREAM3 = tone("#efe4cd", 0.7);
  var ROSE = tone("#c08088", 0.9);
  var TEAL = tone("#6f9a9c", 0.9);
  var MOSS = tone("#5f8068", 0.8);
  var WINE = tone("#93595a", 0.8);
  var OAK = tone("#97623f", 0.9);
  var TAN = tone("#c79a68", 0.8);
  var SWEETS = ["#c4695c", "#dcb35c", "#6f9db0", "#86a873", "#a981a3", "#e6d9bd"].map((color) => tone(color, 0.8));
  var BOOKS = SPINES.map((color) => {
    const [h, s, l] = hsl(color);
    return tone(hex([h, s * 0.6, l * 0.66 + 0.15]), 0.7);
  });
  var item = (w, h, ...shapes) => lay(w, h)(...shapes)();
  var stand = (room, pix, x, floor2) => room.put(pix, x, floor2 - pix.h + 1);
  var darker = (color, by) => {
    const [h, s, l] = hsl(color);
    return hex([h, s, l - by]);
  };
  var dims = new Map;
  var dim = (color) => {
    const known2 = dims.get(color) ?? darker(color, 0.075);
    dims.set(color, known2);
    return known2;
  };
  var shadow = (room, x, y, w, h) => room.over(x, y, w, h, dim);
  var board2 = (pix, x, y, w, h, c) => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y + h - 1, w, 1, c.shade);
  var panel2 = (pix, x, y, w, h, c) => pix.rect(x, y, w, h, c.shade).rect(x, y, w, 1, c.deep).rect(x, y, 1, h, c.deep).rect(x + 1, y + h - 1, w - 1, 1, c.light).rect(x + w - 1, y + 1, 1, h - 1, c.light);
  var ROOM = 100;
  var HIGH = 64;
  function parquet(room) {
    const oak = "#bf9972";
    const boards = [oak, darker(oak, -0.018), darker(oak, 0.018)];
    room.rect(0, HIGH, ROOM, 100, darker(oak, 0.05));
    for (let j = 0;j < 9; j += 1)
      for (let i = 0;i < 9; i += 1)
        for (let k = 0;k < 3; k += 1) {
          const [x, y, tint] = [i * 12 - 4, HIGH + j * 12, boards[Math.floor(speck(i * 3 + k, j, 4) * 3)]];
          if ((i + j) % 2)
            room.rect(x + k * 4, y, 3, 12, tint);
          else
            room.rect(x, y + k * 4, 12, 3, tint);
        }
  }
  function tiles(room) {
    const pair = ["#e6d7bd", "#d9bca6"].map((base) => ({ base, light: darker(base, -0.03), shade: darker(base, 0.045) }));
    for (let j = 0;j < 10; j += 1)
      for (let i = 0;i < 10; i += 1) {
        const [x, y, c] = [i * 10, HIGH + j * 10, pair[(i + j) % 2]];
        room.rect(x, y, 10, 10, c.shade).rect(x, y, 9, 9, c.light).rect(x + 1, y + 1, 8, 8, c.base);
      }
  }
  function planks(room) {
    const pine = "#c9a87f";
    const boards = [pine, darker(pine, -0.02), darker(pine, 0.02)];
    room.rect(0, HIGH, ROOM, 100, darker(pine, 0.06));
    for (let row = 0;row < 13; row += 1)
      for (let i = 0;i < 9; i += 1)
        room.rect(i * 46 - row * 23 + 1, HIGH + row * 8, 45, 7, boards[Math.floor(speck(i, row, 7) * 3)]);
  }
  function plate(room, x, y, w, h, line) {
    room.rect(x, y, w, h, "#120d22").rect(x + 1, y + 1, w - 2, h - 2, line).rect(x + 2, y + 2, w - 4, h - 4, "#1d1733");
  }
  var settle = (room) => {
    shadow(room, 0, HIGH, ROOM, 2);
    shadow(room, 0, 0, 2, 164);
    shadow(room, 10, 147, 82, 4);
  };
  var cabinet2 = (pix) => {
    pix.rect(2, 5, 23, 45, OAK.base).rect(2, 5, 1, 45, OAK.light).rect(22, 5, 3, 45, OAK.shade);
    pix.rect(5, 6, 17, 27, "#4a3a44").rect(5, 6, 17, 1, OAK.deep).rect(5, 19, 17, 2, OAK.light).rect(5, 20, 17, 1, OAK.shade);
    board2(pix, 1, 1, 25, 4, OAK);
    board2(pix, 1, 32, 25, 3, OAK);
    for (const x of [4, 14]) {
      panel2(pix, x, 37, 9, 11, OAK);
      pix.rect(x === 4 ? 10 : 15, 41, 2, 2, BRASS.light);
    }
    pix.rect(2, 50, 5, 2, OAK.deep).rect(20, 50, 5, 2, OAK.deep);
  };
  var CUP = ["ggggggg.", "aabbbsa.", "aabbbsa.", ".abbbs..", "..abs...", "...b....", "...s....", "..abs...", ".kkkkk..", ".kkkkk.."];
  var cups = (_pix, all) => {
    all.rows(10, 9, CUP, { g: GOLD2.glint, a: GOLD2.light, b: GOLD2.base, s: GOLD2.shade, k: WALNUT.light });
    all.rows(6, 24, [".aa.", "abbs", "abbs", ".bs.", "..s.", ".as.", ".kk.", ".kk."], { a: METAL.glint, b: METAL.light, s: METAL.shade, k: WALNUT.light });
    for (const [i, x] of [12, 14, 17, 19].entries()) {
      const c = BOOKS[[0, 3, 1, 9][i]];
      all.rect(x, 23 + i % 2, 2, 9 - i % 2, c.base).rect(x, 23 + i % 2, 1, 9 - i % 2, c.light);
    }
    all.line(6, 17, 11, 12, "#6a5a66").line(6, 14, 9, 11, "#6a5a66");
  };
  var award = (pix) => {
    slab(pix, 1, 1, 22, 15, GOLD2, 0).rect(3, 3, 18, 11, PAPER.base).rect(3, 3, 18, 1, PAPER.shade);
    pix.rect(7, 5, 10, 1, WINE.base).rect(6, 8, 8, 1, PAPER.deep).rect(6, 10, 7, 1, PAPER.deep).rect(6, 12, 5, 1, PAPER.deep).rect(16, 9, 3, 3, RED2.base).set(16, 12, RED2.shade).set(18, 12, RED2.shade);
  };
  var LANDS = ["....aaa.....", "...aaaaa..a.", "..aaaaa...aa", "...aaa...aaa", "....a.....aa", "....aa....a.", ".....aaa....", ".....aaa....", "......a....."];
  var globe2 = (pix) => {
    bar(pix, 11, 22, 11, 32, 3, OAK);
    pix.rect(6, 33, 11, 2, OAK.base).rect(6, 33, 11, 1, OAK.glint).rect(4, 35, 15, 2, OAK.shade);
    pix.oval(11.5, 11.5, 11, 11, (dx, dy) => Math.hypot(dx, dy) > 0.86 && dx - dy < 0.9 ? dx < -0.2 ? GOLD2.light : GOLD2.base : null);
    ball(pix, 11.5, 11.5, 8.4, 8.4, tone("#7fa6ac", 0.7), { steps: 4 });
    pix.over(5, 6, 13, 12, (c, x, y) => LANDS[y - 7]?.[x - 5] === "a" ? x + y > 24 ? "#8a9a68" : "#a8b27c" : c);
  };
  var fern = (pix) => {
    for (const [x, y, a] of [[8, 7, -1.57], [4, 11, -2.5], [13, 11, -0.6]])
      leafAt(pix, x, y, 6, 2.6, a, tone(LEAF.shade), true);
    for (const [x, y, a] of [[5, 7, -2], [12, 6, -1.1], [3, 15, 2.9], [14, 15, 0.2], [8, 12, -1.5]])
      leafAt(pix, x, y, 5, 2.4, a, LEAF);
  };
  var fernPot = (pix) => pix.rect(4, 18, 10, 9, CREAM3.base).rect(4, 18, 2, 9, CREAM3.light).rect(11, 18, 3, 9, CREAM3.shade).rect(3, 16, 12, 3, CREAM3.light).rect(3, 16, 12, 1, CREAM3.glint).rect(4, 22, 10, 1, GOLD2.base);
  function carpet(room) {
    const [x, y, w, h] = [4, 100, 92, 56];
    const inside = (by, color, wide = 1) => room.rect(x + by, y + by, w - 2 * by, wide, color).rect(x + by, y + h - by - wide, w - 2 * by, wide, color).rect(x + by, y + by, wide, h - 2 * by, color).rect(x + w - by - wide, y + by, wide, h - 2 * by, color);
    room.rect(x, y, w, h, WINE.base);
    const thread = between(WINE.base, WINE.shade);
    for (let j = 0;j < h; j += 2)
      for (let i = j % 4;i < w; i += 4)
        room.set(x + i, y + j, thread);
    inside(0, WINE.shade);
    inside(3, GOLD2.base);
    inside(5, WINE.light);
    for (const [i, s] of [[9, 1], [82, -1]])
      for (const [j, t2] of [[9, 1], [46, -1]])
        for (let k = 0;k < 6; k += 1)
          room.set(x + i + k * s, y + j, GOLD2.shade).set(x + i, y + j + k * t2, GOLD2.shade);
    for (let j = 0;j < h; j += 3)
      room.rect(x - 2, y + j, 2, 1, GOLD2.glint).rect(x + w, y + j, 2, 1, GOLD2.glint);
  }
  var LAMP = { w: 26, h: 18 };
  function beacon(step) {
    const c = tone(step ? "#f0563c" : "#8a4440", 0.9);
    const pix = lay(LAMP.w, LAMP.h)((pix2) => pix2.rect(8, 14, 10, 3, PLUM.base).rect(8, 14, 10, 1, PLUM.glint).rect(8, 16, 10, 1, PLUM.shade), (pix2) => {
      for (const [j, half] of [2, 3, 4, 4, 4, 4, 4].entries())
        pix2.rect(13 - half, 7 + j, half * 2, 1, c.base).rect(13 - half, 7 + j, 2, 1, c.light).rect(13 + half - 2, 7 + j, 2, 1, c.shade);
    })();
    if (step === 0)
      return pix.rect(10, 9, 1, 3, c.glint);
    const isLeft = step === 1;
    pix.rect(isLeft ? 9 : 13, 8, 4, 6, "#ffc58a").rect(isLeft ? 9 : 14, 9, 3, 4, "#fff6dc");
    const ray = (x0, y0, x1, y1) => {
      for (const i of [0, 1])
        pix.line(isLeft ? x0 : 25 - x0, y0 + i, isLeft ? x1 : 25 - x1, y1 + i, i ? "#ff8a5c" : "#ffd2a0");
    };
    ray(1, 11, 5, 11);
    ray(3, 5, 6, 7);
    ray(2, 16, 5, 15);
    return pix;
  }
  function study() {
    const room = new Pix(ROOM, 164);
    const paper2 = tone("#7b9883", 0.5);
    const figure2 = between(paper2.base, paper2.shade);
    room.rect(0, 0, ROOM, HIGH, paper2.base);
    for (let j = 0;j < 6; j += 1)
      for (let i = -1;i < 9; i += 1)
        room.rows(i * 12 + j % 2 * 6 + 1, 2 + j * 7, ["..a..", ".aaa.", "a.a.a", "..a..", ".a.a."], { a: figure2 });
    const wood = tone(OAK.base, 0.5);
    room.rect(0, 47, ROOM, 17, wood.base).rect(0, 46, ROOM, 1, wood.deep).rect(0, 47, ROOM, 1, OAK.glint).rect(0, 48, ROOM, 1, OAK.light).rect(0, 49, ROOM, 1, wood.deep);
    for (let x = 2;x < ROOM; x += 14)
      panel2(room, x, 51, 12, 8, wood);
    board2(room, 0, 61, ROOM, 3, tone(OAK.shade, 0.7));
    parquet(room);
    carpet(room);
    settle(room);
    plate(room, 8, 7, 84, 20, "#ffb35c");
    shadow(room, 2, 91, 26, 3);
    stand(room, item(28, 53, cabinet2, cups), 0, 91);
    shadow(room, 3, 111, 16, 3);
    stand(room, item(18, 28, fern, fernPot), 1, 111);
    room.put(beacon(0), BEACON.x - 5, BEACON.y);
    shadow(room, 76, 45, 23, 1);
    room.put(item(24, 17, award), 74, 28);
    shadow(room, 77, 101, 20, 3);
    return stand(room, item(23, 38, globe2), 75, 101);
  }
  var awning = (room) => {
    for (let x = 0;x < ROOM; x += 1) {
      const [i, c] = [x % 10, Math.floor(x / 10) % 2 ? CREAM3 : ROSE];
      const end = 32 - [3, 1, 1, 0, 0, 0, 0, 1, 1, 3][i];
      for (let y = 0;y < end; y += 1)
        room.set(x, y, y > 25 ? i > 7 ? c.deep : c.shade : y === 25 ? c.deep : i < 2 ? c.light : i > 7 ? c.shade : c.base);
      shadow(room, x, end, 1, 2);
    }
  };
  var LAVA = (pix) => pix.rows(1, 1, [".mm.", "mMMm", "pppp", "poop", "pOop", "pppp", "qooq", "oOoo", "mMmm", ".mm.", "mMmm", "mMmm"], { m: METAL.shade, M: METAL.light, p: "#7d639a", q: "#a5789a", o: "#eaa06e", O: "#f8d09a" });
  var GUM = (pix) => pix.rows(1, 1, ["..rrr..", ".wwwww.", "wrwbwyw", "wygrwbw", "wbwyrgw", ".grbyw.", ".RRRRR.", ".rrmrs.", ".rrrrs.", "RRRRRRS"], { r: RED2.base, R: RED2.light, s: RED2.shade, S: RED2.shade, w: "#dbe6e2", b: SWEETS[2].base, y: SWEETS[1].base, g: SWEETS[3].base, m: METAL.light });
  var BOWL = (pix) => pix.rows(1, 1, [".wwwwwww.", "wbbbbbbbb", "wbbooobBb", "boOobobBb", "bbbooobBb", "bbbbbbbBb", ".sssssss."], { w: "#e6f1ee", b: "#93bfc8", B: "#7fabb8", o: "#dd8f52", O: NIGHT2, s: "#dcc79c" });
  var BOT = (pix) => pix.rows(1, 1, ["...r....", ".gggggs.", ".gkkkks.", ".gkckcs.", ".gkkkks.", "..ssss..", "ggggggss", "g.grgs.s", "..gggs..", "..g..s..", ".gg..ss."], { r: RED2.light, g: GOLD2.light, s: GOLD2.base, k: NIGHT2, c: "#86dfe6" });
  var TEDDY = (pix) => pix.rows(1, 1, ["ll...bb.", "lbbbbbb.", ".bkbbkb.", ".bbwwbs.", ".bbkwbs.", "..rrrr..", "lbbwwbbs", ".bbwwbs.", ".bbbbbs.", "ll....ss"], { l: "#c9a27c", b: "#b08562", s: "#926a4d", k: NIGHT2, w: "#ecdcc0", r: RED2.base });
  var DUCK = (pix) => pix.rows(1, 1, ["..yyy...", ".yykyy..", "ooyyyy..", "..yyy..y", ".Yyyyyyy", "YyyyYYys", ".yyyyys.", "..ssss.."], { y: "#e3bd62", Y: "#f0d58c", s: "#c4994a", k: NIGHT2, o: "#d98a4f" });
  var ROCKET = (pix) => pix.rows(1, 1, ["...r...", "..rrr..", "..www..", ".wwwws.", ".wbbws.", ".wbbws.", ".wwwws.", ".wwwws.", "rwwwwsr", "rrwwsrr", "r.ooo.r"], { r: RED2.base, w: PAPER.base, s: PAPER.deep, b: SWEETS[2].base, o: "#e3a552" });
  var parcel = (w, h, c, r) => (pix) => {
    const mid = Math.floor(w / 2);
    slab(pix, 1, 4, w - 2, h - 5, c, 0).rect(1, 6, w - 2, 1, c.shade).rect(mid - 1, 4, 3, h - 5, r.base).rect(mid - 1, 4, 1, h - 5, r.light).rows(mid - 3, 1, ["aa...bb", "aaasbbb", "aa.s.bb"], { a: r.light, b: r.base, s: r.shade });
  };
  var CACTUS = (pix) => pix.rows(1, 1, ["..rr..", "..gG..", "g.gGG.", "gggG.G", "..gGGG", "..gG..", "cccccc", ".cccs.", ".cccs."], { r: ROSE.light, g: "#7fa678", G: "#648a64", c: "#c98a6a", s: "#a56a50" });
  var SWEETJAR = (pix) => pix.rows(1, 1, [".rrrrr.", ".RRRRR.", "wwwwwww", "wbwywrw", "wrgbyww", "wybrgbw", "wgrybrw", ".wwwww."], { r: ROSE.light, R: ROSE.shade, w: "#dbe6e2", b: SWEETS[2].base, y: SWEETS[1].base, g: SWEETS[3].base });
  var goods = (room, y, list) => {
    for (const [x, w, h, draw2] of list)
      stand(room, item(w, h, draw2), x, y);
  };
  var ballBasket = (pix, all) => {
    for (const [i, [x, y]] of [[7, 9], [15, 7], [22, 10], [11, 12], [19, 13]].entries())
      ball(all.oval(x, y, 5.6, 5.4, SWEETS[i].deep), x, y, 4.6, 4.4, SWEETS[i]);
    for (let j = 0;j < 14; j += 1) {
      const half = 13 - Math.floor(j / 5);
      for (let x = -half;x < half; x += 1)
        pix.set(14 + x, 14 + j, j < 3 ? TAN.light : (Math.floor((x + 40) / 3) + Math.floor(j / 2)) % 2 ? TAN.base : TAN.shade);
    }
    pix.rect(1, 14, 26, 1, TAN.glint).rect(1, 16, 26, 1, TAN.deep);
  };
  function shop() {
    const room = new Pix(ROOM, 164);
    const paper2 = tone("#b3c8bf", 0.4);
    for (let x = 0;x < ROOM; x += 1)
      room.rect(x, 0, 1, HIGH, x % 10 < 5 ? paper2.base : between(paper2.base, paper2.light));
    tiles(room);
    settle(room);
    awning(room);
    plate(room, 8, 7, 84, 20, "#ff7ab8");
    for (const x of [0, 79]) {
      shadow(room, x, 48, 21, 2);
      board2(room, x, 46, 21, 3, TAN);
    }
    plate(room, 22, 32, 56, 14, "#b85a8c");
    goods(room, 45, [[1, 10, 12, BOT], [12, 8, 11, CACTUS], [79, 10, 10, DUCK], [88, 11, 11, parcel(11, 11, SWEETS[4], SWEETS[1])]]);
    goods(room, 62, [[3, 9, 12, GUM], [16, 11, 9, BOWL], [31, 6, 14, LAVA], [41, 10, 12, TEDDY], [55, 9, 10, SWEETJAR], [67, 13, 12, parcel(13, 12, TEAL, ROSE)], [84, 9, 13, ROCKET]]);
    shadow(room, 0, 78, ROOM, 3);
    room.rect(0, 66, ROOM, 12, CREAM3.base).rect(0, 76, ROOM, 2, CREAM3.deep);
    for (let x = 1;x < ROOM; x += 20) {
      panel2(room, x, 67, 18, 9, tone(CREAM3.base, 0.45));
      room.rect(x + 8, 70, 2, 2, BRASS.base);
    }
    board2(room, 0, 62, ROOM, 4, TAN);
    shadow(room, 2, 103, 28, 3);
    stand(room, item(27, 19, parcel(27, 19, SWEETS[2], SWEETS[1])), 1, 103);
    stand(room, item(17, 14, parcel(17, 14, CREAM3, RED2)), 6, 89);
    shadow(room, 72, 101, 27, 3);
    stand(room, item(28, 29, ballBasket), 71, 101);
    shadow(room, 85, 157, 11, 2);
    return stand(room, item(11, 11, (pix) => ball(pix, 5.5, 5.5, 4.4, 4.4, ROSE, { steps: 4 }).rect(2, 6, 7, 1, CREAM3.base)), 85, 158);
  }
  function rowOfBooks(room, base, tall, seed) {
    room.rect(0, base - tall - 2, ROOM, tall + 2, "#584350").rect(0, base - tall - 2, ROOM, 2, "#483442");
    for (let x = 1, n = seed;x < ROOM - 3; n += 1) {
      const [w, h, c] = [3 + Math.floor(speck(n, 1) * 3), tall - Math.floor(speck(n, 2) * 4), BOOKS[Math.floor(speck(n, 3) * 10)]];
      if (speck(n, 5) > 0.9) {
        for (let k = 0;k < 3; k += 1) {
          const flat = BOOKS[(n + k * 3) % 10];
          room.rect(x, base - 3 * k - 3, 9 - k, 3, flat.base).rect(x, base - 3 * k - 3, 9 - k, 1, flat.light);
        }
        x += 10;
        continue;
      }
      room.rect(x, base - h, w, h, c.base).rect(x, base - h, 1, h, c.light).rect(x + w - 1, base - h, 1, h, c.shade);
      if (speck(n, 4) > 0.4)
        room.rect(x, base - h + 2, w, 1, c.glint);
      if (speck(n, 6) > 0.6)
        room.rect(x, base - 3 - n % 3, w, 1, c.shade);
      x += w;
    }
  }
  var ladder2 = (pix) => {
    for (let y = 5;y < 62; y += 7)
      pix.rect(3 + Math.floor((62 - y) / 12), y, 13, 2, TAN.base).rect(3 + Math.floor((62 - y) / 12), y + 1, 13, 1, TAN.shade);
    bar(pix, 7, 1, 2, 66, 3, TAN);
    bar(pix, 20, 1, 15, 66, 3, TAN);
  };
  var flats = (list) => (pix) => {
    const base = pix.h - 1;
    for (const [k, [x, w, n]] of list.entries()) {
      const [y, c] = [base - 4 * (k + 1), BOOKS[n]];
      pix.rect(x, y, w, 4, c.base).rect(x, y, w, 1, c.light).rect(x, y + 3, w, 1, c.shade).rect(x + w - 3, y + 1, 3, 2, PAPER.shade).rect(x + 3, y + 1, 1, 2, c.glint);
    }
  };
  var lampShade = (pix) => {
    const cloth2 = tone("#eec873", 0.8);
    for (let j = 0;j < 13; j += 1) {
      const half = 5 + Math.round(j * 0.36);
      pix.rect(11 - half, 1 + j, half * 2, 1, cloth2.base).rect(11 - half, 1 + j, 3, 1, cloth2.glint).rect(11 + half - 3, 1 + j, 3, 1, cloth2.shade);
    }
    pix.rect(1, 14, 20, 1, cloth2.shade);
  };
  var lampPole = (pix) => {
    bar(pix, 11, 14, 11, 56, 2, BRASS);
    pix.rect(6, 56, 11, 2, BRASS.base).rect(6, 56, 11, 1, BRASS.glint).rect(5, 58, 13, 1, BRASS.shade);
  };
  function roundRug(room) {
    const c = tone("#7f9b98", 0.7);
    const thread = between(c.base, c.shade);
    room.oval(50, 122, 48, 35, (dx, dy, x, y) => {
      const d = Math.hypot(dx, dy);
      return d > 0.96 ? c.shade : d > 0.9 ? CREAM3.base : d > 0.84 ? c.shade : d > 0.6 && d < 0.65 ? c.light : (x + y * 2) % 4 === 0 ? thread : c.base;
    });
  }
  function library() {
    const room = new Pix(ROOM, 164);
    planks(room);
    roundRug(room);
    settle(room);
    shadow(room, 0, 84, ROOM, 3);
    room.rect(0, 0, ROOM, 29, WALNUT.base);
    for (const x of [1, 93])
      panel2(room, x, 8, 6, 18, tone(WALNUT.base, 0.6));
    board2(room, 0, 4, ROOM, 2, WALNUT);
    rowOfBooks(room, 45, 13, 3);
    rowOfBooks(room, 61, 12, 40);
    rowOfBooks(room, 77, 12, 77);
    for (const y of [28, 45, 61, 77])
      board2(room, 0, y, ROOM, 3, tone("#8c614a", 0.8));
    room.rect(0, 80, ROOM, 4, WALNUT.shade).rect(0, 83, ROOM, 1, WALNUT.deep);
    plate(room, 8, 7, 84, 20, "#7fe08a");
    plate(room, 22, 32, 56, 14, "#5a9e6c");
    shadow(room, 80, 97, 18, 2);
    stand(room, item(24, 68, ladder2), 76, 96);
    shadow(room, 3, 108, 18, 3);
    stand(room, item(22, 60, lampPole, lampShade), 0, 107);
    shadow(room, 3, 157, 20, 2);
    return stand(room, item(20, 10, flats([[1, 18, 7], [3, 15, 0]])), 2, 158);
  }
  var MIDDLES = [55, 160, 265];
  var BEACON = { x: 6, y: 23, ...LAMP };
  function suite() {
    const all = new Pix(SUITE.w, SUITE.h);
    for (const [i, draw2] of [study, shop, library].entries())
      draw2().dots.forEach((color, at) => {
        all.dots[Math.floor(at / ROOM) * SUITE.w + MIDDLES[i] - ROOM / 2 + at % ROOM] = color;
      });
    const line = "#432832";
    all.rect(0, 0, SUITE.w, 1, line).rect(0, 1, SUITE.w, 1, WOOD.glint).rect(0, 2, SUITE.w, 1, WOOD.light).rect(0, 3, SUITE.w, 1, WOOD.deep);
    all.rect(0, 160, SUITE.w, 1, WOOD.glint).rect(0, 161, SUITE.w, 1, WOOD.light).rect(0, 162, SUITE.w, 1, WOOD.shade).rect(0, 163, SUITE.w, 1, line);
    for (const x of [0, 105, 210, 315]) {
      all.rect(x, 0, 5, SUITE.h, line).rect(x + 1, 1, 3, 150, WOOD.light).rect(x + 1, 1, 1, 150, WOOD.glint).rect(x + 3, 4, 1, 147, WOOD.base);
      all.rect(x + 1, 151, 3, 12, WOOD.shade).rect(x + 1, 151, 3, 1, WOOD.deep).rect(x + 1, 152, 1, 11, WOOD.base).rect(x + 1, 162, 3, 1, WOOD.deep);
    }
    return all;
  }
  var place2 = (...shapes) => item(100, 70, ...shapes);
  var MAHOGANY = tone("#80503c", 0.85);
  var directorChair = () => place2((pix) => {
    for (const x of [23, 71])
      pix.box(x, 22, 7, 16, MOSS.base, 2).rect(x + 2, 22, 3, 1, MOSS.glint).rect(x + 1, 24, 1, 12, MOSS.light).rect(x + 5, 24, 2, 12, MOSS.shade);
  }, (pix) => {
    pix.box(27, 2, 46, 36, MOSS.base, 4).rect(31, 2, 38, 2, MOSS.light).rect(28, 7, 2, 28, MOSS.light).rect(68, 7, 5, 28, MOSS.shade).box(32, 6, 35, 30, between(MOSS.base, MOSS.shade), 2);
    for (const [i, y] of [10, 17, 24].entries())
      for (let x = 36 + i % 2 * 5;x < 65; x += 10)
        pix.set(x, y, MOSS.deep).set(x + 1, y + 1, MOSS.light);
    for (let x = 33;x < 68; x += 4)
      pix.set(x, 4, BRASS.light);
  });
  var bureau = (pix) => {
    const c = MAHOGANY;
    pix.rect(9, 53, 82, 15, c.shade).rect(34, 56, 32, 10, c.deep).rect(36, 57, 28, 8, between(c.shade, c.deep)).rect(36, 65, 28, 1, c.shade);
    for (const x of [10, 66]) {
      pix.rect(x, 55, 24, 13, c.base).rect(x, 55, 1, 13, c.light).rect(x + 22, 55, 2, 13, c.shade);
      for (const y of [56, 62]) {
        panel2(pix, x + 2, y, 20, 5, c);
        pix.rect(x + 9, y + 2, 6, 1, BRASS.light).rect(x + 9, y + 3, 6, 1, BRASS.shade);
      }
    }
    pix.rect(9, 68, 82, 1, c.deep);
  };
  var bureauTop = (pix) => {
    const c = MAHOGANY;
    pix.box(5, 34, 90, 21, c.base, 1).rect(6, 34, 88, 1, c.glint).rect(5, 35, 1, 16, c.glint).rect(94, 35, 1, 16, c.shade).rect(6, 51, 88, 1, c.light).rect(5, 52, 90, 1, c.shade).rect(6, 53, 88, 2, c.deep);
    for (let i = 0;i < 16; i += 1)
      pix.rect(8 + Math.floor(speck(i, 2) * 74), 36 + Math.floor(speck(i, 5) * 14), 6 + Math.floor(speck(i, 7) * 6), 1, between(c.base, c.shade));
    pix.rect(26, 37, 48, 13, GOLD2.base).rect(27, 38, 46, 11, MOSS.base).rect(27, 38, 46, 1, MOSS.shade);
    for (const [x, w] of [[5, 4], [91, 4]])
      pix.rect(x, 50, w, 4, BRASS.base).rect(x, 50, w, 1, BRASS.glint);
  };
  var phone = (pix) => {
    const c = CREAM3;
    pix.rect(11, 40, 12, 7, c.base).rect(10, 44, 14, 3, c.base).rect(11, 40, 1, 6, c.glint).rect(21, 40, 2, 6, c.shade).rect(10, 46, 14, 1, c.deep).oval(16.5, 43, 3, 2.6, BRASS.base).rect(16, 42, 1, 2, BRASS.deep);
  };
  var horn = (pix) => pix.box(8, 35, 18, 4, CREAM3.light, 1).rect(9, 35, 16, 1, CREAM3.glint).rect(12, 38, 10, 1, null).rect(8, 38, 4, 2, CREAM3.shade).rect(22, 38, 4, 2, CREAM3.shade);
  var papers = (pix) => {
    for (let i = 0;i < 4; i += 1)
      pix.rect(77 + i % 2, 44 - i * 2, 14, 2, PAPER.base).rect(77 + i % 2, 45 - i * 2, 14, 1, PAPER.deep);
    pix.rect(77, 36, 14, 3, PAPER.base).rect(77, 36, 14, 1, PAPER.glint).rect(79, 37, 7, 1, PAPER.deep);
  };
  var pen = (_pix, all) => all.line(84, 39, 90, 35, BRASS.base).line(84, 38, 89, 34, BRASS.glint);
  var namePlate = (pix) => pix.rect(38, 46, 24, 7, BRASS.base).rect(38, 46, 24, 1, BRASS.glint).rect(38, 52, 24, 1, BRASS.shade).rect(40, 48, 20, 3, NIGHT2).rect(40, 48, 20, 1, "#3d3550");
  var directorDesk = () => place2(bureau, bureauTop, phone, horn, papers, pen, namePlate);
  var stall = (pix) => {
    pix.rect(8, 50, 84, 18, TEAL.base).rect(8, 50, 1, 18, TEAL.light).rect(89, 50, 3, 18, TEAL.shade);
    for (const x of [11, 37, 63])
      panel2(pix, x, 57, 25, 9, tone(TEAL.base, 0.7));
    pix.rows(46, 59, [".a.a.", "aaaab", "aaabb", ".abb.", "..b.."], { a: ROSE.light, b: ROSE.base });
    for (let x = 8;x < 92; x += 1) {
      const [i, c] = [(x - 8) % 6, Math.floor((x - 8) / 6) % 2 ? CREAM3 : ROSE];
      pix.rect(x, 50, 1, i === 0 || i === 5 ? 4 : 5, i === 5 ? c.shade : c.base).set(x, 50, c.deep);
    }
    pix.rect(8, 67, 84, 2, TEAL.deep);
  };
  var stallTop = (pix) => {
    pix.box(5, 34, 90, 16, WOOD.light, 1).rect(6, 34, 88, 1, WOOD.glint).rect(5, 35, 1, 12, WOOD.glint).rect(94, 35, 1, 12, WOOD.base).rect(6, 46, 88, 1, WOOD.glint).rect(5, 47, 90, 2, WOOD.shade).rect(6, 49, 88, 1, WOOD.deep);
    for (let i = 0;i < 14; i += 1)
      pix.rect(8 + Math.floor(speck(i, 12) * 74), 36 + Math.floor(speck(i, 15) * 9), 5 + Math.floor(speck(i, 17) * 6), 1, WOOD.base);
  };
  var till = (beat) => (pix) => {
    const c = tone("#b5655c", 0.8);
    slab(pix, 74, 30, 18, 14, c, 1).rect(77, 19, 13, 10, PLUM.base).rect(77, 19, 13, 1, PLUM.glint).rect(88, 20, 2, 9, PLUM.shade).rect(81, 28, 5, 2, PLUM.deep);
    pix.rect(78, 21, 10, 5, "#23304a").rect(79, 23, 4, 1, "#7fd8c0").rect(85, 22, 2, 3, beat ? "#f7d774" : "#4a5a72");
    for (const y of [32, 35])
      for (let x = 76;x < 88; x += 4)
        pix.rect(x, y, 3, 2, CREAM3.base).rect(x, y, 3, 1, CREAM3.glint);
    pix.rect(75, 38, 16, 1, c.deep).rect(80, 40, 6, 2, BRASS.base).rect(80, 40, 6, 1, BRASS.glint).rect(88, 32, 2, 2, beat ? "#f7d774" : c.deep);
  };
  var jar2 = (pix) => {
    pix.box(8, 24, 14, 20, "#d3e0dc", 2).rect(19, 27, 1, 14, "#b9cbc8");
    for (let row = 0;row < 4; row += 1)
      for (let i = 0;i < 3; i += 1) {
        const c = SWEETS[Math.floor(speck(i, row, 9) * 6)];
        const [x, y] = [10 + i * 4 - row % 2, 28 + row * 4];
        pix.rect(x, y, 3, 3, c.base).set(x, y, c.glint).set(x + 2, y + 2, c.shade);
      }
    pix.rect(9, 26, 1, 12, "#f6faf6").rect(9, 21, 12, 4, ROSE.base).rect(9, 21, 12, 1, ROSE.glint).rect(9, 24, 12, 1, ROSE.shade).rect(13, 19, 4, 2, ROSE.light);
  };
  var present = (pix) => {
    const c = SWEETS[1];
    pix.rect(41, 39, 18, 7, c.base).rect(41, 39, 18, 1, c.glint).rect(41, 43, 18, 3, c.shade).rect(49, 39, 2, 7, RED2.base).rect(41, 41, 18, 1, RED2.base);
    pix.rows(46, 36, ["aa....bb", "aaassbbb", "aa.ss.bb"], { a: RED2.light, b: RED2.base, s: RED2.shade });
  };
  var shopCounter = (beat) => place2(stall, stallTop, jar2, till(beat), present);
  var readTable = (pix) => {
    const c = OAK;
    pix.rect(9, 53, 82, 15, c.shade).rect(9, 53, 2, 15, c.base).rect(88, 53, 3, 15, c.deep);
    for (let x = 13;x < 88; x += 25) {
      panel2(pix, x, 56, 23, 10, c);
      pix.rect(x + 9, 60, 5, 1, BRASS.light).rect(x + 9, 61, 5, 1, BRASS.shade);
    }
    pix.rect(9, 68, 82, 1, c.deep);
    pix.box(5, 34, 90, 19, c.light, 1).rect(6, 34, 88, 1, c.glint).rect(5, 35, 1, 15, c.glint).rect(94, 35, 1, 15, c.base).rect(6, 50, 88, 1, c.glint).rect(5, 51, 90, 1, c.base).rect(6, 52, 88, 2, c.deep);
    for (let i = 0;i < 16; i += 1)
      pix.rect(8 + Math.floor(speck(i, 22) * 74), 36 + Math.floor(speck(i, 25) * 13), 6 + Math.floor(speck(i, 27) * 6), 1, c.base);
  };
  var tome2 = (beat) => (pix) => {
    const [x, y, cover] = [34, 36, tone("#8a4f55")];
    pix.box(x, y + 1, 32, 14, cover.base, 1).rect(x + 1, y + 14, 30, 1, cover.deep);
    pix.rect(x + 2, y, 13, 13, PAPER.base).rect(x + 17, y, 13, 13, PAPER.base).rect(x + 15, y + 1, 2, 13, PAPER.deep).rect(x + 13, y, 2, 13, PAPER.shade).rect(x + 2, y, 12, 1, PAPER.glint).rect(x + 17, y, 12, 1, PAPER.glint);
    for (let j = 3;j < 11; j += 2)
      pix.rect(x + 4, y + j, 5 + j * 3 % 4, 1, PAPER.deep).rect(x + 19, y + j, 5 + j * 5 % 4, 1, PAPER.deep);
    if (beat)
      pix.rect(x + 26, y + 9, 4, 4, PAPER.glint).line(x + 26, y + 12, x + 29, y + 9, PAPER.deep);
  };
  var pile2 = (pix) => {
    for (const [k, [x, w, n]] of [[8, 20, 0], [10, 17, 3], [9, 18, 9], [11, 14, 1], [10, 15, 5]].entries()) {
      const [y, c] = [42 - k * 4, BOOKS[n]];
      pix.rect(x, y, w, 4, c.base).rect(x, y, w, 1, c.light).rect(x, y + 3, w, 1, c.shade).rect(x + w - 3, y + 1, 3, 2, PAPER.shade).rect(x + 3, y + 1, 1, 2, c.glint);
    }
  };
  var deskLamp = (beat) => (pix, all) => {
    const glass = tone("#5f9a72", 0.9);
    all.oval(82, 44, 11, 4, beat ? "#f0d79c" : "#e6c78a");
    pix.rect(81, 24, 2, 17, BRASS.base).rect(81, 24, 1, 17, BRASS.glint).box(76, 40, 12, 4, BRASS.base, 1).rect(77, 40, 10, 1, BRASS.glint).rect(77, 43, 10, 1, BRASS.shade);
    for (const [j, half] of [6, 8, 9, 10, 10, 11, 11].entries())
      pix.rect(82 - half, 17 + j, half * 2, 1, glass.base).rect(82 - half, 17 + j, 4, 1, glass.light).rect(82 + half - 4, 17 + j, 4, 1, glass.shade);
    pix.rect(78, 18, 6, 1, glass.glint).rect(72, 24, 20, 1, beat ? "#fff0b8" : "#f2d98a").rect(80, 15, 4, 2, BRASS.light);
  };
  var readingDesk = (beat) => place2(readTable, pile2, deskLamp(beat), tome2(beat));
  function bigMark(beat) {
    const [pix, c] = [new Pix(40, 46), { paper: beat ? "#ee6038" : "#e2512f", edge: "#7a2415", foot: "#c23f20", rim: beat ? "#ffd9b0" : "#f7a988" }];
    pix.box(0, 0, 40, 37, c.edge, 3);
    for (let i = 0;i < 9; i += 1)
      pix.rect(12 + i, 37 + i, 16 - 2 * i, 1, c.edge);
    pix.box(1, 1, 38, 35, c.rim, 3).box(3, 3, 34, 31, c.paper, 2);
    for (let i = 0;i < 8; i += 1)
      pix.rect(13 + i, 36 + i, 14 - 2 * i, 1, c.rim);
    for (let i = 0;i < 7; i += 1)
      pix.rect(15 + i, 34 + i, 10 - 2 * i, 1, c.paper);
    pix.rect(5, 32, 30, 2, c.foot);
    pix.box(16, 6, 8, 15, "#ffffff", 1).rect(17, 21, 6, 2, "#ffffff").box(16, 25, 8, 6, "#ffffff", 1);
    return pix;
  }
  var PLAIN3 = { kind: "cat", skin: "#f3ece0", mark: "patch", hair: "bald", hairColor: "#33283a", outfit: "apron", main: "#8fb3b0", second: "#8fb3b0", legs: "#4a5270", hat: "none", hatColor: "#4a5270", extra: "none", eyes: "big", role: "#c0606f", isOld: false, spin: 10 };
  var KEEPER = PLAIN3;
  var LIBRARIAN = { ...PLAIN3, kind: "bird", skin: "#a08770", mark: "spots", outfit: "turtleneck", main: "#56766a", extra: "glasses", eyes: "wide", role: "#c79a52" };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/director.ts
  var NAME_MOST = 16;
  var SPECIAL = [
    { id: "boss", name: "Sếp ria mép", person: BOSS },
    { id: "courier", name: "Shipper", person: COURIER },
    { id: "keeper", name: "Mèo bán hàng", person: KEEPER },
    { id: "librarian", name: "Cú thủ thư", person: LIBRARIAN },
    ...RARE.map(({ id, name, person }) => ({ id, name, person }))
  ];
  var CROWD = 1e4;
  var cleanName = (name) => [...name.replace(/\s+/g, " ").trimStart()].slice(0, NAME_MOST).join("");
  function readDirector(text) {
    let kept = {};
    try {
      kept = JSON.parse(text ?? "{}") ?? {};
    } catch {}
    const { name, face } = kept;
    const isKnown = SPECIAL.some(({ id }) => id === face) || typeof face === "number" && Number.isInteger(face) && face >= 0 && face < CROWD;
    return { name: typeof name === "string" ? cleanName(name).trimEnd() : "", face: isKnown ? face : "boss" };
  }
  var personFor = (face) => SPECIAL.find(({ id }) => id === face)?.person ?? personOf("director", { id: "lead", look: 0, tint: Number(face) });
  var faceOf = (face) => bust(personFor(face), "happy");

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/stage.ts
  var DOTS = 2;
  var MOST = 450;
  var stage = { zoom: 0, left: 0, top: 0 };
  var kept = new Map;
  var older = new Map;
  function setStage(ctx, zoom, left, top) {
    if (zoom !== stage.zoom)
      forget();
    Object.assign(stage, { zoom, left, top });
    ctx.setTransform(zoom, 0, 0, zoom, left, top);
  }
  var canvasOf = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
  function drawn(pix) {
    const picture = canvasOf(pix.w, pix.h);
    const ctx = picture.getContext("2d");
    const image = ctx.createImageData(pix.w, pix.h);
    pix.dots.forEach((color, i) => {
      if (color === null)
        return;
      const dot = parseInt(color.slice(1, 7), 16);
      image.data.set([dot >> 16, dot >> 8 & 255, dot & 255, 255], i * 4);
    });
    ctx.putImageData(image, 0, 0);
    return picture;
  }
  function scaled(picture, by) {
    const up = Math.max(1, Math.ceil(by));
    const large = canvasOf(picture.width * up, picture.height * up);
    const first = large.getContext("2d");
    first.imageSmoothingEnabled = false;
    first.drawImage(picture, 0, 0, large.width, large.height);
    if (up === by)
      return large;
    const small = canvasOf(Math.ceil(picture.width * by), Math.ceil(picture.height * by));
    const second = small.getContext("2d");
    second.imageSmoothingQuality = "high";
    second.drawImage(large, 0, 0, picture.width * by, picture.height * by);
    return small;
  }
  function forget() {
    kept = new Map;
    older = new Map;
  }
  var nodeOf = (pix, by) => scaled(drawn(pix), by);
  function pictureOf(name, make2) {
    const known2 = kept.get(name);
    if (known2)
      return known2;
    const picture = older.get(name) ?? scaled(drawn(make2()), stage.zoom / DOTS);
    if (kept.size >= MOST) {
      older = kept;
      kept = new Map;
    }
    kept.set(name, picture);
    return picture;
  }
  function newLayer() {
    const canvas = canvasOf(1, 1);
    const on = canvas.getContext("2d");
    let drawn2 = "";
    return (ctx, key, draw2) => {
      const { width, height } = ctx.canvas;
      const whole = `${width}x${height} ${key}`;
      if (whole !== drawn2) {
        if (canvas.width !== width || canvas.height !== height)
          Object.assign(canvas, { width, height });
        on.imageSmoothingEnabled = false;
        draw2(on);
        drawn2 = whole;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(canvas, 0, 0);
    };
  }
  var aside = 0;
  function nudged(by, draw2) {
    aside = by;
    draw2();
    aside = 0;
  }
  var across = (x) => stage.left + Math.round((x + aside) * stage.zoom);
  var down = (y) => stage.top + Math.round(y * stage.zoom);
  function inDevicePixels(ctx, draw2) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    draw2();
    ctx.setTransform(stage.zoom, 0, 0, stage.zoom, stage.left, stage.top);
  }
  function stamp(ctx, name, make2, x, y, isFlipped = false) {
    const picture = pictureOf(name, make2);
    inDevicePixels(ctx, () => {
      if (isFlipped) {
        ctx.setTransform(-1, 0, 0, 1, across(x) + picture.width, down(y));
        ctx.drawImage(picture, 0, 0);
      } else
        ctx.drawImage(picture, across(x), down(y));
    });
  }
  function tile(ctx, name, make2, y0, from, to, top, bottom) {
    const picture = pictureOf(name, make2);
    const { width, height } = picture;
    const [left, right, start, end] = [across(from), across(to), down(top), down(bottom)];
    const [originX, originY] = [across(0), down(y0)];
    inDevicePixels(ctx, () => {
      for (let y = originY + Math.floor((start - originY) / height) * height;y < end; y += height) {
        for (let x = originX + Math.floor((left - originX) / width) * width;x < right; x += width)
          ctx.drawImage(picture, x, y);
      }
    });
  }
  function stretch(ctx, name, make2, post, x, y, w) {
    const picture = pictureOf(name, make2);
    const cap = Math.ceil(post * stage.zoom / DOTS);
    const [left, right] = [across(x), across(x + w)];
    if (right - left <= cap * 2)
      return;
    inDevicePixels(ctx, () => {
      ctx.drawImage(picture, 0, 0, right - left - cap, picture.height, left, down(y), right - left - cap, picture.height);
      ctx.drawImage(picture, picture.width - cap, 0, cap, picture.height, right - cap, down(y), cap, picture.height);
    });
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/badge.ts
  var FACES = 12;
  function newBadge(root, change) {
    const [label, name, special, crowd, others] = [make("label", "named", tr("Tên trên đầu nhân vật")), make("input"), make("div", "faces"), make("div", "faces"), make("button", "wide", tr("Xem nhân vật khác"))];
    Object.assign(name, { type: "text", maxLength: NAME_MOST, placeholder: tr("Để trống thì không hiện tên"), autocomplete: "off", spellcheck: false });
    label.append(name);
    others.type = "button";
    root.append(label, make("h3", "", tr("Nhân vật đặc biệt")), special, make("h3", "", tr("Nhân viên và khách")), crowd, others);
    let now = { name: "", face: "boss" };
    let page = 0;
    function choice(face, words) {
      const button = make("button");
      button.type = "button";
      button.setAttribute("aria-label", words);
      button.setAttribute("aria-pressed", String(face === now.face));
      button.append(nodeOf(faceOf(face), 1));
      button.onclick = () => set({ ...now, face });
      return button;
    }
    function set(next) {
      const isSame = next.face === now.face;
      now = next;
      change(now);
      if (!isSame)
        draw2();
    }
    function draw2() {
      special.replaceChildren(...SPECIAL.map(({ id, name: name2 }) => choice(id, tr(name2))));
      crowd.replaceChildren(...Array.from({ length: FACES }, (_, i) => choice(page * FACES + i, tr("Nhân vật {n}", { n: page * FACES + i + 1 }))));
    }
    name.oninput = () => set({ ...now, name: cleanName(name.value).trimEnd() });
    others.onclick = () => {
      page += 1;
      draw2();
    };
    return {
      show(director) {
        now = director;
        page = typeof now.face === "number" ? Math.floor(now.face / FACES) : 0;
        name.value = now.name;
        draw2();
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/options.ts
  var OFF_ON = [[0, "Tắt"], [1, "Bật"]];
  var OPTIONS = [
    { id: "window", name: "Cửa sổ", options: [
      { key: "pace", name: "Chuyển động", choices: [[0, "Tiết kiệm"], [1, "Tự động"], [2, "Mượt nhất"]], usual: 1 }
    ] },
    { id: "guests", name: "Khách", options: [
      { key: "guests", name: "Khách đi dạo", choices: [[0, "Không"], [1, "Ít"], [2, "Vừa"], [3, "Đông"]], usual: 2 },
      { key: "talk", name: "Khách trò chuyện", choices: [[0, "Tắt"], [1, "Thỉnh thoảng"], [2, "Nhiều"]], usual: 1 },
      { key: "wild", name: "Khách nghịch nhau", choices: OFF_ON, usual: 1 },
      { key: "events", name: "Chuyện bất ngờ", choices: [[0, "Tắt"], [1, "Thỉnh thoảng"], [2, "Nhiều"]], usual: 1 }
    ] },
    { id: "scene", name: "Cảnh", options: [
      { key: "sky", name: "Ngoài cửa sổ", choices: [[0, "Theo giờ thật"], [1, "Luôn là ngày"]], usual: 0 },
      { key: "season", name: "Trang trí mùa", choices: [[0, "Tự động"], [1, "Tắt"], [2, "Noel"], [3, "Tết"]], usual: 0 },
      { key: "board", name: "Bảng trên tường", choices: [[0, "Luân phiên"], [1, "Hạn mức"], [2, "Hôm nay"]], usual: 0 },
      { key: "party", name: "Tiệc khi xong", choices: OFF_ON, usual: 1 }
    ] },
    { id: "general", name: "Chung", options: [
      { key: "lang", name: "Ngôn ngữ", choices: [[0, "Tiếng Việt"], [1, "English"]], usual: 0, isShared: true },
      { key: "auto", name: "Tự mở cùng Claude", choices: OFF_ON, usual: 0, isShared: true },
      { key: "codex", name: "Phòng Codex", choices: OFF_ON, usual: 1, isShared: true },
      { key: "sound", name: "Âm báo", choices: OFF_ON, usual: 1, isShared: true },
      { key: "done", name: "Phòng đã xong", choices: [[1, "Giữ 1 giờ"], [4, "Giữ 4 giờ"], [12, "Giữ 12 giờ"], [24, "Giữ 1 ngày"], [72, "Giữ 3 ngày"], [168, "Giữ 7 ngày"]], usual: 24, isShared: true },
      { key: "open", name: "Phòng còn việc", choices: [[24, "Giữ 1 ngày"], [72, "Giữ 3 ngày"], [168, "Giữ 7 ngày"]], usual: 72, isShared: true }
    ] }
  ];
  var ALL = OPTIONS.flatMap(({ options }) => options);
  var PACES = [{ calm: 12, lively: 20 }, { calm: 20, lively: 30 }, { calm: 30, lively: 30 }];
  var paceOf = (chosen, isLively) => PACES[chosen][isLively ? "lively" : "calm"];
  function readChosen(text) {
    let kept2 = {};
    try {
      kept2 = JSON.parse(text ?? "{}") ?? {};
    } catch {}
    return Object.fromEntries(ALL.map(({ key, choices, usual }) => [key, choices.some(([value]) => value === kept2[key]) ? kept2[key] : usual]));
  }
  function beside({ choices }, value, by) {
    const at = choices.findIndex(([one]) => one === value);
    return (choices[at + by] ?? choices[at])[0];
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/chooser.ts
  function addOptions(root, options, chosen, change) {
    for (const option of options) {
      const [row, less, words, more] = [make("div", "option"), make("button", "", "‹"), make("b"), make("button", "", "›")];
      const show = () => {
        const value = chosen[option.key];
        write(words, tr(option.choices.find(([one]) => one === value)[1]));
        less.disabled = beside(option, value, -1) === value;
        more.disabled = beside(option, value, 1) === value;
      };
      for (const [button, by, way] of [[less, -1, "{name}: bớt"], [more, 1, "{name}: thêm"]]) {
        button.type = "button";
        button.setAttribute("aria-label", tr(way, { name: tr(option.name) }));
        button.onclick = () => {
          change(option, beside(option, chosen[option.key], by));
          show();
        };
      }
      show();
      row.append(make("span", "", tr(option.name)), less, words, more);
      root.append(row);
    }
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/acts.ts
  var LASTS = { talk: 8, joke: 5, five: 2.6, hug: 3.2, rps: 6, fight: 7, dance: 7, ball: 9, snow: 7, gift: 4, boo: 3.4 };
  var APART = { talk: 14, joke: 14, five: 16, hug: 12, rps: 16, fight: 14, dance: 18, ball: 46, snow: 50, gift: 16, boo: 14 };
  var ODDS = { talk: 34, joke: 12, five: 9, hug: 6, rps: 11, fight: 8, dance: 8, ball: 9, snow: 0, gift: 0, boo: 6 };
  function pickPair(roll2, isWild, season) {
    if (!isWild)
      return roll2() < 0.75 ? "talk" : "joke";
    const odds = { ...ODDS, snow: season === "noel" ? 12 : 0, gift: season === null ? 0 : 10 };
    const all = Object.entries(odds);
    let at = roll2() * all.reduce((sum, [, weight]) => sum + weight, 0);
    return all.find(([, weight]) => (at -= weight) < 0)?.[0] ?? "talk";
  }
  var plain2 = { age: 0, role: 0, with: null, gap: 0, luck: 0, emote: null, load: "none", held: null, prop: null, place: 0 };
  var soloAct = (what, lasts, more = {}) => ({ ...plain2, what, lasts, ...more });
  function pairActs(what, ids, gap, roll2) {
    const luck = roll2();
    const both = { ...plain2, what, lasts: LASTS[what], luck };
    return [{ ...both, role: 0, with: ids[1], gap }, { ...both, role: 1, with: ids[0], gap: -gap }];
  }
  var HANDS = ["rock", "paper", "scissors"];
  function handsOf(luck) {
    const [a, b] = [Math.floor(luck * 3), Math.floor(luck * 9 % 3)];
    return { hands: [HANDS[a], HANDS[b]], winner: a === b ? null : (a - b + 3) % 3 === 1 ? 0 : 1 };
  }
  var STILL = { emote: null, load: "none", mood: "happy", hop: 0, aside: 0, isHidden: false, isDizzy: false };
  var beat = (age, seconds) => Math.floor(age / seconds) % 2 === 0;
  var PAIRS = {
    talk: ({ age, role, lasts }) => age > lasts - 1.4 ? { emote: "laugh" } : { emote: Math.floor(age / 1.7) % 2 === role ? "talk" : null, hop: Math.floor(age / 1.7) % 2 === role && beat(age, 0.2) ? 0.5 : 0 },
    joke: ({ age, role }) => role === 0 ? { emote: age < 2 ? "talk" : age > 3 ? "cool" : null } : { emote: age < 2 ? null : "laugh", hop: age > 2 && beat(age, 0.15) ? 1 : 0 },
    five: ({ age, role }) => age < 0.7 ? {} : age < 1.5 ? { load: "wide", hop: 2, aside: 2 } : { emote: role === 0 ? "star" : null },
    hug: ({ age }) => age < 0.5 ? {} : { aside: 3, emote: age > 0.9 ? "heart" : null },
    rps({ age, role, luck }) {
      if (age < 1.8)
        return { load: "small", hop: beat(age, 0.3) ? 1 : 0 };
      const { hands, winner } = handsOf(luck);
      if (age < 3.6)
        return { emote: hands[role] };
      return winner === null ? { emote: "laugh" } : winner === role ? { emote: "star", load: "wide", hop: beat(age, 0.2) ? 2 : 0 } : { emote: "cry" };
    },
    fight({ age, role, luck }) {
      const isLoser = role === (luck < 0.5 ? 0 : 1);
      if (age < 1)
        return { emote: "angry", mood: "calm", hop: beat(age, 0.12) ? 0.5 : 0 };
      if (age < 4)
        return { isHidden: true };
      if (age < 5.6)
        return isLoser ? { isDizzy: true, mood: "asleep" } : { emote: "cool" };
      return { emote: isLoser ? "laugh" : "heart", aside: 2 };
    },
    dance: ({ age, role }) => ({ emote: role === 0 ? "music" : null, load: beat(age + role * 0.25, 0.5) ? "wide" : "none", hop: beat(age, 0.25) ? 2 : 0 }),
    ball: ({ age, role }) => ({ hop: wayOf(age, 0.9).to === role && wayOf(age, 0.9).way > 0.8 ? 1.5 : 0, emote: age > 8 ? "laugh" : null }),
    snow: ({ age, role }) => {
      const { to, way } = wayOf(age, 1);
      return way > 0.9 && to === role ? { emote: "laugh", hop: 2 } : { load: way < 0.2 && to !== role ? "small" : "none" };
    },
    gift: ({ age, role }) => age < 1 ? { load: role === 0 ? "small" : "none", emote: role === 0 ? "gift" : null } : { load: age > 1.8 && role === 1 ? "small" : "none", emote: age > 2 ? role === 1 ? "heart" : "laugh" : null },
    boo: ({ age, role }) => role === 0 ? { load: age > 0.6 && age < 1.5 ? "wide" : "none", emote: age > 1.5 ? "laugh" : null } : age > 0.7 ? { hop: age < 1.1 ? 5 : 0, aside: -2, emote: "sweat" } : {}
  };
  function lookOf2(act) {
    if (act.what === "dizzy")
      return { ...STILL, isDizzy: true, mood: "asleep" };
    if (act.what in PAIRS)
      return { ...STILL, ...PAIRS[act.what](act) };
    const isMoving = act.what !== "busy" && beat(act.age, 0.45);
    return { ...STILL, emote: act.emote, load: act.load, mood: act.what === "busy" ? "calm" : "happy", hop: isMoving ? 0.5 : 0 };
  }
  function wayOf(age, seconds) {
    const turn = Math.floor(age / seconds);
    return { way: age % seconds / seconds, to: turn % 2 === 0 ? 1 : 0 };
  }
  function toyOf({ what, age, role, lasts }, season) {
    if (role === 1)
      return null;
    if (what === "fight")
      return age >= 1 && age < 4 ? { kind: "cloud", way: 0.5, high: 0 } : null;
    if (what === "gift")
      return age >= 1 && age < 1.8 ? { kind: season === "tet" ? "envelope" : "gift", way: (age - 1) / 0.8, high: 14 } : null;
    if (what !== "ball" && what !== "snow" || age > lasts - 1)
      return null;
    const { way, to } = wayOf(age, what === "ball" ? 0.9 : 1);
    if (what === "snow" && way < 0.2)
      return null;
    return { kind: what === "ball" ? "ball" : "snowball", way: to === 1 ? way : 1 - way, high: Math.sin(way * Math.PI) * (what === "ball" ? 9 : 12) + (what === "ball" ? 0 : 12) };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/world.ts
  var POD = 172;
  var BAND = 18;
  var LONE = 86;
  var BENCH = [134, 178];
  var SPEED = 64;
  var SET_DOWN = 0.45;
  var RUN2 = 2;
  var DAZE = 0.5;
  var HAND = 0.9;
  var SIT = 10;
  var CONSULT = 2.6;
  var KNOCK = 1.1;
  var AWAKE = 5;
  var HOLD = 2;
  var KITS2 = 8;
  var PARTY = 20;
  var FRESH = 2 * 60000;
  var CALL = { first: 20, every: 120, again: 5, last: 600 };
  var SLIDE = 7;
  var AISLE = 40;
  var LANE = 74;
  var SIDE = 6;
  var CROSS = 96;
  var FRONT = 84;
  var COLUMN = 40;
  var isHeld = ({ pause }) => pause === Infinity;
  var turned = ({ isMirrored }, x) => isMirrored ? POD - x : x;
  function modeOf({ room, party, alarm, isLeaving }) {
    if (isLeaving)
      return null;
    if (moodOf(room) !== "needs")
      return party > 0 ? "dance" : null;
    return alarm < CALL.first || alarm < CALL.last && alarm % CALL.every < CALL.again ? "run" : "stand";
  }
  var newWorld = () => ({ bays: [], rows: [], time: 0, isStill: false, isOpen: false, across: null, aside: 0 });
  var benchesOf = (room) => Math.ceil((Math.max(-1, ...room.helpers.map((one) => one.seat)) + 1) / 4);
  var heightOf = (room) => benchesOf(room) === 0 ? LONE : BENCH[Math.min(benchesOf(room), BENCH.length) - 1];
  var zoomFor = (space) => Math.max(1, space >= 3 ? Math.floor(space) : Math.floor(space * 2) / 2);
  function rowsOf(areas, across2, aside2 = 0) {
    const rows = aside2 > 0 ? [{ y: 0, height: LONE }] : [];
    let x = 0;
    const places = areas.map(({ size, height }) => {
      const last = rows.at(-1);
      const free = rows.length === 1 ? aside2 : 0;
      if (last === undefined || (x > 0 || free > 0) && x + size > across2 - free) {
        rows.push({ y: last === undefined ? 0 : last.y + last.height, height });
        x = 0;
      } else
        last.height = Math.max(last.height, height);
      x += size;
      return { x: x - size, row: rows.length - 1 };
    });
    return { rows, places };
  }
  var seatNumber = (place3) => Number(place3.split(":")[1]);
  var isBeside = (place3) => place3.startsWith("by:");
  var deskOf = (seat2) => ({ x: 26 + seat2 % 4 * COLUMN, base: 121 + Math.floor(seat2 / 4) * 44 });
  var LEAD_DESK = { x: 44, base: 70 };
  var ADVISOR = { x: 92, y: 66 };
  function besideOf(place3) {
    if (place3 === "desk")
      return { x: LANE - 5, y: LEAD_DESK.base + 2 };
    if (place3 === "advisor")
      return { x: LANE, y: 78 };
    if (!place3.startsWith("seat"))
      return { x: 116, y: FRONT };
    const { x, base } = deskOf(seatNumber(place3));
    return { x: x - COLUMN / 2, y: base - 2 };
  }
  function spotOf(bay, place3) {
    if (isBeside(place3))
      return besideOf(place3.slice(3));
    if (place3 === "door")
      return { x: bay.spot.x < 1 ? -10 : 0, y: 22 };
    if (place3 === "desk")
      return { x: LEAD_DESK.x, y: LEAD_DESK.base - 12 };
    if (place3 === "advisor")
      return ADVISOR;
    if (place3 === "sofa:2")
      return { x: 122, y: FRONT };
    if (place3.startsWith("sofa"))
      return { x: 133 + seatNumber(place3) * 17, y: 70 };
    const { x, base } = deskOf(seatNumber(place3));
    return { x, y: base - 12 };
  }
  var isBench = (place3) => place3.startsWith("seat");
  function sideWay(bay, place3) {
    const door2 = spotOf(bay, "door");
    return [{ x: SIDE, y: door2.y }, { x: SIDE, y: CROSS }, ...wayTo(bay, place3).slice(1)];
  }
  function wayTo(bay, place3) {
    const spot = spotOf(bay, place3);
    if (place3 === "door")
      return [{ x: LANE, y: AISLE }, { x: spot.x, y: AISLE }, spot];
    const isSeat = place3.includes("seat");
    if (!isSeat && !place3.includes("sofa"))
      return [{ x: LANE, y: spot.y }, spot];
    if (!isSeat)
      return [{ x: LANE, y: FRONT }, { x: spot.x, y: FRONT }, spot];
    const gap = isBeside(place3) ? spot.x : spot.x - COLUMN / 2;
    return [{ x: LANE, y: CROSS }, { x: gap, y: CROSS }, { x: gap, y: spot.y }, spot];
  }
  function toLane({ x, y }) {
    if (y <= AISLE + 4 || x <= LANE && y < CROSS - 4)
      return [{ x: LANE, y }];
    const across2 = y > CROSS - 2 ? CROSS : FRONT;
    return [{ x, y: across2 }, { x: LANE, y: across2 }];
  }
  function send(bay, who, place3) {
    if (who.isSettled && who.goal === "door" && isBench(place3))
      who.path = sideWay(bay, place3);
    else if (who.isSettled && isBench(who.goal) && place3 === "door")
      who.path = [...sideWay(bay, who.goal).reverse().slice(1), spotOf(bay, "door")];
    else
      who.path = [...who.isSettled ? wayTo(bay, who.goal).reverse().slice(1) : toLane(who.back.at(-1) ?? who), ...wayTo(bay, place3)];
    who.goal = place3;
    who.isSettled = false;
  }
  function newWalker(bay, figure2, home) {
    return { ...spotOf(bay, "door"), figure: figure2, carry: null, jobs: [], path: [], goal: "door", home, errand: null, got: null, isSettled: true, isLeaving: false, isFacingLeft: false, pause: 0, isAstray: false, back: [], seat: null, daze: 0 };
  }
  var leadPlace = (room) => !room.isLit || room.lead.act.icon === "done" ? "sofa:0" : "desk";
  function settle2(bay, who) {
    Object.assign(who, spotOf(bay, who.home), { goal: who.home, path: [], jobs: [], carry: null, errand: null, got: null, isSettled: true, pause: 0, isAstray: false, back: [], seat: null, daze: 0 });
  }
  function pickUp(bay, who) {
    for (const one of everyone(bay)) {
      if (one.errand?.isHanding !== true || !isIn(one.errand, who))
        continue;
      one.errand.isHanding = false;
      one.pause = 0;
    }
    Object.assign(who, { path: [], back: [], seat: null, daze: 0, isSettled: false, isAstray: true, pause: Infinity });
  }
  function putDown(bay, who, spot, back, seat2 = null) {
    Object.assign(who, spot, { back, seat: seat2, pause: seat2 === null ? DAZE : SIT });
    send(bay, who, who.goal);
  }
  var isAway2 = ({ back, x, y }) => back.length > 0 && (x < 0 || x > POD || y < BAND || y > CROSS);
  var everyone = (bay) => [bay.lead, ...bay.helpers.values()];
  function needOf(bay) {
    const lowest = Math.max(0, ...everyone(bay).filter((who) => !who.isAstray).map((who) => who.y));
    const standing2 = lowest <= CROSS ? LONE : BENCH[lowest <= deskOf(4).base - 20 ? 0 : 1];
    return Math.max(heightOf(bay.room), standing2);
  }
  var isIn = ({ from, to }, { figure: figure2 }) => from === figure2.id || to === figure2.id;
  function direct(bay) {
    const isFree = (who) => who.isSettled && who.jobs.length === 0 && who.pause <= 0 && !everyone(bay).some((one) => one.errand !== null && isIn(one.errand, who));
    for (const handoff of [...bay.handoffs]) {
      const from = everyone(bay).find((one) => one.figure.id === handoff.from);
      const to = everyone(bay).find((one) => one.figure.id === handoff.to);
      if (from === undefined || to === undefined || to.isLeaving || to.goal === "door" || isBeside(to.goal) || !isFree(from) || !isFree(to))
        continue;
      bay.played.add(handoff.id);
      bay.handoffs = bay.handoffs.filter((one) => one !== handoff);
      send(bay, from, `by:${to.goal}`);
      from.errand = { ...handoff, isHanding: false };
    }
    for (const who of everyone(bay)) {
      if (who.jobs.length > 0 || who.errand !== null || who.goal === who.home)
        continue;
      const isNeeded = who.goal !== "door" && !isBeside(who.goal) && [...bay.handoffs, ...everyone(bay).flatMap((one) => one.errand ?? [])].some((one) => isIn(one, who));
      if (!isNeeded)
        send(bay, who, who.home);
    }
  }
  function newBay(room, isBuilt, beside2) {
    const sum = hash(room.id);
    const own = sum % KITS2;
    const kit = own === beside2?.kit ? (own + 1) % KITS2 : own;
    const bay = { id: room.id, room, kit, ownKit: kit, isMirrored: Math.floor(sum / KITS2) % 2 === 1, spot: { x: 0, y: 0 }, row: 0, isPlaced: false, at: 0, size: isBuilt ? POD : 0, built: new Set, dust: [], lead: undefined, helpers: new Map, handoffs: [], played: new Set, awake: 0, party: 0, alarm: 0, isLeaving: false };
    bay.lead = newWalker(bay, room.lead, leadPlace(room));
    if (isBuilt) {
      for (const item2 of ["rug", "desk", "laptop"])
        bay.built.add(item2);
      settle2(bay, bay.lead);
    } else
      bay.lead.jobs = ["rug", "desk", "laptop"].map((carry) => ({ carry, leaves: carry, to: "desk" }));
    return bay;
  }
  var puff = (bay, spot) => bay.dust.push({ ...spot, age: 0 });
  function place3(bay, room, isBuilt, isMissed) {
    const isDone = ({ isLit, lead }) => isLit && lead.act.icon === "done";
    if (isDone(room) && (isMissed || !isDone(bay.room)))
      bay.party = PARTY;
    if (!isDone(room))
      bay.party = 0;
    bay.room = room;
    bay.kit = room.kit ?? bay.ownKit;
    bay.isLeaving = false;
    bay.lead.figure = room.lead;
    bay.lead.isLeaving = false;
    bay.lead.home = leadPlace(room);
    if (!bay.built.has("laptop") && bay.lead.jobs.length === 0) {
      bay.lead.jobs = ["rug", "desk", "laptop"].filter((item2) => !bay.built.has(item2)).map((carry) => ({ carry, leaves: carry, to: "desk" }));
    }
    const resting = room.resting.map((figure2, i) => ({ figure: figure2, home: `sofa:${i + 1}` }));
    const seated2 = room.helpers.map((figure2) => ({ figure: figure2, home: `seat:${figure2.seat}` }));
    const people = [...seated2, ...resting, { figure: room.advisor, home: "advisor" }];
    const present2 = new Set(people.map((one) => one.figure.id));
    for (const { figure: figure2, home } of people) {
      const known2 = bay.helpers.get(figure2.id);
      if (known2 === undefined) {
        const walker = newWalker(bay, figure2, home);
        bay.helpers.set(figure2.id, walker);
        if (isBuilt) {
          if (home.startsWith("seat"))
            bay.built.add(`desk:${figure2.seat}`);
          settle2(bay, walker);
        }
        continue;
      }
      known2.figure = figure2;
      known2.isLeaving = false;
      known2.home = home;
    }
    for (const { figure: figure2, home } of seated2) {
      const who = bay.helpers.get(figure2.id);
      if (who.jobs.length === 0 && !bay.built.has(`desk:${figure2.seat}`))
        who.jobs = [{ carry: "desk", leaves: `desk:${figure2.seat}`, to: home }];
    }
    for (const [id, walker] of bay.helpers)
      if (!present2.has(id))
        leave(walker);
    const advisor = bay.helpers.get("advisor");
    if (isBuilt)
      bay.built.add("chair");
    else if (!bay.built.has("chair") && advisor.jobs.length === 0)
      advisor.jobs = [{ carry: "chair", leaves: "chair", to: "advisor" }];
    if (isBuilt)
      for (const { id } of room.handoffs)
        bay.played.add(id);
    bay.handoffs = room.handoffs.filter((one) => !bay.played.has(one.id) && [one.from, one.to].every((id) => id === "lead" || bay.helpers.has(id)) && bay.helpers.get(one.to)?.isLeaving !== true);
  }
  function leave(who) {
    if (who.isLeaving)
      return;
    who.isLeaving = true;
    who.home = "door";
    who.jobs = [];
    who.carry = null;
  }
  function listen(world, office, now = Date.now()) {
    const isFirst = !world.isOpen;
    world.isOpen = true;
    const known2 = new Map(world.bays.map((bay) => [bay.id, bay]));
    let beside2;
    const next = office.rooms.map((room) => {
      const isBuilt = isFirst || world.isStill;
      const bay = known2.get(room.id) ?? newBay(room, isBuilt, beside2);
      beside2 = bay;
      const isNew = !known2.has(room.id);
      if (isNew)
        bay.at = Infinity;
      known2.delete(room.id);
      place3(bay, room, isBuilt, isNew && room.since !== null && now - room.since < FRESH);
      return bay;
    });
    for (const bay of known2.values()) {
      const index = world.bays.indexOf(bay);
      const before = world.bays.slice(0, index).reverse().find((one) => next.includes(one));
      next.splice(before ? next.indexOf(before) + 1 : 0, 0, bay);
      if (bay.isLeaving)
        continue;
      bay.isLeaving = true;
      for (const item2 of bay.built)
        puff(bay, spotOf(bay, item2.startsWith("desk:") ? `seat:${item2.slice(5)}` : item2 === "chair" ? "advisor" : "desk"));
      bay.built.clear();
      bay.handoffs = [];
      for (const who of everyone(bay)) {
        leave(who);
        who.errand = null;
      }
    }
    world.bays = next;
    arrange(world);
    for (const bay of next)
      for (const who of everyone(bay))
        if (who.isSettled && who.goal === "door")
          Object.assign(who, spotOf(bay, "door"));
  }
  function arrange(world, seconds = 0) {
    let at = 0;
    for (const bay of world.bays) {
      bay.at = at;
      at += bay.size;
    }
    const { across: across2 } = world;
    const areas = world.bays.map((bay) => ({ size: bay.isLeaving || across2 === null ? bay.size : POD, height: needOf(bay) }));
    const { rows, places } = rowsOf(areas, across2 ?? Infinity, world.aside);
    const slide = (from, to) => world.isStill || from === undefined ? to : near(from, to, seconds);
    world.rows = rows.map((row, i) => ({ y: slide(world.rows[i]?.y, row.y), height: slide(world.rows[i]?.height, row.height) }));
    world.bays.forEach((bay, i) => {
      const { x, row } = places[i];
      const isMoving = across2 !== null && bay.isPlaced && !world.isStill;
      bay.row = row;
      bay.spot = isMoving ? { x: near(bay.spot.x, x, seconds), y: near(bay.spot.y, rows[row].y, seconds) } : { x: across2 === null ? bay.at : x, y: rows[row].y };
      bay.isPlaced = true;
    });
  }
  var stopOf = ({ to }) => to === "advisor" ? CONSULT : HAND;
  function tendAdvisor(bay, seconds) {
    const advisor = bay.helpers.get("advisor");
    if (advisor === undefined)
      return;
    const caller = everyone(bay).find((who) => who.errand?.to === "advisor");
    const isShaken = caller?.errand?.isHanding === true && CONSULT - caller.pause > KNOCK;
    const isExpected = caller !== undefined || bay.handoffs.some((one) => one.to === "advisor");
    const isBusy = advisor.figure.act.icon !== "sleep" && !isExpected;
    const isUp = advisor.goal !== "advisor" || !advisor.isSettled || bay.handoffs.some((one) => one.from === "advisor");
    bay.awake = isShaken || isBusy || isUp || advisor.got !== null ? AWAKE : Math.max(0, bay.awake - seconds);
  }
  function handOver(bay, who, errand) {
    const to = everyone(bay).find((one) => one.figure.id === errand.to);
    if (to.isAstray)
      return;
    if (!errand.isHanding) {
      errand.isHanding = true;
      who.pause = stopOf(errand);
      who.isFacingLeft = to.x < who.x;
      return;
    }
    if (errand.kind === "question" && bay.room.isAsking && !to.isLeaving)
      return;
    if (errand.kind === "question")
      who.got = { kind: "advice", age: 0 };
    else
      to.got = { kind: errand.kind, age: 0 };
    who.errand = null;
    who.isSettled = true;
  }
  function arrive(bay, who) {
    if (who.errand !== null)
      return handOver(bay, who, who.errand);
    const [job] = who.jobs;
    if (job !== undefined && who.carry === null) {
      if (who.goal !== "door")
        return send(bay, who, "door");
      who.carry = job.carry;
      who.path = isBench(job.to) ? sideWay(bay, job.to) : wayTo(bay, job.to);
      who.goal = job.to;
      who.isSettled = false;
      return;
    }
    if (job !== undefined) {
      bay.built.add(job.leaves);
      puff(bay, { x: who.x, y: who.y + 8 });
      who.carry = null;
      who.jobs.shift();
      who.isSettled = true;
      who.pause = SET_DOWN;
      if (who.jobs.length > 0)
        send(bay, who, "door");
      return;
    }
    who.isSettled = true;
  }
  function advance(who, way, step) {
    let left = step;
    while (left > 0 && way.length > 0) {
      const [to] = way;
      const far = Math.hypot(to.x - who.x, to.y - who.y);
      if (Math.abs(to.x - who.x) > 0.5)
        who.isFacingLeft = to.x < who.x;
      if (far <= left) {
        who.x = to.x;
        who.y = to.y;
        way.shift();
        left -= far;
      } else {
        who.x += (to.x - who.x) / far * left;
        who.y += (to.y - who.y) / far * left;
        left = 0;
      }
    }
    return left;
  }
  function walk(bay, who, seconds) {
    if (who.pause > 0) {
      who.pause -= seconds;
      who.daze = Math.max(0, who.daze - seconds);
      if (who.pause <= 0)
        who.seat = null;
      return;
    }
    if (who.isSettled) {
      if (who.jobs.length > 0)
        arrive(bay, who);
      else if (!who.isLeaving)
        Object.assign(who, spotOf(bay, who.goal));
      return;
    }
    const left = advance(who, who.back, seconds * SPEED * (who.errand !== null || who.isAstray ? RUN2 : who.carry === null ? 1.25 : 1));
    if (who.back.length > 0)
      return;
    advance(who, who.path, left);
    if (who.path.length > 0)
      return;
    who.isAstray = false;
    arrive(bay, who);
  }
  var near = (from, to, seconds) => Math.abs(to - from) < 0.05 ? to : from + (to - from) * (1 - Math.exp(-SLIDE * seconds));
  function settleAll(world, bay) {
    bay.size = bay.isLeaving ? 0 : POD;
    bay.handoffs = [];
    for (const who of everyone(bay)) {
      for (const job of who.jobs)
        bay.built.add(job.leaves);
      if (!isHeld(who))
        settle2(bay, who);
    }
  }
  function step(world, seconds) {
    const dt = Math.min(seconds, 0.1);
    world.time += dt;
    for (const bay of world.bays) {
      if (world.isStill)
        settleAll(world, bay);
      bay.party = world.isStill ? 0 : Math.max(0, bay.party - dt);
      bay.alarm = moodOf(bay.room) === "needs" ? bay.alarm + dt : 0;
      direct(bay);
      tendAdvisor(bay, dt);
      for (const who of everyone(bay)) {
        if (who.got !== null)
          who.got = who.got.age + dt < HOLD ? { ...who.got, age: who.got.age + dt } : null;
        walk(bay, who, dt);
      }
      for (const [id, who] of bay.helpers) {
        if (!who.isLeaving || !who.isSettled || who.goal !== "door")
          continue;
        bay.helpers.delete(id);
      }
      const kept2 = new Set(bay.room.helpers.map((one) => `desk:${one.seat}`));
      for (const item2 of [...bay.built]) {
        if (!item2.startsWith("desk:") || kept2.has(item2) || bay.isLeaving)
          continue;
        bay.built.delete(item2);
        puff(bay, spotOf(bay, `seat:${Number(item2.slice(5))}`));
      }
      bay.dust = bay.dust.map((one) => ({ ...one, age: one.age + dt })).filter((one) => one.age < 0.6);
      const isEmpty = bay.isLeaving && bay.lead.isSettled && bay.helpers.size === 0;
      bay.size = near(bay.size, isEmpty ? 0 : POD, dt);
    }
    world.bays = world.bays.filter((bay) => !(bay.isLeaving && bay.lead.isSettled && bay.helpers.size === 0 && bay.size < 1));
    arrange(world, dt);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/solids.ts
  var CORNER = { x: POD - 17, step: 14 };
  var POST = 6;
  var SCREEN = { y0: -2, y1: 22 };
  var HALF = 5;
  var CLEAR = 1.5;
  var NEAR = 45;
  var REACH = { x: 11, above: 22, below: 9 };
  var boxAt = (x, y, half, y0, y1) => ({ x0: x - half, x1: x + half, y0: y + y0, y1: y + y1 });
  function inBay(bay, row) {
    const { built, room, spot } = bay;
    const at = (x, half, y0, y1) => boxAt(spot.x + turned(bay, x), spot.y, half, y0, y1);
    const boxes = [];
    if (built.has("rug")) {
      boxes.push(at(142, 22, 58, 77), at(109, 8, 41, 47));
      if (room.files.length > 0)
        boxes.push(at(21.5, 8.5, 65, 73));
      if (room.racks.length === 0)
        boxes.push(at(CORNER.x, 10, 45, 51));
      const spare = (row?.height ?? 0) - needOf(bay);
      const base = needOf(bay) + spare - 8;
      if (spare > 44)
        boxes.push(at(60, 7, base - 5, base), at(86, 12, base - 6, base), at(112, 7, base - 5, base));
    }
    room.racks.forEach((_, i) => boxes.push(at(CORNER.x - i * CORNER.step, 7, 45, 51)));
    if (built.has("chair"))
      boxes.push(at(92, 11, 60, 76), at(110, 5, 70, 75));
    if (built.has("desk"))
      boxes.push(at(44, 17, 56, 71));
    for (const item2 of built) {
      if (!item2.startsWith("desk:"))
        continue;
      const { x, base } = deskOf(Number(item2.slice(5)));
      boxes.push(at(x, 17, base - 14, base + 1));
    }
    return boxes;
  }
  var turnsOf = ({ from, to }) => Array.from({ length: Math.ceil(to / POD) - Math.floor(from / POD) }, (_, i) => (Math.floor(from / POD) + i) * POD);
  function solidsOf(bays, ground) {
    const { rows, end } = ground;
    const boxes = bays.filter((bay) => !bay.isLeaving).flatMap((bay) => inBay(bay, rows[bay.row]));
    for (const x of turnsOf(ground)) {
      for (const y of [...rows.map((row) => row.y), end])
        boxes.push({ x0: x + POST, x1: x + POD - POST, y0: y + SCREEN.y0, y1: y + SCREEN.y1 });
      for (const [at, half, y0, y1] of [[22, 7, 42, 47], [55, 24, 40, 46], [88, 7, 42, 47], [142, 23, 47, 60], [52, 17, 83, 98], [92, 17, 83, 98]])
        boxes.push(boxAt(x + at, end, half, y0, y1));
    }
    return boxes;
  }
  function seatsOf(bays, ground) {
    const inAreas = bays.filter((bay) => !bay.isLeaving && bay.built.has("rug")).flatMap((bay) => {
      const isHad = (place4) => [bay.lead, ...bay.helpers.values()].some((who) => !who.isLeaving && (who.home === place4 || who.goal === place4 && who.seat === null));
      const seat2 = (id, out, isChair) => {
        const { x, y } = spotOf(bay, id);
        const at = { x: bay.spot.x + turned(bay, x), y: bay.spot.y + (isChair ? y - 0.5 : y) };
        return isHad(id) ? [] : [{ ...at, id: `${bay.id}/${id}`, out: { x: at.x, y: bay.spot.y + out }, isChair }];
      };
      return [...bay.built.has("desk") ? seat2("desk", 53, true) : [], ...seat2("sofa:0", 80, false), ...seat2("sofa:1", 80, false)];
    });
    const shared = turnsOf(ground).flatMap((x) => [
      ...[133, 150].map((at) => ({ id: `sofa/${x + at}`, x: x + at, y: ground.end + 53, out: { x: x + at, y: ground.end + 64 }, isChair: false })),
      ...[52, 92].map((at) => ({ id: `table/${x + at}`, x: x + at, y: ground.end + 85.5, out: { x: x + at, y: ground.end + 80 }, isChair: true }))
    ]);
    return [...inAreas, ...shared.filter(({ x }) => x > ground.from && x < ground.to)];
  }
  var seatAt = (seats, { x, y }) => seats.filter((seat2) => Math.abs(seat2.x - x) <= REACH.x && y >= seat2.y - REACH.above && y <= seat2.y + REACH.below).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  var grown = ({ x0, x1, y0, y1 }, by) => ({ x0: x0 - HALF - by, x1: x1 + HALF + by, y0: y0 - 1 - by, y1: y1 + 1 + by });
  var isIn2 = ({ x0, x1, y0, y1 }, { x, y }) => x > x0 && x < x1 && y > y0 && y < y1;
  var isBlocked = (boxes, spot) => boxes.some((box) => isIn2(grown(box, 0), spot));
  function isCut({ x0, x1, y0, y1 }, from, to) {
    let [start, end] = [0, 1];
    for (const [at, way, low, high] of [[from.x, to.x - from.x, x0, x1], [from.y, to.y - from.y, y0, y1]]) {
      if (way === 0) {
        if (at <= low || at >= high)
          return false;
        continue;
      }
      const [a, b] = [(low - at) / way, (high - at) / way];
      start = Math.max(start, Math.min(a, b));
      end = Math.min(end, Math.max(a, b));
    }
    return end - start > 0.000000001;
  }
  function stepOff(from, walls) {
    const inside = walls.find((wall2) => isIn2(wall2, from));
    if (inside === undefined)
      return from;
    const { x0, x1, y0, y1 } = inside;
    const sides = [{ x: from.x, y: y1 + CLEAR }, { x: from.x, y: y0 - CLEAR }, { x: x0 - CLEAR, y: from.y }, { x: x1 + CLEAR, y: from.y }];
    const free = sides.filter((side2) => !walls.some((wall2) => isIn2(wall2, side2)));
    return free.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0] ?? from;
  }
  function around(start, to, boxes) {
    const near2 = boxes.map((box) => grown(box, 0)).filter(({ x0, x1, y0, y1 }) => x1 > Math.min(start.x, to.x) - NEAR && x0 < Math.max(start.x, to.x) + NEAR && y1 > Math.min(start.y, to.y) - NEAR && y0 < Math.max(start.y, to.y) + NEAR);
    const walls = near2.filter((wall2) => !isIn2(wall2, to));
    const from = stepOff(start, walls);
    const isFree = (a, b) => !walls.some((wall2) => isCut(wall2, a, b));
    const first = from === start ? [] : [from];
    if (isFree(from, to))
      return [...first, to];
    const corners = walls.flatMap(({ x0, x1, y0, y1 }) => [x0 - CLEAR, x1 + CLEAR].flatMap((x) => [y0 - CLEAR, y1 + CLEAR].map((y) => ({ x, y })))).filter((corner2) => !walls.some((wall2) => isIn2(wall2, corner2)));
    const spots = [from, ...corners, to];
    const far = spots.map((_, i) => i === 0 ? 0 : Infinity);
    const before = spots.map(() => -1);
    const open = new Set(spots.keys());
    while (open.size > 0) {
      const here = [...open].reduce((a, b) => far[b] < far[a] ? b : a);
      open.delete(here);
      if (far[here] === Infinity || here === spots.length - 1)
        break;
      for (const next of open) {
        const [a, b] = [spots[here], spots[next]];
        const length = far[here] + Math.hypot(a.x - b.x, a.y - b.y);
        if (length >= far[next] || !isFree(a, b))
          continue;
        far[next] = length;
        before[next] = here;
      }
    }
    const way = [];
    for (let i = spots.length - 1;i > 0; i = before[i])
      way.unshift(spots[i]);
    return [...first, ...way];
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/uses.ts
  var READ = { emote: "book", load: "small" };
  var DRINK = { emote: "coffee", held: "cup" };
  var WATER = { emote: "water", held: "can" };
  var THINGS = {
    coffee: DRINK,
    cooler: { ...DRINK, emote: "water" },
    shelf: READ,
    plant: WATER,
    rack: { emote: "sweat" },
    director: { emote: "sweat" },
    shop: { emote: "coin" },
    library: READ,
    lava: { emote: "idea" },
    cattree: { emote: "heart" },
    fish: { emote: "heart" },
    gumball: { emote: "star" },
    bag: { emote: "angry", load: "wide" },
    jukebox: { emote: "music", isDance: true },
    claw: { emote: "game" },
    popcorn: { emote: "star", held: "cup" },
    piano: { emote: "music" },
    pool: { emote: "ball" },
    pingpong: { emote: "ball" },
    ballpit: { emote: "laugh", load: "wide" },
    statue: { emote: "cool" },
    bunch: { emote: "heart" },
    snacks: { emote: "coin" },
    canbooth: { emote: "star", load: "wide" },
    tent: { emote: "question" },
    crystal: { emote: "idea" },
    striker: { emote: "star", load: "wide" },
    food: { emote: "coffee", held: "cup" },
    speaker: { emote: "music", isDance: true },
    pond: { emote: "laugh", load: "wide" },
    donate: { emote: "coin" },
    photo: { emote: "laugh" },
    dance: { emote: "music", isDance: true }
  };
  var KITS3 = [
    { corner: WATER, side: { emote: "music" } },
    { corner: DRINK, side: { emote: "cool" } },
    { corner: READ, side: { emote: "question" } },
    { corner: WATER, side: WATER },
    { corner: { emote: "game" }, side: DRINK },
    { corner: { emote: "cool" }, side: { emote: "ball" } },
    { corner: { emote: "idea" }, side: { emote: "gift" } },
    { corner: WATER, side: WATER }
  ];
  var PLACES = {
    fish: [[27, 6, true]],
    bunch: [[9, 21, true]],
    snacks: [[-32, 13, false]],
    popcorn: [[-21, 5, false], [-35, 9, false, true]],
    gumball: [[-9, 10, false]],
    lava: [[-15, 4, false]],
    crystal: [[-15, 4, false]],
    tent: [[2, 15, false]],
    claw: [[22, 6, true]],
    canbooth: [[-10, 13, false]],
    bag: [[19, 4, true], [33, 8, true, true]],
    striker: [[24, 2, true], [39, 4, true, true]],
    food: [[-11, 8, false], [9, 9, true]],
    pingpong: [[-26, -27, false], [26, -27, true], [-52, -7, false, true], [-42, 4, false, true]],
    jukebox: [[-22, 5, false]],
    speaker: [[-22, 5, false]],
    piano: [[-24, 14, false], [-3, 15, false, true]],
    dance: [[-22, -16, false], [8, -14, true], [-7, -5, false], [23, -5, true]],
    pool: [[-26, -27, false], [26, -27, true], [47, -4, true, true], [58, 6, true, true]],
    pond: [[-15, -25, false], [15, -25, true]],
    donate: [[-25, 5, false]],
    cattree: [[-5, 9, false]],
    ballpit: [[-13, -8, false], [13, -8, true], [-47, 4, false, true]],
    statue: [[22, 6, true]],
    photo: [[25, 7, true]]
  };
  var partOf = (id) => id.slice(id.lastIndexOf("/") + 1).split(":")[0];
  function placesOf({ x, half, base }, part) {
    const places = PLACES[part];
    if (places !== undefined)
      return places.map(([dx, dy, isFacingLeft, isWatching = false]) => ({ x: x + dx, y: base + dy, isFacingLeft, isWatching }));
    return [{ x: x - half / 2 - 3, y: base < 0 ? -4 : base + 3.5, isFacingLeft: false, isWatching: false }];
  }
  function usesOf(props, bays) {
    return props.flatMap((prop) => {
      const part = partOf(prop.id);
      const bay = bays.find((one) => prop.id.startsWith(`${one.id}/`));
      const how = part === "corner" || part === "side" ? bay && KITS3[bay.kit][part] : THINGS[part];
      return how === undefined ? [] : [{ load: "none", held: null, isDance: false, ...how, id: prop.id, prop, places: placesOf(prop, part) }];
    });
  }
  var useAt = (uses, { x, y }) => uses.filter(({ prop }) => Math.abs(x - prop.x) <= prop.half + 4 && y >= prop.base - prop.tall && y <= prop.base + 6).sort((a, b) => a.prop.base - b.prop.base).at(-1);

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/guests.ts
  var WALL = -1;
  var STRIP = -7;
  var BENCHES = 120;
  var LOUNGE = 64;
  var OPEN = 110;
  var SEAT = -11;
  var APART2 = 14;
  var DOOR = 18;
  var EXIT = { lane: WALL, x: DOOR, dy: -5 };
  var SCREEN2 = { behind: 2, middle: 11, before: 24 };
  var STOPS = { wall: [44, 64, 100, 122, 146], lounge: [14, 40, 58, 74, 98, 116], open: [24, 72, 112, 140] };
  var SOFA3 = [133, 150];
  var CROWD2 = { wall: 2, row: 2.4, busy: 2, lounge: 4.4, open: 1.5, fair: 1.5, most: 56 };
  var HOMELY = 0.6;
  var CREW = { dance: 4, run: 1, stand: 1 };
  var HURRY = 62;
  var PARTS = 34;
  var oneOf2 = (roll2, list) => list[Math.floor(roll2() * list.length)];
  var lounge = ({ rows }) => rows.length;
  var lanesOf = (floor2) => [WALL, ...floor2.rows.map((_, i) => i), lounge(floor2), lounge(floor2) + 1];
  var FAIR2 = 1000;
  var fairLane = (floor2, lane) => floor2.fair?.lanes[lane - FAIR2];
  var fairLanes = (floor2) => (floor2.fair?.lanes ?? []).map((_, i) => FAIR2 + i);
  var isAtFair = (floor2, { at }) => fairLane(floor2, at.lane) !== undefined;
  function heightOf2(floor2, lane) {
    if (lane === WALL)
      return STRIP;
    const row = floor2.rows[lane];
    if (row === undefined)
      return fairLane(floor2, lane)?.y ?? floor2.end + (lane === lounge(floor2) ? LOUNGE : OPEN);
    return row.y + (row.height < BENCHES ? 82 : 94);
  }
  var isRow = (floor2, lane) => lane >= 0 && lane < lounge(floor2);
  var stopOf2 = (floor2, lane, roll2) => isRow(floor2, lane) ? 8 + Math.floor(roll2() * 40) * 4 : oneOf2(roll2, lane === WALL ? STOPS.wall : lane === lounge(floor2) ? STOPS.lounge : STOPS.open);
  var isInTheWay = (floor2, { lane, x }) => isRow(floor2, lane) && floor2.isTaken(lane, x);
  function crowdFor(floor2) {
    const wide = (floor2.to - floor2.from) / POD;
    const inRows = floor2.rows.reduce((sum, row) => sum + (row.height < BENCHES ? CROWD2.row : CROWD2.busy), 0);
    return Math.round(Math.min(CROWD2.most, wide * (CROWD2.wall + inRows + CROWD2.lounge + CROWD2.open) + fairLanes(floor2).length * CROWD2.fair) * floor2.crowd);
  }
  function openingFor(floor2, from, to) {
    const first = Math.ceil(floor2.from / POD);
    const all = Array.from({ length: Math.max(1, Math.floor(floor2.to / POD) - first + 1) }, (_, i) => (first + i) * POD);
    const { shut: shut2 } = floor2;
    const open = all.filter((x) => shut2 === undefined || x <= shut2.from || x >= shut2.to);
    return (open.length > 0 ? open : all).sort((a, b) => Math.abs(a - from) + Math.abs(a - to) - Math.abs(b - from) - Math.abs(b - to))[0];
  }
  var spotOn = (floor2, { lane, x, dy }) => ({ x, y: heightOf2(floor2, lane) + dy });
  var pointAt = (floor2, { x, y }) => {
    const { lane } = landingOf(floor2, y, 0, x);
    return { lane, x, dy: y - heightOf2(floor2, lane) };
  };
  function clearOf(floor2, start, route, isUp = false) {
    let from = start;
    let isStraight = isUp;
    return route.flatMap((point) => {
      const to = spotOn(floor2, point);
      const isSeat = point.dy === SEAT && !isRow(floor2, point.lane);
      const way = isStraight || isSeat ? [to] : around(from, to, floor2.solids);
      from = to;
      isStraight = false;
      return [...way.slice(0, -1).map(({ x, y }) => ({ lane: point.lane, x, dy: y - heightOf2(floor2, point.lane) })), point];
    });
  }
  function lanesFrom(floor2, from, to) {
    const start = from.dy === SEAT ? [{ ...from, dy: 0 }] : [];
    const end = to.dy === SEAT ? [{ ...to, dy: 0 }, to] : [to];
    if (from.lane === to.lane)
      return [...start, ...end];
    const [up, down2] = [wayUp(floor2, from.lane), wayUp(floor2, to.lane).reverse()];
    const [on, back] = [down2.findIndex((one) => one.lane === from.lane), up.findIndex((one) => one.lane === to.lane)];
    if (on >= 0)
      return [...start, ...down2.slice(on), ...end];
    if (back >= 0)
      return [...start, ...up.slice(0, back + 1), ...end];
    const [a, b] = [up.at(-1) ?? from, down2[0] ?? to];
    const x = openingFor(floor2, a.x, b.x);
    return [...start, ...up, ...a.lane === b.lane ? [] : [{ lane: a.lane, x, dy: 0 }, { lane: b.lane, x, dy: 0 }], ...down2, ...end];
  }
  function wayUp(floor2, lane) {
    const own = fairLane(floor2, lane);
    if (own === undefined)
      return [];
    const above = fairLanes(floor2).filter((one) => one <= lane && fairLane(floor2, one).column === own.column).reverse();
    return [...above.map((one) => ({ lane: one, x: fairLane(floor2, one).via, dy: 0 })), { lane: lounge(floor2) + 1, x: fairLane(floor2, above.at(-1)).via, dy: 0 }];
  }
  var routeOf = (floor2, from, to) => clearOf(floor2, spotOn(floor2, from), lanesFrom(floor2, from, to), from.dy === SEAT);
  function landingOf(floor2, y, drop = 0, x = 0) {
    const screens = [...floor2.rows.map((row) => row.y), floor2.end];
    const lane = screens.findLastIndex((at) => y > at + SCREEN2.middle);
    const [top, low] = [lane < 0 ? STRIP : screens[lane] + SCREEN2.before, (screens[lane + 1] ?? floor2.fair?.low ?? Infinity) - SCREEN2.behind];
    const down2 = Math.max(top, Math.min(low, y + drop));
    if (floor2.fair && down2 > floor2.fair.top) {
      const { lanes, left } = floor2.fair;
      const column = Math.max(0, Math.min(lanes.at(-1).column, Math.floor((x - left) / POD)));
      const [near2] = fairLanes(floor2).filter((one) => fairLane(floor2, one).column === column).sort((a, b) => Math.abs(heightOf2(floor2, a) - down2) - Math.abs(heightOf2(floor2, b) - down2));
      return { lane: near2, y: down2 };
    }
    const isLower = lane === lounge(floor2) && down2 > floor2.end + (LOUNGE + OPEN) / 2;
    return { lane: isLower ? lane + 1 : lane, y: down2 };
  }
  function pathFrom(floor2, spot, to) {
    const at = { lane: landingOf(floor2, spot.y, 0, spot.x).lane, x: spot.x, dy: 0 };
    return clearOf(floor2, spot, [...fairLane(floor2, at.lane) ? [] : [at], ...lanesFrom(floor2, at, to)]);
  }
  function routeTo(floor2, { x, y }, stops) {
    let from = { x, y };
    return stops.flatMap((stop) => {
      const way = pathFrom(floor2, from, stop);
      from = spotOn(floor2, stop);
      return way;
    });
  }
  var wayTo2 = (floor2, spot, to) => wayBack(floor2, spot, pointAt(floor2, to));
  var wayBack = (floor2, spot, to) => pathFrom(floor2, spot, to).map((point) => spotOn(floor2, point));
  var isTaken = (guests, point) => guests.some((one) => {
    const goal = one.path.at(-1) ?? one.at;
    return goal.lane === point.lane && Math.abs(goal.x - point.x) < APART2;
  });
  function freeStop(floor2, guests, roll2, home) {
    const columns = Math.max(1, Math.ceil((floor2.to - floor2.from) / POD));
    let point = { lane: WALL, x: DOOR, dy: 0 };
    for (let i = 0;i < 12; i += 1) {
      const lane = home !== undefined && i < 6 && roll2() < HOMELY ? home : oneOf2(roll2, [...lanesOf(floor2), ...fairLanes(floor2)]);
      const fair = fairLane(floor2, lane);
      const column = Math.floor(floor2.from / POD) + Math.floor(roll2() * (columns + 1));
      const isSeat = lane === lounge(floor2) && roll2() < 0.3;
      point = { lane, x: fair ? oneOf2(roll2, fair.stops) : column * POD + (isSeat ? oneOf2(roll2, SOFA3) : stopOf2(floor2, lane, roll2)), dy: isSeat ? SEAT : lane === WALL ? Math.round(roll2() * 3) : Math.round(roll2() * 4) - 2 };
      if (point.x > floor2.from + 6 && point.x < floor2.to - 6 && !isTaken(guests, point) && !isInTheWay(floor2, point))
        break;
    }
    return point;
  }
  var RARELY = 0.035;
  var NEAR2 = { x: 22, y: 14 };
  function rareFor({ season, isNight }, guests, roll2) {
    if (roll2() > RARELY || guests.some((one) => one.rare !== null))
      return null;
    const able = RARE.filter(({ when }) => when === "any" || (when === "night" ? isNight : when === season));
    let at = roll2() * able.reduce((sum, { odds }) => sum + odds, 0);
    return able.find(({ odds }) => (at -= odds) < 0)?.id ?? null;
  }
  var count = 0;
  function newGuest(floor2, guests, at, roll2) {
    count += 1;
    const id = `guest-${count}`;
    const look = Math.floor(roll2() * (ROLES.length - 1));
    const kinds = guests.map((one) => personOf("hall", one).kind);
    let tint = Math.floor(roll2() * 1000);
    for (let i = 0;i < 20 && kinds.includes(personOf("hall", { id, look, tint }).kind); i += 1)
      tint += 1;
    return {
      id,
      look,
      tint,
      at,
      x: at.x,
      y: heightOf2(floor2, at.lane) + at.dy,
      path: [],
      pace: 17 + roll2() * 12,
      rest: roll2() * 6,
      pause: 0,
      stay: 50 + roll2() * 130,
      chat: null,
      duty: null,
      isFacingLeft: roll2() < 0.5,
      isSitting: at.dy === SEAT,
      isLeaving: false,
      seat: null,
      act: null,
      wish: null,
      rare: rareFor(floor2, guests, roll2),
      part: null
    };
  }
  function castGuest(part, floor2, at) {
    return { ...newGuest(floor2, [], at, () => 0.5), part, rare: null, rest: 0, stay: Infinity };
  }
  function wayOut(floor2, roll2) {
    if (roll2() < 0.4)
      return { lane: WALL, x: DOOR, dy: -5 };
    const lane = oneOf2(roll2, lanesOf(floor2));
    return { lane, x: roll2() < 0.5 ? floor2.from - 16 : floor2.to + 16, dy: 0 };
  }
  var isFree = (one) => one.path.length === 0 && one.chat === null && one.duty === null && one.act === null && one.wish === null && one.part === null && one.pause <= 0 && !one.isSitting && !one.isLeaving;
  var placeOf = ({ act, wish }, id) => act?.prop === id ? act.place : wish !== null && ("use" in wish) && wish.use === id ? wish.place : -1;
  function meet(guest, friend, guests, floor2, pair, start) {
    const space = APART[pair];
    const side2 = [guest.x < friend.x ? -1 : 1, guest.x < friend.x ? 1 : -1].find((one) => {
      const beside3 = { ...friend.at, x: friend.at.x + one * space };
      return beside3.x > floor2.from + 6 && beside3.x < floor2.to - 6 && !isInTheWay(floor2, beside3) && !isBlocked(floor2.solids, spotOn(floor2, beside3)) && !isTaken(guests.filter((other) => other !== guest && other !== friend), beside3);
    });
    if (side2 === undefined)
      return false;
    const beside2 = { ...friend.at, x: friend.at.x + side2 * space };
    Object.assign(guest, { chat: friend.id, wish: { pair }, path: start ? pathFrom(floor2, start, beside2) : routeOf(floor2, guest.at, beside2) });
    friend.chat = guest.id;
    return true;
  }
  function goUse(guest, guests, floor2, use, start) {
    const taken = guests.filter((one) => one !== guest).map((one) => placeOf(one, use.id));
    const place4 = use.places.findIndex((_, i) => !taken.includes(i));
    if (place4 === -1)
      return false;
    const goal = pointAt(floor2, use.places[place4]);
    Object.assign(guest, { wish: { use: use.id, place: place4 }, path: pathFrom(floor2, start ?? spotOn(floor2, guest.at), goal) });
    return true;
  }
  var CLOSE = 7;
  var nearest = (list, { x, y }, spotOf2) => {
    const far = (one) => Math.hypot(spotOf2(one).x - x, spotOf2(one).y - y);
    return [...list].sort((a, b) => far(a) - far(b)).slice(0, CLOSE);
  };
  function goSit(guest, guests, floor2, roll2) {
    const free = (floor2.fair?.seats ?? []).filter(({ id }) => !guests.some((one) => one.seat?.id === id || one.wish !== null && ("seat" in one.wish) && one.wish.seat === id));
    if (free.length === 0)
      return false;
    const seat2 = oneOf2(roll2, nearest(free, guest, (one) => one));
    Object.assign(guest, { wish: { seat: seat2.id }, path: pathFrom(floor2, spotOn(floor2, guest.at), pointAt(floor2, seat2.out)) });
    return true;
  }
  var WISHES = { office: { friend: 0.35, seat: 0, use: 0.25 }, fair: { friend: 0.18, seat: 0.17, use: 0.55 } };
  var STAYS = 0.85;
  var AT_TABLE = ["coffee", "laugh", "talk", "pizza"];
  function decide(guest, guests, floor2, roll2) {
    Object.assign(guest, { chat: null, wish: null });
    const what = roll2();
    const isThere = isAtFair(floor2, guest);
    const wishes = WISHES[isThere ? "fair" : "office"];
    const others = guests.filter((one) => one !== guest && isFree(one));
    const friend = what < wishes.friend ? others.find((one) => isAtFair(floor2, one) === isThere) : undefined;
    if (friend && meet(guest, friend, guests, floor2, pickPair(roll2, floor2.isWild, floor2.season)))
      return;
    if (what > wishes.friend && what < wishes.friend + wishes.seat && goSit(guest, guests, floor2, roll2))
      return;
    if (what > 1 - wishes.use && floor2.uses.length > 0) {
      const near2 = floor2.uses.filter(({ prop }) => prop.base > (floor2.fair?.top ?? Infinity) === isThere);
      const use = oneOf2(roll2, near2.length > 0 && roll2() < STAYS ? isThere ? nearest(near2, guest, ({ prop }) => ({ x: prop.x, y: prop.base })) : near2 : floor2.uses);
      if (goUse(guest, guests, floor2, use)) {
        const free = others.sort((a, b) => Math.hypot(a.x - use.prop.x, a.y - use.prop.base) - Math.hypot(b.x - use.prop.x, b.y - use.prop.base));
        for (const { isWatching } of use.places.slice(1))
          if (free.length > 0 && !(isWatching && roll2() < 0.4))
            goUse(free.shift(), guests, floor2, use);
        return;
      }
    }
    guest.path = routeOf(floor2, guest.at, freeStop(floor2, guests.filter((one) => one !== guest), roll2, guest.at.lane));
  }
  function begin(guest, guests, floor2, roll2) {
    const { wish } = guest;
    if (wish === null)
      return;
    if ("act" in wish)
      Object.assign(guest, { act: wish.act, wish: null });
    else if ("seat" in wish) {
      const seat2 = floor2.seats.find((one) => one.id === wish.seat);
      guest.wish = null;
      if (seat2 === undefined || guests.some((one) => one.seat?.id === seat2.id))
        return;
      Object.assign(guest, { x: seat2.x, y: seat2.y, at: pointAt(floor2, seat2), rest: 14 + roll2() * 16, isSitting: true, seat: seat2, act: roll2() < 0.6 ? soloAct("use", 5 + roll2() * 4, { emote: oneOf2(roll2, AT_TABLE) }) : null });
    } else if ("use" in wish) {
      const use = floor2.uses.find((one) => one.id === wish.use);
      const place4 = use?.places[wish.place];
      guest.wish = null;
      if (use === undefined || place4 === undefined)
        return;
      guest.isFacingLeft = place4.isFacingLeft;
      const more = place4.isWatching ? { emote: oneOf2(roll2, ["laugh", "star"]) } : { emote: use.emote, load: use.load, held: use.held };
      guest.act = { ...soloAct("use", (isAtFair(floor2, guest) ? 12 : 6) + roll2() * (isAtFair(floor2, guest) ? 14 : 7), { ...more, prop: use.id, place: wish.place, role: wish.place % 2 === 0 ? 0 : 1 }), ...use.isDance && { what: "dance" } };
    } else {
      const friend = guests.find((one) => one.id === guest.chat && one.chat === guest.id);
      if (friend === undefined)
        return void (guest.wish = null);
      if (friend.path.length > 0 || friend.act !== null)
        return;
      const [mine, others] = pairActs(wish.pair, [guest.id, friend.id], friend.x - guest.x, roll2);
      Object.assign(guest, { act: mine, wish: null, isFacingLeft: mine.gap < 0 });
      Object.assign(friend, { act: others, wish: null, isFacingLeft: others.gap < 0 });
    }
  }
  function act(guest, guests, floor2, seconds, roll2) {
    const now = { ...guest.act, age: guest.act.age + seconds };
    const isAlone = now.with !== null && !guests.some((one) => one.id === now.with && one.act?.with === guest.id);
    if (now.age >= now.lasts || isAlone)
      return void Object.assign(guest, { act: null, chat: null, rest: 0.5 + roll2() * 2 });
    guest.act = now;
    if (guest.seat === null && guest.path.length === 0)
      guest.y = heightOf2(floor2, guest.at.lane) + guest.at.dy;
    if (now.with !== null)
      guest.isFacingLeft = now.gap < 0;
  }
  function walk2(guest, floor2, seconds, pace = guest.pace) {
    let left = pace * seconds;
    while (left > 0 && guest.path.length > 0) {
      const [next] = guest.path;
      const goal = { x: next.x, y: heightOf2(floor2, next.lane) + next.dy };
      const far = Math.hypot(goal.x - guest.x, goal.y - guest.y);
      if (Math.abs(goal.x - guest.x) > 0.5)
        guest.isFacingLeft = goal.x < guest.x;
      if (far > left) {
        guest.x += (goal.x - guest.x) / far * left;
        guest.y += (goal.y - guest.y) / far * left;
        return;
      }
      guest.x = goal.x;
      guest.y = goal.y;
      guest.at = next;
      guest.path.shift();
      left -= far;
    }
  }
  function enlist(all, floor2) {
    for (const guest of all) {
      const call = floor2.calls.find((one) => one.id === guest.duty?.id);
      if (guest.duty !== null && call === undefined)
        Object.assign(guest, { duty: null, path: [], rest: 0 });
      if (guest.duty !== null && call !== undefined && guest.duty.mode !== call.mode)
        Object.assign(guest, { duty: { id: call.id, mode: call.mode }, path: [] });
    }
    for (const { id, mode, lane, at } of floor2.calls) {
      const far = (one) => Math.hypot(one.x - at, one.y - heightOf2(floor2, lane));
      const free = all.filter((one) => one.duty === null && one.seat === null && one.part === null && !one.isLeaving).sort((a, b) => far(a) - far(b));
      const missing = CREW[mode] - all.filter((one) => one.duty?.id === id).length;
      for (const guest of free.slice(0, Math.max(0, missing)))
        Object.assign(guest, { duty: { id, mode }, chat: null, act: null, wish: null, isSitting: false, path: [] });
    }
  }
  function serve(guest, all, floor2) {
    const { mode, id } = guest.duty;
    const { lane, from, to, at } = floor2.calls.find((one) => one.id === id);
    const place4 = all.filter((one) => one.duty?.id === id).indexOf(guest);
    if (mode === "run") {
      const [left, right] = [from + 12, to - 12];
      return { lane, x: Math.abs(guest.x - left) > Math.abs(guest.x - right) ? left : right, dy: 0 };
    }
    const free = Array.from({ length: Math.floor((to - from) / APART2) }, (_, i) => from + 8 + i * APART2).filter((x) => mode === "dance" ? Math.abs(x - at) > APART2 : !floor2.isTaken(lane, x)).sort((a, b) => Math.abs(a - at) - Math.abs(b - at));
    return { lane, x: free[place4 % free.length] ?? at, dy: place4 % 2 === 0 ? 0 : -3 };
  }
  var liftGuest = (guest) => void Object.assign(guest, { pause: Infinity, path: [], chat: null, act: null, wish: null, isSitting: false, isLeaving: guest.part !== null && guest.isLeaving, seat: null });
  function dropGuest(guest, guests, floor2, spot, roll2 = Math.random, seat2 = null) {
    if (guest.part !== null) {
      const at2 = pointAt(floor2, spot);
      Object.assign(guest, spot, { at: at2, path: guest.isLeaving ? pathFrom(floor2, spot, EXIT) : [], pause: DAZE });
      return;
    }
    if (seat2 !== null) {
      Object.assign(guest, { x: seat2.x, y: seat2.y, at: pointAt(floor2, seat2), path: [], pause: 0, rest: 12 + roll2() * 8, isSitting: true, duty: null, seat: seat2 });
      return;
    }
    const at = { lane: landingOf(floor2, spot.y, 0, spot.x).lane, x: spot.x, dy: 0 };
    const others = guests.filter((one) => one !== guest);
    if (guest.duty === null) {
      Object.assign(guest, spot, { at, pause: DAZE });
      const use = useAt(floor2.uses, spot);
      if (use && goUse(guest, guests, floor2, use, spot))
        return;
      const friend = others.filter((one) => isFree(one) && Math.abs(one.x - spot.x) < NEAR2.x && Math.abs(one.y - spot.y) < NEAR2.y).sort((a, b) => Math.abs(a.x - spot.x) - Math.abs(b.x - spot.x))[0];
      if (friend && meet(guest, friend, guests, floor2, pickPair(roll2, floor2.isWild, floor2.season), spot))
        return;
    }
    Object.assign(guest, spot, { at, path: guest.duty === null ? pathFrom(floor2, spot, freeStop(floor2, others, roll2, at.lane)) : clearOf(floor2, spot, [at]), pause: DAZE });
  }
  function getUp(guest, guests, floor2, roll2) {
    const out = pointAt(floor2, guest.seat.out);
    const goal = freeStop(floor2, guests.filter((one) => one !== guest), roll2, out.lane);
    Object.assign(guest, { seat: null, isSitting: false, path: [out, ...pathFrom(floor2, guest.seat.out, goal)] });
  }
  function settleGuest(guest, floor2) {
    if (guest.seat !== null)
      return;
    const at = guest.path.at(-1) ?? guest.at;
    Object.assign(guest, { at, x: at.x, y: heightOf2(floor2, at.lane) + at.dy, path: [], pause: 0, isSitting: at.dy === SEAT });
  }
  function stroll(guests, floor2, seconds, roll2 = Math.random) {
    const wanted = floor2.rows.length === 0 ? 0 : crowdFor(floor2);
    const isFirst = guests.length === 0;
    const all = [...guests];
    const staying = () => all.filter((one) => !one.isLeaving && one.part === null);
    if (isFirst)
      while (all.length < wanted)
        all.push(newGuest(floor2, all, freeStop(floor2, all, roll2), roll2));
    else if (staying().length < wanted && roll2() < seconds)
      all.push(Object.assign(newGuest(floor2, all, wayOut(floor2, roll2), roll2), { rest: 0 }));
    enlist(all, floor2);
    const last = lounge(floor2) + 1;
    let spare = staying().length - wanted;
    for (const guest of all) {
      const isLost = [guest.at, ...guest.path].some((one) => one.lane > last && !fairLane(floor2, one.lane) || one.dy === SEAT && one.lane !== lounge(floor2));
      if (isLost)
        Object.assign(guest, { at: { ...guest.at, lane: Math.min(guest.at.lane, last), dy: 0 }, path: [], isSitting: false, chat: null });
      guest.stay -= seconds;
      if (guest.chat !== null && !all.some((one) => one.id === guest.chat && one.chat === guest.id))
        Object.assign(guest, { chat: null, wish: null });
      if (guest.seat !== null) {
        const { rest } = guest;
        if (guest.act !== null)
          act(guest, all, floor2, seconds, roll2);
        guest.rest = rest;
        const seat2 = floor2.seats.find((one) => one.id === guest.seat.id);
        guest.rest -= seconds;
        if (seat2 === undefined || guest.rest <= 0)
          getUp(guest, all, floor2, roll2);
        else
          Object.assign(guest, { seat: seat2, x: seat2.x, y: seat2.y, at: pointAt(floor2, seat2) });
        continue;
      }
      if (guest.pause > 0) {
        guest.pause -= seconds;
        continue;
      }
      if (guest.part !== null) {
        if (guest.act !== null) {
          act(guest, all, floor2, seconds, roll2);
          continue;
        }
        walk2(guest, floor2, seconds, PARTS);
        continue;
      }
      if (guest.act !== null) {
        act(guest, all, floor2, seconds, roll2);
        continue;
      }
      if (guest.duty !== null) {
        if (guest.path.length > 0) {
          walk2(guest, floor2, seconds, HURRY);
          continue;
        }
        const goal = serve(guest, all, floor2);
        const isThere = goal.lane === guest.at.lane && Math.abs(goal.x - guest.x) < 1 && Math.abs(heightOf2(floor2, goal.lane) + goal.dy - guest.y) < 1;
        if (isThere)
          continue;
        const isBetween = Math.abs(heightOf2(floor2, guest.at.lane) - guest.y) > 14;
        guest.path = clearOf(floor2, guest, [...isBetween ? [{ lane: guest.at.lane, x: guest.x, dy: 0 }] : [], ...lanesFrom(floor2, guest.at, goal)], guest.at.dy === SEAT);
        continue;
      }
      if (!guest.isLeaving && guest.path.length === 0 && guest.wish === null && guest.chat === null && (guest.stay < 0 || spare > 0)) {
        spare -= 1;
        Object.assign(guest, { isLeaving: true, isSitting: false, path: routeOf(floor2, guest.at, wayOut(floor2, roll2)) });
      }
      if (guest.path.length > 0) {
        guest.isSitting = false;
        walk2(guest, floor2, seconds);
        if (guest.path.length === 0) {
          guest.rest = (guest.at.dy === SEAT ? 9 : 2.5) + roll2() * 7;
          guest.isSitting = guest.at.dy === SEAT;
          begin(guest, all, floor2, roll2);
        }
        continue;
      }
      const y = heightOf2(floor2, guest.at.lane) + guest.at.dy;
      if (Math.abs(y - guest.y) > 2) {
        guest.path = [guest.at];
        continue;
      }
      guest.y = y;
      if (isInTheWay(floor2, guest.at))
        guest.rest = 0;
      const friend = all.find((one) => one.id === guest.chat);
      if (friend !== undefined && friend.path.length > 0)
        guest.rest = Math.max(guest.rest, 3);
      if (friend !== undefined)
        guest.isFacingLeft = friend.x < guest.x;
      if (guest.wish !== null)
        begin(guest, all, floor2, roll2);
      if (guest.act !== null)
        continue;
      guest.rest -= seconds;
      if (guest.rest <= 0)
        decide(guest, all, floor2, roll2);
    }
    return all.filter((one) => !(one.isLeaving && one.path.length === 0 && one.pause < Infinity));
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/cat.ts
  var newCat = () => ({ x: 60, y: STRIP, path: [], pause: 2, isFacingLeft: false, joy: 0, puzzled: 0, isHunting: false, looksAt: 0, bed: null, isInBed: false });
  var PACE = { stroll: 26, home: 80, hunt: 96 };
  var CATCH = 5;
  var LOOK2 = 0.25;
  var NAP = 0.3;
  var homeOf = (floor2, x) => ({ x: Math.max(floor2.from + 8, Math.min(floor2.to - 8, x)), y: STRIP });
  function getUp2(cat2) {
    if (cat2.isInBed)
      Object.assign(cat2, { x: cat2.bed.x, y: cat2.bed.y });
    Object.assign(cat2, { bed: null, isInBed: false });
  }
  function live(cat2, floor2, seconds, seen, prey, beds, roll2 = Math.random) {
    if (cat2.pause === Infinity)
      return void Object.assign(cat2, { bed: null, isInBed: false });
    cat2.joy = Math.max(0, cat2.joy - seconds);
    if (prey !== null)
      return hunt(cat2, floor2, seconds, prey);
    if (cat2.isHunting)
      Object.assign(cat2, { isHunting: false, puzzled: 2.2, path: [], pause: 2.2 });
    cat2.puzzled = Math.max(0, cat2.puzzled - seconds);
    if (cat2.joy > 0)
      return;
    if (cat2.isInBed && !beds.some((one) => Math.hypot(one.x - cat2.bed.x, one.y - cat2.bed.y) < 1))
      cat2.pause = 0.01;
    if (cat2.pause > 0) {
      cat2.pause -= seconds;
      if (cat2.pause > 0)
        return;
      getUp2(cat2);
      if (cat2.path.length > 0)
        return;
      if (cat2.y !== STRIP)
        return void (cat2.path = wayTo2(floor2, cat2, homeOf(floor2, cat2.x)));
      if (cat2.x < seen.from - 20 || cat2.x > seen.to + 20)
        cat2.x = seen.from - 16;
      cat2.bed = roll2() < NAP ? beds[Math.floor(roll2() * beds.length)] ?? null : null;
      cat2.path = cat2.bed !== null ? wayTo2(floor2, cat2, cat2.bed) : [{ x: seen.from + roll2() * (seen.to - seen.from), y: STRIP }];
      return;
    }
    advance(cat2, cat2.path, (cat2.y === STRIP ? PACE.stroll : PACE.home) * seconds);
    if (cat2.path.length > 0)
      return;
    if (cat2.bed !== null)
      Object.assign(cat2, cat2.bed.on, { isInBed: true });
    cat2.pause = cat2.isInBed ? 18 + roll2() * 20 : 3 + roll2() * 9;
  }
  function hunt(cat2, floor2, seconds, prey) {
    getUp2(cat2);
    Object.assign(cat2, { isHunting: true, pause: 0, puzzled: 0 });
    cat2.looksAt -= seconds;
    if (Math.hypot(prey.x - cat2.x, prey.y - cat2.y) < CATCH)
      return void (cat2.path = []);
    const goal = cat2.path.at(-1);
    if (goal === undefined || cat2.looksAt <= 0 && Math.hypot(goal.x - prey.x, goal.y - prey.y) > CATCH) {
      cat2.looksAt = LOOK2;
      cat2.path = wayTo2(floor2, cat2, prey);
    }
    advance(cat2, cat2.path, PACE.hunt * seconds);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/events.ts
  var LASTS2 = { pizza: 60, mouse: 12, boss: 70, blackout: 7, ufo: 11, conga: 26 };
  var EATERS = 6;
  var FEAR = 62;
  var CONGA = { most: 7, apart: 13, gather: 7, pace: 30 };
  var oneOf3 = (roll2, list) => list[Math.floor(roll2() * list.length)];
  var lounge2 = (floor2) => floor2.rows.length;
  var isFree2 = (one) => one.duty === null && one.part === null && one.seat === null && !one.isLeaving && one.pause <= 0 && one.act?.what !== "dizzy";
  var free = (one) => void Object.assign(one, { act: null, wish: null, chat: null, isSitting: false });
  var possible = (floor2) => ["pizza", "mouse", "boss", "blackout", "conga", "ufo"].filter((kind) => floor2.rows.length > 0 && (kind !== "ufo" || floor2.isNight) && (kind !== "conga" || floor2.crowd > 0));
  var BOX = { low: 11, half: 15 };
  var isBare = (floor2, x) => {
    const y = heightOf2(floor2, lounge2(floor2)) + BOX.low;
    return x > floor2.from + 24 && x < floor2.to - 24 && [-BOX.half, 0, BOX.half].every((dx) => [0, 8].every((dy) => !isBlocked(floor2.solids, { x: x + dx, y: y + dy })));
  };
  function startEvent(kind, guests, floor2, roll2 = Math.random) {
    const event = { kind, age: 0, lasts: LASTS2[kind], lead: null, stops: [], box: null, mouse: null, line: [], way: 1 };
    if (kind === "pizza" || kind === "boss") {
      const actor = castGuest(kind === "pizza" ? "courier" : "boss", floor2, EXIT);
      guests.push(actor);
      event.lead = actor.id;
      const bare = [...Array(Math.floor((floor2.to - floor2.from) / 8)).keys()].map((i) => floor2.from + i * 8).filter((x) => isBare(floor2, x));
      const middle = bare.length > 0 ? oneOf3(roll2, bare) : (floor2.from + floor2.to) / 2;
      event.stops = kind === "pizza" ? [{ lane: lounge2(floor2), x: middle, dy: 0 }] : [...floor2.rows.map((_, i) => i), lounge2(floor2)].flatMap((lane, i) => {
        const ends = [floor2.from + 24, floor2.to - 24];
        return (i % 2 === 0 ? ends : ends.reverse()).map((x) => ({ lane, x, dy: 0 }));
      });
    }
    if (kind === "mouse") {
      const isLeft = roll2() < 0.5;
      const y = heightOf2(floor2, oneOf3(roll2, [...floor2.rows.map((_, i) => i), lounge2(floor2)])) + 1;
      const [from, to] = isLeft ? [floor2.from - 14, floor2.to + 14] : [floor2.to + 14, floor2.from - 14];
      event.mouse = { x: from, y, path: [{ x: to, y }], isFacingLeft: !isLeft };
    }
    if (kind === "conga") {
      const near2 = (one) => Math.abs(one.y - heightOf2(floor2, lounge2(floor2)));
      const line = guests.filter(isFree2).sort((a, b) => near2(a) - near2(b)).slice(0, CONGA.most);
      event.line = line.map((one) => one.id);
      line.forEach((one, i) => {
        free(one);
        one.path = routeTo(floor2, one, [{ lane: lounge2(floor2), x: Math.min(floor2.to - 8, floor2.from + 12 + (line.length - 1 - i) * CONGA.apart), dy: 0 }]);
        one.wish = { act: soloAct("feel", event.lasts, { emote: i === 0 ? "music" : null }) };
      });
    }
    return event;
  }
  function tour(event, lead, floor2) {
    if (lead.pause > 0 || lead.act !== null || lead.path.length > 0)
      return false;
    const [next] = event.stops;
    if (next === undefined)
      return true;
    if (Math.hypot(lead.x - next.x, lead.y - heightOf2(floor2, next.lane) - next.dy) < 2)
      event.stops.shift();
    else
      lead.path = routeTo(floor2, lead, [next]);
    return event.stops.length === 0;
  }
  function runEvent(event, guests, floor2, seconds, roll2 = Math.random) {
    event.age += seconds;
    const lead = guests.find((one) => one.id === event.lead);
    if (event.kind === "pizza")
      deliver(event, lead, guests, floor2, roll2);
    if (event.kind === "boss")
      inspect(event, lead, guests, floor2);
    if (event.kind === "conga")
      march(event, guests, floor2, seconds);
    if (event.mouse !== null)
      advance(event.mouse, event.mouse.path, 74 * seconds);
    const isOver = event.age > event.lasts || event.kind === "mouse" && event.mouse.path.length === 0 || event.kind === "boss" && lead === undefined;
    if (isOver) {
      if (lead)
        leave2(lead, floor2);
      for (const one of guests.filter((guest) => event.line.includes(guest.id)))
        free(one);
    }
    return !isOver;
  }
  function leave2(one, floor2) {
    if (one.isLeaving)
      return;
    one.isLeaving = true;
    one.path = routeTo(floor2, one, [EXIT]);
  }
  function deliver(event, courier, guests, floor2, roll2) {
    if (event.box === null) {
      if (courier === undefined || !tour(event, courier, floor2))
        return;
      event.box = { x: courier.x, y: courier.y + BOX.low, isOpen: false };
      event.lasts = event.age + 24;
      const { x } = courier;
      const near2 = (one) => Math.hypot(one.x - x, one.y - courier.y);
      const eaters = guests.filter(isFree2).sort((a, b) => near2(a) - near2(b)).slice(0, EATERS);
      eaters.forEach((one, i) => {
        free(one);
        const side2 = (i % 2 === 0 ? 1 : -1) * (9 + Math.floor(i / 2) * 14);
        one.path = routeTo(floor2, one, [{ lane: lounge2(floor2), x: Math.max(floor2.from + 8, Math.min(floor2.to - 8, x + side2)), dy: i % 3 === 0 ? 0 : -2 }]);
        one.wish = { act: soloAct("eat", 8 + roll2() * 5, { emote: "pizza", held: "slice" }) };
      });
      leave2(courier, floor2);
      return;
    }
    event.box.isOpen = guests.some((one) => one.act?.what === "eat");
  }
  function inspect(event, boss, guests, floor2) {
    if (boss === undefined)
      return;
    if (!boss.isLeaving && tour(event, boss, floor2))
      leave2(boss, floor2);
    for (const one of guests) {
      if (!isFree2(one) || one.isSitting || isBlocked(floor2.solids, one) || Math.hypot(one.x - boss.x, one.y - boss.y) > FEAR)
        continue;
      if (one.act?.what === "busy" && one.act.age < one.act.lasts - 0.5)
        continue;
      free(one);
      Object.assign(one, { at: pointAt(floor2, one), path: [], act: soloAct("busy", 2.5, { emote: one.x % 2 < 1 ? "sweat" : "book" }), isFacingLeft: boss.x < one.x });
    }
  }
  function march(event, guests, floor2, seconds) {
    if (event.age < CONGA.gather)
      return;
    const line = event.line.flatMap((id) => guests.filter((one) => one.id === id && one.act?.what === "feel"));
    const [first] = line;
    if (first === undefined)
      return;
    const next = first.x + event.way * CONGA.pace * seconds;
    if (next < floor2.from + 10 || next > floor2.to - 10)
      event.way = event.way === 1 ? -1 : 1;
    line.forEach((one, i) => {
      const goal = i === 0 ? next : line[i - 1].x - Math.sign(line[i - 1].x - one.x || event.way) * CONGA.apart;
      const x = i === 0 ? Math.max(floor2.from + 10, Math.min(floor2.to - 10, goal)) : one.x + Math.max(-CONGA.pace * 1.6 * seconds, Math.min(CONGA.pace * 1.6 * seconds, goal - one.x));
      if (Math.abs(x - one.x) > 0.01)
        one.isFacingLeft = x < one.x;
      Object.assign(one, { x, at: { lane: lounge2(floor2), x, dy: 0 } });
    });
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/wares.ts
  var NIGHT3 = "#2a2440";
  var PLUM2 = tone("#544c69", 0.85);
  var CREAM4 = tone("#efe4cd", 0.7);
  var SAGE = tone("#93a98c", 0.8);
  var TEAL2 = tone("#6f9a9c", 0.9);
  var BLUE = tone("#6f93a8");
  var ROSE2 = tone("#c08088", 0.9);
  var CLOTH2 = tone("#5f977a", 0.7);
  var SWEETS2 = ["#c4695c", "#dcb35c", "#6f9db0", "#86a873", "#a981a3", "#e6d9bd"].map((color) => tone(color, 0.8));
  var turned2 = (cx, y, halves, c, dark = 4) => (pix) => {
    for (const [j, half] of halves.entries())
      pix.rect(cx - half, y + j, half * 2, 1, c.base).rect(cx - half, y + j, Math.min(half, 3), 1, c.light).rect(cx + half - Math.min(half, dark), y + j, Math.min(half, dark), 1, c.shade);
  };
  var rowsOf2 = (n, half) => Array.from({ length: n }, (_, j) => Math.round(half(j)));
  var inlay = (pix, art) => pix.over(0, 0, pix.w, pix.h, (color, x, y) => art.get(x, y) ?? color);
  var sweet = (pix, x, y, c) => pix.box(x, y, 5, 5, c.base, 1).rect(x + 1, y + 4, 3, 1, c.shade).rect(x + 4, y + 1, 1, 3, c.shade).rect(x + 1, y + 1, 2, 2, c.light).set(x + 1, y + 1, c.glint);
  var twinkle = (all, x, y, r) => all.rect(x - r, y, 2 * r + 1, 1, "#ffe9a8").rect(x, y - r, 1, 2 * r + 1, "#ffe9a8").rect(x - 1, y - 1, 3, 3, "#fff6d6").set(x, y, "#ffffff");
  var lowStool = (pix) => {
    bar(pix, 6, 42, 4, 51, 3, WOOD);
    bar(pix, 17, 42, 19, 51, 3, tone(WOOD.shade));
    pix.rect(6, 46, 12, 1, WOOD.base);
  };
  var stoolTop = (pix) => pix.box(1, 38, 22, 5, WOOD.light, 1).rect(2, 38, 20, 1, WOOD.glint).rect(1, 41, 22, 1, WOOD.shade).rect(2, 42, 20, 1, WOOD.deep);
  var lavaGlass = (beat2) => (pix) => {
    const blob = { deep: "#cf7a72", shade: "#dc8a6c", base: "#eaa06e", light: "#f4bd86", glint: "#fbdcae" };
    for (const [j, w] of [4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5].entries())
      pix.rect(12 - w, 7 + j, w * 2, 1, j < 5 ? "#6a5890" : j < 11 ? "#7d639a" : j < 16 ? "#93709f" : "#ad7f9e");
    const art = new Pix(24, 52);
    art.oval(12, 28, 7, 3.5, blob.light);
    for (const [x, y, rx, ry] of beat2 ? [[12.5, 9.5, 2, 2], [11, 16.5, 3.5, 4], [15.5, 22, 1.5, 1.5]] : [[11.5, 11.5, 2.5, 2.5], [13, 20, 4, 3.5], [8.5, 17, 1.5, 1.5]])
      ball(art, x, y, rx, ry, blob);
    inlay(pix, art).rect(8, 12, 1, 5, "#e4d3e6").rect(7, 17, 1, 5, "#e4d3e6").rect(16, 12, 1, 3, "#a98bb4");
  };
  var PLUSH = tone("#a6b59a", 0.8);
  var post = (x, y, h) => (pix) => {
    pix.rect(x, y, 8, h, STRAW.base).rect(x, y, 2, h, STRAW.light).rect(x + 5, y, 3, h, STRAW.shade);
    for (let j = y + 2;j < y + h; j += 3)
      pix.rect(x, j, 8, 1, STRAW.shade).rect(x + 5, j, 3, 1, STRAW.deep);
  };
  var pad = (x, y, w) => (pix) => pix.box(x, y, w, 8, PLUSH.light, 2).rect(x + 2, y, w - 4, 1, PLUSH.glint).rect(x, y + 5, w, 2, PLUSH.base).rect(x + 1, y + 7, w - 2, 1, PLUSH.shade).rect(x + w - 3, y + 3, 3, 4, PLUSH.shade);
  var catHouse = (pix) => {
    slab(pix, 5, 48, 28, 25, PLUSH, 1);
    for (const [x, y] of [[8, 58], [7, 65], [29, 55], [29, 63], [18, 53]])
      pix.rect(x, y, 2, 1, PLUSH.light);
    pix.rect(5, 49, 28, 2, PLUSH.deep).box(11, 56, 16, 17, NIGHT3, 3).rect(11, 53, 4, 5, NIGHT3).rect(23, 53, 4, 5, NIGHT3).rect(11, 53, 1, 1, PLUSH.base).rect(14, 53, 1, 1, PLUSH.base).rect(23, 53, 1, 1, PLUSH.base).rect(26, 53, 1, 1, PLUSH.shade).rect(13, 69, 12, 4, "#4a3f5c");
  };
  var pompon = (x) => (pix, all) => {
    all.line(20, 12, x, 23, WALNUT.deep);
    ball(pix, x + 0.5, 26, 3, 3, ROSE2);
  };
  var FISH = ["t..lll...", "tt.bbbbb.", ".tbbwbbkb", ".tbbwbbbb", "tt.sswss.", "t..ss...."];
  var swimmer = (pix, x, y, c, isLeft = false) => pix.rows(x, y, isLeft ? FISH.map((row) => [...row].reverse().join("")) : FISH, { t: c.shade, l: c.light, b: c.base, s: c.shade, w: "#f4ead2", k: NIGHT3 });
  var weed = (pix, x, top, c, turn) => {
    for (let y = top;y < 35; y += 1) {
      const at = x + Math.round(1.4 * Math.sin(y / 2.6 + turn));
      pix.rect(at, y, 2, 1, c.base).set(at, y, c.light);
    }
  };
  var cupboard = (pix) => {
    for (const x of [6, 60])
      pix.rect(x, 60, 6, 4, DARK.deep);
    pix.rect(4, 44, 64, 17, WOOD.base).rect(4, 44, 2, 17, WOOD.light).rect(64, 44, 4, 17, WOOD.shade).rect(4, 60, 64, 1, WOOD.deep);
    for (const x of [8, 37])
      pix.rect(x, 47, 26, 11, WOOD.shade).rect(x, 47, 26, 1, WOOD.deep).rect(x, 47, 1, 11, WOOD.deep).rect(x + 1, 57, 25, 1, WOOD.light).rect(x + 25, 48, 1, 10, WOOD.light).rect(x === 8 ? 30 : 39, 51, 2, 3, BRASS.light);
    pix.rect(2, 39, 68, 5, WOOD.light).rect(2, 39, 68, 1, WOOD.glint).rect(2, 43, 68, 1, WOOD.shade);
  };
  var tank = (beat2) => (pix) => {
    slab(pix, 5, 3, 62, 38, PLUM2, 1).rect(8, 5, 20, 1, PLUM2.glint);
    for (const [y, h, color] of [[9, 2, "#c5e0dd"], [11, 6, "#97c3cb"], [17, 8, "#83b2bf"], [25, 12, "#729fb0"]])
      pix.rect(7, y, 58, h, color);
    pix.oval(50, 34, 8, 9, (dx, dy, _x, y) => y > 35 ? null : dx * dx + (dy - 0.1) ** 2 < 0.22 ? "#3d4a66" : dx + dy < -0.7 ? "#a79fb4" : dx > 0.4 ? "#766e8c" : "#8f86a0");
    weed(pix, 11, 18, LEAF, beat2);
    weed(pix, 15, 23, SAGE, beat2 + 1);
    weed(pix, 60, 20, LEAF, beat2 + 2);
    weed(pix, 38, 26, SAGE, beat2);
    for (let x = 7;x < 65; x += 1) {
      const top = 33 + Math.round(Math.sin(x / 7));
      pix.rect(x, top, 1, 37 - top, "#dcc79c").set(x, top, "#ecdcb6");
    }
    for (const [x, y, color] of [[22, 35, "#b98a78"], [31, 35, "#b7a57c"], [44, 35, "#f4ead2"], [58, 35, "#b98a78"]])
      pix.rect(x, y, 2, 1, color);
    swimmer(pix, 20 + beat2, 13, tone("#dd8f52"));
    swimmer(pix, 44 - beat2, 18, tone("#d9b75c"), true);
    swimmer(pix, 25 - beat2, 24, ROSE2, true);
    for (const [x, y] of beat2 ? [[54, 11], [55, 16], [54, 21]] : [[55, 13], [54, 18], [55, 23]])
      pix.rect(x, y, 2, 2, "#e3f1f1");
    pix.rect(7, 9, 1, 27, "#d6eae9").line(9, 20, 17, 12, "#b5d6d9").line(10, 21, 17, 14, "#b5d6d9");
  };
  var globe3 = (pix) => {
    pix.oval(18, 19, 14, 14, "#dbe6e2");
    const art = new Pix(36, 64);
    for (let row = 0;row < 6; row += 1)
      for (let i = 0;i < 7; i += 1)
        sweet(art, 2 + i * 5 + row % 2 * 2, 13 + row * 4, SWEETS2[Math.floor(speck(i, row, 4) * 6)]);
    inlay(pix, art).rect(8, 11, 2, 7, "#ffffff").rect(10, 9, 2, 2, "#ffffff").rect(27, 22, 1, 4, "#f4f8f4");
  };
  var gumBody = (pix) => {
    turned2(18, 33, rowsOf2(15, (j) => 9 + j * 0.2), RED2)(pix, pix);
    pix.rect(9, 33, 18, 1, RED2.glint).rect(6, 46, 24, 2, RED2.deep).box(12, 36, 11, 9, METAL.light, 1).rect(13, 44, 9, 1, METAL.shade).rect(16, 37, 3, 5, METAL.deep).rect(14, 39, 7, 1, METAL.deep);
  };
  var bagStand = (pix) => {
    bar(pix, 6, 3, 6, 84, 4, PLUM2);
    pix.rect(4, 2, 24, 4, PLUM2.base).rect(4, 2, 24, 1, PLUM2.glint).rect(4, 5, 24, 1, PLUM2.shade);
    bar(pix, 8, 17, 18, 6, 3, PLUM2);
  };
  var bagFoot = (pix) => pix.box(2, 80, 36, 8, PLUM2.light, 2).rect(4, 80, 32, 1, PLUM2.glint).rect(2, 86, 36, 4, PLUM2.base).rect(3, 90, 34, 2, PLUM2.shade).oval(24, 83, 9, 2.5, PLUM2.base);
  var punchBag = (beat2) => (pix, all) => {
    const [side2, tape] = [beat2 ? 1 : -1, tone("#e6d9bd", 0.8)];
    const shift = (y) => Math.round(side2 * (y - 6) / 50);
    for (const x of [-7, 0, 6])
      all.line(24, 9, 24 + x + shift(20), 20, METAL.shade);
    all.rect(22, 6, 4, 3, METAL.base).rect(22, 6, 4, 1, METAL.glint);
    for (let y = 20;y < 73; y += 1) {
      const half = 9 - (y === 20 || y === 72 ? 2 : y === 21 || y === 71 ? 1 : 0);
      const c = y < 25 ? PLUM2 : y > 39 && y < 47 ? tape : RED2;
      const x = 24 + shift(y);
      pix.rect(x - half, y, half * 2, 1, c.base).rect(x - half, y, 3, 1, c.light).rect(x + half - 5, y, 5, 1, c.shade);
      if (y === 25 || y === 39 || y === 47 || y === 67)
        pix.rect(x - half, y, half * 2, 1, c.deep);
      if (y > 27 && y < 38)
        pix.set(x - 5, y, RED2.glint);
    }
  };
  var LAMPS = [["#f0c06a", "#fbe3ae"], ["#d9806c", "#f3b6a4"], ["#7fb8b4", "#c3e2dc"]];
  var jukebox = (beat2) => (pix) => {
    for (let y = 1;y < 71; y += 1)
      for (let x = 3;x < 49; x += 1) {
        const [dx, dy] = [x + 0.5 - 26, Math.min(0, y + 0.5 - 24)];
        const far = Math.hypot(dx, dy), deep = 23 - far;
        if (deep < 0)
          continue;
        const lamp2 = LAMPS[(Math.floor(y < 24 ? Math.atan2(-dy, Math.abs(dx)) / Math.PI * 6 : (24 - y) / 9) + 30 + beat2) % 3];
        pix.set(x, y, deep < 3 ? dx + dy < -12 ? WALNUT.light : dx > 12 ? WALNUT.shade : WALNUT.base : deep < 4 || deep >= 9 && deep < 10 ? WALNUT.deep : deep < 9 ? deep > 5 && deep < 7 ? lamp2[1] : lamp2[0] : NIGHT3);
      }
  };
  var records = (_pix, all) => {
    all.oval(26, 23, 9, 9, (dx, dy) => {
      const d = Math.hypot(dx, dy);
      return d < 0.2 ? PAPER.base : d < 0.42 ? RED2.base : Math.abs(dx - dy) < 0.24 ? "#6d6486" : "#453d5c";
    });
    all.line(36, 15, 33, 23, METAL.light).rect(35, 13, 3, 3, METAL.glint);
  };
  var tuneBoard = (pix) => {
    pix.rect(13, 34, 26, 5, CREAM4.base).rect(13, 34, 26, 1, CREAM4.glint).rect(13, 39, 26, 5, CREAM4.shade);
    for (const [i, x] of [15, 21, 27, 33].entries())
      pix.rect(x, 35, 4, 3, PAPER.glint).rect(x, 35, 4, 1, i % 2 ? BLUE.base : RED2.base);
    for (let x = 15;x < 37; x += 3)
      pix.rect(x, 41, 2, 2, x % 2 ? RED2.base : BRASS.base);
  };
  var grille = (pix) => {
    pix.rect(14, 46, 24, 20, RED2.deep);
    for (let x = 15;x < 38; x += 4)
      pix.rect(x, 46, 2, 20, GOLD2.base).rect(x, 46, 1, 20, GOLD2.light);
    for (const y of [51, 60])
      pix.rect(14, y, 24, 1, GOLD2.shade);
  };
  var plinth = (x, y, w, h, c) => (pix) => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y, 2, h, c.light).rect(x + w - 4, y + 1, 4, h - 1, c.shade).rect(x, y + h - 1, w, 1, c.deep);
  var BEAR = [".ll.....bs.", "lbbllllbbbs", ".lbbbbbbbs.", "lbbbbbbbbbs", "lbkbbbbbkbs", "lbbbwwwbbbs", "lbbwwkwwbbs", ".bbbwwwbbs.", "..sssssss.."];
  var HARE = [".lb...bb.", ".lp...ps.", ".lp...ps.", ".lb...bs.", ".llbbbbs.", "lbbbbbbbs", "lbkbbbkbs", "lbbbkbbbs", ".bbbbbbs.", "..sssss.."];
  var FROG = [".lll..bbb..", "lwkb..wkbs.", "lbbbbbbbbbs", "lbbbbbbbbbs", "lbkbbbbbkbs", ".bbkkkkkbs.", "..sssssss.."];
  var CHICK = ["...ll....", ".llbbbb..", "lbbbbbbs.", "lbkbbkbs.", "lbboobbbs", "bbbbbbbbs", ".bbbbbbs.", "..sssss.."];
  var plush = (x, y, rows, color) => (pix) => {
    const c = tone(color, 0.8);
    pix.rows(x, y, rows, { l: c.light, b: c.base, s: c.shade, k: "#3a2a3f", w: "#f4ead2", p: ROSE2.light, o: "#d98a4f" });
  };
  var clawBox = (pix) => {
    slab(pix, 4, 12, 48, 80, TEAL2, 0).rect(4, 89, 48, 3, TEAL2.deep);
    pix.rect(8, 16, 40, 42, NIGHT3).rect(9, 17, 38, 41, "#a9bccb").rect(9, 17, 38, 8, "#bccbd5").rect(9, 45, 38, 13, "#8fa3b5").rect(9, 18, 38, 2, METAL.shade).rect(9, 18, 38, 1, METAL.glint);
  };
  var claw = (beat2) => (pix, all) => {
    const y = 28 + beat2 * 4;
    all.rect(29, 21, 2, y - 21, METAL.deep);
    pix.rect(26, 18, 8, 4, PLUM2.base).rect(26, 18, 8, 1, PLUM2.glint);
    pix.rect(27, y - 2, 6, 3, METAL.base).rect(27, y - 2, 6, 1, METAL.glint);
    for (const s of [-1, 1])
      all.line(29.5 + s * 2, y + 1, 29.5 + s * (beat2 ? 5 : 4), y + 4, METAL.deep).line(29.5 + s * (beat2 ? 5 : 4), y + 4, 29.5 + s * (beat2 ? 3 : 2), y + 7, METAL.deep);
    all.rect(29, y + 1, 2, 5, METAL.shade);
  };
  var clawSign = (beat2) => (pix) => {
    const c = tone("#e3c078", 0.8);
    pix.box(2, 1, 52, 13, c.base, 1).rect(3, 1, 50, 1, c.glint).rect(3, 12, 50, 2, c.shade);
    pix.rows(20, 5, ["kkk.k...kkk.k.k", "k...k...k.k.k.k", "k...k...kkk.kkk", "k...k...k.k.kkk", "kkk.kkk.k.k.k.k"], { k: "#7a4a4c" });
    for (const [i, x] of [6, 10, 14, 39, 43, 47].entries())
      pix.rect(x, 6, 2, 3, (i + beat2) % 2 ? "#fff3c8" : "#c98a6a");
  };
  var clawPanel = (pix) => {
    pix.rect(1, 58, 54, 5, TEAL2.light).rect(1, 58, 54, 1, TEAL2.glint).rect(1, 63, 54, 3, TEAL2.shade);
    pix.rect(4, 61, 6, 1, TEAL2.deep).rect(6, 57, 2, 5, METAL.light).box(4, 53, 6, 5, RED2.base, 1).rect(5, 57, 4, 1, RED2.shade).rect(5, 54, 2, 1, RED2.glint);
    for (const [x, c] of [[30, BRASS], [38, ROSE2]])
      pix.rect(x, 60, 5, 2, c.base).rect(x, 60, 5, 1, c.glint);
  };
  var chute = (_pix, all) => {
    all.rect(9, 70, 19, 14, TEAL2.deep).rect(10, 71, 17, 12, NIGHT3).rect(10, 76, 17, 7, "#55708a").rect(10, 76, 17, 1, "#86a3b5").rect(28, 71, 1, 13, TEAL2.light).rect(10, 84, 19, 1, TEAL2.light);
    all.rect(35, 70, 11, 9, TEAL2.deep).rect(36, 71, 9, 7, METAL.base).rect(36, 71, 9, 1, METAL.glint).rect(40, 73, 1, 4, NIGHT3);
    all.rows(37, 81, [".a.a.", "aaaaa", "aaaaa", ".aaa.", "..a.."], { a: ROSE2.light });
  };
  var awning2 = (pix) => {
    for (let y = 2;y < 18; y += 1) {
      const half = Math.min(26, 19 + (y - 2) * 0.7);
      for (let x = Math.ceil(28 - half);x < 28 + half; x += 1) {
        const at = Math.min(8.99, (x + 0.5 - 28 + half) / (2 * half) * 9);
        const [part, c] = [at - Math.floor(at), Math.floor(at) % 2 ? CREAM4 : RED2];
        if (y > 15 && (part < 0.17 * (y - 15) || part > 1 - 0.17 * (y - 15)))
          continue;
        pix.set(x, y, y === 2 ? c.glint : y === 12 ? c.deep : y > 12 ? part > 0.7 ? c.deep : c.shade : part < 0.25 ? c.light : part > 0.8 ? c.shade : c.base);
      }
    }
  };
  var popBox = (pix) => {
    pix.rect(8, 14, 40, 34, "#ecd9a8").rect(11, 14, 34, 10, "#f4e6bf").rect(11, 32, 34, 16, "#dcc288");
    for (const x of [7, 46])
      pix.rect(x, 14, 3, 34, BRASS.base).rect(x, 14, 1, 34, BRASS.glint);
  };
  var KERNEL = [".gg.", "ggbb", "gbbs", ".bs."];
  var kernel = (pix, x, y) => pix.rows(x, y, KERNEL, { g: "#fdf5dc", b: "#f0dba6", s: "#cfa968" });
  var heap = (pix) => {
    for (let x = 10;x < 46; x += 1) {
      const top = Math.round(38 - 5 * Math.sin((x - 10) / 36 * Math.PI) + speck(x >> 1, 3));
      pix.rect(x, top, 1, 48 - top, "#d6b26e");
    }
    const art = new Pix(56, 84);
    for (let i = 0;i < 90; i += 1)
      kernel(art, 8 + Math.floor(speck(i, 1) * 36), 32 + Math.floor(i / 90 * 14));
    inlay(pix, art);
  };
  var kettle = (beat2) => (pix, all) => {
    all.rect(27, 18, 2, 4, METAL.shade);
    pix.rect(20, 21, 16, 3, METAL.light).rect(20, 21, 16, 1, METAL.glint).box(21, 23, 14, 6, METAL.base, 1).rect(31, 23, 4, 5, METAL.shade);
    for (const [x, y] of beat2 ? [[15, 24], [38, 28], [14, 31]] : [[16, 27], [38, 23], [40, 31]])
      kernel(all, x, y);
  };
  var cart = (pix) => {
    slab(pix, 6, 52, 44, 17, RED2, 0).rect(8, 54, 40, 1, GOLD2.base).rect(8, 66, 40, 1, GOLD2.base).rect(8, 54, 1, 13, GOLD2.base).rect(47, 54, 1, 13, GOLD2.base);
    pix.rows(14, 56, ["ccc.ccc.ccc.ccc.ccc.ccc.c..c", "c.c.c.c.c.c.c...c.c.c.c.cc.c", "ccc.c.c.ccc.c...c.c.cc..c.cc", "c...c.c.c...c...c.c.c.c.c..c", "c...ccc.c...ccc.ccc.c.c.c..c"], { c: CREAM4.light });
  };
  var counter = (pix) => pix.rect(4, 47, 48, 3, WOOD.light).rect(4, 47, 48, 1, WOOD.glint).rect(4, 50, 48, 2, WOOD.shade);
  var cartWheel = (cx) => (pix) => pix.oval(cx, 73, 11, 11, (dx, dy, x, y) => {
    const d = Math.hypot(dx, dy);
    return d > 0.8 ? dx + dy < -0.3 ? WOOD.light : dx + dy > 0.5 ? WOOD.shade : WOOD.base : d < 0.24 ? BRASS.base : x === cx - 1 || x === cx || y === 72 || y === 73 || Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.1 ? WOOD.base : null;
  });
  var pianoBody = (pix) => {
    pix.rect(5, 17, 94, 53, PLUM2.base).rect(5, 17, 2, 53, PLUM2.light).rect(94, 17, 5, 53, PLUM2.shade);
    pix.rect(10, 20, 84, 14, PLUM2.shade).rect(10, 20, 84, 1, PLUM2.deep).rect(10, 20, 1, 14, PLUM2.deep).rect(11, 33, 83, 1, PLUM2.light).rect(93, 21, 1, 13, PLUM2.light);
    pix.rect(10, 53, 84, 12, PLUM2.shade).rect(10, 53, 84, 1, PLUM2.deep).rect(10, 53, 1, 12, PLUM2.deep).rect(11, 64, 83, 1, PLUM2.light).rect(93, 54, 1, 11, PLUM2.light).rect(5, 67, 94, 3, PLUM2.deep);
    for (const [x, y] of [[14, 30], [18, 30], [76, 30], [80, 30]])
      pix.line(x, y, x + 6, y - 6, PLUM2.base);
  };
  var pianoLid = (pix) => pix.rect(2, 13, 100, 4, PLUM2.light).rect(2, 13, 100, 1, PLUM2.glint).rect(2, 17, 100, 2, PLUM2.shade);
  var score = (pix) => {
    pix.rect(38, 18, 14, 14, PAPER.base).rect(53, 18, 14, 14, PAPER.base).rect(52, 18, 1, 14, PAPER.deep).rect(50, 18, 2, 14, PAPER.shade).rect(38, 18, 29, 1, PAPER.glint);
    for (const x of [40, 55])
      for (const y of [21, 26])
        pix.rect(x, y, 9, 1, PAPER.deep).rect(x, y + 2, 9, 1, PAPER.deep);
    for (const [x, y] of [[41, 22], [45, 21], [42, 28], [46, 27], [56, 21], [60, 22], [57, 27], [61, 26]])
      pix.rect(x, y, 2, 1, NIGHT3).set(x + 1, y - 1, NIGHT3);
  };
  var keys = (pix) => {
    pix.rect(3, 35, 98, 15, PLUM2.base).rect(3, 35, 98, 1, PLUM2.glint).rect(3, 36, 1, 13, PLUM2.light).rect(97, 36, 4, 13, PLUM2.shade).rect(10, 36, 84, 1, RED2.base);
    for (let i = 0;i < 21; i += 1) {
      const x = 10 + i * 4;
      pix.rect(x, 37, 3, 8, PAPER.base).rect(x + 3, 37, 1, 8, PAPER.deep).rect(x, 45, 4, 1, PAPER.shade);
    }
    for (let i = 0;i < 20; i += 1)
      if (![2, 6].includes(i % 7))
        pix.rect(12 + i * 4, 37, 3, 5, NIGHT3).rect(12 + i * 4, 37, 1, 4, PLUM2.light);
    pix.rect(3, 46, 98, 1, PLUM2.light).rect(3, 49, 98, 1, PLUM2.shade);
  };
  var metronome = (pix) => {
    for (const [j, half] of [2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6].entries())
      pix.rect(18 - half, 2 + j, half * 2, 1, WOOD.base).rect(18 - half, 2 + j, 1, 1, WOOD.glint).rect(17 + half, 2 + j, 1, 1, WOOD.shade);
    pix.rect(16, 5, 4, 2, DARK.deep).rect(15, 7, 6, 3, DARK.deep).rect(12, 11, 12, 2, WOOD.light).rect(12, 12, 12, 1, WOOD.shade);
  };
  var pendulum = (beat2) => (_pix, all) => all.line(beat2 ? 18 : 17, 9, beat2 ? 21 : 14, 1, PAPER.glint).rect(beat2 ? 19 : 15, 3, 2, 2, BRASS.light);
  var posy = (pix) => {
    for (const [x, y, a] of [[82, 7, -2.2], [88, 7, -0.9], [85, 6, -1.57]])
      leafAt(pix, x, y, 4, 2, a, LEAF);
    pix.rect(82, 8, 7, 6, CREAM4.base).rect(82, 8, 7, 1, CREAM4.glint).rect(82, 9, 2, 5, CREAM4.light).rect(87, 9, 2, 5, CREAM4.shade).rect(82, 11, 7, 1, BLUE.base);
  };
  var pianoStool = (pix) => {
    for (const x of [38, 62])
      pix.rect(x, 63, 4, 13, WALNUT.base).rect(x, 63, 1, 13, WALNUT.light).rect(x + 3, 63, 1, 13, WALNUT.shade);
    pix.rect(36, 61, 32, 3, WALNUT.base).rect(36, 61, 32, 1, WALNUT.light).box(35, 53, 34, 8, ROSE2.base, 2).rect(37, 53, 30, 1, ROSE2.glint).rect(36, 54, 32, 3, ROSE2.light).rect(36, 60, 32, 1, ROSE2.shade).rect(65, 55, 3, 5, ROSE2.shade);
    for (const x of [43, 52, 60])
      pix.set(x, 56, ROSE2.deep);
  };
  var poolLeg = (x) => (pix) => {
    for (const [y, w, h] of [[60, 14, 4], [64, 10, 7], [71, 12, 5]])
      pix.rect(x + (14 - w) / 2, y, w, h, DARK.base).rect(x + (14 - w) / 2, y, 2, h, DARK.light).rect(x + (14 - w) / 2 + w - 4, y, 4, h, DARK.shade).rect(x + (14 - w) / 2, y, w, 1, DARK.light);
  };
  var POCKETS = [[10, 9], [74, 7], [138, 9], [10, 42], [74, 44], [138, 42]];
  var poolTop = (pix) => {
    pix.rect(4, 49, 140, 12, DARK.base).rect(4, 49, 2, 12, DARK.light).rect(138, 49, 6, 12, DARK.shade).rect(4, 49, 140, 1, DARK.deep).rect(4, 60, 140, 1, DARK.deep).rect(10, 52, 60, 6, DARK.shade).rect(78, 52, 60, 6, DARK.shade).rect(10, 57, 60, 1, DARK.light).rect(78, 57, 60, 1, DARK.light);
    pix.box(2, 2, 144, 47, WOOD.base, 3).rect(5, 2, 138, 1, WOOD.glint).rect(2, 5, 1, 40, WOOD.light).rect(4, 47, 140, 1, WOOD.light).rect(4, 48, 140, 1, WOOD.shade);
    pix.rect(8, 7, 132, 37, CLOTH2.deep).rect(10, 9, 128, 33, CLOTH2.base).rect(10, 9, 128, 3, CLOTH2.shade).rect(10, 41, 128, 1, CLOTH2.light).rect(10, 9, 2, 33, CLOTH2.shade);
    for (let y = 13;y < 41; y += 2)
      for (let x = 13 + y % 4;x < 138; x += 4)
        if (speck(x, y, 2) > 0.5)
          pix.set(x, y, between(CLOTH2.base, CLOTH2.light));
    for (const [x, y] of POCKETS)
      pix.oval(x, y + 0.5, 5, 4.5, DARK.deep).oval(x, y + 1, 4, 3.5, NIGHT3);
    for (const x of [26, 42, 58, 90, 106, 122])
      pix.rect(x - 1, 4, 2, 1, CREAM4.light).rect(x - 1, 45, 2, 1, CREAM4.light);
  };
  var poolBalls = (_pix, all) => {
    for (const [i, [x, y]] of [[92, 16], [101, 22], [96, 28], [108, 15], [113, 27], [84, 23], [120, 21], [103, 33], [56, 15]].entries())
      sweet(all.rect(x + 1, y + 5, 5, 1, CLOTH2.deep).rect(x + 5, y + 2, 1, 3, CLOTH2.deep), x, y, i === 7 ? tone("#3d3a50") : SWEETS2[i % 5]);
    sweet(all.rect(51, 32, 5, 1, CLOTH2.deep), 50, 27, tone("#f4ead2", 0.7));
    for (let i = 0;i < 34; i += 1) {
      const [x, y, c] = [15 + i, 37 - Math.floor(i / 4), i < 12 ? WALNUT : STRAW];
      all.rect(x, y, 1, 1, c.light).rect(x, y + 1, 1, 1, c.shade).rect(x, y + 2, 1, 1, CLOTH2.deep);
    }
  };
  var pingLeg = (x) => (pix) => pix.rect(x, 49, 4, 20, METAL.base).rect(x, 49, 1, 20, METAL.light).rect(x + 3, 49, 1, 20, METAL.shade).rect(x, 68, 4, 4, PLUM2.shade).rect(x, 68, 2, 2, PLUM2.light);
  var pingFrame = (pix) => pix.rect(20, 54, 108, 2, METAL.shade).rect(20, 54, 108, 1, METAL.base);
  var pingTop = (pix) => {
    const [c, chalk] = [tone("#64859f", 0.8), tone("#e4eaec", 0.6)];
    pix.rect(2, 9, 144, 37, c.base).rect(2, 46, 144, 4, c.shade).rect(2, 49, 144, 1, c.deep);
    pix.rect(2, 9, 144, 1, chalk.base).rect(2, 9, 1, 37, chalk.base).rect(145, 9, 1, 37, chalk.shade).rect(2, 44, 144, 2, chalk.base).rect(3, 26, 142, 1, c.glint);
    pix.rect(3, 10, 142, 1, c.light).rect(77, 10, 4, 34, c.shade);
  };
  var net = (pix) => {
    for (let i = 0;i < 9; i += 1)
      for (let y = 10 - i;y < 46 - i; y += 1)
        pix.set(70 + i, y, i > 6 ? i === 7 ? PAPER.shade : PAPER.glint : i % 2 && (y + i) % 2 ? "#8b9dac" : "#c3ced3");
    for (const y of [10, 46])
      for (let i = 0;i < 9; i += 1)
        pix.rect(70 + i, y - i - 1, 1, 2, METAL.shade);
    pix.rect(69, 45, 4, 6, METAL.shade).rect(69, 45, 1, 6, METAL.light);
  };
  var BAT = ["..aaaaa......", ".aabbbbb.....", "aabbbbbbs....", "abbbbbbbswwww", "abbbbbbbsvvvv", ".bbbbbbs.....", "..sssss......"];
  var bat = (x, y, c, isLeft) => (pix) => pix.rows(x, y, isLeft ? BAT.map((row) => [...row].reverse().join("")) : BAT, { a: c.light, b: c.base, s: c.shade, w: WOOD.light, v: WOOD.shade });
  var [PIT, FOAM] = [tone("#8fb0b3", 0.8), tone("#e6d9bd", 0.8)];
  var away = (x, y, rx, ry) => (Math.abs((x + 0.5 - 68) / rx) ** 3 + Math.abs((y + 0.5 - 27) / ry) ** 3) ** (1 / 3);
  var isInside = (x, y) => away(x, y, 57, 17) <= 1;
  var pitRim = (pix) => {
    for (let y = 0;y < 64; y += 1)
      for (let x = 0;x < 136; x += 1) {
        const c = Math.floor((x + 0.5 - 68) / 17 + 40.5) % 2 ? FOAM : PIT;
        const [outer, inner, isNear] = [away(x, y, 66, 25), away(x, y, 57, 17), y > 26];
        if (inner <= 1)
          pix.set(x, y, "#5a5570");
        else if (outer <= 1)
          pix.set(x, y, inner < 1.1 ? isNear ? c.glint : c.base : outer > 0.96 && !isNear ? c.glint : c.light);
        else if (isNear && away(x, y - 11, 66, 25) <= 1)
          pix.set(x, y, away(x, y - 7, 66, 25) <= 1 ? c.base : c.shade);
      }
  };
  var FLOATS = SWEETS2.map(({ base }) => {
    const [h, s, l] = hsl(base);
    return { c: tone(hex([h, s * 0.85, l]), 0.8), line: hex([h, s * 0.45, 0.36]) };
  });
  var float = (art, x, y, n) => ball(art.oval(x, y, 5.6, 5.4, FLOATS[n % 6].line), x, y, 4.6, 4.4, FLOATS[n % 6].c, { steps: 4 });
  var pitBalls = (isFront) => (_pix, all) => {
    const art = new Pix(136, 64);
    for (let row = isFront ? 4 : 0;row < 6; row += 1)
      for (let i = 0;i < 14; i += 1)
        float(art, 6 + i * 10 + row % 2 * 5 + Math.round(speck(i, row, 6) * 2 - 1), 15 + row * 6 + Math.round(speck(i, row, 8) * 2 - 1), Math.floor(speck(i, row, 11) * 6));
    for (const [x, y, n] of [[34, 19, 0], [62, 18, 2], [92, 20, 1], [111, 24, 3], [22, 28, 4]])
      if (!isFront)
        float(art, x, y, n);
    for (const [x, y, n] of [[29, 37, 1], [48, 38, 3], [70, 37, 0], [89, 38, 2], [108, 37, 4]])
      float(art, x, y, n);
    for (let y = 0;y < 64; y += 1)
      for (let x = 0;x < 136; x += 1)
        if (art.get(x, y) && isInside(x, y))
          all.set(x, y, art.get(x, y));
  };
  var pitFront = () => {
    const pix = pit(pitRim, pitBalls(false))();
    for (let y = 0;y < 64; y += 1)
      for (let x = 0;x < 136; x += 1)
        if (y < 27 || y < 36 && isInside(x, y))
          pix.set(x, y, null);
    return pix.put(pit(pitBalls(true))(), 0, 0);
  };
  var AURUM = tone("#d9a745");
  var pedestal = (pix) => {
    const c = tone("#cfc6bb", 0.8);
    slab(pix, 10, 58, 28, 20, c, 0);
    slab(pix, 5, 77, 38, 7, c, 0).rect(5, 77, 38, 1, c.glint);
    slab(pix, 7, 53, 34, 6, c, 0).rect(7, 53, 34, 1, c.glint).rect(8, 58, 32, 1, c.deep);
    pix.rect(16, 63, 16, 9, BRASS.shade).rect(16, 63, 16, 1, BRASS.glint).rect(17, 64, 14, 7, BRASS.base).rect(19, 66, 10, 1, BRASS.deep).rect(21, 68, 6, 1, BRASS.deep);
  };
  var goldBody = (pix) => {
    for (const x of [16, 25])
      slab(pix, x, 45, 7, 9, AURUM, 1);
    slab(pix, 14, 33, 20, 14, AURUM, 2).rows(21, 37, ["...g...", "..ggg..", "ggggggg", ".ggggg.", ".gg.gg."], { g: AURUM.deep });
    for (const x of [9, 34])
      slab(pix, x, 34, 5, 12, x === 9 ? AURUM : tone(AURUM.shade), 1);
  };
  var goldHead = (pix) => {
    pix.rect(23, 7, 2, 6, AURUM.shade);
    ball(pix, 24, 5, 3, 3, AURUM, { steps: 4 });
    for (const x of [5, 39])
      slab(pix, x, 18, 4, 9, AURUM, 1);
    slab(pix, 8, 11, 32, 22, AURUM, 3).rect(11, 11, 20, 1, AURUM.glint);
  };
  var visor = (beat2) => (_pix, all) => {
    all.box(12, 15, 24, 13, AURUM.deep, 2).box(13, 16, 22, 11, NIGHT3, 1);
    for (const x of [17, 27])
      all.rect(x, 18, 4, 6, "#86dfe6").rect(x, 18, 4, 1, "#c8f4f5");
    if (beat2) {
      twinkle(all, 12, 12, 3);
      twinkle(all, 30, 64, 2);
    } else {
      twinkle(all, 35, 13, 2);
      twinkle(all, 13, 38, 3);
    }
  };
  var [cattree, fish2, gumball, bag] = [lay(52, 80), lay(72, 64), lay(36, 64), lay(40, 92)];
  var [claws, popcorn, piano, pit] = [lay(56, 92), lay(56, 84), lay(104, 76), lay(136, 64)];
  var WARES = {
    lava: { w: 24, h: 52, picture: (beat2) => lay(24, 52)(lowStool, stoolTop, turned2(12, 28, [6, 5, 5, 5, 5, 6, 6, 7, 7, 8, 8], METAL), lavaGlass(beat2), turned2(12, 1, [2, 3, 3, 4, 4, 4], METAL))() },
    cattree: { w: 52, h: 80, picture: (beat2) => cattree(post(35, 9, 64), catHouse, pad(2, 41, 34), pompon(20 + beat2), pad(14, 4, 36), (pix) => pix.rect(4, 73, 44, 7, PLUSH.base).rect(4, 73, 44, 3, PLUSH.light).rect(4, 73, 44, 1, PLUSH.glint).rect(4, 78, 44, 2, PLUSH.shade))() },
    fish: { w: 72, h: 64, picture: (beat2) => fish2(cupboard, tank(beat2))() },
    gumball: { w: 36, h: 64, picture: () => gumball(turned2(18, 46, rowsOf2(12, () => 3), METAL, 2), turned2(18, 56, [5, 7, 9, 10, 11, 11, 11, 11], RED2), gumBody, globe3, turned2(18, 2, [2, 2, 6, 8, 9], RED2))() },
    bag: { w: 40, h: 92, picture: (beat2) => bag(bagFoot, bagStand, punchBag(beat2))() },
    jukebox: { w: 52, h: 76, picture: (beat2) => lay(52, 76)(plinth(2, 69, 48, 7, WALNUT), jukebox(beat2), records, tuneBoard, grille)() },
    claw: { w: 56, h: 92, picture: (beat2) => claws(clawBox, plush(35, 40, FROG, "#8aa873"), plush(9, 39, HARE, "#e6d3c8"), plush(20, 41, CHICK, "#dfbf6a"), plush(29, 45, BEAR, "#b98a62"), plush(10, 48, BEAR, "#8f9fbd"), plush(38, 47, HARE, "#c99aa2"), plush(21, 49, FROG, "#7fa9a0"), claw(beat2), chute, clawPanel, clawSign(beat2))() },
    popcorn: { w: 56, h: 84, picture: (beat2) => popcorn(popBox, kettle(beat2), heap, cart, counter, awning2, cartWheel(15), cartWheel(41))() },
    piano: { w: 104, h: 76, picture: (beat2) => piano(pianoBody, pianoLid, score, keys, metronome, pendulum(beat2), posy, pianoStool)() },
    pool: { w: 148, h: 76, picture: () => lay(148, 76)(poolLeg(8), poolLeg(126), poolTop, poolBalls)() },
    pingpong: { w: 148, h: 72, picture: () => lay(148, 72)(pingFrame, pingLeg(18), pingLeg(126), pingTop, bat(20, 30, RED2, true), bat(112, 15, PLUM2, false), net, (_pix, all) => sweet(all.rect(49, 24, 5, 1, "#4a677f"), 48, 19, PAPER))() },
    ballpit: { w: 136, h: 64, picture: () => pit(pitRim, pitBalls(false), pitBalls(true))(), front: pitFront },
    statue: { w: 48, h: 84, picture: (beat2) => lay(48, 84)(pedestal, goldBody, goldHead, visor(beat2))() }
  };

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/fair.ts
  var table2 = (color, x, base) => ({ part: "table", color, x, base, half: 12, tall: 16, deep: 6 });
  var stool2 = (color, x, base) => ({ part: "stool", color, x, base, half: 5, tall: 9, deep: 4 });
  var JOIN = 88;
  var ENTRANCE = {
    high: 132,
    bends: [[0, 86], [44, 86], [92, 101], [132, JOIN]],
    pools: [[86, 48, 44, 14, 0.3], [140, 62, 42, 12, 0.34], [26, 58, 32, 9, 0.3], [40, 126, 50, 6, 0.32], [146, 114, 32, 10, 0.36]],
    papers: [[86, 60, 34, 16, 30], [100, 112, 20, 14, 10]],
    lanes: [{ y: 66, via: 88, stops: [56, 72, 88, 106] }, { y: 97, via: 98, stops: [84, 100, 116] }, { y: 127, via: 98, stops: [98, 114, 130] }],
    items: [
      { part: "arch", x: 86, base: 34, half: 33, tall: 40 },
      { part: "snacks", x: 144, base: 48, half: 29, tall: 50, deep: 16 },
      { part: "tent", x: 150, base: 104, half: 20, tall: 46, deep: 14 }
    ],
    figures: [{ role: "teller", x: 160, y: 112 }],
    homes: [
      {
        id: "fish",
        x: 26,
        base: 53,
        more: { items: [{ part: "fishbooth", x: 27, base: 48, half: 27, tall: 50, deep: 16 }] },
        without: { items: [{ part: "fishshut", x: 27, base: 48, half: 27, tall: 50, deep: 16 }, { part: "bunch", x: 45, base: 44, half: 13, tall: 41, sort: 58 }], figures: [{ role: "seller", x: 36, y: 59 }] }
      },
      { id: "popcorn", x: 131, base: 57, without: { items: [{ part: "fruit", x: 131, base: 56, half: 9, tall: 18, deep: 8 }] } },
      { id: "gumball", x: 158, base: 55, without: { items: [{ part: "crate", x: 158, base: 55, half: 9, tall: 14, deep: 8 }] } },
      { id: "lava", x: 142, base: 111, without: { items: [{ part: "crystal", x: 142, base: 111, half: 7, tall: 20, deep: 6 }] } },
      { id: "claw", x: 17, base: 122, more: { items: [{ part: "booth", x: 33, base: 116, half: 33, tall: 54, deep: 16 }] }, without: { items: [{ part: "canbooth", x: 33, base: 116, half: 33, tall: 54, deep: 16 }] } },
      { id: "bag", x: 58, base: 124, without: { items: [{ part: "striker", x: 56, base: 127, half: 12, tall: 56, deep: 7 }] } }
    ],
    hangings: [{ line: [66, 70, 134, 78, 7], n: 8, y: 76, isFlags: true }, { line: [0, 132, 172, 120, 8], n: 8, y: 125 }]
  };
  var STAGE = {
    high: 156,
    bends: [[0, JOIN], [4, 91], [54, 72], [100, 64], [144, 76], [156, JOIN]],
    pools: [[126, 50, 50, 14, 0.3], [30, 76, 40, 14, 0.34], [28, 120, 38, 18, 0.24], [112, 142, 60, 13, 0.36], [80, 20, 40, 12, 0.24]],
    papers: [[80, 20, 26, 18, 16], [110, 142, 58, 13, 34]],
    lanes: [{ y: 24, via: 84, stops: [70, 84] }, { y: 60, via: 74, stops: [66, 82, 108, 140] }, { y: 90, via: 66, stops: [66, 82] }, { y: 144, via: 64, stops: [56, 70] }],
    items: [
      { part: "foodback", x: 27, base: 68, half: 27, tall: 58, deep: 18, sort: 60 },
      { part: "food", x: 27, base: 68, half: 27, tall: 58 },
      { part: "stage", x: 132, base: 122, half: 38, tall: 61, deep: 24, sort: 109 },
      { part: "trio", x: 163, base: 148, half: 8, tall: 34, deep: 4 },
      table2("blue", 30, 100),
      stool2("red", 12, 101),
      stool2("teal", 48, 101),
      table2("red", 22, 130),
      stool2("blue", 42, 131)
    ],
    figures: [{ role: "cook", x: 27, y: 64, hop: 10 }],
    seats: [{ x: 12, base: 101 }, { x: 48, base: 101 }, { x: 42, base: 131 }],
    dance: { x: 116, y: 126 },
    homes: [
      { id: "pingpong", x: 128, base: 50, without: { items: [table2("teal", 122, 32), stool2("blue", 104, 33), stool2("red", 140, 33), table2("honey", 146, 54), stool2("teal", 128, 55), { part: "crate", x: 163, base: 34, half: 9, tall: 14, deep: 8 }], seats: [{ x: 104, base: 33 }, { x: 140, base: 33 }, { x: 128, base: 55 }] } },
      { id: "piano", x: 122, base: 113, more: { items: [{ part: "mic", x: 152, base: 116, half: 4, tall: 22 }], figures: [{ role: "singer", x: 160, y: 114 }] }, without: { items: [{ part: "mic", x: 126, base: 116, half: 4, tall: 22 }], figures: [{ role: "singer", x: 134, y: 114 }] } },
      { id: "jukebox", x: 80, base: 118, without: { items: [{ part: "speaker", x: 80, base: 118, half: 12, tall: 38, deep: 8 }] } }
    ],
    hangings: [{ line: [54, 18, 94, 65, 6], n: 3, first: 2, y: 60 }, { line: [0, 80, 94, 68, 8], n: 4, first: 1, y: 84 }, { line: [0, 144, 112, 153, 6], n: 5, first: 3, y: 154 }, { line: [125, 154, 172, 144, 5], n: 1, y: 154 }]
  };
  var TENT = {
    high: 144,
    bends: [[0, JOIN], [28, 100], [60, 92], [102, 64], [144, 62]],
    pools: [[42, 46, 50, 16, 0.3], [144, 40, 36, 12, 0.3], [122, 112, 56, 18, 0.34], [26, 108, 30, 11, 0.32], [12, 134, 22, 9, 0.36]],
    papers: [[78, 78, 36, 46, 30]],
    lanes: [{ y: 14, via: 94, stops: [94, 110] }, { y: 60, via: 92, stops: [20, 40, 60, 80] }, { y: 88, via: 66, stops: [54, 70] }, { y: 128, via: 62, stops: [38, 56, 74, 94] }],
    items: [
      { part: "donate", x: 123, base: 40, half: 18, tall: 53, deep: 10 },
      { part: "bigtop", x: 122, base: 96, half: 41, tall: 54, deep: 14 },
      { part: "lampcrate", x: 13, base: 134, half: 9, tall: 23, deep: 8 },
      { part: "crate", x: 150, base: 134, half: 9, tall: 14, deep: 8 }
    ],
    figures: [{ role: "clerk", x: 123, y: 40 }],
    seats: [{ x: 150, base: 134 }],
    homes: [
      { id: "pool", x: 42, base: 46, without: { items: [{ part: "pond", x: 42, base: 44, half: 34, tall: 31, deep: 22 }] } },
      { id: "cattree", x: 156, base: 41, without: { items: [{ part: "crates", x: 153, base: 41, half: 18, tall: 37, deep: 10 }] } },
      { id: "ballpit", x: 122, base: 112, without: { mat: { x: 122, y: 96 }, items: [{ part: "spread", x: 123, base: 115, half: 16, tall: 11, sort: 116 }], seats: [{ x: 100, base: 114 }, { x: 146, base: 115 }] } },
      { id: "statue", x: 24, base: 106, without: { items: [{ part: "photo", x: 26, base: 108, half: 14, tall: 40, deep: 6 }], figures: [{ role: "poser", x: 26, y: 107, hop: 11.5 }] } }
    ],
    hangings: [{ line: [0, 50, 122, 50, 9], n: 15, y: 49, isFlags: true }, { line: [122, 50, 172, 48, 6], n: 6, y: 49, isFlags: true }]
  };
  var TABLES = {
    high: 120,
    bends: [[0, JOIN], [40, 84], [90, 92], [120, JOIN]],
    pools: [[42, 48, 44, 14, 0.3], [130, 48, 40, 13, 0.3], [122, 98, 44, 14, 0.32], [34, 98, 34, 12, 0.28]],
    papers: [[86, 60, 40, 40, 26]],
    lanes: [{ y: 24, via: 86, stops: [56, 72, 88, 106] }, { y: 72, via: 88, stops: [40, 72, 88, 106] }, { y: 112, via: 90, stops: [60, 76, 92] }],
    items: [table2("teal", 40, 52), stool2("red", 22, 53), stool2("honey", 58, 53), table2("honey", 132, 50), stool2("teal", 114, 51), stool2("blue", 150, 51), table2("rose", 128, 102), stool2("blue", 110, 103), stool2("red", 146, 103), { part: "crates", x: 26, base: 104, half: 18, tall: 37, deep: 10 }, { part: "bunch", x: 52, base: 103, half: 13, tall: 41 }, { part: "crate", x: 52, base: 104, half: 9, tall: 14, deep: 8 }],
    seats: [{ x: 22, base: 53 }, { x: 58, base: 53 }, { x: 114, base: 51 }, { x: 150, base: 51 }, { x: 110, base: 103 }, { x: 146, base: 103 }],
    homes: [],
    hangings: [{ line: [0, 12, 172, 8, 12], n: 8, y: 30 }, { line: [0, 64, 172, 68, 10], n: 8, first: 2, y: 76 }]
  };
  var BLOCKS2 = { entrance: ENTRANCE, stage: STAGE, tent: TENT, tables: TABLES };
  var plan = (columns) => {
    if (columns === 1)
      return [["entrance", "stage", "tent"]];
    if (columns === 2)
      return [["entrance", "tent"], ["stage", "tables"]];
    return Array.from({ length: columns }, (_, i) => [["entrance", "stage", "tent"][i] ?? "tables"]);
  };
  var columnsOf = ({ from, to }) => Math.max(1, Math.floor((to - from) / POD));
  var EDGE2 = 126;
  var fairHeight = (wide) => Math.max(...plan(columnsOf({ from: 0, to: wide })).map((ids) => ids.reduce((sum, id) => sum + BLOCKS2[id].high, 0)));
  var OFF = 0.25;
  var SIT2 = 5.5;
  var boxOf = ({ x, base, half, deep = 0 }) => ({ x0: x - half + 1, x1: x + half - 1, y0: base - deep, y1: base });
  var LEG = { at: 26, half: 8, deep: 5 };
  function fairOf({ owned, stored }, { from, to, end }) {
    const columns = columnsOf({ from, to });
    const left = from + (to - from - columns * POD) / 2;
    const top = end + EDGE2;
    const fair = { top, low: top + fairHeight(to - from), left, blocks: [], wares: [], items: [], figures: [], hangings: [], mats: [], dances: [], lanes: [], seats: [], solids: [] };
    plan(columns).forEach((ids, column) => {
      const x = left + column * POD;
      let y = top;
      for (const id of ids) {
        const block = BLOCKS2[id];
        const add = ({ items = [], figures = [], seats = [], mat: mat2 }) => {
          for (const one of items) {
            const item2 = { ...one, id: `fair/${one.part}:${fair.items.length}`, x: x + one.x, base: y + one.base, ...one.sort !== undefined && { sort: y + one.sort } };
            fair.items.push(item2);
            if (one.part === "arch")
              fair.solids.push(...[-LEG.at, LEG.at].map((by) => boxOf({ x: item2.x + by, base: item2.base, half: LEG.half, deep: LEG.deep })));
            else if (one.deep !== undefined)
              fair.solids.push(boxOf(item2));
          }
          fair.figures.push(...figures.map((one) => ({ ...one, x: x + one.x, y: y + one.y })));
          fair.seats.push(...seats.map((one) => ({ id: `fair/${column}/${id}/${one.x}:${one.base}`, x: x + one.x, y: y + one.base - SIT2, out: { x: x + one.x, y: y + one.base + 7 }, isChair: false })));
          if (mat2)
            fair.mats.push({ x: x + mat2.x, y: y + mat2.y });
        };
        fair.blocks.push({ id, x, y });
        add(block);
        for (const home of block.homes) {
          const isShown = owned.includes(home.id) && !stored.includes(home.id);
          add((isShown ? home.more : home.without) ?? {});
          if (!isShown)
            continue;
          const ware = { id: home.id, x: x + home.x, base: y + home.base, half: WARES[home.id].w / 4, tall: WARES[home.id].h / 2 };
          fair.wares.push(ware);
          fair.solids.push(boxOf({ ...ware, deep: ware.half > 30 ? 26 : 8 }));
        }
        fair.lanes.push(...block.lanes.map((lane) => ({ column, y: y + lane.y + OFF, via: x + lane.via, stops: lane.stops.map((at) => x + at) })));
        fair.hangings.push(...block.hangings.map(({ line: [x0, y0, x1, y1, sag], ...one }, i) => ({ ...one, id: `${id}:${i}`, y: y + one.y, line: [x + x0, y + y0, x + x1, y + y1, sag] })));
        if (block.dance)
          fair.dances.push({ x: x + block.dance.x, y: y + block.dance.y });
        y += block.high;
      }
    });
    return fair;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/season.ts
  var LUNAR = new Intl.DateTimeFormat("en-u-ca-chinese", { month: "numeric", day: "numeric" });
  function seasonOf(date) {
    const [month, day] = [date.getMonth() + 1, date.getDate()];
    if (month === 12 && day >= 10 || month === 1 && day <= 2)
      return "noel";
    if (date.toDateString() === "Sat Feb 13 2027")
      return null;
    const parts = LUNAR.formatToParts(date);
    const lunar = (type) => parts.find((part) => part.type === type)?.value;
    if (lunar("month") === "12")
      return Number(lunar("day")) >= 20 ? "tet" : null;
    return lunar("month") === "1" && Number(lunar("day")) <= 7 ? "tet" : null;
  }
  var FIR = tone("#4f7d5b");
  var HOLLY = tone("#a9463f");
  var CREAM5 = tone("#efe4cd", 0.7);
  var PINK2 = tone("#dfa0a8", 0.8);
  var GLAZE = tone("#4f7f8c");
  var SKY = tone("#6f93a8");
  var BULBS = [["#ffd98a", "#c79a4e"], ["#f7a08c", "#a9564c"], ["#a9dcd6", "#5f8f92"]];
  var BLOSSOM = [".pp..", "pplpp", "plglp", ".plp.", ".p.p."];
  var blossom = (pix, x, y) => pix.rows(x - 2, y - 2, BLOSSOM, { p: PINK2.base, l: PINK2.glint, g: RED2.base });
  var boughs = (top, low, half, n) => (pix) => {
    for (let y = top;y <= low + 3; y += 1) {
      const at = Math.min(1, (y - top) / (low - top));
      const wide = 1.5 + (half - 1.5) * at ** 0.85;
      for (let x = Math.ceil(-wide);x < wide; x += 1) {
        const u = (x + 0.5) / wide;
        const f = (u + 1) / 2 * n;
        const part = f - Math.floor(f);
        const end = low - 3 * u * u + 3 * Math.sin(Math.PI * part);
        if (y > end)
          continue;
        const isTip = y > end - 4 && part > 0.2 && part < 0.6;
        pix.set(26 + x, y, at < 0.25 && top > 10 ? FIR.deep : at < 0.42 ? FIR.shade : isTip ? u < 0.4 ? FIR.glint : FIR.light : part < 0.3 && u < 0.45 ? FIR.light : part > 0.72 || u > 0.72 ? FIR.shade : FIR.base);
      }
    }
  };
  var star = (pix) => pix.rows(21, 1, ["....gg....", "....gg....", "...gbbs...", "ggggbbbsss", ".gbbbbbss.", "..gbbbs...", "..gbbbss..", ".gbs..bss.", ".bs....ss."], { g: "#ffe9a8", b: "#e9bd55", s: "#c08f35" });
  var bauble = (all, x, y, c) => all.box(x - 1, y - 1, 7, 7, "#2b4439", 2).box(x, y, 5, 5, c.base, 1).rect(x + 1, y + 4, 3, 1, c.shade).rect(x + 4, y + 1, 1, 3, c.shade).rect(x + 1, y + 1, 2, 1, c.glint).set(x + 1, y + 2, c.glint);
  function bulb(all, x, y, i, beat2) {
    const isOn = (i + beat2) % 2 === 1;
    all.rect(x, y, 2, 2, BULBS[i % 3][isOn ? 0 : 1]);
    if (isOn)
      all.set(x, y, "#fffbe8");
  }
  var trimmed = (beat2) => (_pix, all) => {
    for (const [x, y, c] of [[20, 20, HOLLY], [29, 27, GOLD2], [15, 34, GOLD2], [26, 39, HOLLY], [35, 42, SKY], [8, 53, HOLLY], [19, 53, SKY], [30, 55, GOLD2], [40, 54, HOLLY]])
      bauble(all, x, y, c);
    for (const [i, [x, y]] of [[27, 17], [22, 30], [33, 33], [21, 44], [13, 45], [30, 48], [38, 50], [14, 58], [26, 60], [36, 60]].entries())
      bulb(all, x, y, i, beat2);
  };
  var basket2 = (pix, all) => {
    pot(26, 65, 22, 15, STRAW, 0.12)(pix, all);
    pix.over(15, 69, 22, 11, (c, x, y) => (x + Math.floor(y / 2) % 2 * 2) % 4 === 0 ? STRAW.shade : c);
  };
  var box = (x, y, w, h, c, band) => (pix) => {
    const [lid2, middle] = [Math.max(4, Math.round(h * 0.28)), x + Math.floor(w / 2) - 2];
    slab(pix, x + 1, y + lid2, w - 2, h - lid2, c, 0).rect(x + 1, y + lid2, w - 2, 1, c.deep);
    slab(pix, x, y, w, lid2, c, 0).rect(x, y, w, 1, c.light);
    pix.rect(middle, y, 4, h, band.base).rect(middle, y, 1, h, band.light).rect(middle + 3, y, 1, h, band.shade).rect(middle, y + lid2, 4, 1, band.deep);
  };
  var bow = (cx, y, c) => (pix) => pix.rows(cx - 5, y, [".ll....bb..", "lbbl..bbss.", "lbsblbbssb.", ".bbbldsbb..", "...bbdss..."], { l: c.light, b: c.base, s: c.shade, d: c.deep });
  var tails = (cx, y, c) => (pix) => pix.rows(cx - 4, y, ["..bb.ss..", "..bb.ss..", ".lb...ss.", ".lb...ss.", "lb.....ss", "l.......s"], { l: c.light, b: c.base, s: c.shade });
  var [NAILS, MIDDLES2] = [[56, 142, 228, 314], [13, 99, 185, 271]];
  var swag = (x, high, sag) => high + sag * (1 - ((x + 30) % 86 / 86 * 2 - 1) ** 2);
  var fir = (pix) => {
    for (let x = 0;x < 344; x += 1) {
      const y = Math.round(swag(x, 3, 8));
      pix.rect(x, y - (x % 4 === 2 ? 1 : 0), 1, x % 4 === 2 ? 3 : 2, FIR.light).rect(x, y + 1, 1, 2, x % 4 < 2 ? FIR.base : FIR.shade).rect(x, y + 3, 1, x % 4 === 1 ? 2 : 1, FIR.shade);
    }
  };
  var lights = (beat2) => (_pix, all) => {
    for (let i = 0;i < 30; i += 1) {
      const x = 5 + Math.floor(i * 344 / 30);
      if (NAILS.some((nail) => Math.abs(x - nail) < 7))
        continue;
      const y = Math.round(swag(x, 3, 8)) + (i % 3 === 1 ? 2 : 1);
      all.box(x - 1, y - 1, 4, 4, "#2b4439", 1);
      bulb(all, x, y, i, beat2);
    }
  };
  var wreath = (pix) => {
    for (let y = 0;y < 25; y += 1)
      for (let x = 0;x < 26; x += 1) {
        const [dx, dy] = [x - 12.5, y - 11.5];
        const [far, turn] = [Math.hypot(dx, dy), (Math.atan2(dy, dx) / Math.PI + 1) * 8 + Math.hypot(dx, dy) * 0.3];
        const part = turn - Math.floor(turn);
        if (far > 9.6 + 1.6 * part || far < 5.4 - 0.8 * part)
          continue;
        pix.set(x, y, far > 7.4 && dx + dy > 5 ? FIR.shade : part < 0.35 ? dx + dy < 3 ? FIR.glint : FIR.light : part > 0.7 ? FIR.shade : FIR.base);
      }
  };
  var berries = (_pix, all) => {
    for (const [x, y] of [[5, 7], [13, 2], [19, 6], [4, 14], [20, 13]])
      all.box(x - 1, y - 1, 4, 4, "#2b4439", 1).rect(x, y, 2, 2, HOLLY.base).set(x, y, HOLLY.glint);
  };
  var twigs = (pix) => {
    for (const [a, b, c, d, w] of [[26, 63, 24, 53, 4], [24, 54, 27, 42, 3], [27, 43, 25, 30, 2], [25, 51, 11, 38, 2], [27, 47, 41, 36, 2]])
      bar(pix, a, b, c, d, w, WALNUT);
  };
  var PETALS = ["#efc3c6", "#e2a5ad", "#d18f9c"];
  var cloud = (...parts) => (pix) => {
    for (const [cx, cy, rx, ry] of parts)
      pix.oval(cx, cy, rx, ry, (dx, dy, x, y) => {
        const n = dx * 0.5 + dy + (speck(x >> 1, y >> 1, 5) - 0.5) * 0.5;
        return Math.hypot(dx, dy) > 0.82 && speck(x >> 1, y >> 1, 3) > 0.55 ? null : n < -0.45 ? PETALS[0] : n > 0.4 ? PETALS[2] : PETALS[1];
      });
  };
  var inBloom = (_pix, all) => {
    for (const [x, y] of [[25, 5], [32, 10], [18, 9], [11, 15], [24, 14], [8, 24], [16, 21], [38, 15], [43, 21], [33, 20], [27, 25], [5, 32], [13, 30], [20, 31], [46, 29], [39, 28], [33, 32], [43, 35], [10, 37], [26, 36]])
      blossom(all, x, y);
    for (const [x, y] of [[28, 8], [14, 11], [37, 10], [20, 17], [29, 18], [5, 19], [11, 26], [22, 26], [39, 23], [47, 24], [33, 27], [16, 35], [30, 38]])
      all.rect(x, y, 2, 2, RED2.light).set(x, y, PETALS[0]);
    for (const [x, y, a] of [[35, 6, -0.8], [15, 15, -2.3], [44, 15, -0.7], [4, 27, -2.6], [36, 37, 0.6], [48, 33, 0.4], [21, 22, -1.2]])
      leafAt(all, x, y, 2, 1.2, a, LEAF);
  };
  var envelope = (x, y) => (pix, all) => {
    const c = tone("#b5483f");
    all.rect(x + 3, y - 5, 1, 5, GOLD2.shade);
    slab(pix, x, y, 7, 10, c, 0).rect(x + 1, y + 1, 5, 1, c.deep).rect(x + 2, y + 2, 3, 1, c.deep).rect(x + 2, y + 5, 3, 3, GOLD2.light).set(x + 3, y + 6, c.base);
  };
  var jar3 = (pix) => {
    for (const [j, half] of [12, 12, 10, 11, 12, 13, 13, 13, 13, 13, 12, 12, 11, 10, 9, 9, 9].entries())
      pix.rect(26 - half, 63 + j, half * 2, 1, GLAZE.base).rect(26 - half, 63 + j, 3, 1, GLAZE.light).rect(26 + half - 5, 63 + j, 5, 1, GLAZE.shade);
    pix.rect(14, 63, 24, 1, GLAZE.glint).rect(16, 65, 20, 1, GLAZE.deep).rect(17, 68, 1, 6, GLAZE.glint).rect(18, 67, 1, 2, "#e4f1ee").rect(17, 78, 18, 2, GLAZE.deep);
    for (let x = 20;x < 36; x += 5)
      pix.rows(x, 70, [".a.", "aaa", ".a."], { a: "#cfdccf" });
  };
  var cake = (x, y, hasSeal = false) => (pix) => {
    const c = tone("#6b8c55");
    pix.rect(x, y, 19, 11, c.base).rect(x, y, 19, 1, c.light).rect(x, y, 1, 11, c.light).rect(x, y + 11, 19, 6, c.shade).rect(x, y + 11, 19, 1, c.deep).rect(x, y + 16, 19, 1, c.deep).rect(x + 16, y + 12, 3, 5, c.deep);
    for (const [i, j] of [[1, 9], [7, 9], [14, 5], [14, 9], [1, 5]])
      pix.line(x + i, y + j, x + i + 2, y + j - 2, c.light);
    for (const i of [5, 12])
      pix.rect(x + i, y, 2, 11, "#e9dfb8").rect(x + i, y + 11, 2, 6, "#bdb489");
    for (const j of [3, 7])
      pix.rect(x, y + j, 19, 1, "#e9dfb8");
    if (hasSeal)
      pix.rect(x + 6, y + 2, 7, 7, RED2.base).rect(x + 6, y + 2, 7, 1, RED2.light).rect(x + 8, y + 4, 3, 3, GOLD2.light).set(x + 9, y + 5, RED2.base);
  };
  var melon = (pix) => {
    const c = tone("#6c9a5c");
    pix.oval(49.5, 16.5, 9.5, 8.5, (dx, dy) => {
      const at = (dx / Math.sqrt(1.02 - dy * dy) * 2.4 + 9.5) % 1 + 0.1 * Math.sin(dy * 11);
      return at < 0.36 ? dx + dy > 0.3 ? "#345142" : "#3f6349" : dx + dy > 0.7 ? c.shade : dx + dy < -0.55 ? c.glint : c.light;
    });
    pix.rect(49, 6, 1, 3, WALNUT.base).set(50, 5, WALNUT.base);
  };
  var slice = (pix) => pix.rows(43, 18, ["..r.........", ".rrr........", ".rkrrr......", "rrrrrkrr....", "rrkrrrrrrr..", "rrrrrkrrrkrc", "ccccccccccc.", ".ggggggggg.."], { r: "#cf6e62", k: "#4a2f36", c: "#ece2c0", g: "#4f7a54" });
  var fruit = (cx, cy, r, color) => (pix) => ball(pix, cx, cy, r, r, tone(color));
  var bananas = (pix) => pix.rows(19, 8, ["kk...........", ".kll.........", ".lbbll.......", ".lbsbbll.....", ".lbbssbbll...", "..lbbbssbbbk.", "..slbbbbsssk.", "...sllbbbbk..", ".....sssskk..", "............."], { k: "#6b5138", l: "#eed38a", b: "#d9b758", s: "#b38c42" });
  var tray = (pix) => pix.rect(19, 18, 21, 3, RED2.base).rect(19, 18, 21, 1, GOLD2.light).rect(19, 20, 21, 1, RED2.shade).rect(25, 21, 9, 2, RED2.shade).rect(23, 23, 13, 3, RED2.base).rect(23, 23, 13, 1, GOLD2.base);
  var thread = (_pix, all) => {
    for (let x = 0;x < 344; x += 1)
      all.rect(x, Math.round(swag(x, 1, 6)), 1, 1, RED2.shade).set(x, Math.round(swag(x, 1, 6)) + 1, x % 4 ? RED2.base : GOLD2.light);
  };
  var lantern2 = (cx) => (pix, all) => {
    const c = tone("#b5524a");
    ball(pix, cx + 0.5, 10, 7.5, 5.5, c);
    for (const x of [-4, 0, 4])
      pix.over(cx + x, 5, 1, 10, () => c.shade);
    pix.rect(cx - 3, 3, 7, 2, GOLD2.base).rect(cx - 3, 3, 7, 1, GOLD2.light).rect(cx - 3, 15, 7, 2, GOLD2.base).rect(cx - 3, 15, 7, 1, GOLD2.light);
    for (const x of [-2, 0, 2])
      all.rect(cx + x, 17, 1, x ? 6 : 8, x > 0 ? GOLD2.shade : GOLD2.base);
  };
  var tassel = (x) => (_pix, all) => {
    const y = Math.round(swag(x, 1, 6));
    all.rect(x, y, 1, 3, GOLD2.shade).rect(x - 1, y + 2, 3, 3, RED2.base).set(x - 1, y + 2, RED2.light).rect(x - 1, y + 4, 3, 1, RED2.deep);
    for (const [i, color] of [GOLD2.light, GOLD2.base, GOLD2.shade].entries())
      all.rect(x - 1 + i, y + 5, 1, i === 1 ? 4 : 3, color);
  };
  var spray = (cx) => (pix) => {
    for (const [x, a] of [[-5, 2.5], [5, 0.6]])
      leafAt(pix, cx + x, 9, 2, 1.2, a, LEAF);
    for (const x of [-9, 0, 9])
      blossom(pix, cx + x, Math.round(swag(cx + x, 1, 6)) + 1);
  };
  var lucky = (pix) => {
    for (let j = -11;j <= 11; j += 1)
      for (let i = Math.abs(j) - 11;i <= 11 - Math.abs(j); i += 1) {
        const far = Math.abs(i) + Math.abs(j);
        pix.set(13 + i, 13 + j, far === 11 ? i + j < 0 ? GOLD2.glint : GOLD2.base : far === 10 ? GOLD2.shade : far === 8 ? GOLD2.base : i + j > 5 ? RED2.shade : RED2.base);
      }
    pix.rows(9, 9, ["...ggg...", "..ggggg..", ".g.ggg.g.", "gggg.gggg", "ggg.r.ggg", "gggg.gggg", ".g.ggg.g.", "..ggggg..", "...ggg..."], { g: GOLD2.light, r: GOLD2.glint });
  };
  var tree = lay(52, 80);
  var gifts = lay(60, 26);
  var garland2 = lay(344, 26);
  var door2 = lay(26, 26);
  var DECOR = {
    noel: {
      tree: (beat2) => tree(basket2, (pix) => slab(pix, 23, 58, 6, 8, WALNUT, 0), boughs(42, 61, 24, 9), boughs(29, 49, 19, 7), boughs(17, 36, 14, 5), boughs(7, 23, 9, 4), star, trimmed(beat2))(),
      gifts: gifts(box(3, 7, 22, 19, HOLLY, GOLD2), bow(14, 2, GOLD2), box(37, 11, 19, 15, SKY, CREAM5), bow(46, 6, CREAM5), box(22, 15, 18, 11, CREAM5, HOLLY), bow(31, 10, HOLLY)),
      garland: (beat2) => garland2(fir, lights(beat2), ...NAILS.flatMap((x) => [tails(x, 6, HOLLY), bow(x, 2, HOLLY)]))(),
      door: door2(wreath, berries, tails(12, 19, HOLLY), bow(12, 16, HOLLY))
    },
    tet: {
      tree: (beat2) => tree(jar3, twigs, cloud([38, 17, 10, 8], [13, 17, 9, 8], [25, 11, 12, 9], [9, 29, 8, 9], [43, 30, 8, 8], [26, 27, 14, 10]), inBloom, envelope(6, 45), envelope(36 + beat2, 44), envelope(16, 48))(),
      gifts: gifts(cake(1, 9), cake(2, 2, true), melon, slice, fruit(32, 10, 5, "#a9b663"), fruit(26, 7, 4, "#c0706c"), fruit(35, 15.5, 3.5, "#d98f4a"), bananas, tray),
      garland: () => garland2(thread, ...NAILS.map(lantern2), ...MIDDLES2.map(spray), ...MIDDLES2.flatMap((x) => [tassel(x + 22), tassel(x + 65)]))(),
      door: door2(lucky)
    }
  };
  var HAT = { noel: "santa", tet: "khanxep" };
  var COLORS = { noel: ["#b8443d"], tet: ["#3f5688", "#a3443f"] };
  var dressed2 = { noel: new WeakMap, tet: new WeakMap };
  function festive(person, season) {
    if (season === null || person.isOld || hasBareTop(person.kind) || person.spin % 7 > 2)
      return person;
    const old = dressed2[season].get(person);
    if (old !== undefined)
      return old;
    const colors = COLORS[season];
    const one = { ...person, hat: HAT[season], hatColor: colors[person.spin % colors.length] };
    dressed2[season].set(person, one);
    return one;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/sky.ts
  function phaseOf(date) {
    const at = date.getHours() * 60 + date.getMinutes();
    return at < 5 * 60 || at >= 18 * 60 + 30 ? "night" : at < 7 * 60 ? "dawn" : at < 17 * 60 ? "day" : "dusk";
  }
  var PUFFS = [[4, 7, 15], [9, 5, 8], [34, 12, 16], [40, 10, 7]];
  var STREAKS = [[8, 7, 8], [2, 9, 19], [40, 6, 8], [33, 8, 17]];
  var VEIL = [[8, 10, 6], [3, 12, 14]];
  var CLEAR2 = {
    dawn: {
      sky: [[5, "#a9bfe0"], [10, "#bfc8e2"], [15, "#d8cde0"], [21, "#edd0d6"], [25, "#f6d7c8"], [36, "#fae0c0"]],
      clouds: PUFFS,
      cloud: "#f3dfe6",
      under: "#f8cdb8",
      far: "#93aab4",
      farRim: "#b4b9bd",
      near: "#64897f",
      nearRim: "#83a294",
      leaves: "#4d7a72",
      lit: "#7f9f8c",
      trunk: "#5c4a50",
      shine: "#b9c1b1"
    },
    dusk: {
      sky: [[5, "#8583b8"], [10, "#a68cb8"], [15, "#c897b0"], [21, "#e2a49c"], [25, "#efb287"], [36, "#f4bd80"]],
      clouds: STREAKS,
      cloud: "#9a7aa8",
      under: "#f0b094",
      far: "#92779c",
      farRim: "#b58799",
      near: "#665f84",
      nearRim: "#80708e",
      leaves: "#514b70",
      lit: "#80688a",
      trunk: "#453750",
      shine: "#b48797"
    },
    night: {
      sky: [[6, "#3a5592"], [12, "#43629f"], [18, "#4f72ab"], [25, "#5f84b8"], [36, "#7298c4"]],
      clouds: VEIL,
      cloud: "#6080b4",
      under: "#5676ac",
      far: "#4d6e9c",
      farRim: "#5b7dab",
      near: "#365680",
      nearRim: "#426590",
      leaves: "#2c4870",
      lit: "#456a94",
      trunk: "#263a5a"
    }
  };
  var SNOWY = {
    dawn: {
      sky: [[5, "#a6b4d2"], [10, "#b8bdd6"], [15, "#ccc3d6"], [21, "#dcc7d0"], [25, "#e6cec8"], [36, "#ecd6c6"]],
      clouds: PUFFS,
      cloud: "#dfd3de",
      under: "#e6c8c2",
      far: "#c6c2d6",
      farRim: "#d9d0dc",
      near: "#dcdae8",
      nearRim: "#f4eaec",
      leaves: "#5d8580",
      lit: "#f2e8ec",
      trunk: "#5c4a50",
      shine: "#fbf1e6"
    },
    day: {
      sky: [[9, "#93b9d2"], [18, "#a5c6da"], [25, "#b7d2e1"], [36, "#c6dbe6"]],
      clouds: FAIR,
      cloud: "#d3e2eb",
      under: "#bdd3e0",
      far: "#d6e3ed",
      farRim: "#e4edf4",
      near: "#ebf2f7",
      nearRim: "#ffffff",
      leaves: "#4f9a6a",
      lit: "#fbfdfe",
      trunk: "#7a4a34"
    },
    dusk: {
      sky: [[5, "#827fae"], [10, "#9a86ae"], [15, "#b690aa"], [21, "#cb9ca0"], [25, "#d8a996"], [36, "#e2b794"]],
      clouds: STREAKS,
      cloud: "#967ba4",
      under: "#dcae9e",
      far: "#a08cb0",
      farRim: "#b89cb6",
      near: "#b5a6c6",
      nearRim: "#d8c0ce",
      leaves: "#5c567c",
      lit: "#d4c4d8",
      trunk: "#453750",
      shine: "#e8cdca"
    },
    night: {
      sky: [[6, "#3f5a94"], [12, "#4866a0"], [18, "#5475aa"], [25, "#6285b5"], [36, "#7396c0"]],
      clouds: VEIL,
      cloud: "#6484b4",
      under: "#5877a8",
      far: "#86a2ca",
      farRim: "#98b2d6",
      near: "#a3bcdb",
      nearRim: "#c3d6ea",
      leaves: "#345680",
      lit: "#c3d6ea",
      trunk: "#263a5a"
    }
  };
  var SUNS = {
    dawn: { y: 28, disc: "#fff8de", halo: "#fdebc8" },
    dusk: { y: 25, disc: "#ffecac", halo: "#f9ce90" }
  };
  var SUN_X = 35;
  var sunIn = (view, { y, disc, halo }) => view.oval(SUN_X, y, 6, 6, halo).oval(SUN_X, y, 4, 4, disc);
  function moonIn(view) {
    view.oval(45, 8, 4, 4, (_dx, _dy, x, y) => Math.hypot(x + 0.5 - 47, y + 0.5 - 7) < 3.3 ? null : "#f7efcf");
  }
  var STARS = [[6, 3], [14, 7], [21, 3], [23, 12], [33, 13], [38, 3], [52, 13]];
  function starsIn(view, beat2) {
    STARS.forEach(([x2, y2], i) => view.set(x2, y2, i % 3 === 0 ? "#a9c0e2" : "#e4ecf8"));
    const [x, y] = STARS[beat2 === 0 ? 1 : 4];
    view.rect(x - 1, y, 3, 1, "#a9c0e2").rect(x, y - 1, 1, 3, "#a9c0e2").set(x, y, "#ffffff");
  }
  var HOUSE = ["..rrr..", ".rrrrr.", "rrrrrrr", ".wwwww.", ".wywyw.", ".wywyw."];
  var HUT = [".rrr.", "rrrrr", ".wyw.", ".wyw."];
  var housesIn = (view, r, w) => view.rows(6, 24, HOUSE, { r, w, y: "#ffd98a" }).rows(17, 28, HUT, { r, w, y: "#ffd98a" });
  var CAP = [".ssssss.s.", "..ss.sss..", "..s...s...", "..........", "......sss.", ".sss...s..", "..s.......", "....ss...."];
  var FAR_FLAKES = [[3, 1], [12, 7], [21, 4], [32, 9], [40, 2], [49, 6], [54, 11]];
  var NEAR_FLAKES = [[3, 3], [22, 7], [35, 1], [51, 11]];
  function flakesIn(view, beat2) {
    for (const [x, y] of FAR_FLAKES)
      for (let j = y - 12 + beat2 * 6;j < 36; j += 12)
        view.set(x, j, "#f2f6fb");
    for (const [x, y] of NEAR_FLAKES)
      for (let j = y - 16 + beat2 * 8;j < 36; j += 16)
        view.rect(x + beat2, j, 2, 2, "#ffffff");
  }
  function outside(look, phase, isSnowing, beat2) {
    const view = new Pix(56, 36);
    skyIn(view, look.sky);
    if (phase === "dawn" || phase === "dusk")
      sunIn(view, SUNS[phase]);
    if (phase === "night")
      moonIn(view);
    if (phase === "night" && !isSnowing)
      starsIn(view, beat2);
    cloudsIn(view, look.clouds, look.cloud, look.under);
    hillsIn(view, look.far, look.near);
    for (let x = 0;x < 56; x += 1) {
      const [far, near2] = crestsAt(x);
      const shine2 = Math.abs(x + 0.5 - SUN_X) < 5 ? look.shine : undefined;
      view.set(x, far, shine2 ?? look.farRim).set(x, near2, shine2 ?? look.nearRim);
    }
    if (phase === "night")
      housesIn(view, isSnowing ? "#dbe7f3" : "#243c62", isSnowing ? "#5a78a4" : "#6785b0");
    treeIn(view, look.leaves, isSnowing ? look.leaves : look.lit, look.trunk);
    if (isSnowing)
      view.rows(40, 20, CAP, { s: look.lit });
    if (isSnowing)
      flakesIn(view, beat2);
    return view;
  }
  function windowsAt(phase, isSnowing, beat2) {
    if (isSnowing)
      return framed(outside(SNOWY[phase], phase, true, beat2));
    return phase === "day" ? windows() : framed(outside(CLEAR2[phase], phase, false, beat2));
  }
  var [HOUR, MINUTE2] = ["#3a2a3f", "#6b4f60"];
  function handIn(pix, turn, long, color) {
    const [dx, dy] = [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)];
    const isFlat = Math.abs(dx) > Math.abs(dy);
    const [ahead, aside2] = isFlat ? [dx, dy] : [dy, dx];
    for (let i = 0;i < Math.round(long * Math.abs(ahead)); i += 1) {
      const [along, off] = [Math.sign(ahead) * (i + 0.5), Math.sign(aside2) * Math.round(Math.abs(aside2 / ahead) * (i + 0.5) - 0.01)];
      for (const k of [-1, 0]) {
        if (isFlat)
          pix.set(Math.floor(14 + along), 14 + off + k, color);
        else
          pix.set(14 + off + k, Math.floor(14 + along), color);
      }
    }
  }
  function clockAt(hour, minute) {
    const pix = dial();
    handIn(pix, minute / 60, 9, MINUTE2);
    handIn(pix, (hour + minute / 60) / 12, 6, HOUR);
    pix.rect(13, 13, 2, 2, "#d8604a");
    return edge(pix, false);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/scene.ts
  var SEASONS = [null, null, "noel", "tet"];
  var sceneOf = (date, { sky, season }, ufo = null) => ({
    phase: sky === 1 ? "day" : phaseOf(date),
    season: season === 0 ? seasonOf(date) : SEASONS[season],
    hour: date.getHours(),
    minute: date.getMinutes(),
    ufo
  });
  var now = { phase: "day", season: null, hour: 10, minute: 10, ufo: null };
  var setScene = (scene) => void (now = scene);
  var scene = () => now;
  var headFor = ({ name, face }) => ({ name, person: personFor(face), picture: `head-${face}` });
  var head2 = headFor(readDirector(null));
  var setHead = (director) => void (head2 = headFor(director));
  var headNow = () => head2;
  function guestOf(guest) {
    if (guest.part !== null)
      return guest.part === "boss" ? head2.person : COURIER;
    const rare = RARE.find((one) => one.id === guest.rare);
    return rare?.person ?? festive(personOf("hall", guest), now.season);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/hands.ts
  var SIDE2 = 10;
  var TALL = { cat: 14, sitting: 30, standing: 44 };
  var SWING = { drag: 0.7, spring: 60, brake: 5, most: 9 };
  var DROP = 8;
  var GRAVITY = 500;
  var THROW = { from: 190, most: 300, up: 130, keep: 0.45, bounces: 3, edge: 8 };
  var SHAKE = { turns: 6, least: 1.2, fades: 1.6 };
  var DIZZY = { shaken: 5, thrown: 3.5 };
  var bodiesOf = (bays, guests, cat2) => [
    ...cat2 === null ? [] : [{ kind: "cat", who: cat2 }],
    ...bays.flatMap((bay) => [bay.lead, ...bay.helpers.values()].filter((who) => !who.isLeaving).map((who) => ({ kind: "worker", who, bay }))),
    ...guests.map((who) => ({ kind: "guest", who }))
  ].filter(({ who }) => !isHeld(who));
  var spotOfBody = (body2) => body2.kind === "worker" ? { x: body2.bay.spot.x + turned(body2.bay, body2.who.x), y: body2.bay.spot.y + body2.who.y } : { x: body2.who.x, y: body2.who.y };
  var isSitting = (body2) => body2.kind === "guest" ? body2.who.isSitting : body2.kind === "worker" && (body2.who.seat !== null || body2.who.isSettled && /^(desk|advisor|seat|sofa:[01])/.test(body2.who.goal));
  function tallOf(body2) {
    if (body2.kind === "cat")
      return TALL.cat;
    if (isSitting(body2))
      return TALL.sitting;
    return TALL.standing - liftOf(body2.kind === "guest" ? guestOf(body2.who) : personOf(body2.bay.id, body2.who.figure)) / 2;
  }
  var mouthOf = (body2) => isSitting(body2) ? 7 : tallOf(body2) - 10;
  function bodyAt(bodies, { x, y }) {
    return bodies.map((body2) => ({ body: body2, at: spotOfBody(body2) })).filter(({ body: body2, at }) => Math.abs(x - at.x) <= SIDE2 && y <= at.y + (isSitting(body2) ? 12 : 3) && y >= at.y - tallOf(body2) - 3).sort((a, b) => a.at.y - b.at.y).at(-1)?.body;
  }
  function lift(body2) {
    if (body2.kind === "guest")
      liftGuest(body2.who);
    else if (body2.kind === "worker")
      pickUp(body2.bay, body2.who);
    else
      Object.assign(body2.who, { path: [], pause: Infinity });
    return { ...spotOfBody(body2), body: body2, hang: tallOf(body2) - 3, swing: 0, turn: 0, speed: 0, floorY: null, seat: null, flight: null, pull: { vx: 0, vy: 0, way: 0, shaken: 0 } };
  }
  function feel({ pull, x, y, hang: below }, hand2, seconds) {
    const [dx, dy] = [hand2.x - x, hand2.y + below - y];
    pull.vx = pull.vx * 0.6 + dx / seconds * 0.4;
    pull.vy = pull.vy * 0.6 + dy / seconds * 0.4;
    pull.shaken = Math.max(0, pull.shaken - SHAKE.fades * seconds);
    if (Math.abs(dx) < SHAKE.least)
      return;
    if (Math.sign(dx) === -pull.way)
      pull.shaken += 1;
    pull.way = Math.sign(dx);
  }
  var isShaken = ({ pull }) => pull.shaken >= SHAKE.turns;
  function hang2(caught, hand2, lowest, seconds) {
    feel(caught, hand2, seconds);
    caught.turn -= (caught.swing * SWING.spring + caught.turn * SWING.brake) * seconds;
    caught.swing = Math.max(-SWING.most, Math.min(SWING.most, caught.swing - (hand2.x - caught.x) * SWING.drag + caught.turn * seconds));
    caught.x = hand2.x;
    caught.y = Math.min(lowest, hand2.y + caught.hang);
  }
  var landingY = (floor2, { x, y }) => landingOf(floor2, y, DROP, x).y;
  function seatUnder({ body: body2, x, y }, floor2, guests, bays) {
    if (body2.kind === "cat")
      return null;
    const sitters = [...guests.filter((one) => one.isSitting), ...bays.flatMap(everyone).flatMap((who) => who.seat ?? [])];
    return seatAt(floor2.seats.filter((seat2) => !sitters.some((one) => Math.hypot(one.x - seat2.x, one.y - seat2.y) < 6)), { x, y }) ?? null;
  }
  function letGo(caught, floor2, guests, bays) {
    if (caught.floorY !== null)
      return;
    const { vx, vy } = caught.pull;
    if (Math.hypot(vx, vy) > THROW.from) {
      caught.flight = { vx: Math.max(-THROW.most, Math.min(THROW.most, vx)), bounces: 0 };
      caught.speed = -Math.min(THROW.up, 50 + Math.hypot(vx, vy) * 0.25);
      caught.floorY = landingY(floor2, { x: caught.x, y: caught.y + Math.max(-60, Math.min(60, vy * 0.2)) });
      return;
    }
    caught.seat = seatUnder(caught, floor2, guests, bays);
    caught.floorY = caught.seat?.y ?? landingY(floor2, caught);
  }
  function carry(caught, hand2, lowest, floor2, seconds) {
    if (caught.body.kind === "worker" && caught.body.who.isLeaving)
      caught.floorY ??= landingY(floor2, caught);
    if (caught.floorY === null) {
      hang2(caught, hand2, lowest, seconds);
      return false;
    }
    if (caught.flight !== null)
      return fly(caught, caught.flight, caught.floorY, floor2, seconds);
    caught.speed += GRAVITY * seconds;
    const far = caught.floorY - caught.y;
    caught.y += Math.sign(far) * Math.min(Math.abs(far), caught.speed * seconds);
    return Math.abs(caught.floorY - caught.y) < 0.01;
  }
  function fly(caught, flight, floorY, floor2, seconds) {
    caught.x += flight.vx * seconds;
    const [left, right] = [floor2.from + THROW.edge, floor2.to - THROW.edge];
    if (caught.x < left || caught.x > right) {
      caught.x = Math.max(left, Math.min(right, caught.x));
      flight.vx *= -0.7;
    }
    caught.speed += GRAVITY * seconds;
    caught.y += caught.speed * seconds;
    if (caught.y < floorY || caught.speed < 0)
      return false;
    caught.y = floorY;
    flight.bounces += 1;
    flight.vx *= 0.6;
    caught.speed *= -THROW.keep;
    return flight.bounces >= THROW.bounces || caught.speed > -30;
  }
  function land(caught, guests, floor2, isStill) {
    const { body: body2, x, y, seat: seat2 } = caught;
    const daze = isStill ? 0 : caught.flight !== null ? DIZZY.thrown : isShaken(caught) ? DIZZY.shaken : 0;
    if (body2.kind === "guest") {
      dropGuest(body2.who, guests, floor2, { x, y }, Math.random, seat2);
      if (daze > 0)
        body2.who.act = soloAct("dizzy", daze);
      if (isStill)
        settleGuest(body2.who, floor2);
      return;
    }
    if (body2.kind === "cat") {
      const home2 = { lane: WALL, x: Math.max(floor2.from + 8, Math.min(floor2.to - 8, x)), dy: 0 };
      Object.assign(body2.who, { x, y, pause: Math.max(DAZE, daze), path: wayBack(floor2, { x, y }, home2) });
      return;
    }
    const { bay, who } = body2;
    const inside = (spot) => ({ x: turned(bay, spot.x - bay.spot.x), y: spot.y - bay.spot.y });
    const home = { lane: bay.row, x: bay.spot.x + turned(bay, LANE), dy: 0 };
    if (seat2 === null)
      putDown(bay, who, inside({ x, y }), wayBack(floor2, { x, y }, home).map(inside));
    else
      putDown(bay, who, inside(seat2), [seat2.out, ...wayBack(floor2, seat2.out, home)].map(inside), seat2);
    who.daze = daze;
    who.pause = Math.max(who.pause, daze);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/lines.ts
  var LINES = {
    idle: [
      "I am paid by the lap.",
      "My mug has its own desk.",
      "This is my busy walk.",
      "Step 9000 and still no desk.",
      "I came for the snacks.",
      "Has anyone seen my other mug?",
      "The plant agreed with my plan.",
      "I named the bug Kevin.",
      "It works if nobody looks at it.",
      "Tea first, then the universe.",
      "I am between two meetings.",
      "My meeting was a nice nap.",
      "The cat approved my code.",
      "The cat closed my ticket.",
      "I sort my tabs by feelings.",
      "One more tab and I can fly.",
      "I fixed it by sighing loudly.",
      "The printer and I are friends now.",
      "Do not wake the wizard.",
      "That chair looks very wise.",
      "I am on a very short trip.",
      "Left foot, right foot, repeat.",
      "I forgot why I came over here.",
      "Now I remember. No, it is gone.",
      "I have a map of the snack shelf.",
      "My to-do list has a to-do list.",
      "I wrote a test for my sandwich.",
      "The sandwich passed. I ate it.",
      "Zero bugs found. Zero looked for.",
      "My function returned early today.",
      "My code compiles in my dreams.",
      "The deadline waved at me.",
      "I waved back at the deadline.",
      "Deadlines look smaller from here.",
      "This floor has excellent pixels.",
      "I counted the floor boards twice.",
      "Someone polished my pixels today.",
      "I am small but well rendered.",
      "My knees are four pixels tall.",
      "I walk in perfect right angles.",
      "Nice weather in that window.",
      "It is always sunny in our window.",
      "The clock and I disagree again.",
      "Is it lunch in any time zone?",
      "My tea wears a tiny jacket.",
      "My tea is cached.",
      "Cold coffee is just patient coffee.",
      "I take my coffee with extra coffee.",
      "The coffee machine knows my name.",
      "Decaf is a brave idea.",
      "I speak three dialects of beep.",
      "Beep. Sorry, I meant hello.",
      "My robot friend tells dry jokes.",
      "The robot laughed. We all did.",
      "I asked the AI. It asked me back.",
      "The AI said please. I felt rich.",
      "Someone is thinking very hard here.",
      "I can hear the tokens flowing.",
      "So many tokens, so little cake.",
      "My context window has curtains.",
      "I keep my best ideas in a drawer.",
      "The drawer is stuck, as always.",
      "I left a comment on the fridge.",
      "The fridge replied: LGTM.",
      "I reviewed the couch. Approved.",
      "That sofa needs a second reviewer.",
      "I merge my socks every morning.",
      "My socks have a merge conflict.",
      "I pushed a door that said pull.",
      "Then I pulled. Great teamwork.",
      "I rebased my lunch onto dinner.",
      "My branch has leaves on it.",
      "I water the plants and the logs.",
      "The logs say all is well. Mostly.",
      "I read the manual. Lovely ending.",
      "Chapter two of the docs made me cry.",
      "Who wrote this? Oh. It was me.",
      "Past me left a very odd note.",
      "Future me will be so proud.",
      "I left future me a biscuit.",
      "Version two will have wheels.",
      "I am still in early access.",
      "I was a rounding error once.",
      "I start counting at zero.",
      "That makes this my first lap.",
      "A semicolon followed me home;",
      "I found a comma under the desk.",
      "Spaces are just shy tabs.",
      "I like my indents cozy.",
      "My favorite key is Escape.",
      "My keyboard is full of crumbs.",
      "The crumbs are load-bearing.",
      "Please hold, I am buffering.",
      "My inner loading bar is stuck.",
      "Ninety-nine percent done since May.",
      "Almost done is a lifestyle.",
      "I have a plan. It has a hole.",
      "The hole has a plan as well.",
      "We should talk. Or wave. Hi!",
      "Hello! That was my whole meeting.",
      "This could have been a wave.",
      "My calendar is a work of fiction.",
      "I blocked two hours for blinking.",
      "Let us circle back to the cake.",
      "I am the quick sync.",
      "Agenda: one, snacks. Two, naps.",
      "I bring good vibes and a stapler.",
      "The stapler is my travel buddy.",
      "I took the stairs. Both pixels.",
      "My shoes run on batteries.",
      "I dust the servers with love.",
      "The server hums my favorite tune.",
      "I told the server a bedtime story.",
      "It went to sleep mode. So sweet.",
      "I parked my cache by the ferns.",
      "The bookshelf is mostly manuals.",
      "I borrowed a book about shelves.",
      "It was a long read. Very flat.",
      "My rubber duck wants a raise.",
      "The duck found it in a minute.",
      "I owe that duck a small lake.",
      "I am not lost. I am exploring.",
      "I walk in circles for precision.",
      "Every loop needs a good exit.",
      "I found the exit. It was a door.",
      "Someone left the light mode on.",
      "Dark mode is just cozy mode.",
      "I dream in sixteen colors.",
      "My hat is a feature flag.",
      "I shipped a smile this morning.",
      "No rollback on smiles, please.",
      "Quiet, the advisor is loading."
    ],
    party: [
      "It is done! Everybody wiggle!",
      "I only know this one move.",
      "My feet passed all the tests!",
      "Green ticks and disco lights!",
      "Ship it and shake it!",
      "This is my release dance.",
      "Who put the ball up there? Thanks!",
      "Deployed! To the dance floor!",
      "My knees have gone async!",
      "Left, right, commit, spin!",
      "Best stand-up meeting ever!",
      "Somebody ask the plant to dance!",
      "My elbows are out of beta!",
      "One task less, one twirl more!",
      "The disco ball winked at me!"
    ],
    alarm: [
      "Hello! We have a question!",
      "Your turn! No rush. Tiny rush.",
      "Human needed at this desk!",
      "I have a sign and I will use it!",
      "Psst! Claude is waiting for you!",
      "One small answer, please!",
      "I practiced this pose for you!",
      "We are stuck. Politely stuck.",
      "Look at my sign! It is so red!",
      "Paging our favorite human!",
      "Only you can press that button!",
      "This arm is getting tired. Help!",
      "We kept your seat warm!",
      "Question time! Bring your brain!",
      "We saved the fun decision for you!"
    ],
    held: [
      "Wheee!",
      "Oh! I can see my desk from here!",
      "Is this the cloud?",
      "I did not book this flight!",
      "Up is a new direction for me!",
      "My feet are in airplane mode!",
      "Careful, I am full of coffee!",
      "Is this a promotion?",
      "I am being escalated!",
      "So this is drag and drop!",
      "Tell my coffee I will be back!",
      "My step counter is so confused!",
      "I can see the snacks!",
      "Hi there, giant pointer!",
      "Gravity, are you there?",
      "This was not on my calendar!",
      "Am I a file now?",
      "Higher! No, wait! Lower!",
      "Mind the hat! Mind the hat!",
      "Please keep me upright!"
    ],
    dropped: [
      "Nailed the landing.",
      "Again! Again!",
      "Ten out of ten. Would fall again.",
      "The floor is still there. Good.",
      "I meant to do that.",
      "Soft reset complete.",
      "Back to earth, back to work.",
      "Now, where was I?",
      "Who moved my desk?",
      "I think I left my stomach up there.",
      "Smooth as a clean deploy.",
      "Landed in production!",
      "My knees filed a ticket.",
      "I shall walk from here, thanks.",
      "That was a very short holiday.",
      "Rebooting legs. Please wait.",
      "All parts still attached!",
      "Same time tomorrow?",
      "I dropped by to say hello.",
      "Five stars for the legroom."
    ],
    thrown: [
      "I believe I can fly!",
      "That was not in my contract.",
      "Ten points for the landing?",
      "My ancestors saw that.",
      "I left my shoe up there.",
      "Is this the new elevator?",
      "Ground control, I am down.",
      "Again! No wait. Never again.",
      "I felt every single bounce.",
      "HR will hear about this.",
      "Smooth as a brick.",
      "I want a helmet."
    ],
    dizzy: [
      "Why are there three of you?",
      "The room started it.",
      "I am not a snow globe.",
      "Please stop the office.",
      "Which way is down?",
      "I can hear colors now.",
      "My coffee is a milkshake now.",
      "So many little stars.",
      "I need to sit. I am sitting?",
      "Shaken, not stirred.",
      "Round and round we went.",
      "Hold the floor for me."
    ]
  };
  var DIALOGUES = [
    ["Is it Friday yet?", "It is always Monday here."],
    ["Did you try to restart it?", "I restarted myself. Twice."],
    ["Who broke the build?", "The build was already sad."],
    ["Nice mug!", "It holds most of my hope."],
    ["I fixed the bug.", "You named it Steve and kept it."],
    ["What is your job here?", "I walk with great purpose."],
    ["Shall we have a meeting?", "We could also have cake."],
    ["My code has no errors.", "Your code has no lines."],
    ["The cat stole my chair.", "The cat was here before you."],
    ["Do you work with Claude?", "We share a very large sofa."],
    ["I need a vacation.", "You came back this morning."],
    ["Is this seat taken?", "Emotionally, yes."],
    ["I heard a server cry.", "That was me. In the server room."],
    ["Tabs or spaces?", "Naps."],
    ["How was your weekend?", "It compiled."],
    ["Did you read my email?", "I framed it."],
    ["The boss is looking.", "Quick, look at a chart!"],
    ["I had a dream about work.", "Did they pay you for it?"],
    ["Is the coffee fresh?", "It is older than the project."],
    ["I will start my diet now.", "There is pizza in the hall."],
    ["What does this button do?", "Meetings. It makes meetings."],
    ["You look tired.", "This is my standby mode."],
    ["I forgot my password.", "So did everybody. We are free!"],
    ["Any plans tonight?", "Sleep, with a stretch goal."],
    ["Have you seen my pen?", "It has seen things too."],
    ["We ship tomorrow.", "You said that last tomorrow."],
    ["I am a people person.", "You are a cactus, Greg."],
    ["Can you keep a secret?", "I forget them right away."],
    ["This plant is plastic.", "Do not tell the plant."],
    ["Race you to the sofa!", "I am already there in spirit."]
  ];
  var MEOW = { held: "Meow?!", dropped: "Purr.", purr: "Purrrrr..." };
  function deckOf(lines, roll2 = Math.random) {
    const deck = [...lines];
    for (let i = deck.length - 1;i > 0; i -= 1) {
      const j = Math.floor(roll2() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    let at = -1;
    return () => deck[at = (at + 1) % deck.length];
  }
  var WIDE = 24;
  function inRows(words) {
    if (words.length <= WIDE)
      return words;
    const [gap] = [...words.matchAll(/ /g)].map((one) => one.index).sort((a, b) => Math.abs(2 * a + 1 - words.length) - Math.abs(2 * b + 1 - words.length));
    return gap === undefined ? words : `${words.slice(0, gap)}
${words.slice(gap + 1)}`;
  }
  var EDGE3 = 3;
  var TAIL = 7;
  var within = (at, from, to) => Math.max(from, Math.min(to, at));
  function bubbleAt(head3, size, room, gap, wasLeft) {
    const hasRoom2 = (isLeft2) => isLeft2 ? head3.x - gap - size.w >= EDGE3 : head3.x + gap + size.w <= room.w - EDGE3;
    const isLeft = hasRoom2(wasLeft) ? wasLeft : hasRoom2(!wasLeft) ? !wasLeft : head3.x > room.w / 2;
    const x = Math.round(within(isLeft ? head3.x - gap - size.w : head3.x + gap, EDGE3, room.w - EDGE3 - size.w));
    const y = Math.round(within(head3.y - size.h / 2, room.top + EDGE3, room.bottom - EDGE3 - size.h));
    return { x, y, isLeft, tail: Math.round(within(head3.y - y, TAIL, size.h - TAIL)) };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/fx.ts
  var INK3 = "#3a2a3f";
  var RED3 = tone("#d8503f", 0.8);
  var GOLD3 = tone("#f0b93f", 0.9);
  var FACE = tone("#f4c752", 0.7);
  var BLUE2 = tone("#5b9fc9");
  var SKIN2 = tone("#eab98c", 0.8);
  var PAPER2 = tone("#f6efe2", 0.7);
  var KRAFT = tone("#c99a64", 0.8);
  var CHEESE = tone("#f2c65a", 0.8);
  var CRUST = tone("#c98445");
  var SALAMI = tone("#c4483a", 0.7);
  var letters = (c) => ({ d: c.deep, s: c.shade, b: c.base, l: c.light, g: c.glint });
  var art = (x, y, rows, colors) => (pix) => pix.rows(x, y, rows, colors);
  var face = (pix) => pix.oval(13, 10.5, 7.5, 7.5, (dx, dy) => Math.hypot(dx + 0.3, dy + 0.35) < 0.5 ? FACE.light : dx * 0.6 + dy > 0.62 ? FACE.shade : FACE.base);
  var on = (x, y, rows, colors) => (_pix, all) => all.rows(x, y, rows, colors);
  var HAND2 = { h: SKIN2.base, g: SKIN2.light, s: SKIN2.shade, k: "#8a4f42" };
  var ROCK = [".ggg.ggg.ggg....", "ghhhkhhhkhhhkgg.", "ghhhkhhhkhhhkhhs", "ghhhkhhhkhhhkhhs", "ghhhkhhhkhhhkhhs", "hhhhkhhhkhhhkhhs", "kkkkkkkkkkkkhhhs", "gggggggggggkhhhs", "ghhhhhhhhhhhkhhs", "ghhhhhhhhhhhkhhs", "skkkkkkkkkkkhhss", ".hhhhhhhhhhhhss.", "..hhhhhhhhhhss..", "...ssssssssss..."];
  var FLAT = ["........gg.......", "........ghh.gg...", "....gg..ghh.ghh..", "....ghh.ghh.ghh..", "....ghh.ghh.ghh..", "....ghh.ghh.ghhgg", "....ghhkghhkghhgh", "....ghhkghhkghhhh", "gg..ghhhhhhhhhhhh", "ghh.ghhhhhhhhhhhs", ".ghhhhhhhhhhhhhhs", "..ghhhhkkhhhhhhs.", "...hhhhhhkkhhhhs.", "....hhhhhhhhhhs..", ".....hhhhhhhss...", "......ssssss....."];
  var VEE = ["gg...........gg.", "ghh.........ghh.", "ghhh.......ghhs.", ".ghh.......ghh..", ".ghhh.....ghhs..", "..ghh.....ghh...", "..ghhh...ghhs...", "...ghh...ghh....", "...ghhh.ghhs.gg.", "....ghhhhhhkghhs", "..gggggghhhkhhhs", ".ghhhhhhkhhkhhhs", ".ghhhhhhkhhkhhss", ".skkkkkkhhhhhhs.", "..hhhhhhhhhhss..", "...sssssssss...."];
  var BIG_STAR = [".......gg.......", ".......gb.......", "......gbbb......", "......gbbb......", ".....gbbbbb.....", "gggggbbbbbbbbbss", ".glbbbbbbbbbbss.", "..glbbbbbbbbss..", "...glbbbbbbss...", "...glbbbbbbs....", "...gbbbbbbbbs...", "..glbbbbbbbbs...", "..gbbbbs.sbbbs..", "..gbbs.....sbs..", "..s..........s.."];
  var PICTURES = {
    heart: [art(6, 5, ["..bbb....bbb..", ".bgglb..bbbbb.", "bglbbbbbbbbbbb", "bgbbbbbbbbbbbs", "blbbbbbbbbbbbs", "bbbbbbbbbbbbbs", ".bbbbbbbbbbbs.", "..bbbbbbbbbs..", "...bbbbbbbs...", "....bbbbbs....", ".....bbbs.....", "......bs......"], letters(RED3))],
    angry: [art(5, 3, [".....bb..bb.....", ".....bb..bs.....", ".....bb..bs.....", "....bbb..bbs....", "bbbbbb....bbbbbb", "bbbbs......sssss", "................", "................", "................", "................", "bbbbb......bbbbb", "sssbbb....bbssss", "....bbb..bbs....", ".....bb..bs.....", ".....bb..bs.....", ".....ss..ss....."], letters(RED3))],
    music: [art(5, 3, ["......bbbbbbbbbb", "......bbbbbbbbbb", "......bbbbbbbbbb", "......bb......bb", "......bb......bb", "......bb......bb", "......bb......bb", "......bb......bb", "......bb......bb", "..llbbbb..llbbbb", ".lbbbbbb.lbbbbbb", ".bbbbbbs.bbbbbbs", "..bbbbs...bbbbs."], letters(tone("#7c62a8")))],
    laugh: [face, on(8, 7, [".kk....kk.", "k..k..k..k", "..........", "..........", "kkkkkkkkkk", "kwwwwwwwwk", "kmmmmmmmmk", ".kmmttmmk.", "..kkkkkk.."], { k: INK3, w: "#ffffff", m: "#7a2f34", t: "#e57f74" })],
    sweat: [face, on(8, 8, ["kk.....kk.", "kk.....kk.", "..........", "..........", "..........", ".kkkkkkk..", ".kwwwwwk..", "..kkkkk..."], { k: INK3, w: "#ffffff" }), art(17, 3, ["..l..", "..b..", ".lbb.", ".gbb.", "lgbbs", "gbbbs", "bbbbs", ".sss."], letters(BLUE2))],
    coffee: [
      (pix) => {
        for (let j = 0;j < 9; j += 1) {
          const cut = Math.floor(j / 4);
          pix.rect(8 + cut, 10 + j, 10 - 2 * cut, 1, j > 1 && j < 7 ? KRAFT.base : PAPER2.base).rect(8 + cut, 10 + j, 2, 1, j > 1 && j < 7 ? KRAFT.light : PAPER2.glint).rect(16 - cut, 10 + j, 2, 1, j > 1 && j < 7 ? KRAFT.shade : PAPER2.shade);
        }
      },
      (pix) => pix.rect(7, 8, 12, 2, "#6b4a52").rect(8, 7, 10, 1, "#8d6a6c"),
      (_pix, all) => {
        for (const x of [10, 14])
          all.rect(x, 2, 1, 1, "#a99db3").rect(x + 1, 3, 1, 2, "#a99db3").rect(x, 5, 1, 1, "#a99db3");
      }
    ],
    game: [art(4, 5, ["...llll....llll...", "..lbbbbllllbbbbs..", ".lbbkbbbbbbbbrbbs.", ".lbkkkbbbbbbybgbs.", "lbbbkbbkbbkbbubbbs", "lbbbbbbbbbbbbbbbbs", "lbbbbbbbbbbbbbbbbs", "bbbbbssssssssbbbbs", "bbbbs........sbbbs", "bbbs..........sbbs", ".ss............ss."], { ...letters(tone("#7a80a8")), k: "#2a2740", r: "#ff8a70", y: "#f7cf5e", g: "#6fe0a4", u: "#8fc8ff" })],
    water: [
      (pix) => {
        for (let j = 0;j < 14; j += 1) {
          const cut = Math.floor(j / 5);
          pix.rect(7 + cut, 4 + j, 12 - 2 * cut, 1, j < 4 ? "#e6f1f2" : j === 4 ? "#b5e0ee" : BLUE2.light).rect(17 - cut, 4 + j, 2, 1, j < 4 ? "#c9dde2" : BLUE2.base);
        }
      },
      (_pix, all) => all.rect(9, 6, 1, 9, "#ffffff").rect(13, 11, 2, 2, "#c4e8f3").rect(11, 14, 1, 1, "#c4e8f3")
    ],
    book: [
      (pix) => pix.rect(8, 15, 13, 3, PAPER2.base).rect(8, 16, 13, 1, PAPER2.shade),
      (pix) => slab(pix, 6, 3, 15, 12, tone("#4f86a0"), 0).rect(6, 3, 3, 15, tone("#4f86a0").shade),
      (_pix, all) => all.rect(11, 6, 7, 1, GOLD3.light).rect(11, 8, 5, 1, GOLD3.light).rect(16, 14, 2, 6, RED3.base)
    ],
    star: [art(5, 3, BIG_STAR, letters(GOLD3))],
    coin: [(_pix, all) => all.put(coin(0), 6, 3)],
    rock: [art(5, 4, ROCK, HAND2)],
    paper: [art(4, 3, FLAT, HAND2)],
    scissors: [art(5, 3, VEE, HAND2)],
    question: [art(8, 4, ["..lllbbb..", ".lbbbbbbb.", "lbbb..bbbs", "lbb....bbs", ".......bbs", "......bbbs", "....bbbbs.", "....bbbs..", "....bbs...", "..........", "....bbs...", "....bbs...", "....sss..."], letters(tone("#3d6fb8")))],
    idea: [
      (pix) => pix.oval(13, 8.5, 5.5, 5.5, (dx, dy) => dx + dy > 0.6 ? GOLD3.light : "#ffe88a").rect(11, 13, 4, 1, GOLD3.light).rect(9, 6, 2, 3, "#fffdf0"),
      (pix) => pix.rect(11, 14, 4, 2, "#b9c0cc").rect(11, 16, 4, 1, "#8b90a5").rect(12, 17, 2, 1, "#8b90a5"),
      (_pix, all) => {
        for (const [x, y, x1, y1] of [[4, 9, 5, 9], [20, 9, 21, 9], [5, 3, 6, 4], [20, 3, 19, 4], [5, 15, 6, 14], [20, 15, 19, 14]])
          all.line(x, y, x1, y1, GOLD3.shade);
      }
    ],
    gift: [
      (pix) => slab(pix, 6, 10, 15, 8, RED3, 0).rect(12, 10, 3, 8, GOLD3.base),
      (pix) => slab(pix, 5, 7, 17, 4, RED3, 0).rect(12, 7, 3, 4, GOLD3.light),
      art(8, 3, [".bb.....bb.", "b.lb...lb.b", "bb.bblbb.bb", ".bbbbbbbbb."], letters(GOLD3))
    ],
    pizza: [art(5, 3, ["....bbbbbbbb....", "..bbllllllbbbb..", ".blllbbbbbbbbbs.", "bbbssssssssssbbs", ".yyyyyyyyyyyyyy.", "..yyrryyyyyyyz..", "..yrrrryyyrrrz..", "...rrrryyrrrr...", "...yrryyyyrrz...", "....yyyyyyyy....", "....yyyrryyz....", ".....yrrrry.....", ".....yyrryz.....", "......yyyy......", "......yyyz......", ".......yy......."], { ...letters(CRUST), y: CHEESE.base, z: CHEESE.shade, r: SALAMI.base })],
    ball: [(_pix, all) => all.put(football(0), 6, 3)],
    talk: [on(4, 6, ["kk.....kk.......", "kk.....kk.......", "kk.....kk.......", "kkkkk..kk..kkkk.", "kk..kk.kk.....kk", "kk..kk.kk..kkkkk", "kk..kk.kk.kk..kk", "kk..kk.kk.kk..kk", "kkkkk..kk..kkkkk"], { k: INK3 })],
    cry: [face, on(7, 7, ["kkkk....kkkk", ".tt......tt.", ".tt......tt.", ".tt..kk..tt.", ".tt.kmmk.tt.", ".tt.kmmk.tt.", ".tt.kkkk.tt.", ".tt......tt.", ".tt......tt.", ".uu......uu."], { k: INK3, t: BLUE2.light, u: BLUE2.base, m: "#7a2f34" })],
    cool: [face, on(4, 7, ["kkkkkkkkkkkkkkkkkk", "..kwkkkk..kwkkkk..", "..kkkkkk..kkkkkk..", "...kkkk....kkkk...", "..................", "..................", ".......k....k.....", "........kkkk......"], { k: INK3, w: "#b9c6e6" })]
  };
  function emote(name) {
    return shape(26, 27, false).put(lay(26, 27)(...PICTURES[name])(), 0, 0);
  }
  var DUST = tone("#f3eadb", 0.5);
  var puff2 = (cx, cy, r) => (pix) => pix.oval(cx, cy, r, r, (dx, dy, _x, y) => {
    const n = dx * 0.5 + dy * 0.85 + (y - 36) / 90;
    return Math.hypot(dx, dy) > 1 - 1.2 / r ? n < 0.1 ? DUST.shade : null : n < -0.45 ? DUST.glint : n > 0.45 ? "#e4d3c4" : DUST.base;
  });
  var SHIRTS = [tone("#4f86a0"), tone("#b5584a")];
  var HANDS2 = [[SKIN2, "#8a4f42"], [tone("#b97a4e", 0.8), "#5f3526"]];
  var limb = (i) => ({ p: SHIRTS[i].base, q: SHIRTS[i].light, r: SHIRTS[i].shade, w: "#fbf4e2", h: HANDS2[i][0].base, g: HANDS2[i][0].light, s: HANDS2[i][0].shade, d: HANDS2[i][1], b: "#6b4a52", c: "#8d6a6c", k: "#4a3440" });
  var FIST = ["..................ggggg..", ".................ghhhhhs.", "................ghhhhhhhs", "qqqqqqqqqqqqqqwghhhhhdddd", "ppppppppppppppwhhhhhhhhhs", "ppppppppppppppwggggghdddd", "ppppppppppppppghhhhhdhhhs", "ppppppppppppppghhhhhdhhhs", "pppppppppppppphdddddhdddd", "rrrrrrrrrrrrrrwhhhhhhhhhs", "................hhhhhhhs.", ".................ssssss.."];
  var PUNCH = ["..gg..gg..gg...", ".ghhdghhdghhdgg.", ".ghhdhhhdhhhdhhs", ".ghhdhhhdhhhdhhs", ".ghhdhhhdhhhdhhs", ".ddddddddddhdhhs", ".gggggggghhdhhhs", ".ghhhhhhhhhdhhs.", ".dddddddddhhhhs.", "..hhhhhhhhhhhs..", "...wwwwwwwwww...", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr....", "...qpppppppr...."];
  var KICK = ["....................ccc..", "...................cbbbk.", "...................cbbbbk", "...................cbbbbk", "..................cbbbbbk", "qqqqqqqqqqqqqwwpwwcbbbbbk", "pppppppppppppwwpwwbbbbbbk", "pppppppppppppwwpwwbbbbbbk", "pppppppppppppwwpwwbbbbbk.", "rrrrrrrrrrrrrwwpwwbbbbbbk", "...................bbbbbk"];
  var HEEL = [".kkkkk.kkkkkkk.", "kbbbbbbbbbbbbbb", "cbbbbbbbbbbbbbb", "cbbbbbbbbbbbbb.", ".cbbbbbbbbbb...", ".wwwwwww.......", ".wwwwwww.......", ".ppppppp.......", ".wwwwwww.......", ".wwwwwww.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr.......", ".qpppppr......."];
  var SPARK = ["...g...", "...b...", "gglbbbs", ".gbbbs.", "..bbb..", ".gb.bs.", ".s...s."];
  var spark = (x, y) => art(x, y, SPARK, letters(GOLD3));
  var swirl = (x, y) => on(x, y, ["..kkkk..", ".k....k.", "k..kk..k", "k.k..k.k", "k.k.kk.k", "k..k...k", ".k....k.", "..kkkk.."], { k: "#6d5279" });
  var sheet2 = (x, y) => art(x, y, ["wwwww..", "wttwss.", "wwwwwww", "wttttww", "wwwwwww", "wttttww", "wwwwwww", "wttwwww"], { w: "#fffdf6", t: "#a99e92", s: PAPER2.deep });
  var glasses = (x, y) => on(x, y, [".kkk...kkk.", "kwwwk.kwwwk", "kwwwkkkwwwk", "kwwwk.kwwwk", ".kkk...kkk."], { k: INK3, w: "#cfe6ee" });
  var wisp = (x, y) => (pix) => pix.oval(x, y, 3, 3, DUST.base).rect(x - 2, y - 1, 2, 2, DUST.glint);
  var thrown = ([rows, x, y, who, isFlipped = false]) => (pix) => pix.rows(x, y, isFlipped ? rows.map((row) => [...row].reverse().join("")) : rows, limb(who));
  var SCENES = [
    { bits: [[FIST, 61, 14, 0], [KICK, 2, 33, 1, true], [HEEL, 26, 1, 0]], roots: [[60, 22], [28, 41], [32, 24]], sparks: [[8, 14], [79, 42]], swirls: [[42, 36]], wisps: [[5, 57], [82, 56]], lost: sheet2(54, 1) },
    { bits: [[PUNCH, 50, 1, 1], [KICK, 61, 32, 0], [FIST, 2, 20, 0, true]], roots: [[57, 25], [60, 40], [28, 28]], sparks: [[26, 2], [78, 17]], swirls: [[36, 42], [2, 42]], wisps: [[81, 53], [12, 11]], lost: glasses(37, 1) },
    { bits: [[FIST, 2, 14, 1, true], [HEEL, 48, 1, 1], [FIST, 61, 33, 0]], roots: [[28, 22], [53, 24], [60, 41]], sparks: [[76, 14], [2, 38]], swirls: [[38, 32]], wisps: [[82, 57], [6, 54]], lost: sheet2(33, 1) },
    { bits: [[PUNCH, 24, 1, 0], [KICK, 61, 15, 1], [KICK, 2, 32, 0, true]], roots: [[31, 25], [60, 23], [28, 40]], sparks: [[8, 15], [78, 38]], swirls: [[46, 38], [60, 2]], wisps: [[4, 55], [83, 55]], lost: glasses(42, 2) }
  ];
  var HEAP = [[18, 13, 3, 9.5], [29, 15, 4, 11], [41, 16, 4, 11.5], [53, 11, 6, 9]];
  var CLOUD = { w: 88, h: 64, frames: 4 };
  function cloud2(frame) {
    const { bits, roots, sparks, swirls, wisps, lost } = SCENES[frame];
    const heap2 = (pix) => {
      for (const [j, [y, gap, n, r]] of HEAP.entries())
        for (let i = 0;i < n; i += 1) {
          const [a, b] = [(i * 3 + j + frame) % 4 - 1.5, (i + j * 3 + frame * 3) % 4 - 1.5];
          puff2(44 + (i - (n - 1) / 2) * gap + a, j < 3 ? y + b : y, r + (i + j + frame) % 3 * (j < 3 ? 0.7 : 0.3))(pix, pix);
        }
    };
    return lay(CLOUD.w, CLOUD.h)(...wisps.map(([x, y]) => wisp(x, y)), heap2, lost, ...bits.map(thrown), (_pix, all) => {
      for (const [x, y] of roots)
        puff2(x, y, 9)(all, all);
    }, ...sparks.map(([x, y]) => spark(x, y)), ...swirls.map(([x, y]) => swirl(x, y)))();
  }
  var SMALL_STARS = [
    { rows: ["..b..", "bbbbb", ".bbb.", ".b.b."], c: tone("#c79a4e") },
    { rows: ["...g...", "..gbb..", "ggbbbbs", ".gbbbs.", ".bbsbb.", ".s...s."], c: tone("#e2ad48") },
    { rows: ["....g....", "...gbb...", "ggggbbbss", ".glbbbbs.", "..bbbbb..", ".gbbsbbs.", ".bs...bs."], c: GOLD3 }
  ];
  function dizzy(frame) {
    const stars = [0, 1, 2].map((i) => (i + frame / 4) / 3 * 2 * Math.PI).map((a) => ({ x: 18 + 12.5 * Math.cos(a), y: 6.8 + 3 * Math.sin(a), near: Math.sin(a) })).sort((a, b) => a.near - b.near);
    return lay(36, 14)(...stars.map(({ x, y, near: near2 }) => {
      const { rows, c } = SMALL_STARS[near2 < -0.4 ? 0 : near2 < 0.4 ? 1 : 2];
      return art(Math.round(x - rows[0].length / 2), Math.round(y - rows.length / 2), rows, letters(c));
    }))();
  }
  var BOX2 = tone("#dcc094", 0.55);
  var front = (y) => (pix) => pix.rect(1, y, 50, 6, BOX2.shade).rect(1, y, 50, 1, BOX2.light).rect(1, y + 5, 50, 1, BOX2.deep).rect(22, y + 1, 8, 2, BOX2.deep);
  var slanted = (pix, y, h, c) => {
    for (let j = 0;j < h; j += 1) {
      const cut = Math.floor((h - 1 - j) * 4 / h);
      pix.rect(1 + cut, y + j, 50 - 2 * cut, 1, c);
    }
  };
  function pizza(isOpen) {
    if (!isOpen)
      return lay(52, 24)(front(17), (pix) => {
        slanted(pix, 1, 16, BOX2.base);
        pix.rect(5, 1, 42, 1, BOX2.glint);
      }, (_pix, all) => all.oval(26, 9, 15, 7, RED3.base).rows(18, 4, [".bbbbbbbbbbbbbb.", "bbbbbbbbbbbbbbbb", ".yyyyyyyyyyyyyy.", "..yyrryyyyrryy..", "...yrryyyyrry...", ".....yyrryyy....", "......yrryy.....", ".......yyy......", "........y......."], { b: "#e9a65a", y: "#fbe08a", r: SALAMI.base }))();
    return lay(52, 36)((pix) => {
      slab(pix, 4, 1, 44, 15, BOX2, 1).rect(7, 3, 1, 12, BOX2.shade).rect(44, 3, 1, 12, BOX2.deep).rect(8, 3, 36, 1, BOX2.shade).oval(20, 9, 4, 2, BOX2.shade).oval(31, 11, 3, 1.5, BOX2.shade);
    }, front(29), (pix) => {
      slanted(pix, 15, 14, BOX2.base);
      pix.rect(5, 15, 42, 2, BOX2.shade);
    }, (pix) => pix.oval(26, 22, 20.5, 6.5, (dx, dy) => {
      const [far, a] = [Math.hypot(dx, dy), Math.atan2(dy, dx) / (Math.PI / 3)];
      if (a > 0.1 && a < 1)
        return null;
      return far > 0.84 ? dy > 0.2 ? CRUST.shade : CRUST.base : far > 0.74 ? "#f8dc8c" : Math.abs(a - Math.round(a)) * far < 0.045 ? CHEESE.shade : CHEESE.base;
    }), (_pix, all) => {
      for (const [x, y] of [[24, 25], [13, 23], [14, 19], [24, 17], [34, 19]])
        all.rect(x, y, 4, 2, SALAMI.base).rect(x + 1, y - 1, 2, 1, SALAMI.light);
    })();
  }
  function slice2() {
    return lay(14, 12)(art(1, 1, [".bllllbbbbb.", "bbbbbbbbbbbs", ".yyyyyyyyyz.", ".yyrryyyyyz.", "..yrryyrry..", "...yyyyrr...", "...yyyyyz...", "....yrry....", ".....yy.....", ".....yz....."], { ...letters(CRUST), y: CHEESE.base, z: CHEESE.shade, r: SALAMI.base }))();
  }
  var FUR3 = tone("#a9a3b0");
  function mouse(frame) {
    return lay(22, 12)(frame === 0 ? art(1, 2, ["t.......", ".t......", ".t......", "..tt....", "....tt.."], { t: "#d99a96" }) : art(1, 4, ["........", ".tt.....", "t..t....", "....ttt."], { t: "#d99a96" }), (pix) => {
      for (const x of frame === 0 ? [8, 17] : [10, 14])
        pix.rect(x, 9, 2, 2, FUR3.shade);
    }, art(7, 3, [".....bbb.....", "..llllllbbb..", ".lbbbbbbbbbb.", "lbbbbbbbbbbbb", "bbbbbbbbbbbbb", "bbbbbbbbbbb..", ".sssssssss..."], letters(FUR3)), art(13, 1, ["bpp.", "bppb", ".bb."], { b: FUR3.light, p: "#e9a9a6" }), (_pix, all) => all.rect(17, 5, 1, 2, INK3).rect(20, 6, 1, 1, "#d8706a"))();
  }
  var STEEL2 = tone("#8f97bd", 0.9);
  var LAMPS2 = [["#ffd98a", "#a08a6a"], ["#f7a08c", "#8f6470"], ["#a9f0dc", "#5f8f92"]];
  function ufo(beat2) {
    return lay(30, 16)((pix) => pix.oval(15, 6, 6, 5, (dx, dy) => dx + dy < -0.6 ? "#e4f7f2" : dx > 0.5 ? "#7fb9bd" : "#a5dcd6"), (_pix, all) => all.rows(13, 3, [".gg.", "gggg", "kggk", ".gg."], { g: "#7fb86a", k: INK3 }), (pix) => pix.oval(15, 8.5, 13.5, 3.6, (dx, dy) => dy < -0.3 ? STEEL2.light : dy > 0.4 ? STEEL2.deep : dx > 0.4 ? STEEL2.shade : STEEL2.base), (_pix, all) => {
      for (const [i, x] of [4, 9, 14, 19, 24].entries())
        all.rect(x, 8, 2, 2, LAMPS2[i % 3][(i + beat2) % 2]);
    })();
  }
  var FACES2 = [
    ["....llll....", "..llbbbbbb..", ".lbbbddbbbs.", ".lbbddddbbs.", "lbbddbbbbbbs", "lbbbdddbbbbs", "lbbbbbdddbbs", "lbbbbbbddbbs", ".bbbddddbbs.", ".bbbbddbbss.", "..bbbbbsss..", "....ssss...."],
    ["..llll..", ".lbbbbb.", "lbbddbbs", "lbdddbbs", "lbdbbbbs", "lbddbbbs", "lbbdddbs", "lbbbbdbs", "lbdddbbs", "bbbddbss", ".bbbbss.", "..ssss.."],
    ["..ssss..", ".sbbbbb.", "sbbbbbbl", "sbbllbbl", "sblbbsbl", "sblbbsbl", "sblbbsbl", "sblbbsbl", "sbbssbbl", "sbbbbbbl", ".sbbbbl.", "..ssll.."]
  ];
  function coin(frame) {
    if (frame === 0)
      return lay(14, 14)(art(1, 1, FACES2[0], letters(GOLD3)))();
    if (frame === 2)
      return lay(14, 14)((pix) => pix.rect(6, 1, 2, 12, GOLD3.shade).rect(6, 2, 1, 10, GOLD3.light))();
    return lay(14, 14)(art(3, 1, FACES2[frame === 1 ? 1 : 2], letters(GOLD3)))();
  }
  function envelope2() {
    const c = tone("#c24a3f");
    return lay(12, 16)((pix) => slab(pix, 1, 1, 10, 14, c, 0), (_pix, all) => all.line(1, 1, 5, 5, c.deep).line(10, 1, 6, 5, c.deep).box(4, 6, 4, 4, GOLD3.light, 1))();
  }
  function snowball() {
    return lay(8, 8)((pix) => pix.oval(4, 4, 3, 3, (dx, dy) => dx + dy > 0.5 ? "#c3d3e6" : "#ffffff"))();
  }
  var LEATHER = [
    ["....wwww....", "..wkwwwwkw..", ".wkkwwwwkkw.", ".kkwwkkwwkk.", "wwwwkkkkwwww", "wwwkkkkkkwws", "wwwwkkkkwwws", "kwwwkkkkwwsk", ".kwwwwwwwsk.", ".wwwwwwwwss.", "..wwkkkkss..", "....kkkk...."],
    ["....kkkw....", "..wwkkwwww..", ".wwwwwwwwkk.", ".wwwwwkwwkk.", "kwwwkkkkwwkw", "kkwwkkkkkwws", "kkwkkkkkwwws", "kwwwwkkkwwws", ".wwwwwkwwss.", ".wkkwwwwwkk.", "..kkwwwsks..", "....wsss...."]
  ];
  function football(frame) {
    return lay(14, 14)(art(1, 1, LEATHER[frame], { w: "#fdf9f2", s: "#d3c9d3", k: "#443648" }))();
  }
  function wateringCan() {
    const c = tone("#6fa08c");
    const loop = (pix) => pix.oval(7.5, 10, 6, 7, (dx, dy) => Math.hypot(dx * 1.45, dy * 1.4) < 1 ? null : dy < -0.4 ? c.light : c.base);
    return lay(26, 20)(loop, (pix) => bar(pix, 16, 16, 21, 6, 3, c), (pix) => bar(pix, 18, 3, 24, 6, 2, c), (pix) => slab(pix, 7, 7, 11, 12, c, 0).rect(8, 7, 9, 1, c.deep).rect(7, 15, 11, 1, c.shade))();
  }
  function cup2() {
    return lay(12, 12)((pix) => pix.rect(2, 4, 8, 4, PAPER2.base).rect(3, 8, 6, 3, PAPER2.base).rect(2, 5, 8, 3, KRAFT.base).rect(3, 8, 6, 1, KRAFT.base).rect(8, 4, 2, 4, KRAFT.shade), (pix) => pix.rect(1, 2, 10, 2, "#6b4a52").rect(2, 1, 8, 1, "#8d6a6c"))();
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/props.ts
  var FOOT = -12;
  var STANDS = { plant: [36, 46], cooler: [26, 52], shelf: [46, 56], coffee: [72, 64], door: [48, 68], windows: [86, 56], clock: [28, 28], frames: [50, 30] };
  var alongWall = (turn) => turn === 0 ? [["door", 18, FOOT], ["windows", 57, FOOT - 9], ["coffee", 149, FOOT + 5]] : turn % 2 === 0 ? [["plant", 12, FOOT + 4], ["windows", 50, FOOT - 9], ["frames", 92, FOOT - 17], ["shelf", 124, FOOT + 3], ["cooler", 152, FOOT + 4]] : [["shelf", 18, FOOT + 3], ["shelf", 42, FOOT + 3], ["windows", 88, FOOT - 9], ["clock", 124, FOOT - 17], ["plant", 154, FOOT + 4]];
  var IN_LOUNGE = [["plant", 22, 47], ["shelf", 43, 46], ["shelf", 67, 46], ["plant", 88, 47]];
  var TREE = 3;
  var SPARE = [["plant", 60, 0], ["plant", 112, 0], ["shelf", 86, 0]];
  var idOf = (place4, [name, x]) => `${place4}/${name}:${x}`;
  var GREENS2 = ["#5aa85f", "#7cc47a", "#3f8450"];
  var FEAST_TREES = {
    noel: { half: 13, tall: 40, leaves: ["#4f7d5b", "#6b9a74", "#3d6347"] },
    tet: { half: 13, tall: 40, leaves: ["#efc3c6", "#e2a5ad", "#d18f9c"] }
  };
  var LIES = 5;
  var FALL = 17;
  var standing2 = (place4, dx, dy, one) => {
    const [name, x, base] = one;
    const [w, h] = STANDS[name];
    return { id: idOf(place4, one), x: dx + x, half: w / 4, base: dy + base, tall: h / 2, spread: base < 0 ? 4 : 12, ...name === "plant" && { leaves: GREENS2 } };
  };
  function inBay2(bay, height) {
    const { built, kit, room, spot } = bay;
    const at = (part, x, half, base, tall, leaves) => ({ id: `${bay.id}/${part}`, x: spot.x + turned(bay, x), half, base: spot.y + base, tall, spread: 78 - base, ...leaves && { leaves } });
    const props = room.racks.map((_, i) => at(`rack:${i}`, CORNER.x - i * CORNER.step, 7, 51, 25));
    if (built.has("rug")) {
      const { leaves = {} } = KITS[kit];
      props.push(at("sofa", 142, 23, 77, 31), at("side", 109, 8, 47, 22, leaves.side));
      if (room.racks.length === 0)
        props.push(at("corner", CORNER.x, 10, 51, 30, leaves.corner));
      if (height - needOf(bay) > 44)
        props.push(...SPARE.map((one) => standing2(`${bay.id}/spare`, spot.x, spot.y + height - 8, one)));
    }
    if (built.has("chair"))
      props.push(at("advisor", 92, 12, 76, 33), at("lamp", 110, 6, 75, 27));
    if (built.has("desk"))
      props.push(at("desk", 44, 18, 70, 30));
    for (const item2 of built)
      if (item2.startsWith("desk:"))
        props.push(at(item2, deskOf(Number(item2.slice(5))).x, 18, deskOf(Number(item2.slice(5))).base, 30));
    return props;
  }
  function propsOf(bays, { rows, from, to, end }, fair = null) {
    const { season } = scene();
    const props = bays.filter((bay) => !bay.isLeaving).flatMap((bay) => inBay2(bay, rows[bay.row]?.height ?? 0));
    for (let turn = Math.floor(from / POD);turn * POD < to; turn += 1)
      props.push(...alongWall(turn).map((one) => standing2(`wall/${turn}`, turn * POD, 0, one)));
    for (let x = Math.floor(from / POD) * POD;x < to; x += POD) {
      props.push(...IN_LOUNGE.map((one, i) => ({ ...standing2(`lounge/${x}`, x, end, one), ...i === TREE && season !== null && FEAST_TREES[season] })));
      props.push({ id: `lounge/${x}/sofa`, x: x + 142, half: 23, base: end + 60, tall: 31, spread: 0 });
      for (const at of [52, 92])
        props.push({ id: `lounge/${x}/table:${at}`, x: x + at, half: 18, base: end + 98, tall: 34, spread: 0 });
    }
    for (const { id, x, base, half, tall } of fair?.items ?? [])
      props.push({ id, x, base, half, tall, spread: 0 });
    for (const { id, x, base, half, tall } of fair?.wares ?? [])
      props.push({ id: `ware/${id}`, x, base, half, tall, spread: 0 });
    fair?.dances.forEach(({ x, y }, i) => props.push({ id: `fair/dance:${i}`, x, base: y + 27, half: 33, tall: 0, spread: 0 }));
    return props;
  }
  var propAt = (props, { x, y }) => props.filter((one) => Math.abs(x - one.x) <= one.half && y <= one.base + 1 && y >= one.base - one.tall).sort((a, b) => a.base - b.base).at(-1);
  var SHAKE2 = 0.4;
  var MOVES = [1, -1, 1, -0.5, 0.5, -0.5, 0.5, 0];
  var shaken = new Map;
  var shake = (id, time) => void shaken.set(id, time);
  function swayOf(id, time) {
    const age = time - (shaken.get(id) ?? -Infinity);
    return age >= 0 && age < SHAKE2 ? MOVES[Math.floor(age / SHAKE2 * MOVES.length)] : 0;
  }
  var isShaking = (time) => [...shaken.values()].some((at) => time - at < SHAKE2);
  var count2 = 0;
  function leavesOf({ x, half, base, tall, leaves, spread }, roll2 = Math.random) {
    if (leaves === undefined)
      return [];
    return Array.from({ length: 8 + Math.floor(roll2() * 5) }, () => {
      count2 += 1;
      const from = x + (roll2() * 2 - 1) * (half + 3);
      return { id: count2, from, x: from, y: base - tall * (0.4 + roll2() * 0.55), phase: roll2() * 6, floorY: base + 1 + roll2() * (spread - 1), front: base + spread, age: 0, lies: 0, color: leaves[Math.floor(roll2() * leaves.length)] };
    });
  }
  var fall = (leaves, seconds) => leaves.map((leaf) => {
    if (leaf.y >= leaf.floorY)
      return { ...leaf, lies: leaf.lies + seconds };
    const age = leaf.age + seconds;
    return { ...leaf, age, x: leaf.from + Math.sin(age * 5 + leaf.phase) * 3, y: Math.min(leaf.floorY, leaf.y + FALL * seconds) };
  }).filter((leaf) => leaf.lies < LIES);

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/suite.ts
  var ROOMS = [
    { id: "director", name: "Giám đốc", x: 33.5 },
    { id: "shop", name: "Shop", x: 86 },
    { id: "library", name: "Thư viện", x: 138.5 }
  ];
  var FRAME = { x: 6, y: -6, w: 160, h: 82 };
  var HALF2 = 25;
  var DESK = 68;
  function roomAt(at, { x, y }) {
    if (y < at.y + FRAME.y || y > at.y + FRAME.y + FRAME.h)
      return;
    return ROOMS.find((room) => Math.abs(at.x + room.x - x) <= HALF2 + 2)?.id;
  }
  var suiteBox = ({ x, y }) => ({ x0: x + FRAME.x, x1: x + FRAME.x + FRAME.w, y0: y - 2, y1: y + FRAME.y + FRAME.h });
  var suiteProps = (at) => ROOMS.map(({ id, x }) => ({ id: `suite/${id}`, x: at.x + x, half: HALF2, base: at.y + FRAME.y + FRAME.h, tall: FRAME.h, spread: 0 }));
  function callerAfter(waiting, last) {
    const all = [...waiting].sort((a, b) => (a.room.since ?? 0) - (b.room.since ?? 0) || (a.id < b.id ? -1 : 1));
    return all[(all.findIndex((bay) => bay.id === last) + 1) % all.length];
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/paint.ts
  var INK4 = "#3a2a3f";
  var WALL2 = { plain: "#f4e8cf", beam: "#b98a5e", height: 38 };
  var GLOWS = { run: "#ffb35c", type: "#7db4ff", search: "#5fe3cf", think: "#d9dcf0", wait: "#d9dcf0" };
  var RISE = 6;
  var LONGEST = 300;
  var PILE = { x: 12.5, y: 48, w: 18, h: 25 };
  var pileBox = (bay) => ({ ...PILE, x: bay.isMirrored ? POD - PILE.x - PILE.w : PILE.x });
  var TOP = 50;
  var FACE2 = "'Cascadia Mono', Consolas, monospace";
  var fill = (ctx, color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  var type = (ctx, size, color, align = "left") => {
    ctx.font = `600 ${size}px ${FACE2}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
  };
  var beat2 = (time, seconds) => Math.floor(time / seconds) % 2 === 0;
  function shadow2(ctx, x, y, w) {
    fill(ctx, "rgba(58,42,63,.26)", x - w / 2, y - 0.5, w, 1);
    fill(ctx, "rgba(58,42,63,.13)", x - w / 2 + 1.5, y + 0.5, w - 2, 1);
  }
  var swayed = (id, time, draw2) => nudged(swayOf(id, time), draw2);
  function pictureOf2(name, time) {
    const { phase, season, hour, minute } = scene();
    const step2 = beat2(time, 0.7) ? 0 : 1;
    if (name === "windows")
      return [`windows-${phase}-${season === "noel"}-${step2}`, () => windowsAt(phase, season === "noel", step2)];
    if (name === "clock")
      return [`clock-${hour % 12}-${minute}`, () => clockAt(hour, minute)];
    return [name, exports_room[name]];
  }
  var PANES = [[10.5, 3.5, 10.5, 8.5], [22.5, 3.5, 9.5, 8.5], [10.5, 13.5, 10.5, 8], [22.5, 13.5, 9.5, 8]];
  function paintUfo(ctx, left, top, way, time) {
    const step2 = beat2(time, 0.2) ? 0 : 1;
    const x = left - 8 + way * 50;
    for (const [dx, dy, w, h] of PANES) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(left + dx, top + dy, w, h);
      ctx.clip();
      stamp(ctx, `ufo-${step2}`, () => ufo(step2), x, top + 8 + Math.sin(way * 9) * 2.5);
      ctx.restore();
    }
  }
  function stand2(ctx, name, x, base, id, time) {
    const [w, h] = STANDS[name];
    const [picture, make2] = pictureOf2(name, time);
    swayed(id, time, () => stamp(ctx, picture, make2, x - w / 4, base - h / 2));
    const { ufo: way } = scene();
    if (name === "windows" && way !== null)
      paintUfo(ctx, x - w / 4, base - h / 2, way, time);
  }
  function paintHall(ctx, from, to, seen, bottom, time) {
    tile(ctx, "floor", floor, FOOT, from, to, Math.max(seen, FOOT), bottom);
    if (seen < FOOT)
      paintWall(ctx, from, to, seen, time);
  }
  function paintWall(ctx, from, to, seen, time) {
    const top = FOOT - WALL2.height;
    if (seen < top) {
      fill(ctx, WALL2.plain, from, seen, to - from, top - seen);
      fill(ctx, WALL2.beam, from, top - 2, to - from, 2);
    }
    tile(ctx, "wall", wall, top, from, to, top, FOOT);
    for (let turn = Math.floor(from / POD);turn * POD < to; turn += 1) {
      for (const one of alongWall(turn))
        stand2(ctx, one[0], turn * POD + one[1], one[2], idOf(`wall/${turn}`, one), time);
      const { season } = scene();
      if (season === null)
        continue;
      const step2 = beat2(time, 0.7) ? 0 : 1;
      if (turn === 0)
        stamp(ctx, `door-${season}`, DECOR[season].door, 11.5, FOOT - 31);
      stamp(ctx, `garland-${season}-${step2}`, () => DECOR[season].garland(step2), turn * POD, top);
    }
  }
  function paintCat(ctx, x, y, isWalking, isLeft, time, feeling = null) {
    if (feeling !== null)
      paintEmote(ctx, feeling, x, y - 11);
    const pose = isWalking ? beat2(time, 0.16) ? "a" : "b" : "asleep";
    shadow2(ctx, x, y, 14);
    stamp(ctx, `cat-${pose}`, () => cat(pose), x - 9.5, y - 12, isLeft);
  }
  function paintScreen(ctx, from, to, y, seams) {
    const [left, right] = [Math.floor(from / POD) * POD, Math.ceil(to / POD) * POD];
    const open = [...new Set([...seams, ...Array.from({ length: (right - left) / POD + 1 }, (_, i) => left + i * POD).filter((x) => x < Math.min(...seams) || x > Math.max(...seams))])].sort((a, b) => a - b);
    open.slice(1).forEach((end, i) => {
      const [x, w] = [open[i] + RISE, end - open[i] - 2 * RISE];
      for (let at = 0;at < w; at += LONGEST) {
        const wide = Math.min(LONGEST, w - at);
        fill(ctx, "rgba(30,18,40,.2)", x + at, y + BAND + RISE, wide, 3);
        stretch(ctx, "screen", screen2, 6, x + at, y - RISE, wide);
      }
    });
  }
  var inOrder2 = (things) => things.sort((a, b) => a.y - b.y).forEach(({ draw: draw2 }) => draw2());
  var isBlinking = (time, x) => (time + x * 0.71) % 4.3 < 0.13;
  var sitterOf = (ctx, bay, who, time) => {
    const spot = { x: bay.spot.x + turned(bay, who.x), y: bay.spot.y + who.y };
    return { ...spot, things: (dx, dy) => sitterThings(ctx, { ...dressed3(bay, who.figure), x: spot.x - dx, y: spot.y - dy, isChair: who.seat?.isChair === true }, time) };
  };
  var extraAt = (x, y, draw2, lift2 = 0) => ({ x, y, things: (dx, dy) => [{ y: y - dy + lift2, draw: () => draw2(x - dx, y - dy) }] });
  var boxOf2 = (ctx, { x, y, isOpen }) => extraAt(x, y, (x2, y2) => {
    shadow2(ctx, x2, y2, 27);
    stamp(ctx, `pizza-${isOpen}`, () => pizza(isOpen), x2 - 13, y2 - (isOpen ? 18 : 12));
  });
  var mouseOf = (ctx, { x, y, isFacingLeft }, time) => extraAt(x, y, (x2, y2) => {
    const step2 = beat2(time, 0.08) ? 0 : 1;
    stamp(ctx, `mouse-${step2}`, () => mouse(step2), x2 - 5.5, y2 - 6, isFacingLeft);
  });
  var gainOf = (ctx, { x, y, age, coins }) => extraAt(x, y, (x2, y2) => {
    const [turn, high] = [turnAt(age, 0.12), y2 - 12 * Math.min(1, age)];
    ctx.globalAlpha = Math.min(1, (GAIN - age) * 2);
    stamp(ctx, `coin-${turn}`, () => coin(turn), x2 - 14, high - 7);
    type(ctx, 10, INK4);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]])
      ctx.fillText(`+${coins}`, x2 - 4 + dx, high + dy);
    type(ctx, 10, "#ffd15c");
    ctx.fillText(`+${coins}`, x2 - 4, high);
    ctx.globalAlpha = 1;
  }, 60);
  var GAIN = 2.6;
  var GLOWING = { director: "#ffb35c", shop: "#ff7ab8", library: "#7fe08a" };
  function paintSuiteGround(ctx, plates) {
    stamp(ctx, "suite", suite, FRAME.x, FRAME.y);
    ctx.shadowBlur = 6;
    for (const { id, name, x } of ROOMS) {
      ctx.shadowColor = GLOWING[id];
      type(ctx, 6, "#fff6e4", "center");
      ctx.fillText(tr(name), x, FRAME.y + 10.6);
      type(ctx, 4.5, GLOWING[id], "center");
      ctx.fillText(plates[id] ?? "", x, FRAME.y + 21.1);
    }
    ctx.shadowBlur = 0;
  }
  function paintSuiteEdge(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(FRAME.x, FRAME.y, FRAME.w, 3);
    ctx.clip();
    stamp(ctx, "suite", suite, FRAME.x, FRAME.y);
    ctx.restore();
  }
  function paintSuite(ctx, { waiting, isOut, hot }, time) {
    const step2 = beat2(time, 0.6) ? 0 : 1;
    const head3 = headNow();
    const people = { director: isOut ? null : { name: head3.picture, person: head3.person }, shop: { name: "keeper", person: KEEPER }, library: { name: "librarian", person: LIBRARIAN } };
    const front2 = { director: directorDesk, shop: () => shopCounter(step2), library: () => readingDesk(step2) };
    if (waiting > 0) {
      const light = beat2(time, 0.4) ? 1 : 2;
      stamp(ctx, `beacon-${light}`, () => beacon(light), FRAME.x + BEACON.x / 2, FRAME.y + BEACON.y / 2);
    }
    for (const { id, x } of ROOMS) {
      const [left, top, who] = [x - 25, DESK - 35, people[id]];
      if (id === "director")
        stamp(ctx, "director-chair", directorChair, left, top);
      const mood = isBlinking(time, x) ? "asleep" : hot === id || id === "shop" ? "happy" : "calm";
      if (who)
        stamp(ctx, `${who.name}-bust-${mood}`, () => bust(who.person, mood), left + 6.5, top + (beat2(time + x * 0.37, 0.8) ? 0 : 0.5));
      stamp(ctx, `suite-${id}-${id === "director" ? 0 : step2}`, front2[id], left, top);
      if (who)
        for (const isRight of [false, true])
          stamp(ctx, `${who.name}-hand-${isRight}`, () => hand(who.person, isRight), left + (isRight ? 28.5 : 11.5), top + 19);
    }
  }
  var TAG = { letter: 5, edge: 2, h: 6.5 };
  function paintName(ctx, name, x, low) {
    if (name === "")
      return;
    type(ctx, TAG.letter, "#ffe9a8", "center");
    const w = Math.ceil(ctx.measureText(name).width) + 2 * TAG.edge;
    fill(ctx, "rgba(29,23,51,.88)", Math.round(x - w / 2), low - TAG.h, w, TAG.h);
    ctx.fillStyle = "#ffe9a8";
    ctx.fillText(name, x, low - 1.8);
  }
  var paintDirectorName = (ctx) => paintName(ctx, headNow().name, ROOMS[0].x, DESK - 32);
  function paintMark(ctx, waiting, time) {
    const step2 = beat2(time, 0.35) ? 0 : 1;
    const [x, y] = [ROOMS[0].x, DESK - 38 - step2 * 1.5];
    stamp(ctx, `big-mark-${step2}`, () => bigMark(step2), x - 10, y - 23);
    if (waiting < 2)
      return;
    fill(ctx, INK4, x + 5, y - 10, 10, 9);
    fill(ctx, "#ffe9a8", x + 6, y - 9, 8, 7);
    type(ctx, 6, INK4, "center");
    ctx.fillText(String(Math.min(9, waiting)), x + 10, y - 3.2);
  }
  function paintLaser(ctx, { x, y }, time) {
    const glow = beat2(time, 0.1) ? 0.35 : 0.22;
    fill(ctx, `rgba(255,60,50,${glow})`, x - 2.5, y - 1.5, 5, 3);
    fill(ctx, `rgba(255,60,50,${glow})`, x - 1.5, y - 2.5, 3, 5);
    fill(ctx, "#ff4a3d", x - 1, y - 1, 2, 2);
    fill(ctx, "#ffd9d2", x - 0.5, y - 0.5, 0.5, 0.5);
  }
  var LAMP2 = [[27, 0.35], [21, 0.5], [15, 0.8]];
  var night = null;
  function lampOf() {
    const picture = canvasOf(56, 56);
    const on2 = picture.getContext("2d");
    for (const [r, strength] of LAMP2) {
      on2.fillStyle = `rgba(0,0,0,${strength})`;
      for (let dy = -r;dy < r; dy += 1) {
        const half = Math.round(Math.sqrt(r * r - (dy + 0.5) ** 2));
        on2.fillRect(28 - half, 28 + dy, half * 2, 1);
      }
    }
    return picture;
  }
  function paintDark(ctx, from, to, top, low, lamps, age, lasts) {
    const isFlickering = age < 0.5 || age > lasts - 0.5;
    if (isFlickering && beat2(age, 0.09))
      return;
    night ??= { dark: canvasOf(1, 1), lamp: lampOf() };
    const { dark, lamp: lamp2 } = night;
    Object.assign(dark, { width: Math.ceil(to - from), height: Math.ceil(low - top) });
    const on2 = dark.getContext("2d");
    on2.fillStyle = "rgba(20,18,48,.84)";
    on2.fillRect(0, 0, dark.width, dark.height);
    on2.globalCompositeOperation = "destination-out";
    for (const { x, y } of lamps)
      on2.drawImage(lamp2, Math.round(x - from - 28), Math.round(y - top - 42));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(dark, from, top, dark.width, dark.height);
    ctx.imageSmoothingEnabled = true;
  }
  var leafOf = (ctx, { x, y, floorY, front: front2, age, lies, color }) => ({ x, y: floorY, things: (dx, dy) => [{ y: front2 - dy, draw: () => {
    const [left, top] = [Math.round((x - dx) * 2) / 2, Math.round((y - dy) * 2) / 2];
    const isEdge = lies === 0 && Math.floor(age * 7) % 2 === 0;
    ctx.globalAlpha = Math.min(1, (LIES - lies) * 2);
    if (isEdge)
      fill(ctx, color, left - 0.5, top - 2.5, 1.5, 3);
    else {
      fill(ctx, "rgba(58,42,63,.3)", left - 1.5, top + 0.5, 3.5, 0.5);
      fill(ctx, color, left - 2, top - 0.5, 4, 1);
      fill(ctx, color, left - 1, top - 1, 2.5, 0.5);
    }
    ctx.globalAlpha = 1;
  } }] });
  function sitterThings(ctx, { x, y, person, name, isChair }, time) {
    const seat2 = y - SEAT - 5;
    const mood = isBlinking(time, x) ? "asleep" : "happy";
    const top = { y: seat2 - 7, draw: () => stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), x - 18.5, seat2 - 28.5 - (beat2(time + x * 0.37, 0.9) ? 0.5 : 0)) };
    if (isChair)
      return [top];
    return [top, { y: seat2 + 1, draw: () => stamp(ctx, `${name}-knees`, () => knees(person), x - 10, seat2 - 12.5) }];
  }
  var HIGH2 = 30;
  var TURNS = 4;
  var turnAt = (time, seconds) => Math.floor(time / seconds) % TURNS;
  var headOf = (person, y) => y - 44 + liftOf(person) / 2;
  var paintStars = (ctx, x, y, time) => {
    const turn = turnAt(time, 0.13);
    stamp(ctx, `dizzy-${turn}`, () => dizzy(turn), x - 9, y - 4);
  };
  var paintEmote = (ctx, name, x, y) => stamp(ctx, `emote-${name}`, () => emote(name), x - 6.5, y - 14);
  var HELD = { cup: { make: cup2, w: 12, h: 12 }, can: { make: wateringCan, w: 26, h: 20 }, slice: { make: slice2, w: 14, h: 12 } };
  function actThings(ctx, guest, person, x, y, time) {
    const act2 = guest.act;
    const { emote: feeling, load: load2, mood, hop, aside: aside2, isHidden: isHidden2, isDizzy } = lookOf2(act2);
    const at = x + Math.sign(act2.gap) * aside2;
    const top = y - 44 - hop;
    const things = [];
    if (!isHidden2)
      things.push({ y, draw: () => {
        shadow2(ctx, at, y, 12);
        stamp(ctx, `${guest.id}-body-0-${load2}-${mood}`, () => body(person, 0, load2, mood), at - 18.5, top, guest.isFacingLeft);
        if (act2.held !== null) {
          const { make: make2, w, h } = HELD[act2.held];
          stamp(ctx, `held-${act2.held}`, make2, at + (guest.isFacingLeft ? -7 : 7) - w / 4, top + 33 - h / 2, guest.isFacingLeft);
        }
        if (load2 === "small")
          stamp(ctx, `${guest.id}-grip-small`, () => grip(person, "small"), at - 18.5, top, guest.isFacingLeft);
      } });
    if (feeling !== null)
      things.push({ y: y + HIGH2, draw: () => paintEmote(ctx, feeling, at, headOf(person, y) - hop) });
    if (isDizzy)
      things.push({ y: y + HIGH2, draw: () => paintStars(ctx, at, headOf(person, y), time) });
    const toy = toyOf(act2, scene().season);
    if (toy !== null)
      things.push({ y: y + 1, draw: () => paintToy(ctx, toy, x + act2.gap * toy.way, y, time) });
    return things;
  }
  function paintToy(ctx, { kind, high }, x, y, time) {
    if (kind === "cloud") {
      const turn = turnAt(time, 0.11);
      return stamp(ctx, `cloud-${turn}`, () => cloud2(turn), x - CLOUD.w / 4, y - CLOUD.h / 2 + 1);
    }
    if (kind !== "envelope" && kind !== "gift")
      shadow2(ctx, x, y, 5);
    const step2 = beat2(time, 0.15) ? 0 : 1;
    if (kind === "ball")
      stamp(ctx, `football-${step2}`, () => football(step2), x - 3.5, y - 7 - high);
    if (kind === "snowball")
      stamp(ctx, "snowball", snowball, x - 2, y - 4 - high);
    if (kind === "envelope")
      stamp(ctx, "envelope", envelope2, x - 3, y - 8 - high);
    if (kind === "gift") {
      fill(ctx, INK4, x - 4, y - 8 - high, 8, 7);
      fill(ctx, "#c9543c", x - 3.5, y - 7.5 - high, 7, 6);
      fill(ctx, "#ffd15c", x - 0.5, y - 7.5 - high, 1, 6);
      fill(ctx, "#ffd15c", x - 3.5, y - 5.5 - high, 7, 1);
    }
  }
  function guestThings(ctx, guests, time, dx = 0, dy = 0) {
    return guests.flatMap((guest, i) => {
      const person = guestOf(guest);
      const [x, y] = [guest.x - dx, guest.y - dy];
      const beatOf = time * (guest.pace / 20) + i * 0.37;
      if (guest.isSitting) {
        const things = sitterThings(ctx, { x, y, person, name: guest.id, isChair: guest.seat?.isChair === true }, time);
        const feeling = guest.act?.emote ?? null;
        if (guest.act?.what === "dizzy")
          things.push({ y: y + HIGH2, draw: () => paintStars(ctx, x, y - 22, time) });
        else if (feeling !== null)
          things.push({ y: y + HIGH2, draw: () => paintEmote(ctx, feeling, x, y - 21) });
        return things;
      }
      if (guest.act !== null)
        return actThings(ctx, guest, person, x, y, time);
      const isWalking = guest.path.length > 0 && guest.pause <= 0;
      if (guest.duty !== null)
        return [{ y, draw: () => paintOnDuty(ctx, guest, person, x, y, isWalking, time, i) }];
      const frame = isWalking && beat2(beatOf, 0.2) ? 1 : 0;
      const mood = isBlinking(time, i) ? "asleep" : guest.chat !== null && !isWalking ? "happy" : "calm";
      const hop = isWalking ? frame === 0 ? 0.5 : 0 : guest.chat !== null && beat2(time + i * 0.5, 0.45) ? 0.5 : 0;
      const walker = { y, draw: () => {
        shadow2(ctx, x, y, 12);
        stamp(ctx, `${guest.id}-body-${frame}-${mood}`, () => body(person, frame, "none", mood), x - 18.5, y - 44 - hop, guest.isFacingLeft);
      } };
      return guest.part === "boss" ? [walker, { y: y + HIGH2, draw: () => paintName(ctx, headNow().name, x, headOf(person, y)) }] : [walker];
    });
  }
  function paintOnDuty(ctx, { id, duty, isFacingLeft }, person, x, y, isWalking, time, i) {
    const isDancing = duty?.mode === "dance";
    const isUp = isDancing && !isWalking && beat2(time + i % 2 * 0.25, 0.25);
    const load2 = isDancing ? isUp ? "wide" : "none" : "small";
    const frame = isWalking ? beat2(time + i * 0.07, 0.1) ? 1 : 0 : isDancing && !isUp ? 1 : 0;
    const isLeft = isDancing && !isWalking ? beat2(time + i, 1) : isFacingLeft;
    const top = y - 44 - (isUp ? 2 : isWalking && frame === 0 ? 1 : 0);
    shadow2(ctx, x, y, 12);
    stamp(ctx, `${id}-body-${frame}-${load2}-happy`, () => body(person, frame, load2, "happy"), x - 18.5, top, isLeft);
    if (isDancing)
      return;
    stamp(ctx, "alarm-board", alarmBoard, x - 6.5, top + liftOf(person) / 2 - 18);
    stamp(ctx, `${id}-grip`, () => grip(person, "small"), x - 18.5, top, isLeft);
  }
  var paintGuests = (ctx, guests, extras, time) => inOrder2([...guestThings(ctx, guests, time), ...extras.flatMap((one) => one.things(0, 0))]);
  function paintLoungeGround(ctx, from, to, y, bottom, time) {
    if (y > bottom)
      return;
    const first = Math.floor(from / POD) * POD;
    paintScreen(ctx, from, to, y, [first]);
    for (let x = first;x < to; x += POD) {
      for (const [at, base, w] of [[22, 47, 14], [88, 47, 14], [142, 60, 43], [52, 98, 33], [92, 98, 33]])
        shadow2(ctx, x + at, y + base, w);
      for (const one of IN_LOUNGE) {
        const { season } = scene();
        const id = idOf(`lounge/${x}`, one);
        if (season === null || one !== IN_LOUNGE[TREE])
          stand2(ctx, one[0], x + one[1], y + one[2], id, time);
        else {
          const step2 = beat2(time, 0.7) ? 0 : 1;
          swayed(id, time, () => stamp(ctx, `tree-${season}-${step2}`, () => DECOR[season].tree(step2), x + one[1] - 13, y + one[2] - 40));
          stamp(ctx, `gifts-${season}`, DECOR[season].gifts, x + one[1] - 15, y + one[2] - 8);
        }
      }
    }
  }
  function paintLounge(ctx, from, to, y, bottom, guests, extras, fair, time) {
    if (y > bottom)
      return;
    const things = [...fair, ...guestThings(ctx, guests, time), ...extras.flatMap((one) => one.things(0, 0))];
    for (let x = Math.floor(from / POD) * POD;x < to; x += POD) {
      things.push({ y: y + 47, draw: () => swayed(`lounge/${x}/sofa`, time, () => stamp(ctx, "sofa-back", sofaBack, x + 119, y + 29)) });
      things.push({ y: y + 58, draw: () => swayed(`lounge/${x}/sofa`, time, () => stamp(ctx, "sofa-front", sofaFront, x + 119, y + 29)) });
      for (const at of [52, 92]) {
        const spot = [x + at - 18.5, y + 62];
        const id = `lounge/${x}/table:${at}`;
        things.push({ y: y + 80, draw: () => swayed(id, time, () => stamp(ctx, "plain-chair", plainChair, ...spot)) });
        things.push({ y: y + 97, draw: () => swayed(id, time, () => {
          stamp(ctx, "desk", desk, ...spot);
          if (at === 52)
            stamp(ctx, "mug-white", () => mug("#e9e4d8"), ...spot);
          else
            stamp(ctx, "book", book, ...spot);
        }) });
      }
    }
    inOrder2(things);
  }
  var CORNER_BASE = 51;
  var cornerOf = (bay, i) => turned(bay, CORNER.x - i * CORNER.step);
  function paintRacks(ctx, bay, time) {
    bay.room.racks.forEach((rack, i) => {
      const x = cornerOf(bay, i);
      const step2 = rack.status === "run" && beat2(time + i * 0.17, 0.45) ? 1 : 0;
      swayed(`${bay.id}/rack:${i}`, time, () => stamp(ctx, `server-${rack.status}-${step2}`, () => server(rack.status, step2), x - 7, CORNER_BASE - 25));
      if (rack.status !== "fail")
        return;
      for (const shift of [0, 0.7]) {
        const age = (time + shift) % 1.4 / 1.4;
        ctx.globalAlpha = 1 - age;
        fill(ctx, "#8d8899", x - 4 + shift * 6, CORNER_BASE - 29 - age * 8, 3, 3);
        ctx.globalAlpha = 1;
      }
    });
  }
  var dressed3 = (bay, figure2) => ({ person: personOf(bay.id, figure2), name: `${bay.id}/${figure2.id}/${figure2.tint}` });
  function paintSnore(ctx, x, y, time) {
    for (let i = 0;i < 3; i += 1) {
      const age = (time + i * 0.8) % 2.4 / 2.4;
      ctx.globalAlpha = 1 - age;
      type(ctx, 6 + i, "#6b6480");
      ctx.fillText("z", x + i * 4, y - i * 4 - age * 8);
      ctx.globalAlpha = 1;
    }
  }
  function chip(ctx, x, y, icon, time) {
    const isAlert = icon === "wait" || icon === "error" || icon === "wake";
    const sign2 = icon === "think" ? `think${Math.floor(time * 2.5) % 3}` : icon === "sleep" ? "hold" : icon;
    stamp(ctx, `bubble-${sign2}`, () => bubble(sign2), x - 6.5, isAlert && beat2(time, icon === "wake" ? 0.16 : 0.4) ? y - 1 : y);
  }
  var paperChip = (ctx, x, y, kind) => stamp(ctx, `paper-bubble-${kind}`, () => paperBubble(kind), x - 8, y - 3);
  var floorLampOf = (bay) => turned(bay, ADVISOR.x) + (bay.isMirrored ? -18 : 18);
  function paintAdvisor(ctx, bay, x, who, caller, time) {
    const isAwake = bay.awake > 0;
    const isShaking2 = caller !== undefined && !isAwake && beat2(time, 0.08);
    const spot = [x - 12.5 + (isShaking2 ? 1 : 0), 43];
    stamp(ctx, "wing-back", wingBack, ...spot);
    if (who) {
      const { person, name } = dressed3(bay, who.figure);
      const pose = isAwake ? "awake" : time % 3.4 < 1.7 ? "asleep" : "nod";
      stamp(ctx, `${name}-${pose}`, () => dozer(person, pose), ...spot);
    }
    stamp(ctx, "wing-front", wingFront, ...spot);
    if (who) {
      const { person, name } = dressed3(bay, who.figure);
      if (isAwake && caller === undefined)
        stamp(ctx, "tome", tome, ...spot);
      stamp(ctx, `${name}-paws-${isAwake}`, () => paws(person, isAwake), ...spot);
    }
    const isLight = who !== undefined && isAwake;
    swayed(`${bay.id}/lamp`, time, () => stamp(ctx, `lamp-${isLight}`, () => lamp(isLight), floorLampOf(bay) - 7, 48));
  }
  function paintSeated(ctx, bay, who, spot, time) {
    const { icon } = who.figure.act;
    const { person, name } = dressed3(bay, who.figure);
    const { x, y } = spot;
    const isTyping = icon === "type" || icon === "run" || icon === "search";
    const tap = isTyping && beat2(time + x, 0.15) ? 0.5 : 0;
    const nod = beat2(time + x * 0.37, 0.8) ? 0 : 0.5;
    const mood = isBlinking(time, x) ? "asleep" : "calm";
    stamp(ctx, `chair-${person.role}`, () => chair(person.role), x, y);
    stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), x, y + nod);
    return () => {
      stamp(ctx, `mug-${person.role}`, () => mug(person.role), x, y);
      const glow = GLOWS[icon] ?? null;
      if (icon === "read")
        stamp(ctx, "book", book, x, y);
      else
        stamp(ctx, `laptop-${glow}`, () => laptop(glow), x, y);
      stamp(ctx, `${name}-hand-left`, () => hand(person, false), x + 5, y + 19 - tap);
      if (icon === "wait")
        stamp(ctx, `${name}-raised`, () => raised(person), x + 21, y + 4 - (beat2(time, 0.35) ? 1 : 0));
      else
        stamp(ctx, `${name}-hand-right`, () => hand(person, true), x + 22, y + 19 - (isTyping ? 0.5 - tap : 0));
    };
  }
  var LOADS = {
    desk: { make: load, w: 66, h: 42 },
    chair: { make: wingLoad, w: 50, h: 66 },
    laptop: { make: shutLoad, w: 32, h: 12 },
    rug: { make: roll, w: 56, h: 16 }
  };
  function wayOf2({ errand, pause }) {
    if (errand === null || !errand.isHanding)
      return 0;
    const wait = errand.to === "advisor" ? 1.5 : 0.25;
    return Math.max(0, Math.min(1, (stopOf(errand) - pause - wait) / 0.45));
  }
  var loadOf = (who) => who.errand !== null && wayOf2(who) < 0.5 ? "small" : who.carry === null ? "none" : "wide";
  function paintWalker(ctx, bay, who, time) {
    const { person, name } = dressed3(bay, who.figure);
    const isRunning = who.isAstray || who.errand !== null && !who.errand.isHanding;
    const isStanding = who.isSettled || who.errand?.isHanding === true || who.pause > 0 || who.path.length + who.back.length === 0;
    const isFirst = isStanding || beat2(time, isRunning ? 0.09 : 0.14);
    const [x, y] = [who.x - 18.5, who.y - 44 - (!who.isSettled && isFirst ? 0.5 : 0) - (isRunning && isFirst && !isStanding ? 0.5 : 0)];
    const load2 = loadOf(who);
    const mood = load2 !== "none" ? "happy" : isBlinking(time, who.goal.length) ? "asleep" : "calm";
    const frame = isFirst ? 0 : 1;
    shadow2(ctx, who.x, who.y, 12);
    if (who.daze > 0)
      paintStars(ctx, who.x, headOf(person, who.y), time);
    stamp(ctx, `${name}-body-${frame}-${load2}-${mood}`, () => body(person, frame, load2, mood), x, y, who.isFacingLeft);
    if (load2 === "none")
      return;
    const rest = y + liftOf(person) / 2;
    if (who.carry !== null) {
      const { make: make2, w, h } = LOADS[who.carry];
      stamp(ctx, `load-${who.carry}`, make2, who.x - w / 4, rest - h / 2);
    }
    stamp(ctx, `${name}-grip-${load2}`, () => grip(person, load2), x, y, who.isFacingLeft);
  }
  function paintPaper(ctx, bay, who, to) {
    if (who.errand === null)
      return;
    const { kind } = who.errand;
    const way = to ? wayOf2(who) : 0;
    if (way === 1 && who.errand.to === "advisor")
      return;
    const from = { x: who.x, y: who.y - 44 + liftOf(personOf(bay.id, who.figure)) / 2 - 11 };
    const end = to ? { x: to.x, y: to.y - 16 } : from;
    stamp(ctx, `paper-${kind}`, () => paper(kind), from.x + (end.x - from.x) * way - 5.5, from.y + (end.y - from.y) * way - Math.sin(way * Math.PI) * 9);
  }
  function paintAway(ctx, bay, who, time) {
    const seen = asDrawn(bay, who);
    paintWalker(ctx, bay, seen, time);
    paintPaper(ctx, bay, seen, undefined);
  }
  var SLICE = 4;
  function paintHeld(ctx, held, swing, frame, isTurned = false) {
    const pose = frame === 0 ? "a" : "b";
    if (held.kind === "cat")
      return stamp(ctx, `cat-${pose}`, () => cat(pose), swing / 2 - 9.5, -12, held.who.isFacingLeft);
    const isGuest = held.kind === "guest";
    const { person, name } = isGuest ? { person: guestOf(held.who), name: held.who.id } : dressed3(held.bay, held.who.figure);
    const isLeft = (isGuest ? held.who.isFacingLeft : held.who.isFacingLeft !== held.bay.isMirrored) !== isTurned;
    for (let y = 0;y < 44; y += SLICE) {
      const off = Math.round(swing * (y / 44) ** 1.5 * 2) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-32, y - 44, 64, SLICE);
      ctx.clip();
      stamp(ctx, `${name}-body-${frame}-wide-happy`, () => body(person, frame, "wide", "happy"), off - 18.5, -44, isLeft);
      ctx.restore();
    }
    const top = liftOf(person) / 2 - 44;
    if (isGuest && held.who.duty !== null && held.who.duty.mode !== "dance")
      stamp(ctx, "alarm-board", alarmBoard, -6.5, top - 18);
    if (isGuest || held.who.carry === null)
      return;
    const { make: make2, w, h } = LOADS[held.who.carry];
    stamp(ctx, `load-${held.who.carry}`, make2, -w / 4, top - h / 2);
  }
  var SOFA4 = { x: 142, y: 46, seat: 65 };
  function paintResting(ctx, bay, who, isAsleep, time) {
    const { person, name } = dressed3(bay, who.figure);
    const mood = isAsleep ? "asleep" : "happy";
    stamp(ctx, `${name}-bust-${mood}`, () => bust(person, mood), who.x - 18.5, SOFA4.seat - 17.5 - (bay.party > 0 && beat2(time, 0.25) ? 1.5 : 0));
    return () => stamp(ctx, `${name}-knees`, () => knees(person), who.x - 10, SOFA4.seat - 1.5);
  }
  function paintPile(ctx, bay, isHot) {
    const level = levelOf(bay.room.files.length);
    const { x } = pileBox(bay);
    const y = PILE.y - (isHot ? 1.5 : 0);
    shadow2(ctx, x + PILE.w / 2, PILE.y + PILE.h - 1, 13);
    ctx.globalAlpha = isHot ? 1 : 0.8;
    stamp(ctx, `pile-ring-${level}`, () => pileRing(level), x, y);
    ctx.globalAlpha = 1;
    stamp(ctx, `pile-${level}`, () => pile(level), x, y);
  }
  var COLORS2 = ["#ff5fa8", "#4fd8ff", "#ffd24a", "#8cf06a", "#b18cff"];
  var colorAt = (time, i) => COLORS2[(Math.floor(time * 2) + i) % COLORS2.length];
  function paintLights(ctx, bay, time) {
    const [strength, x, top, low] = [Math.min(1, bay.party), 70, BAND + RISE, needOf(bay) - 6];
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.8 * strength;
    fill(ctx, "#8f7fd6", 0, top, POD, low - top);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0;i < 5; i += 1) {
      const [at, y] = [86 + 74 * Math.sin(time * 0.9 + i * 1.7), 62 + 16 * Math.sin(time * 1.3 + i * 2.3)];
      ctx.globalAlpha = 0.42 * strength;
      for (const [w, dy, h] of [[12, -6, 2], [20, -4, 2], [24, -2, 4], [20, 2, 2], [12, 4, 2]])
        fill(ctx, colorAt(time, i), Math.round(at) - w / 2, Math.round(y) + dy, w, h);
      ctx.globalAlpha = 0.16 * strength;
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.lineTo(at - 11, y);
      ctx.lineTo(at + 11, y);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    for (let i = 0;i < 30; i += 1) {
      const fall2 = ((PARTY - bay.party) * (13 + i % 5 * 3) + i * 29) % (low - top);
      ctx.globalAlpha = strength;
      fill(ctx, COLORS2[i % 5], (i * 53 + 6 * Math.sin(time * 2 + i) + POD) % POD, top + fall2, 1.5, beat2(time + i * 0.2, 0.3) ? 1.5 : 0.5);
    }
    ctx.globalAlpha = 1;
    const step2 = beat2(time, 0.5) ? 0 : 1;
    stamp(ctx, `disco-ball-${step2}`, () => discoBall(step2), x - 7, top - 1);
  }
  function paintOwnScreen(ctx, bay) {
    const kit = KITS[bay.kit];
    stretch(ctx, `screen-${bay.kit}`, kit.screen, 6, RISE, -RISE, bay.size - 2 * RISE);
    if (bay.built.has("rug") && bay.size > POD - 1)
      stamp(ctx, `hang-${bay.kit}`, kit.hang, RISE, -RISE);
  }
  var isLimits = (page) => Array.isArray(page);
  var BOARD = { x: 81, y: -49, w: 50, h: 22 };
  function paintBoard(ctx, page, whose, now2) {
    if (whose !== null) {
      fill(ctx, "#120d22", BOARD.x + 14, BOARD.y + BOARD.h - 1, 22, 7);
      fill(ctx, "#3a3150", BOARD.x + 14.5, BOARD.y + BOARD.h - 1, 21, 6.5);
      type(ctx, 4.5, "#ffe9a8", "center");
      ctx.fillText(whose, BOARD.x + 25, BOARD.y + BOARD.h + 4);
    }
    stamp(ctx, "limit-board", limitBoard, BOARD.x, BOARD.y);
    if (!isLimits(page))
      return paintToday(ctx, page);
    const rows = page.slice(0, 2);
    if (rows.length === 0) {
      type(ctx, 5, "#7f8bb0", "center");
      ctx.fillText(tr("chưa có số liệu"), BOARD.x + 25, BOARD.y + 13);
    }
    rows.forEach(({ kind, used, resetsAt }, i) => {
      const y = BOARD.y + (rows.length === 1 ? 7 : 3.5) + i * 8;
      const color = gaugeColor(used);
      type(ctx, 5, "#dfe6ff");
      ctx.fillText(limitName(kind), BOARD.x + 4, y + 4);
      type(ctx, 5, color, "right");
      ctx.fillText(`${used}%${resetsAt === null ? "" : ` ${shortReset(resetsAt, now2)}`}`, BOARD.x + 46, y + 4);
      fill(ctx, "#2f3560", BOARD.x + 4, y + 5.5, 42, 1.5);
      fill(ctx, color, BOARD.x + 4, y + 5.5, 42 * Math.min(100, used) / 100, 1.5);
    });
  }
  function paintToday(ctx, { turns, files, ms }) {
    const rows = [[tr("Hôm nay"), lengthOf(ms), "#ffc24a"], [`✓${turns}`, tr("{n} file", { n: files }), "#5fe0a0"]];
    rows.forEach(([left, right, color], i) => {
      const y = BOARD.y + 8.5 + i * 8;
      type(ctx, 5, i === 0 ? "#dfe6ff" : color);
      ctx.fillText(left, BOARD.x + 4, y);
      type(ctx, 5, color, "right");
      ctx.fillText(right, BOARD.x + 46, y);
    });
  }
  var asDrawn = (bay, who) => bay.isMirrored ? { ...who, x: turned(bay, who.x), isFacingLeft: !who.isFacingLeft } : who;
  function paintDust(ctx, dust) {
    for (const { x, y, age } of dust) {
      ctx.globalAlpha = 1 - age / 0.6;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.7, -0.6], [0.7, -0.6]])
        fill(ctx, "#f6ecd8", x + dx * (8 + age * 26) - 2, y + dy * (4 + age * 18) - 2, 4, 4);
      ctx.globalAlpha = 1;
    }
  }
  var desksOf = (bay) => [
    { item: "desk", goal: "desk", ...LEAD_DESK },
    ...[...bay.built].filter((item2) => item2.startsWith("desk:")).map((item2) => ({ item: item2, goal: `seat:${item2.slice(5)}`, ...deskOf(Number(item2.slice(5))) }))
  ].filter(({ item: item2 }) => bay.built.has(item2));
  function paintBayGround(ctx, bay, spare) {
    if (bay.built.has("rug")) {
      stamp(ctx, `rug-${bay.kit}`, KITS[bay.kit].rug, turned(bay, LEAD_DESK.x) - 30.5, 46);
      shadow2(ctx, turned(bay, SOFA4.x), 77, 43);
      shadow2(ctx, turned(bay, 109), 47, 12);
      if (bay.room.racks.length === 0)
        shadow2(ctx, cornerOf(bay, 0), CORNER_BASE, 13);
      if (spare > 44)
        for (const x of [60, 112])
          shadow2(ctx, x, needOf(bay) + spare - 8, 11);
    }
    bay.room.racks.forEach((_, i) => shadow2(ctx, cornerOf(bay, i), CORNER_BASE, 12));
    if (bay.built.has("chair")) {
      shadow2(ctx, turned(bay, ADVISOR.x), 76, 22);
      shadow2(ctx, floorLampOf(bay), 75, 9);
    }
    for (const { x, base } of desksOf(bay))
      shadow2(ctx, turned(bay, x), base + 1, 33);
  }
  function paintBay(ctx, bay, time, spare, guests, extras, isPileHot) {
    const people = [bay.lead, ...bay.helpers.values()].map((who) => asDrawn(bay, who));
    const advisorX = turned(bay, ADVISOR.x);
    const sofaX = turned(bay, SOFA4.x);
    const kit = KITS[bay.kit];
    const things = guestThings(ctx, guests, time, bay.spot.x, bay.spot.y);
    for (const one of extras)
      things.push(...one.things(bay.spot.x, bay.spot.y));
    const add = (y, draw2) => things.push({ y, draw: draw2 });
    const chips = [];
    const isAsleep = moodOf(bay.room) === "asleep";
    if (bay.built.has("rug")) {
      add(58, () => swayed(`${bay.id}/sofa`, time, () => stamp(ctx, `sofa-back-${bay.kit}`, () => kit.seat?.back() ?? sofaBack(kit.sofa), sofaX - 23, SOFA4.y)));
      add(76, () => swayed(`${bay.id}/sofa`, time, () => stamp(ctx, `sofa-front-${bay.kit}`, () => kit.seat?.front() ?? sofaFront(kit.sofa), sofaX - 23, SOFA4.y)));
      add(47, () => swayed(`${bay.id}/side`, time, () => stamp(ctx, `side-${bay.kit}`, kit.side, turned(bay, 109) - 8.5, 25)));
      if (bay.room.files.length > 0)
        add(71, () => paintPile(ctx, bay, isPileHot));
      if (bay.room.racks.length === 0)
        add(CORNER_BASE, () => swayed(`${bay.id}/corner`, time, () => stamp(ctx, `corner-${bay.kit}`, kit.corner, cornerOf(bay, 0) - 10, CORNER_BASE - 30)));
      if (spare > 44) {
        const base = needOf(bay) + spare - 8;
        add(base, () => SPARE.forEach((one) => stand2(ctx, one[0], one[1], base, idOf(`${bay.id}/spare`, one), time)));
      }
    }
    if (bay.room.racks.length > 0)
      add(CORNER_BASE, () => paintRacks(ctx, bay, time));
    const seated2 = new Set;
    const isSeated = (who) => who.isSettled && who.jobs.length === 0;
    if (bay.built.has("chair")) {
      const who = people.find((one) => one.goal === "advisor" && isSeated(one));
      const caller = people.find((one) => one.errand?.isHanding === true && one.errand.to === "advisor");
      add(62, () => swayed(`${bay.id}/advisor`, time, () => paintAdvisor(ctx, bay, advisorX, who, caller, time)));
      if (who) {
        seated2.add(who);
        const { icon } = who.figure.act;
        if (who.got)
          chips.push(() => paperChip(ctx, advisorX, 28, who.got.kind));
        else if (bay.awake === 0)
          chips.push(() => paintSnore(ctx, advisorX - 4, 42, time));
        else if (caller || icon !== "sleep")
          chips.push(() => chip(ctx, advisorX, 28, caller ? "think" : icon, time));
      }
      if (caller && bay.awake === 0)
        chips.push(() => chip(ctx, caller.x, caller.y - 56, "wake", time));
    }
    for (const { item: item2, goal, base, ...one } of desksOf(bay)) {
      const x = turned(bay, one.x);
      const who = people.find((one2) => one2.goal === goal && isSeated(one2));
      const spot = { x: x - 18.5, y: base - 35 };
      if (who)
        seated2.add(who);
      if (!who)
        add(base - 20, () => swayed(`${bay.id}/${item2}`, time, () => stamp(ctx, "plain-chair", plainChair, spot.x, spot.y)));
      add(base - 10, () => swayed(`${bay.id}/${item2}`, time, () => {
        const finish = who && paintSeated(ctx, bay, who, spot, time);
        stamp(ctx, "desk", desk, spot.x, spot.y);
        if (finish)
          finish();
        else if (item2 !== "desk" || bay.built.has("laptop"))
          stamp(ctx, "shut", shut, spot.x, spot.y);
      }));
      if (who)
        chips.push(() => who.got ? paperChip(ctx, x, base - 47, who.got.kind) : chip(ctx, x, base - 47, who.figure.act.icon, time));
    }
    const homeOf2 = ({ home }) => ({ x: turned(bay, spotOf(bay, home).x), y: spotOf(bay, home).y });
    for (const who of people.filter((one) => one.isAstray && one.home !== "door")) {
      const [{ x, y }, isOnSofa] = [homeOf2(who), who.home.startsWith("sofa")];
      const top = y - (isOnSofa ? 37 : who.home === "advisor" ? 38 : 35);
      const icon = isOnSofa ? "done" : who.figure.act.icon;
      if (who.got)
        chips.push(() => paperChip(ctx, x, top, who.got.kind));
      else if (isOnSofa ? !isAsleep : icon !== "sleep")
        chips.push(() => chip(ctx, x, top, icon, time));
    }
    for (const who of people) {
      if (isHeld(who) || who.seat !== null || isAway2(who))
        continue;
      if (seated2.has(who) || who.isLeaving && who.isSettled && who.goal === "door")
        continue;
      const isResting = who.isSettled && who.goal.startsWith("sofa");
      if (isResting && who.goal !== "sofa:2" && bay.built.has("rug")) {
        let finish = () => {};
        add(70, () => finish = paintResting(ctx, bay, who, isAsleep, time));
        add(77, () => finish());
        if (who.got)
          chips.push(() => paperChip(ctx, who.x, 33, who.got.kind));
        else if (!isAsleep)
          chips.push(() => chip(ctx, who.x, 33, "done", time));
        continue;
      }
      add(who.y, () => paintWalker(ctx, bay, who, time));
      const above = who.y - 44 + liftOf(personOf(bay.id, who.figure)) / 2 - 14;
      if (who.got && !who.isAstray)
        chips.push(() => paperChip(ctx, who.x, above, who.got.kind));
      else if (isResting && bay.room.isLit)
        chips.push(() => chip(ctx, who.x, above, "done", time));
      if (who.errand)
        chips.push(() => paintPaper(ctx, bay, who, people.find((one) => one.figure.id === who.errand?.to)));
    }
    inOrder2(things);
    if (bay.party > 0)
      paintLights(ctx, bay, time);
    paintDust(ctx, bay.dust.map((one) => ({ ...one, x: turned(bay, one.x) })));
    for (const draw2 of chips)
      draw2();
    if (bay.room.waitingSeats > 0) {
      fill(ctx, INK4, 77, 80, 18, 11);
      fill(ctx, "#ffe9a8", 78, 81, 16, 9);
      type(ctx, 7, INK4, "center");
      ctx.fillText(`+${bay.room.waitingSeats}`, 86, 88);
    }
    const sleeper = people[0].isAstray ? homeOf2(people[0]) : people[0];
    if (isAsleep && bay.built.has("rug"))
      paintSnore(ctx, sleeper.x, sleeper.y - 28, time);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/memory.ts
  var MOST2 = 300;
  function kept2(name) {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  }
  function keepIn(name, value) {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {}
  }
  function newMemory(name) {
    let times = {};
    try {
      times = Object.fromEntries(Object.entries(JSON.parse(kept2(name) ?? "{}")).filter((one) => typeof one[1] === "number"));
    } catch {}
    return {
      at: (key) => times[key],
      note(key) {
        const { [key]: _, ...others } = times;
        times = Object.fromEntries([...Object.entries(others), [key, Date.now()]].slice(-MOST2));
        keepIn(name, times);
      },
      forget(key) {
        delete times[key];
        keepIn(name, times);
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/places.ts
  var SIDES = [["left", "Trái"], ["right", "Phải"], ["top", "Trên"], ["bottom", "Dưới"]];
  var KINDS2 = [
    { kind: "strip", name: "Dải mép", spots: SIDES },
    { kind: "half", name: "Nửa màn hình", spots: SIDES },
    { kind: "corner", name: "Góc", spots: [["top-left", "Trên trái"], ["top-right", "Trên phải"], ["bottom-left", "Dưới trái"], ["bottom-right", "Dưới phải"]] },
    { kind: "full", name: "Toàn màn hình", spots: [["all", "Kín màn hình"]] }
  ];
  var AREA = { w: 172, h: 86 };
  var WALL3 = 50;
  var LINE = 188;
  var CORNER2 = { columns: 2, rows: 3, wide: 0.45, high: 0.66 };
  var USUAL = 2;
  var LARGEST = 4;
  var SEEN = 6;
  var usualZoom = (dpr) => Math.max(1, Math.round(USUAL * dpr));
  var zoomsAbove = (dpr) => Array.from({ length: Math.max(0, Math.floor(LARGEST * dpr) - usualZoom(dpr)) }, (_, i) => Math.floor(LARGEST * dpr) - i).filter((zoom) => zoom % 2 === 0 || zoom <= 3);
  var isLine = ({ kind, at }) => kind === "strip" && (at === "top" || at === "bottom");
  function zoomIn(picture, dpr, sessions) {
    const areasAt = (zoom) => Math.floor(picture.w / zoom / AREA.w) * Math.floor((picture.h / zoom - WALL3) / AREA.h);
    return zoomsAbove(dpr).find((zoom) => areasAt(zoom) >= Math.max(SEEN, sessions + 1)) ?? usualZoom(dpr);
  }
  function cornerSize({ free: free2, dpr, bar: bar2 }) {
    const sizeAt = (zoom, rows) => ({ w: Math.ceil(CORNER2.columns * AREA.w * zoom / dpr), h: Math.ceil((WALL3 + rows * AREA.h + 4) * zoom / dpr) + bar2 });
    const large = zoomsAbove(dpr).map((zoom) => sizeAt(zoom, CORNER2.rows)).find(({ w, h }) => w <= free2.w * CORNER2.wide && h <= free2.h * CORNER2.high);
    const usual = sizeAt(usualZoom(dpr), CORNER2.rows);
    return large ?? (usual.h <= free2.h * 0.75 ? usual : sizeAt(usualZoom(dpr), CORNER2.rows - 1));
  }
  var stripWidth = (dpr) => Math.ceil(AREA.w * usualZoom(dpr) / dpr);
  var stripHeight = ({ dpr, bar: bar2 }) => Math.ceil(LINE * usualZoom(dpr) / dpr) + bar2;
  function boxFor({ kind, at }, desk2) {
    const { free: free2 } = desk2;
    const size = kind === "full" ? free2 : kind === "corner" ? cornerSize(desk2) : at === "left" || at === "right" ? { w: kind === "half" ? Math.floor(free2.w / 2) : stripWidth(desk2.dpr), h: free2.h } : { w: free2.w, h: kind === "half" ? Math.floor(free2.h / 2) : stripHeight(desk2) };
    const [w, h] = [Math.min(size.w, free2.w), Math.min(size.h, free2.h)];
    return { w, h, x: at.endsWith("right") ? free2.w - w : 0, y: at.startsWith("bottom") ? free2.h - h : 0 };
  }
  var CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"];
  function codeFor(place4, desk2) {
    const { kind, at } = place4;
    const letter = at.charAt(0);
    if (kind === "full")
      return "f";
    if (kind === "half")
      return letter.toUpperCase();
    const { w, h } = boxFor(place4, desk2);
    return kind === "corner" ? `c${CORNERS.indexOf(at)}x${w}x${h}` : `${letter}${letter === "l" || letter === "r" ? w : h}`;
  }
  function nearestTo({ kind, at }, { x, y }) {
    const [side2, edge2] = [x < 0.5 ? "left" : "right", y < 0.5 ? "top" : "bottom"];
    if (kind === "full")
      return { kind, at };
    if (kind === "corner")
      return { kind, at: `${edge2}-${side2}` };
    return { kind, at: at === "left" || at === "right" ? side2 : edge2 };
  }
  function isThere(place4, inner, desk2) {
    const { w, h } = boxFor(place4, desk2);
    const isNear = (a, b) => Math.abs(a - b) < 3;
    const { free: free2 } = desk2;
    return (isNear(inner.w, w) || place4.kind === "half" && isNear(inner.w, free2.w)) && (isNear(inner.h, h) || place4.kind === "half" && isNear(inner.h, free2.h));
  }
  var isPlace = (one) => KINDS2.some(({ kind, spots }) => typeof one === "object" && one !== null && ("kind" in one) && ("at" in one) && one.kind === kind && spots.some(([at]) => at === one.at));
  function readPlace(kept3, middle) {
    if (isPlace(kept3.place))
      return kept3.place;
    if (kept3.size === "edge")
      return nearestTo({ kind: "strip", at: "bottom" }, middle);
    if (kept3.size === "two" || kept3.size === "three" || kept3.size === "big")
      return nearestTo({ kind: "corner", at: "top-right" }, middle);
    return nearestTo({ kind: "strip", at: "right" }, middle);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/fairart.ts
  var BRICK = tone("#b8543f", 0.9);
  var CREAM6 = tone("#ecdcbc", 0.8);
  var ORANGE = tone("#dd8c46", 0.9);
  var TEAL3 = tone("#4f908c", 0.9);
  var PLUM3 = tone("#6b4d6b", 0.8);
  var PINE = tone("#b98352", 0.9);
  var ROSE3 = tone("#cf8486", 0.9);
  var HONEY = tone("#e0b04e", 0.9);
  var BLUE3 = tone("#5f87a6", 0.9);
  var LIT = "#ffdf94";
  var NIGHT4 = "#2a2440";
  var OFF2 = "#c98a4a";
  var [LIT_EDGE, OFF_EDGE] = ["#fffbe8", "#dca866"];
  var mixed = new Map;
  var mix = (a, b, by) => {
    const key = a + b + by;
    const known2 = mixed.get(key);
    if (known2 !== undefined)
      return known2;
    const color = "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - by) + parseInt(b.slice(i, i + 2), 16) * by).toString(16).padStart(2, "0")).join("");
    mixed.set(key, color);
    return color;
  };
  var TURNED = { [LIT]: OFF2, [OFF2]: LIT, [LIT_EDGE]: OFF_EDGE, [OFF_EDGE]: LIT_EDGE };
  function blinked(pix) {
    const other = new Pix(pix.w, pix.h);
    pix.dots.forEach((color, i) => other.dots[i] = color === null ? null : TURNED[color] ?? color);
    return other;
  }
  var board3 = (pix, x, y, w, h, c) => pix.rect(x, y, w, h, c.base).rect(x, y, w, 1, c.glint).rect(x, y + h - 1, w, 1, c.shade);
  var postAt = (x, y, h, c = PINE, w = 4) => (pix) => pix.rect(x, y, w, h, c.base).rect(x, y, 1, h, c.light).rect(x + w - 1, y, 1, h, c.shade);
  var bulb2 = (all, x, y, isOn = true) => all.rect(x, y, 2, 2, isOn ? LIT : OFF2).set(x, y, isOn ? LIT_EDGE : OFF_EDGE);
  var canopy = (x, y, w, high, a, b, n, inset = 5) => (pix) => {
    const cx = x + w / 2;
    for (let j = 0;j < high + 7; j += 1) {
      const half = w / 2 - Math.max(0, inset * (1 - j / high));
      for (let i = Math.ceil(cx - half);i < cx + half; i += 1) {
        const at = Math.min(n - 0.001, (i + 0.5 - cx + half) / (2 * half) * n), part = at - Math.floor(at), c = Math.floor(at) % 2 ? b : a;
        const side2 = Math.min(part, 1 - part) * (2 * half / n), left = high + 7 - j;
        if (left < 4 && side2 < [0, 3.4, 1.9, 0.9][left])
          continue;
        pix.set(i, y + j, j === high ? c.deep : j > high ? part > 0.75 ? c.deep : c.shade : j < 1 ? c.glint : part < 0.2 ? c.light : part > 0.8 ? c.shade : c.base);
      }
    }
  };
  var bulbs2 = (x, y, w, n) => (_pix, all) => {
    for (let i = 0;i < n; i += 1)
      bulb2(all, Math.round(x + (i + 0.5) * w / n) - 1, y, i % 3 !== 1);
  };
  var inside = (x, y, w, h, c) => (pix) => {
    const cx = x + w / 2;
    for (let j = 0;j < h; j += 1)
      for (let i = 0;i < w; i += 1) {
        const far = Math.hypot((x + i - cx) / (w * 0.52), (j - 4) / (h * 0.8));
        pix.set(x + i, y + j, far < 0.45 ? c.glint : far < 0.75 ? c.light : far < 1.05 ? c.base : c.shade);
      }
    for (let i = 12;i < w; i += 12)
      for (let j = 0;j < h; j += 1)
        pix.set(x + i, y + j, mix(pix.get(x + i, y + j), c.deep, 0.22));
  };
  var GLOW = tone("#c98a55", 0.8);
  var fluff = (x, y, c) => (pix, all) => {
    all.rect(x + 5, y - 4, 1, 5, CREAM6.shade);
    pix.box(x, y, 11, 15, c.base, 3).rect(x + 3, y, 5, 1, c.glint).rect(x + 1, y + 3, 2, 8, c.light).rect(x + 8, y + 4, 2, 8, c.shade).rect(x + 3, y + 5, 2, 2, c.glint).rect(x + 5, y + 9, 2, 1, c.glint).rect(x + 3, y + 14, 5, 1, c.shade);
  };
  var snackStall = () => lay(116, 100)(inside(5, 20, 106, 80, GLOW), postAt(3, 20, 80), postAt(109, 20, 80), (pix) => board3(pix, 7, 47, 102, 4, PINE), ...[[60, ROSE3], [71, TEAL3], [82, HONEY], [93, ORANGE]].map(([x, c]) => (pix) => {
    const t2 = c, at = x;
    pix.box(at, 36, 8, 11, t2.base, 1).rect(at + 1, 37, 2, 9, t2.light).rect(at + 6, 37, 2, 9, t2.shade).rect(at, 36, 8, 3, CREAM6.light).rect(at, 38, 8, 1, CREAM6.shade);
  }), fluff(9, 29, ROSE3), fluff(97, 27, tone("#8fbdb6", 0.8)), (pix) => {
    pix.rect(5, 74, 106, 26, CREAM6.base).rect(5, 74, 106, 2, CREAM6.light);
    for (let i = 0;i < 9; i += 2)
      pix.rect(5 + i * 12, 76, 12, 24, TEAL3.base).rect(5 + i * 12, 76, 2, 24, TEAL3.light);
  }, (pix) => board3(pix, 3, 71, 110, 4, PINE), canopy(0, 1, 116, 18, TEAL3, CREAM6, 11), bulbs2(4, 18, 108, 10))();
  var FIN = [".oo..", "ooo.o", "okooo", "ooo.o", ".oo.."];
  var bagged = (x, y, long, isLeft = false) => (pix, all) => {
    all.rect(x + 5, y - long, 1, long, CREAM6.shade);
    pix.rect(x + 4, y, 3, 2, BRICK.base).box(x, y + 2, 11, 12, "#a9d0cf", 3).rect(x + 1, y + 6, 9, 6, "#83b6bb").rect(x + 1, y + 6, 9, 1, "#d5ebe6").rect(x + 2, y + 4, 1, 6, "#e8f5f0");
    pix.rows(x + 3, y + 7, isLeft ? FIN.map((row) => [...row].reverse().join("")) : FIN, { o: "#e58a3c", k: NIGHT4 });
  };
  var fishBooth = (isShut) => lay(108, 100)(inside(5, 20, 98, 80, tone("#8fb0a6", 0.7)), postAt(3, 20, 80), postAt(101, 20, 80), ...isShut ? [
    (pix) => {
      for (let j = 0;j < 46; j += 1)
        pix.rect(8, 24 + j, 92, 1, [METAL.light, METAL.base, METAL.base, METAL.shade][j % 4]);
      pix.rect(8, 66, 92, 4, METAL.shade).rect(48, 66, 12, 2, METAL.deep);
    },
    (pix) => {
      slab(pix, 14, 34, 40, 20, PINE, 1);
      pix.rows(20, 38, ["..aa.....aa.", ".aa....aaa..", "aaa......aaa", "aaa.........", "aaaa....aa..", ".aaaaaaaaa..", "..aaaaaaa...", "....aaa....."], { a: CREAM6.light }).rows(35, 38, ["zzzz....", "..z.....", ".z...zzz", "zzzz..z.", ".....zzz"], { z: CREAM6.light });
    },
    (_pix, all) => all.line(18, 33, 24, 25, WALNUT.deep).line(49, 33, 43, 25, WALNUT.deep)
  ] : [bagged(8, 28, 6), bagged(22, 33, 10, true), bagged(75, 33, 10), bagged(89, 28, 6, true), bagged(43, 25, 2), bagged(56, 25, 2, true)], (pix) => {
    pix.rect(5, 74, 98, 26, CREAM6.base).rect(5, 74, 98, 2, CREAM6.light);
    for (let i = 0;i < 8; i += 2)
      pix.rect(5 + i * 14, 76, 14, 24, BRICK.base).rect(5 + i * 14, 76, 2, 24, BRICK.light);
  }, (pix) => board3(pix, 3, 71, 102, 4, PINE), canopy(0, 1, 108, 18, BRICK, CREAM6, 11), bulbs2(4, 18, 100, 9))();
  var BEAR2 = [".ll.....bs.", "lbbllllbbbs", ".lbbbbbbbs.", "lbbbbbbbbbs", "lbkbbbbbkbs", "lbbbwwwbbbs", "lbbwwkwwbbs", ".bbbwwwbbs.", "..sssssss.."];
  var HARE2 = [".lb...bb.", ".lp...ps.", ".lp...ps.", ".lb...bs.", ".llbbbbs.", "lbbbbbbbs", "lbkbbbkbs", "lbbbkbbbs", ".bbbbbbs.", "..sssss.."];
  var CHICK2 = ["...ll....", ".llbbbb..", "lbbbbbbs.", "lbkbbkbs.", "lbboobbbs", "bbbbbbbbs", ".bbbbbbs.", "..sssss.."];
  var plush2 = (x, floor2, rows, c) => (pix) => pix.rows(x, floor2 - rows.length, rows, { l: c.light, b: c.base, s: c.shade, k: "#3a2a3f", w: "#f4ead2", p: ROSE3.light, o: "#d98a4f" });
  var target = (cx, cy) => (pix) => {
    for (const [r, color] of [[9, CREAM6.light], [6.6, BRICK.base], [4, CREAM6.light], [1.8, BRICK.base]])
      pix.oval(cx, cy, r, r, color);
  };
  var gameBooth = () => lay(132, 108)(inside(5, 20, 122, 88, tone("#9a5f52", 0.8)), postAt(3, 20, 88), postAt(125, 20, 88), (pix) => board3(pix, 7, 44, 118, 3, PINE), (pix) => board3(pix, 7, 66, 118, 3, PINE), plush2(11, 44, BEAR2, tone("#b98a62", 0.8)), plush2(25, 44, HARE2, tone("#e6d3c8", 0.8)), plush2(38, 44, CHICK2, tone("#dfbf6a", 0.8)), plush2(81, 44, BEAR2, tone("#8f9fbd", 0.8)), plush2(95, 44, CHICK2, tone("#cf8a94", 0.8)), plush2(110, 44, HARE2, tone("#9cbcae", 0.8)), plush2(12, 66, CHICK2, tone("#8fb4a8", 0.8)), plush2(24, 66, BEAR2, tone("#cf8a94", 0.8)), plush2(39, 66, HARE2, tone("#dfbf6a", 0.8)), plush2(82, 66, HARE2, tone("#b98a62", 0.8)), plush2(95, 66, BEAR2, tone("#e6d3c8", 0.8)), plush2(111, 66, CHICK2, tone("#dfbf6a", 0.8)), target(65.5, 38), target(65.5, 59), (pix) => {
    pix.rect(5, 80, 122, 28, CREAM6.base).rect(5, 80, 122, 2, CREAM6.light);
    for (let i = 0;i < 9; i += 2)
      pix.rect(5 + i * 14, 82, i === 8 ? 10 : 14, 26, ORANGE.base).rect(5 + i * 14, 82, 2, 26, ORANGE.light);
  }, (pix) => board3(pix, 3, 77, 126, 4, PINE), canopy(0, 1, 132, 18, ORANGE, CREAM6, 11), bulbs2(4, 18, 124, 11))();
  var cans = () => lay(44, 30)(...[[4, 20], [15, 20], [26, 20], [9.5, 11], [20.5, 11], [15, 2]].map(([x, y], i) => (pix) => {
    const c = [BRICK, TEAL3, HONEY, TEAL3, BRICK, ORANGE][i], at = Math.round(x);
    pix.rect(at, y, 10, 9, c.base).rect(at, y, 10, 1, METAL.glint).rect(at, y + 8, 10, 1, METAL.shade).rect(at + 1, y + 1, 2, 7, c.light).rect(at + 8, y + 1, 2, 7, c.shade).rect(at + 3, y + 3, 4, 3, CREAM6.light);
  }), (pix) => ball(pix, 40.5, 26.5, 3, 3, BRICK))();
  var STARLET = ["..g..", ".ggg.", "ggggg", ".ggg.", ".g.g."];
  var starTent = () => {
    const half = (j) => 2 + 36 * (j / 30) ** 1.35;
    const [a, b] = [PLUM3, tone("#8a6a8c", 0.8)];
    return lay(80, 92)((pix) => {
      for (let j = 0;j < 52; j += 1)
        for (let i = 9;i < 71; i += 1) {
          const c = Math.floor((i - 9) / 9) % 2 ? b : a, k = (i - 9) % 9;
          pix.set(i, 40 + j, k === 0 ? c.light : k > 6 ? c.shade : c.base);
        }
    }, (pix) => {
      for (let j = 0;j < 46; j += 1) {
        const w = Math.round(6 + 13 * (j / 46) ** 0.7);
        pix.rect(40 - w, 46 + j, w * 2, 1, j < 12 ? "#e0a45c" : j < 26 ? "#c98450" : "#a8664c");
      }
    }, (pix) => {
      for (const s of [-1, 1])
        for (let j = 0;j < 46; j += 1) {
          const w = Math.round(6 + 13 * (j / 46) ** 0.7), x = s < 0 ? 40 - w - 4 : 40 + w;
          pix.rect(x, 46 + j, 4, 1, s < 0 ? HONEY.base : HONEY.shade).set(x, 46 + j, HONEY.light);
        }
    }, (pix) => {
      for (let j = 0;j < 36; j += 1) {
        const w = j < 30 ? half(j) : 38;
        for (let i = Math.ceil(40 - w);i < 40 + w; i += 1) {
          const at = Math.min(6.999, (i + 0.5 - 40 + w) / (2 * w) * 7), part = at - Math.floor(at), c = Math.floor(at) % 2 ? b : a, side2 = Math.min(part, 1 - part) * (2 * w / 7), left = 36 - j;
          if (left < 4 && side2 < [0, 3.6, 2, 0.9][left])
            continue;
          pix.set(i, 9 + j, j === 30 ? HONEY.base : j > 30 ? c.shade : part < 0.18 ? c.light : part > 0.8 ? c.shade : c.base);
        }
      }
    }, (_pix, all) => {
      for (const [x, y] of [[38, 22], [24, 31], [51, 30]])
        all.rows(x, y, STARLET, { g: HONEY.light });
    }, (pix) => pix.rows(35, 1, ["..gggg..", ".ggg....", "ggg.....", "ggg.....", "ggg.....", ".ggg...g", "..ggggg.", "...ggg.."], { g: HONEY.light }))();
  };
  var bigTop = () => {
    const [W, eaves, cx] = [164, 56, 82];
    const half = (j) => 3 + 76 * (j / (eaves - 12)) ** 1.55;
    const stripe = (i, w, n) => {
      const at = Math.min(n - 0.001, Math.max(0, (i + 0.5 - cx + w) / (2 * w) * n));
      return { part: at - Math.floor(at), c: Math.floor(at) % 2 ? CREAM6 : BRICK };
    };
    return lay(W, 108)((pix) => {
      for (let j = eaves;j < 108; j += 1)
        for (let i = cx - 72;i < cx + 72; i += 1) {
          const { part, c } = stripe(i, 72, 15);
          pix.set(i, j, part < 0.2 ? c.light : part > 0.78 ? c.shade : c.base);
        }
    }, (pix) => {
      for (let j = 0;j < 46; j += 1) {
        const w = Math.round(12 + 30 * (j / 46) ** 0.8);
        pix.rect(cx - w, 62 + j, w * 2, 1, j < 12 ? "#eab56a" : j < 26 ? "#d2925a" : "#b0704e");
      }
    }, (pix) => {
      for (const s of [-1, 1])
        for (let j = 0;j < 46; j += 1) {
          const w = Math.round(12 + 30 * (j / 46) ** 0.8), x = s < 0 ? cx - w - 5 : cx + w;
          pix.rect(x, 62 + j, 5, 1, TEAL3.base).set(x, 62 + j, TEAL3.light).set(x + 4, 62 + j, TEAL3.shade);
        }
    }, (pix) => {
      for (let j = 0;j < eaves - 12 + 9; j += 1) {
        const w = j < eaves - 12 ? half(j) : 79;
        for (let i = Math.ceil(cx - w);i < cx + w; i += 1) {
          const { part, c } = stripe(i, w, 13), side2 = Math.min(part, 1 - part) * (2 * w / 13), left = eaves - 12 + 9 - j;
          if (left < 4 && side2 < [0, 3.8, 2.2, 1][left])
            continue;
          pix.set(i, 12 + j, j === eaves - 12 ? c.deep : j > eaves - 12 ? part > 0.75 ? c.deep : c.shade : part < 0.18 ? c.light : part > 0.8 ? c.shade : c.base);
        }
      }
    }, (_pix, all) => {
      for (let i = 0;i < 12; i += 1)
        bulb2(all, 9 + Math.round(i * 13.1), 57, i % 3 !== 1);
    }, (pix) => pix.rect(cx - 1, 1, 2, 13, WOOD.base).rows(cx + 1, 1, ["ttttt....", "ttttttttt", "tttttttt.", "ttttt....", "sss......"], { t: TEAL3.light, s: TEAL3.base }))();
  };
  var LETTERS = { P: ["aaaaa.", "aa..aa", "aa..aa", "aa..aa", "aaaaa.", "aa....", "aa....", "aa...."], L: ["aa....", "aa....", "aa....", "aa....", "aa....", "aa....", "aa....", "aaaaaa"], A: ["..aa..", ".aaaa.", "aa..aa", "aa..aa", "aaaaaa", "aa..aa", "aa..aa", "aa..aa"], Y: ["aa..aa", "aa..aa", "aa..aa", ".aaaa.", "..aa..", "..aa..", "..aa..", "..aa.."] };
  var arch2 = () => {
    const [cx, W] = [66, 132];
    const top = (x) => 5 + 13 * ((x - cx) / 60) ** 2, low = (x) => 25 + 9 * ((x - cx) / 60) ** 2;
    const leg = (x) => (pix) => {
      for (let j = 22;j < 80; j += 1)
        for (let i = 0;i < 12; i += 1) {
          const isRed = Math.floor((i + j + 200) / 7) % 2 === 0, c = isRed ? BRICK : CREAM6;
          pix.set(x + i, j, i < 2 ? c.light : i > 8 ? c.shade : c.base);
        }
      pix.rect(x - 2, 74, 16, 6, PINE.base).rect(x - 2, 74, 16, 1, PINE.glint).rect(x + 11, 75, 3, 5, PINE.shade);
    };
    return lay(W, 80)(leg(8), leg(112), (pix) => {
      for (let x = 4;x < 128; x += 1)
        for (let y = Math.round(top(x));y <= Math.round(low(x)); y += 1) {
          const d = Math.min(y - Math.round(top(x)), Math.round(low(x)) - y);
          pix.set(x, y, d < 1 ? HONEY.light : d < 2 ? HONEY.base : d < 5 ? BRICK.base : BRICK.shade);
        }
    }, (pix) => {
      slab(pix, cx - 23, 8, 46, 14, CREAM6, 2);
    }, (_pix, all) => {
      [..."PLAY"].forEach((letter, i) => all.rows(cx - 17 + i * 9, 11, LETTERS[letter], { a: BRICK.shade }));
    }, (_pix, all) => {
      for (const s of [-1, 1])
        for (let i = 0;i < 4; i += 1) {
          const x = cx + s * (29 + i * 8), y = Math.round((top(x) + low(x)) / 2);
          all.box(x - 2, y - 2, 5, 5, BRICK.deep, 1).box(x - 1, y - 1, 3, 3, i % 2 ? OFF2 : LIT, 0).set(x - 1, y - 1, i % 2 ? OFF_EDGE : LIT_EDGE);
        }
    }, ...[8, 112].map((x) => (pix) => ball(pix, x + 6, 9, 5, 5, TEAL3, { steps: 4 })), (pix) => pix.rows(cx - 5, 0, ["....gg....", "...gbbs...", "ggggbbbsss", ".gbbbbbss.", "..gbbbs...", ".gbs..bss."], { g: "#ffe9a8", b: "#e9bd55", s: "#c08f35" }))();
  };
  var SIGN = {
    D: ["aaaa.", "a...a", "a...a", "a...a", "a...a", "a...a", "aaaa."],
    O: [".aaa.", "a...a", "a...a", "a...a", "a...a", "a...a", ".aaa."],
    N: ["a...a", "aa..a", "aa..a", "a.a.a", "a..aa", "a..aa", "a...a"],
    A: [".aaa.", "a...a", "a...a", "aaaaa", "a...a", "a...a", "a...a"],
    T: ["aaaaa", "..a..", "..a..", "..a..", "..a..", "..a..", "..a.."],
    E: ["aaaaa", "a....", "a....", "aaaa.", "a....", "a....", "aaaaa"],
    M: ["a...a", "aa.aa", "a.a.a", "a.a.a", "a...a", "a...a", "a...a"],
    " ": []
  };
  var CODE = ["aaaaa.a.a..a.aaaaa", "a...a..aa.a..a...a", "a.a.a.a..aa..a.a.a", "a...a..a.a.a.a...a", "aaaaa.a.aa.a.aaaaa", "......aa..a.......", "a.aa.a.a.aa.a.aa.a", ".a..aa..a..a.a..a.", "aa.a..aa.aa..aa.aa", ".a.aa.a.a..a.a..a.", "a..a.a..aa.a..aa.a", ".aa..a.a..a.a.a.a.", "......a.aa..aa..aa", "aaaaa..a.a.a..a.a.", "a...a.aa..aa.a.aa.", "a.a.a..a.a..a.a..a", "a...a.a.aa.a.aa.a.", "aaaaa..aa..a.a.aaa"];
  var donateBooth = () => lay(76, 106)((pix) => slab(pix, 8, 34, 60, 72, TEAL3, 0), (pix) => pix.box(18, 37, 40, 24, "#e8b56c", 4).rect(20, 52, 36, 9, "#c98d55"), (pix) => board3(pix, 4, 60, 68, 5, PINE), (pix) => pix.box(17, 66, 42, 39, "#fffaf0", 1).rect(18, 66, 40, 1, "#ffffff").rect(18, 104, 40, 1, CREAM6.base), (_pix, all) => CODE.forEach((row, y) => [...row].forEach((dot, x) => dot === "a" && all.rect(20 + x * 2, 68 + y * 2, 2, 2, NIGHT4))), canopy(1, 15, 74, 16, ROSE3, CREAM6, 9, 6), bulbs2(5, 30, 66, 7), (pix) => slab(pix, 5, 1, 66, 15, HONEY, 1).rect(7, 3, 62, 11, CREAM6.light), (_pix, all) => {
    [..."DONATE ME"].reduce((x, letter) => {
      all.rows(x, 5, SIGN[letter], { a: BRICK.shade });
      return x + (letter === " " ? 5 : 7);
    }, 8);
  })();
  var stageBack = () => lay(152, 122)(postAt(4, 10, 98, WOOD, 6), postAt(142, 10, 98, WOOD, 6), (pix) => {
    for (let x = 10;x < 142; x += 1) {
      const k = (x + 60) % 11, c = k < 2 ? BRICK.light : k < 6 ? BRICK.base : k < 9 ? BRICK.shade : BRICK.deep;
      pix.rect(x, 14, 1, 84, c);
    }
  }, (pix) => {
    pix.rect(2, 94, 148, 14, PINE.light);
    for (let x = 2;x < 150; x += 14)
      pix.rect(x, 94, 1, 14, PINE.base);
    pix.rect(2, 94, 148, 1, PINE.base).rect(2, 100, 148, 1, PINE.base);
  }, (pix) => {
    pix.rect(2, 108, 148, 14, WOOD.shade).rect(2, 108, 148, 2, PINE.glint);
    for (let x = 8;x < 148; x += 12)
      pix.rect(x, 112, 8, 8, WOOD.deep).rect(x, 119, 8, 1, WOOD.base);
  }, ...[[10, 1], [142, -1]].map(([x, s]) => (pix) => {
    for (let j = 0;j < 82; j += 1) {
      const w = Math.round(j < 50 ? 18 - 9 * (j / 50) ** 1.6 : 9 + (j - 50) * 0.16);
      for (let i = 0;i < w; i += 1) {
        const c = i % 6 < 2 ? BRICK.glint : i % 6 < 4 ? BRICK.light : BRICK.base;
        pix.set(s > 0 ? x + i : x - 1 - i, 14 + j, c);
      }
    }
  }), ...[[10, 1], [142, -1]].map(([x, s]) => (pix) => pix.rect(s > 0 ? x : x - 11, 62, 11, 4, HONEY.base).rect(s > 0 ? x : x - 11, 62, 11, 1, HONEY.glint)), (pix) => {
    for (let x = 2;x < 150; x += 1) {
      const k = (x - 2) / 148 * 6, part = k - Math.floor(k), drop = Math.round(10 + 11 * Math.sin(Math.PI * part));
      for (let y = 0;y < drop; y += 1)
        pix.set(x, 8 + y, y >= drop - 2 ? HONEY.base : y === drop - 3 ? BRICK.deep : part < 0.3 ? BRICK.light : part > 0.75 ? BRICK.shade : BRICK.base);
    }
  }, (pix) => {
    pix.rect(0, 3, 152, 7, WOOD.base).rect(0, 3, 152, 1, WOOD.glint).rect(0, 9, 152, 1, WOOD.shade);
  }, (_pix, all) => {
    for (let i = 0;i < 13; i += 1)
      bulb2(all, 4 + i * 12, 5, i % 2 === 0);
  }, (_pix, all) => {
    for (let i = 0;i < 8; i += 1)
      all.box(12 + i * 18, 105, 6, 4, WOOD.deep, 1).rect(13 + i * 18, 105, 4, 2, LIT);
  })();
  var micStand = () => lay(18, 44)((pix) => pix.rect(8, 10, 2, 30, METAL.shade), (pix) => pix.box(3, 39, 12, 4, PLUM3.base, 1).rect(4, 39, 10, 1, PLUM3.light), (pix) => bar(pix, 9, 12, 5, 8, 2, METAL), (pix) => ball(pix, 5, 5, 3.5, 3.5, tone("#8b8f9f")))();
  var speaker = (beat3) => lay(48, 76)((pix) => slab(pix, 2, 42, 44, 34, tone("#6a5348", 0.8), 1), (pix) => {
    pix.oval(24, 59, 13, 13, NIGHT4).oval(24, 59, 11, 11, "#7b6a72").oval(24, 59, 9 - beat3, 9 - beat3, "#54485a").oval(24, 59, 4 + beat3, 4 + beat3, "#8f7f86");
  }, (pix) => slab(pix, 5, 10, 38, 32, tone("#6a5348", 0.8), 1), (pix) => {
    pix.oval(24, 29, 10, 10, NIGHT4).oval(24, 29, 8, 8, "#7b6a72").oval(24, 29, 6 - beat3, 6 - beat3, "#54485a").oval(24, 29, 3 + beat3, 3 + beat3, "#8f7f86");
  }, (_pix, all) => {
    for (const x of [10, 36])
      all.rect(x, 14, 3, 3, HONEY.light);
    for (const x of [6, 40])
      all.rect(x, 46, 2, 2, HONEY.base);
  }, (pix) => pix.box(14, 2, 20, 8, TEAL3.base, 1).rect(15, 2, 18, 1, TEAL3.glint).rect(17, 5, 5, 2, LIT).rect(26, 5, 5, 2, CREAM6.base))();
  var PUFFS2 = [[4, 14], [13, 6], [21, 16]];
  var steamPuff = (all, x, y) => {
    for (const [i, j, w] of [[2, 0, 3], [1, 1, 3], [0, 2, 3], [0, 3, 3], [1, 4, 3], [2, 5, 3], [3, 6, 3], [3, 7, 3], [2, 8, 3], [1, 9, 3], [1, 10, 2]])
      all.rect(x + i, y + j, w, 1, j < 4 ? "#efe2cf" : "#fdf6e6");
  };
  var foodBack = () => lay(108, 116)(inside(5, 20, 98, 90, tone("#c07f4e", 0.8)), postAt(3, 20, 96), postAt(101, 20, 96), (pix) => board3(pix, 7, 46, 94, 3, PINE), ...[38, 49, 60].map((x) => (pix) => pix.rect(x, 41, 9, 5, CREAM6.base).rect(x, 41, 9, 1, CREAM6.glint).rect(x + 1, 38, 7, 3, CREAM6.light).rect(x + 1, 43, 7, 1, TEAL3.base)), ...[[74, BRICK], [82, HONEY], [90, tone("#7f9f62")]].map(([x, c]) => (pix) => {
    const t2 = c, at = x;
    pix.rect(at + 2, 34, 2, 3, t2.shade).box(at, 36, 6, 10, t2.base, 1).rect(at + 1, 37, 1, 8, t2.glint).rect(at + 1, 40, 4, 3, CREAM6.light);
  }), canopy(0, 1, 108, 18, BRICK, HONEY, 11), bulbs2(4, 18, 100, 9))();
  var foodFront = () => lay(108, 116)((pix) => {
    slab(pix, 4, 82, 100, 34, TEAL3, 0);
    for (const x of [10, 42, 74])
      pix.rect(x, 90, 24, 18, TEAL3.shade).rect(x, 90, 24, 1, TEAL3.deep).rect(x, 107, 24, 1, TEAL3.light);
  }, (pix) => {
    pix.oval(54, 99, 11, 8, CREAM6.light);
  }, (_pix, all) => all.rows(45, 94, ["...o..o..o........", "....o..o..o.......", "...o..o..o........", "..................", "bbbbbbbbbbbbbbbbbb", ".brrrrrrrrrrrrrrb.", ".bbrrrrrrrrrrrrbb.", "..bbbbbbbbbbbbbb..", "....bbbbbbbbbb...."], { b: BRICK.base, r: BRICK.light, o: ORANGE.base }), (pix) => {
    board3(pix, 1, 77, 106, 6, PINE);
    pix.rect(1, 81, 106, 2, PINE.shade);
  }, (pix) => {
    pix.rect(10, 58, 26, 19, METAL.base).rect(10, 58, 4, 19, METAL.light).rect(30, 58, 6, 19, METAL.shade).rect(8, 56, 30, 4, METAL.glint).rect(8, 59, 30, 1, METAL.shade).rect(5, 63, 5, 3, METAL.shade).rect(36, 63, 5, 3, METAL.shade);
  }, (pix) => {
    pix.rect(70, 54, 34, 23, "#f0d59a").rect(70, 54, 34, 3, CREAM6.light).rect(70, 65, 34, 2, METAL.base).rect(70, 54, 1, 23, METAL.glint).rect(103, 54, 1, 23, METAL.shade);
  }, (_pix, all) => {
    for (const [x, c] of [[73, ORANGE], [81, BRICK], [89, ORANGE], [96, HONEY]])
      all.box(x, 59, 6, 6, c.base, 1).rect(x + 1, 59, 3, 1, c.glint).rect(x + 1, 64, 5, 1, c.shade);
    for (const x of [73, 80, 87, 94])
      all.box(x, 71, 7, 5, x % 2 ? "#8fa85e" : CREAM6.light, 1).rect(x + 1, 74, 6, 2, x % 2 ? "#6f8a4a" : CREAM6.shade);
  }, ...[44, 56].map((x) => (pix) => pix.rect(x, 71, 11, 2, CREAM6.glint).rect(x + 1, 73, 9, 3, CREAM6.base).rect(x + 7, 73, 3, 3, CREAM6.shade).rect(x + 2, 69, 7, 2, x === 44 ? "#8fa85e" : ORANGE.light)))();
  var steam = (step2) => {
    const pix = new Pix(30, 30);
    for (const [x, y] of PUFFS2)
      steamPuff(pix, x, y - step2 * 3);
    return pix;
  };
  var plastic = (c) => (pix) => {
    pix.rect(2, 6, 4, 11, c.shade).rect(14, 6, 4, 11, c.shade).rect(3, 6, 14, 5, c.deep).box(1, 1, 18, 6, c.base, 1).rect(2, 1, 16, 1, c.glint).rect(1, 2, 2, 4, c.light).rect(1, 5, 18, 1, c.shade).rect(8, 3, 4, 1, c.deep);
  };
  var stoolOf = (c) => lay(20, 18)(plastic(c))();
  var dish = (x, y, c, food) => (pix) => pix.rect(x, y + 2, 11, 1, c.glint).rect(x + 1, y + 3, 9, 3, c.base).rect(x + 7, y + 3, 3, 3, c.shade).rect(x + 2, y, 7, 2, food);
  var tableOf = (c, food = ["#e8b75c", "#8fa85e"]) => lay(48, 32)((pix) => pix.rect(5, 18, 4, 13, c.shade).rect(39, 18, 4, 13, c.shade).rect(9, 18, 30, 3, c.deep), (pix) => pix.box(1, 8, 46, 11, c.light, 2).rect(3, 8, 42, 1, c.glint).rect(1, 15, 46, 4, c.shade).rect(3, 15, 42, 1, c.base), dish(6, 4, CREAM6, food[0]), dish(30, 5, CREAM6, food[1]), (pix) => pix.rect(21, 3, 5, 9, "#c7e0da").rect(21, 6, 5, 6, "#d99a4a").rect(21, 3, 1, 9, "#f1f9f5"))();
  var PLASTIC2 = { red: tone("#b8543f"), teal: TEAL3, blue: BLUE3, honey: HONEY, rose: ROSE3 };
  var stool3 = (color) => stoolOf(PLASTIC2[color]);
  var table3 = (color) => tableOf(PLASTIC2[color], color === "red" || color === "teal" ? ["#c96a4c", "#e8b75c"] : undefined);
  var lantern3 = (c, long = 4, isHung = true) => {
    const H = long + 23;
    return lay(18, H)((_pix, all) => all.rect(8, 0, 2, long + 1, WALNUT.deep), (pix) => {
      ball(pix, 9, long + 9, 7.6, 6.4, c, { steps: 4 });
      for (const x of [5, 8, 12])
        pix.over(x, long + 3, 1, 12, (color, _x, y) => y > long + 4 && y < long + 14 ? mix(color, c.deep, 0.3) : color);
    }, (_pix, all) => all.rect(7, long + 7, 4, 4, mix(c.glint, "#fff6d0", 0.6)).rect(8, long + 6, 2, 6, mix(c.glint, "#fff6d0", 0.6)), (pix) => pix.rect(6, long + 1, 6, 2, HONEY.base).rect(6, long + 15, 6, 2, HONEY.base).rect(6, long + 1, 6, 1, HONEY.glint), (_pix, all) => isHung && all.rect(8, long + 18, 1, 4, HONEY.base).set(9, long + 18, HONEY.shade).set(9, long + 20, HONEY.shade))();
  };
  var crate = (c = PINE) => lay(36, 28)((pix) => {
    pix.rect(1, 1, 34, 8, c.light).rect(1, 1, 34, 1, c.glint).rect(1, 9, 34, 18, c.base);
    for (const y of [9, 15, 21])
      pix.rect(1, y, 34, 1, c.deep).rect(1, y + 1, 34, 1, c.light);
    pix.rect(1, 9, 4, 18, c.base).rect(1, 9, 1, 18, c.light).rect(31, 9, 4, 18, c.shade).rect(5, 10, 1, 17, c.deep).rect(30, 10, 1, 17, c.deep);
    for (const y of [11, 17, 23])
      pix.set(3, y, c.deep).set(32, y, c.deep);
  })();
  var crates = () => new Pix(76, 74).put(crate(tone("#a87850", 0.9)), 38, 46).put(crate(), 2, 46).put(crate(tone("#c4905c", 0.9)), 20, 27).put(fruits2(), 20, 18);
  var fruitCrate = () => new Pix(36, 37).put(crate(), 0, 9).put(fruits2(), 0, 0);
  var fruits2 = () => lay(36, 14)(...[[8, 9, ORANGE], [17, 8, ORANGE], [26, 9, HONEY], [13, 11, HONEY], [22, 11, ORANGE]].map(([x, y, c]) => (pix) => ball(pix, x, y, 4.4, 4, c, { steps: 4 })))();
  var BUNCH = [[13, 13, BRICK], [28, 9, HONEY], [42, 14, TEAL3], [20, 24, CREAM6], [35, 25, ROSE3], [8, 28, BLUE3], [47, 28, ORANGE], [27, 37, BRICK]];
  var TRIO = [[18, 12, HONEY], [35, 15, TEAL3], [26, 28, BRICK]];
  var flock = (list, high) => lay(56, high)((_pix, all) => {
    for (const [x, y] of list)
      all.line(x, y + 9, 28, high - 4, CREAM6.shade);
  }, ...list.map(([x, y, c]) => (pix) => {
    ball(pix, x, y, 7, 8.2, c, { steps: 4 });
    pix.rect(x - 1, y + 8, 2, 2, c.shade);
  }))();
  var bunch = () => flock(BUNCH, 82);
  var trio = () => new Pix(56, 68).put(flock(TRIO, 62), 0, 0).put(weight(), 18, 54);
  var weight = () => lay(20, 14)((pix) => slab(pix, 2, 2, 16, 11, BRICK, 2), (pix) => pix.rect(8, 1, 4, 12, HONEY.base).rect(8, 1, 1, 12, HONEY.glint))();
  var striker = (step2) => lay(48, 112)((pix) => pix.box(2, 100, 44, 11, PINE.base, 1).rect(3, 100, 42, 1, PINE.glint).rect(3, 107, 42, 4, PINE.shade), (pix) => {
    slab(pix, 13, 22, 22, 80, BRICK, 1);
  }, (pix) => {
    pix.rect(20, 26, 8, 72, CREAM6.base).rect(20, 26, 2, 72, CREAM6.light).rect(26, 26, 2, 72, CREAM6.shade);
    for (let y = 34;y < 96; y += 8)
      pix.rect(20, y, y % 16 ? 4 : 8, 1, BRICK.deep);
  }, (pix) => pix.rect(21, 86 - step2 * 28, 6, 5, TEAL3.base).rect(21, 86 - step2 * 28, 6, 1, TEAL3.glint), (pix) => ball(pix, 24, 13, 11, 10, step2 === 2 ? tone("#ffd98a", 0.6) : HONEY, { steps: 4 }), (_pix, all) => all.rect(22, 20, 4, 4, HONEY.deep), (_pix, all) => {
    for (let y = 28;y < 98; y += 10) {
      bulb2(all, 15, y, y % 20 === 8);
      bulb2(all, 31, y, y % 20 !== 8);
    }
  }, (pix) => pix.box(16, 96, 16, 6, PLUM3.base, 1).rect(17, 96, 14, 1, PLUM3.glint))();
  var DUCK2 = ["..yyy...", ".yykyy..", "ooyyyy..", "..yyy..y", ".Yyyyyyy", "YyyyYYys", ".yyyyys."];
  var duckPond = (beat3) => {
    const [W, H, cx] = [140, 62, 70];
    const duck = (at, y, isLeft = true) => (pix, all) => {
      const x = at + (isLeft ? -beat3 : beat3) * 2;
      all.rect(x - 1, y + 6, 11, 2, "#cfe6e2");
      pix.rows(x, y, isLeft ? DUCK2 : DUCK2.map((row) => [...row].reverse().join("")), { y: "#e8c05a", Y: "#f5dc94", s: "#c4994a", k: NIGHT4, o: "#d9743f" });
    };
    return lay(W, H)((pix) => {
      for (let j = 0;j < 16; j += 1)
        pix.oval(cx, 26 + j, 66, 19, (dx, dy, x) => {
          const k = Math.floor((x - cx + 330) / 15) % 2, c = k ? CREAM6 : BRICK;
          return dy < 0 ? null : j > 12 ? c.shade : c.base;
        });
      pix.oval(cx, 25, 67, 21, (_dx, dy) => dy < -0.2 ? PINE.light : PINE.glint).oval(cx, 25, 62, 17.5, "#54858e").oval(cx, 27, 61, 16, "#74a9ae");
      for (const [x, y, w] of [[28, 20, 14], [62, 16, 18], [92, 22, 14], [40, 32, 16], [78, 36, 16], [104, 30, 10], [20, 28, 8]])
        pix.rect(x, y, w, 1, "#a5cfcf");
    }, duck(34, 13), duck(62, 20, false), duck(92, 13), duck(46, 27, false), duck(80, 28), duck(106, 22, false), duck(18, 21))();
  };
  var photoBoard = () => {
    const pix = lay(56, 80)((pix2) => {
      bar(pix2, 8, 64, 5, 78, 4, WOOD);
      bar(pix2, 47, 64, 50, 78, 4, WOOD);
    }, (pix2) => {
      slab(pix2, 1, 1, 54, 72, PINE, 1);
      pix2.rect(4, 4, 48, 66, "#8fc0bd").rect(4, 4, 48, 14, "#b9d9cd").rect(4, 46, 48, 14, "#5f9aa0").rect(4, 58, 48, 12, "#e2c48c").rect(4, 58, 48, 1, "#f0dcae");
    }, (pix2) => {
      pix2.oval(43, 12, 5, 5, HONEY.light);
    }, (pix2) => {
      pix2.rect(6, 21, 44, 2, METAL.shade);
      for (const x of [5, 47])
        pix2.box(x, 15, 4, 14, PLUM3.base, 1).rect(x, 16, 1, 12, PLUM3.light);
    }, (pix2) => {
      for (const [x, s] of [[12, 0], [39, 1]])
        pix2.rect(x, 20, 5, 22, s ? "#d99f78" : "#e8b48c").rect(x, 20, 1, 22, "#f2c8a4");
    }, (pix2) => {
      for (let j = 0;j < 20; j += 1) {
        const w = Math.round(15 - j * 0.35);
        pix2.rect(28 - w, 40 + j, w * 2, 1, Math.floor(j / 3) % 2 ? CREAM6.light : BRICK.base);
      }
      pix2.rect(20, 60, 6, 8, "#e8b48c").rect(30, 60, 6, 8, "#d99f78").rect(18, 56, 20, 3, HONEY.base);
    }, (pix2) => pix2.oval(28, 30, 12, 11, "#f2c8a4"))();
    return pix.oval(28, 30, 10.2, 9.4, "#010101").over(0, 0, 56, 80, (color) => color === "#010101" ? null : color);
  };
  var mat2 = () => {
    const [w, h] = [148, 48], pix = new Pix(w, h), c = tone("#c9a25e", 0.7);
    pix.rect(3, 1, w - 6, h - 2, c.base);
    for (let y = 1;y < h - 1; y += 1)
      for (let x = 3;x < w - 3; x += 1)
        if ((Math.floor(x / 3) + Math.floor(y / 2)) % 2)
          pix.set(x, y, between(c.base, c.shade));
    for (const by of [3, 6])
      pix.rect(3 + by, 1 + by, w - 6 - 2 * by, 1, BRICK.base).rect(3 + by, h - 2 - by, w - 6 - 2 * by, 1, BRICK.base).rect(3 + by, 1 + by, 1, h - 2 - 2 * by, BRICK.base).rect(w - 4 - by, 1 + by, 1, h - 2 - 2 * by, BRICK.base);
    for (let y = 2;y < h - 2; y += 3)
      pix.rect(0, y, 3, 1, c.light).rect(w - 3, y, 3, 1, c.shade);
    return pix.rect(3, h - 2, w - 6, 1, c.shade);
  };
  var spread = () => lay(64, 22)(dish(2, 8, CREAM6, "#e8b75c"), dish(24, 12, tone("#8fb4ae", 0.8), "#c96a4c"), dish(48, 9, CREAM6, "#8fa85e"), (pix) => pix.rows(12, 1, [".....rrr", "..rrrrrr", "rrkrrkrr", "rrrrrrrr", "wwwwwwww", ".gggggg."], { r: "#d2604e", k: "#4a2f36", w: "#f0e6c8", g: "#5d8a5a" }), (pix) => pix.rect(40, 5, 5, 9, "#c7e0da").rect(40, 8, 5, 6, "#d99a4a").rect(40, 5, 1, 9, "#f1f9f5"))();
  var lampCrate = () => new Pix(36, 46).put(crate(tone("#a87850", 0.9)), 0, 18).put(lantern3(ORANGE, 0, false), 9, 0);
  var plainCrate = () => crate();
  var crystal = () => lay(28, 40)((pix) => {
    for (let j = 0;j < 22; j += 1) {
      const w = 8 + Math.floor(j / 5);
      pix.rect(14 - w, 17 + j, w * 2, 1, PLUM3.base).rect(14 - w, 17 + j, 3, 1, PLUM3.light).rect(14 + w - 4, 17 + j, 4, 1, PLUM3.shade);
    }
    pix.rect(4, 15, 20, 4, HONEY.base).rect(4, 15, 20, 1, HONEY.glint);
  }, (pix) => ball(pix, 14, 9, 7.5, 7.5, tone("#8fc4c8", 0.8), { steps: 4 }), (_pix, all) => all.rect(10, 5, 2, 3, "#f2fbf6"))();
  var ARROW = [".....gggggggg.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", ".....gaaaaaas.....", "gggggaaaaaaasssss.", ".gaaaaaaaaaaaaass.", "..gaaaaaaaaaaass..", "...gaaaaaaaaass...", "....gaaaaaaass....", ".....gaaaaass.....", "......gaaass......", ".......gass.......", "........s........."];
  var arrow = () => lay(36, 40)((pix) => ARROW.forEach((row, y) => [...row].forEach((dot, x) => dot !== "." && pix.rect(x * 2, 2 + y * 2, 2, 2, dot === "g" ? "#ffe9a8" : dot === "a" ? "#ffc93c" : "#d98a2b"))))();
  var EARTH = tone("#7f5351", 0.6);
  var STONE = tone("#b58d73", 0.55);
  var WARM = "#ffbe6e";
  var PAPERS2 = [BRICK.light, HONEY.light, TEAL3.light, CREAM6.light, ROSE3.light, ORANGE.light];
  var EARTH_TILE = 128;
  var soil = (x, y) => {
    const n = speck(x >> 2, y >> 1, 8);
    return n > 0.985 ? EARTH.light : n < 0.02 ? EARTH.shade : EARTH.base;
  };
  function earth() {
    const pix = new Pix(EARTH_TILE, EARTH_TILE);
    for (let y = 0;y < EARTH_TILE; y += 1)
      for (let x = 0;x < EARTH_TILE; x += 1)
        pix.set(x, y, soil(x, y));
    return pix;
  }
  function middleAt(bends, y) {
    const i = Math.max(0, bends.findLastIndex(([at]) => at <= y));
    const [[y0, x0], [y1, x1]] = [bends[i], bends[i + 1] ?? bends[i]];
    const k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0 || 1)));
    return x0 + (x1 - x0) * k * k * (3 - 2 * k);
  }
  function land2(wide, high, bends, pools, papers2) {
    const pix = new Pix(wide * 2, high * 2);
    for (let y = 0;y < pix.h; y += 1) {
      const row = Math.floor(y / 12);
      const shift = row * 11 % 22;
      const middle = middleAt(bends, (row * 12 + 6) / 2) * 2;
      const j = y % 12;
      for (let x = 0;x < pix.w; x += 1) {
        const stone = Math.floor((x + shift) / 22);
        if (Math.abs(stone * 22 - shift + 11 - middle) >= 40) {
          pix.set(x, y, soil(x, y));
          continue;
        }
        const i = (x + shift) % 22;
        const tint = speck(stone, row, 3);
        const c = tint < 0.3 ? mix(STONE.base, STONE.shade, 0.25) : tint > 0.75 ? mix(STONE.base, STONE.light, 0.35) : STONE.base;
        const isCorner = i < 2 && j === 0 || i === 0 && j < 2 || i > 18 && j === 10 || i === 20 && j > 8;
        pix.set(x, y, i === 21 || j === 11 || isCorner ? mix(STONE.base, STONE.shade, 0.85) : j === 0 ? mix(c, STONE.glint, 0.3) : c);
      }
    }
    for (const [cx, cy, rx, ry, by] of pools)
      for (let y = Math.floor((cy - ry) * 2);y < (cy + ry) * 2; y += 1)
        for (let x = Math.floor((cx - rx) * 2);x < (cx + rx) * 2; x += 1) {
          const far = ((x / 2 - cx) / rx) ** 2 + ((y / 2 - cy) / ry) ** 2;
          const old = pix.get(x, y);
          if (far < 1 && old)
            pix.set(x, y, mix(old, WARM, far < 0.4 ? by : far < 0.72 ? by * 0.66 : by * 0.33));
        }
    for (const [k, [cx, cy, rx, ry, n]] of papers2.entries())
      for (let i = 0;i < n; i += 1) {
        const a = speck(i, k * 4 + 1) * 6.283;
        const r = Math.sqrt(speck(i, k * 4 + 2));
        pix.rect(Math.round((cx + Math.cos(a) * r * rx) * 2), Math.round((cy + Math.sin(a) * r * ry) * 2), i % 3 ? 2 : 1, i % 3 === 1 ? 1 : 2, PAPERS2[i % 6]);
      }
    return pix;
  }
  var sill = () => new Pix(64, 6).rect(0, 0, 64, 2, "#4a3038").rect(0, 2, 64, 3, PINE.base).rect(0, 2, 64, 1, PINE.glint).rect(0, 5, 64, 1, EARTH.deep);
  var TILES = [ORANGE, TEAL3, HONEY, ROSE3, BRICK, BLUE3];
  var danceFloor = (beat3) => {
    const [cols, rows] = [7, 4];
    const [w, h] = [cols * 18 + 8, rows * 12 + 12], pix = new Pix(w, h), dark = tone("#5d4560", 0.5);
    pix.rect(0, 0, w, h, WOOD.base).rect(0, 0, w, 1, WOOD.glint).rect(0, h - 6, w, 6, WOOD.shade).rect(0, h - 6, w, 1, WOOD.light).rect(0, h - 1, w, 1, WOOD.deep).rect(3, 2, w - 6, h - 9, dark.deep);
    for (let j = 0;j < rows; j += 1)
      for (let i = 0;i < cols; i += 1) {
        const isLit = (i + j) % 2 === beat3, c = isLit ? TILES[(i + j * 3 >> 1) % 6] : dark, [x, y] = [4 + i * 18, 3 + j * 12];
        pix.rect(x, y, 17, 11, isLit ? c.light : c.base).rect(x, y, 17, 1, isLit ? c.glint : c.light).rect(x, y + 10, 17, 1, isLit ? c.base : c.shade);
        if (isLit)
          pix.rect(x + 3, y + 3, 11, 5, c.glint).rect(x + 5, y + 4, 7, 3, mix(c.glint, "#fff6d8", 0.45));
      }
    return pix;
  };
  var COLORS3 = [ORANGE, BRICK, HONEY, TEAL3];
  var FLAGS = [BRICK, CREAM6, TEAL3, HONEY];
  var sagAt = ([x0, y0, x1, y1, sag], k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sag * 4 * k * (1 - k)];
  var cornerOf2 = ([x0, y0, , y1]) => ({ x: x0, y: Math.min(y0, y1) - 1 });
  var roomFor = (line, below) => new Pix(Math.ceil((line[2] - line[0]) * 2) + 2, Math.ceil((Math.max(line[1], line[3]) - Math.min(line[1], line[3]) + line[4] + below) * 2));
  var wire = (pix, at) => {
    for (let i = 0;i <= 400; i += 1)
      pix.set(...at(i / 400), WALNUT.deep);
  };
  var inDots = (line) => {
    const from = cornerOf2(line);
    return (k) => {
      const [x, y] = sagAt(line, k);
      return [Math.round((x - from.x) * 2), Math.round((y - from.y) * 2)];
    };
  };
  function lanterns(line, n, first, beat3) {
    const pix = roomFor(line, 18);
    const at = inDots(line);
    wire(pix, at);
    for (let i = 0;i < n * 3; i += 1)
      if (i % 3 !== 1) {
        const [x, y] = at((i + 0.5) / (n * 3));
        pix.rect(x - 1, y + 1, 3, 3, WALNUT.deep);
        bulb2(pix, x, y + 1, i % 2 === 0 === (beat3 === 0));
      }
    for (let i = 0;i < n; i += 1) {
      const [x, y] = at((i + 0.5) / n);
      pix.put(lantern3(COLORS3[(i + first) % 4], 2 + i * 5 % 3 * 2), x - 9 + (i + beat3) % 2, y);
    }
    return pix;
  }
  function bunting(line, n) {
    const pix = roomFor(line, 8);
    const at = inDots(line);
    wire(pix, at);
    for (let i = 0;i < n; i += 1) {
      const [x, y] = at((i + 0.5) / n);
      const c = FLAGS[i % 4];
      for (let j = 0;j < 9; j += 1) {
        const w = 4 - Math.floor(j / 2.2);
        pix.rect(x - w, y + j, w * 2, 1, j < 1 ? c.shade : c.base).set(x - w, y + j, c.light);
      }
    }
    return pix;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/paintfair.ts
  var LAMPS3 = 0.7;
  var TAIL2 = 72;
  var canBooth = () => gameBooth().put(cans(), 10, 48);
  var [WINDOW, LIGHT] = [{ x: 18, y: 37, w: 40, h: 23 }, ["#e8b56c", "#c98d55"]];
  var donateBooth2 = () => {
    const booth = donateBooth();
    const clerk = bust(STAFF.clerk, "happy");
    return booth.over(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h, (color, x, y) => LIGHT.includes(color) ? clerk.get(x - 1, y - 27) ?? color : color);
  };
  var STILL2 = {
    arch: arch2,
    fishbooth: () => fishBooth(false),
    fishshut: () => fishBooth(true),
    snacks: snackStall,
    bunch,
    fruit: fruitCrate,
    crate: plainCrate,
    booth: gameBooth,
    canbooth: canBooth,
    tent: starTent,
    crystal,
    foodback: foodBack,
    food: foodFront,
    stage: stageBack,
    mic: micStand,
    trio,
    donate: donateBooth2,
    crates,
    lampcrate: lampCrate,
    bigtop: bigTop,
    spread,
    photo: photoBoard
  };
  var MOVING = {
    striker: { steps: (step2) => striker(step2), order: [0, 0, 0, 1, 2, 2, 1, 0, 0, 1, 1, 0], seconds: 0.3 },
    speaker: { steps: (step2) => speaker(step2), order: [0, 1], seconds: 0.25 },
    pond: { steps: (step2) => duckPond(step2), order: [0, 1], seconds: 0.9 }
  };
  var staff = (seed) => personOf(`nook${seed}`, { id: `g${seed}`, look: (String(seed).length + seed) % 9, tint: seed * 37 % 97 });
  var STAFF = { seller: staff(88), teller: RARE.find((one) => one.id === "wizard").person, cook: staff(68), singer: staff(35), clerk: staff(54), poser: staff(4) };
  var made = new Map;
  function pictureOf3(item2, step2) {
    const { part, color } = item2;
    const name = `${part}/${color}/${step2}`;
    const known2 = made.get(name);
    if (known2 !== undefined)
      return known2;
    const moving = MOVING[part];
    const pix = moving ? moving.steps(step2) : part === "table" ? table3(color) : part === "stool" ? stool3(color) : step2 === 0 ? STILL2[part]() : blinked(pictureOf3(item2, 0));
    made.set(name, pix);
    return pix;
  }
  function landOf(id) {
    const { high, bends, pools, papers: papers2 } = BLOCKS2[id];
    const land3 = made.get(id) ?? land2(POD, high, bends, pools, papers2);
    made.set(id, land3);
    return land3;
  }
  function* preparing({ blocks, items }) {
    for (const { id } of blocks)
      yield landOf(id);
    for (const item2 of items)
      for (const step2 of [0, 1])
        yield pictureOf3(item2, step2);
  }
  function paintItem(ctx, item2, time) {
    const { part, color, x, base, id } = item2;
    const moving = MOVING[part];
    const step2 = moving ? moving.order[Math.floor(time / moving.seconds) % moving.order.length] : beat2(time + x * 0.013, LAMPS3) ? 0 : 1;
    const pix = pictureOf3(item2, step2);
    const by = (part === "bunch" || part === "trio") && beat2(time, 0.9) ? 0.5 : 0;
    swayed(id, time, () => stamp(ctx, `fair-${part}-${color}-${step2}`, () => pix, x - pix.w / 4 + by, base - pix.h / 2));
  }
  var STEAM = { x: 15, up: 28, seconds: 0.45 };
  function figureThing(ctx, { role, x, y, hop = 0 }, time) {
    if (role === "clerk")
      return [];
    const mood = isBlinking(time, x) ? "asleep" : "happy";
    const isUp = role === "singer" && beat2(time, 0.5);
    const load2 = role === "seller" || isUp ? "wide" : "none";
    const up = hop + (role === "singer" && beat2(time, 0.25) ? 1 : 0);
    const things = [{ y, draw: () => {
      if (hop === 0)
        shadow2(ctx, x, y, 12);
      stamp(ctx, `staff-${role}-${load2}-${mood}`, () => body(STAFF[role], 0, load2, mood), x - 18.5, y - 44 - up);
    } }];
    if (role === "singer" && time % 14 < 8)
      things.push({ y: y + 30, draw: () => paintEmote(ctx, "music", x, y - 34) });
    return things;
  }
  var RALLY = { reach: 24, over: -19, high: 7, seconds: 0.55 };
  function rallyThings(ctx, { wares }, guests, time) {
    const table4 = wares.find((one) => one.id === "pingpong");
    const players = guests.filter((one) => one.act?.prop === "ware/pingpong" && one.act.place < 2);
    if (table4 === undefined || players.length < 2)
      return [];
    const turn = Math.floor(time / RALLY.seconds);
    const way = time % RALLY.seconds / RALLY.seconds;
    const at = turn % 2 === 0 ? way : 1 - way;
    return [{ y: table4.base + 0.5, draw: () => {
      ctx.fillStyle = "#fffbe8";
      ctx.fillRect(table4.x + (at * 2 - 1) * RALLY.reach, table4.base + RALLY.over - Math.sin(way * Math.PI) * RALLY.high, 1.5, 1.5);
    } }];
  }
  function fairThings(ctx, fair, guests, top, bottom, time, pointed = null) {
    const isSeen = (base, tall) => base > top && base - tall < bottom;
    const step2 = beat2(time, 0.5) ? 0 : 1;
    for (const { x, y } of fair.dances)
      if (isSeen(y + 30, 30))
        stamp(ctx, `fair-dance-${step2}`, () => danceFloor(step2), x - 33.5, y);
    const items = fair.items.filter((one) => isSeen(one.base, one.tall + 6)).flatMap((item2) => {
      const things = [{ y: item2.sort ?? item2.base, draw: () => paintItem(ctx, item2, time) }];
      const puff3 = Math.floor(time / STEAM.seconds) % 3;
      if (item2.part === "food")
        things.push({ y: item2.base + 1, draw: () => stamp(ctx, `fair-steam-${puff3}`, () => steam(puff3), item2.x - STEAM.x - 7.5, item2.base - STEAM.up - 15) });
      return things;
    });
    const wares = fair.wares.filter((one) => isSeen(one.base, one.tall)).flatMap(({ id, x, base, half, tall }) => {
      const { picture, front: front2 } = WARES[id];
      const now2 = beat2(time + x * 0.01, 0.6) ? 0 : 1;
      const show = (name, make2) => () => swayed(`ware/${id}`, time, () => stamp(ctx, `${name}-${id}-${now2}`, () => make2(now2), x - half, base - tall));
      return [{ y: front2 ? base - 20 : base, draw: show("ware", picture) }, ...front2 ? [{ y: base, draw: show("front", front2) }] : []];
    });
    const hangings = fair.hangings.filter(({ line }) => isSeen(Math.max(line[1], line[3]) + 26, 40)).map(({ id, line, n, first = 0, y, isFlags }) => {
      const at = cornerOf2(line);
      const now2 = beat2(time + y * 0.017, 1.1) ? 0 : 1;
      return { y, draw: () => stamp(ctx, `fair-string-${id}-${isFlags ? 0 : now2}`, () => isFlags ? bunting(line, n) : lanterns(line, n, first, now2), at.x, at.y) };
    });
    const found = fair.wares.filter((one) => one.id === pointed).map(({ x, base, tall }) => ({ y: Infinity, draw: () => stamp(ctx, "fair-arrow", arrow, x - 9, base - tall - 21 + (beat2(time, 0.35) ? 0 : 2)) }));
    return [...items, ...wares, ...found, ...hangings, ...fair.figures.filter((one) => isSeen(one.y, 50)).flatMap((one) => figureThing(ctx, one, time)), ...rallyThings(ctx, fair, guests, time)];
  }
  function paintFairGround(ctx, fair, from, to, top, bottom) {
    if (fair.top > bottom)
      return;
    tile(ctx, "fair-earth", earth, fair.top, from, to, Math.max(fair.top, top), bottom);
    for (const { id, x, y } of fair.blocks) {
      if (y < bottom && y + BLOCKS2[id].high > top)
        stamp(ctx, `fair-land-${id}`, () => landOf(id), x, y);
    }
    for (const last of fair.blocks.filter(({ id, x, y }) => !fair.blocks.some((one) => one.x === x && one.y === y + BLOCKS2[id].high))) {
      const { high, bends } = BLOCKS2[last.id];
      for (let y = last.y + high;y < bottom; y += TAIL2)
        stamp(ctx, `fair-tail-${last.id}`, () => land2(POD, TAIL2, bends.slice(-1).map(([, x]) => [0, x]), [], []), last.x, y);
    }
    tile(ctx, "fair-sill", sill, fair.top - 1, from, to, fair.top - 1, fair.top + 2);
    for (const { x, y } of fair.mats)
      stamp(ctx, "fair-mat", mat2, x - 37, y);
    for (const { x, base, half, deep } of [...fair.items, ...fair.wares.map((one) => ({ ...one, deep: 1 }))])
      if (deep !== undefined)
        shadow2(ctx, x, base, half * 2 - 4);
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/placer.ts
  function newPlacer(root, choose) {
    const [kinds, spots] = [make("div", "spots"), make("div", "spots")];
    for (const [group, words] of [[kinds, "Kiểu cửa sổ"], [spots, "Vị trí"]]) {
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", tr(words));
    }
    const which = make("h3", "", tr("Vị trí"));
    root.append(kinds, which, spots);
    function button(place4, name, isChosen, desk2) {
      const { x, y, w, h } = boxFor(place4, desk2);
      const { w: wide, h: high } = desk2.free;
      const [one, screen3, window2] = [make("button", "spot"), make("i", "desk"), make("i")];
      screen3.style.aspectRatio = `${wide} / ${high}`;
      window2.style.cssText = `left:${x / wide * 100}%;top:${y / high * 100}%;width:${w / wide * 100}%;height:${h / high * 100}%`;
      screen3.append(window2);
      one.type = "button";
      one.setAttribute("aria-pressed", String(isChosen));
      one.append(screen3, make("span", "", tr(name)));
      one.onclick = () => choose(place4);
      return one;
    }
    return {
      draw(now2, desk2) {
        kinds.replaceChildren(...KINDS2.map(({ kind: kind2, name, spots: spots2 }) => button(kind2 === now2.kind ? now2 : { kind: kind2, at: spots2[0][0] }, name, kind2 === now2.kind, desk2)));
        const { kind, spots: all } = KINDS2.find((one) => one.kind === now2.kind);
        for (const one of [which, spots])
          one.classList.toggle("is-away", all.length === 1);
        spots.replaceChildren(...all.map(([at, name]) => button({ kind, at }, name, at === now2.at, desk2)));
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/report.ts
  var SILENT_MS2 = 60000;
  var OLDEST = 22;
  function readingOf(look, last, now2) {
    if (look > LOOK)
      return "reload";
    if (look < last.look && now2 - last.at < SILENT_MS2)
      return "skip";
    return look < OLDEST ? "old" : "draw";
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/shop.ts
  var PAY = { start: 100, turn: 10, minute: 1, most: 40, met: 10, rare: 100 };
  var GOODS = [
    { id: "lava", name: "Đèn dung nham", price: 120, about: "Khách đứng ngắm rồi nảy ra ý tưởng" },
    { id: "gumball", name: "Máy kẹo", price: 180, about: "Ai đi ngang cũng xin một viên" },
    { id: "cattree", name: "Nhà cây cho mèo", price: 250, about: "Mèo có chỗ ngủ trưa" },
    { id: "fish", name: "Bể cá", price: 300, about: "Chỗ để thư giãn" },
    { id: "bag", name: "Bao cát", price: 350, about: "Xả giận sau khi test lỗi" },
    { id: "popcorn", name: "Xe bỏng ngô", price: 400, about: "Thơm cả sảnh" },
    { id: "jukebox", name: "Máy nghe nhạc", price: 600, about: "Khách nhảy trước máy" },
    { id: "claw", name: "Máy gắp thú", price: 800, about: "Suýt được rồi" },
    { id: "pingpong", name: "Bàn bóng bàn", price: 1000, about: "Hai người chơi" },
    { id: "piano", name: "Đàn piano", price: 1200, about: "Có khách biết đàn thật" },
    { id: "ballpit", name: "Bể bóng", price: 1500, about: "Nhảy vào nghịch" },
    { id: "pool", name: "Bàn bi-a", price: 1800, about: "Hai người chơi" },
    { id: "statue", name: "Tượng robot vàng", price: 4000, about: "Để khoe" }
  ];
  var TREATS = [
    { id: "blackout", name: "Cúp điện", price: 10 },
    { id: "mouse", name: "Thả chuột", price: 15 },
    { id: "boss", name: "Đi kiểm tra", price: 20 },
    { id: "conga", name: "Rồng rắn", price: 30 },
    { id: "pizza", name: "Gọi pizza", price: 40 },
    { id: "ufo", name: "Gọi UFO", price: 60 }
  ];
  var DAY_MS2 = 24 * 60 * 60000;
  function readPurse(text) {
    let kept3 = {};
    try {
      kept3 = JSON.parse(text ?? "{}") ?? {};
    } catch {}
    const wares = (value) => Array.isArray(value) ? [...new Set(value.filter((id) => (id in WARES)))] : [];
    return {
      coins: typeof kept3.coins === "number" && kept3.coins >= 0 ? Math.floor(kept3.coins) : PAY.start,
      paid: Array.isArray(kept3.paid) ? kept3.paid.filter((at) => typeof at === "number") : [],
      owned: wares(kept3.owned),
      stored: wares(kept3.stored),
      met: Object.fromEntries(Object.entries(kept3.met ?? {}).filter(([, times]) => typeof times === "number"))
    };
  }
  function payFor(purse, work, now2) {
    const paid = new Set(purse.paid);
    const won = work.flatMap(({ name, turns }) => {
      const fresh = turns.filter(([at]) => !paid.has(at) && now2 - at < DAY_MS2);
      for (const [at] of fresh)
        paid.add(at);
      const coins = fresh.reduce((sum, [, ms]) => sum + Math.min(PAY.most, PAY.turn + PAY.minute * Math.floor(ms / 60000)), 0);
      return coins > 0 ? [{ name, coins }] : [];
    });
    if (won.length === 0)
      return { purse, won };
    return { won, purse: { ...purse, coins: purse.coins + won.reduce((sum, { coins }) => sum + coins, 0), paid: [...paid].filter((at) => now2 - at < 2 * DAY_MS2) } };
  }
  var priceOf = (id) => GOODS.find((one) => one.id === id).price;
  var buy = (purse, id) => purse.owned.includes(id) || purse.coins < priceOf(id) ? null : { ...purse, coins: purse.coins - priceOf(id), owned: [...purse.owned, id] };
  var spend = (purse, price) => purse.coins < price ? null : { ...purse, coins: purse.coins - price };
  var store = (purse, id) => ({ ...purse, stored: purse.stored.includes(id) ? purse.stored.filter((one) => one !== id) : [...purse.stored, id] });
  var KINDS3 = {
    small: "Dân văn phòng",
    tall: "Người cao",
    wide: "Người tròn",
    kid: "Nhóc",
    box: "Robot hộp",
    dome: "Robot vòm",
    column: "Robot cột",
    tv: "Robot tivi",
    cat: "Mèo",
    dog: "Chó",
    bear: "Gấu",
    rabbit: "Thỏ",
    frog: "Ếch",
    bird: "Chim",
    octopus: "Bạch tuộc",
    elephant: "Voi",
    dino: "Khủng long",
    mushroom: "Nấm",
    cactus: "Xương rồng"
  };
  var WHEN = { any: "Hiếm", night: "Chỉ ban đêm", noel: "Chỉ dịp Noel", tet: "Chỉ dịp Tết" };
  var BOOK = [...Object.entries(KINDS3).map(([id, name]) => ({ id, name, isRare: false, hint: "Khách thường" })), ...RARE.map(({ id, name, when }) => ({ id, name, isRare: true, hint: WHEN[when] }))];
  function meet2(purse, id) {
    const entry = BOOK.find((one) => one.id === id);
    if (entry === undefined)
      return null;
    const coins = (purse.met[id] ?? 0) > 0 ? 0 : entry.isRare ? PAY.rare : PAY.met;
    return { entry, coins, purse: { ...purse, coins: purse.coins + coins, met: { ...purse.met, [id]: (purse.met[id] ?? 0) + 1 } } };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/nook.ts
  function newShop(root, does) {
    const [treats, goods2] = [make("div", "treats"), make("div", "goods")];
    root.append(make("h3", "", tr("Gọi ngay")), treats, make("h3", "", tr("Đồ cho hội chợ ở cuối văn phòng")), goods2);
    const calls = TREATS.map(({ id, name, price }) => {
      const button = make("button", "wide", `${tr(name)} · ${price}`);
      button.type = "button";
      button.onclick = () => does.call(id);
      treats.append(button);
      return { id, price, button };
    });
    const cards = GOODS.map(({ id, name, price, about }) => {
      const [card, picture, buy2] = [make("div", "ware"), make("button", "shown"), make("button", "wide")];
      picture.append(nodeOf(WARES[id].picture(0), 1));
      buy2.type = picture.type = "button";
      picture.setAttribute("aria-label", tr(name));
      picture.onclick = () => does.find(id);
      card.append(picture, make("b", "", tr(name)), make("small", "", tr(about)), buy2);
      goods2.append(card);
      return { id, price, card, picture, buy: buy2 };
    });
    return {
      draw(purse, able) {
        for (const { id, price, button } of calls) {
          button.disabled = purse.coins < price || !able.includes(id);
          explain(button, () => id === "ufo" && !able.includes(id) ? { title: tr("UFO chỉ bay ban đêm") } : null);
        }
        for (const { id, price, card, picture, buy: buy2 } of cards) {
          const [isOwned, isStored] = [purse.owned.includes(id), purse.stored.includes(id)];
          card.className = `ware${isOwned ? " is-owned" : ""}`;
          write(buy2, isOwned ? isStored ? tr("Bày ra") : tr("Cất đi") : tr("Mua · {n} xu", { n: price }));
          picture.disabled = !isOwned || isStored;
          explain(picture, () => picture.disabled ? null : { title: tr("Bấm để xem nó ở đâu") });
          buy2.disabled = !isOwned && purse.coins < price;
          buy2.onclick = () => isOwned ? does.store(id) : does.buy(id);
        }
      }
    };
  }
  function modelOf(id) {
    const rare = RARE.find((one) => one.id === id);
    if (rare)
      return rare.person;
    for (let tint = 0;; tint += 1) {
      const person = personOf("book", { id: "model", look: 1 + tint % 7, tint });
      if (person.kind === id || tint > 3000)
        return person;
    }
  }
  function shadowOf(pix) {
    const dark = new Pix(pix.w, pix.h);
    pix.dots.forEach((dot, i) => dark.dots[i] = dot === null ? null : "#574a78");
    return dark;
  }
  function newBook(root) {
    const [head3, page] = [make("h3"), make("div", "faces")];
    root.append(head3, page);
    let drawn2 = "";
    return {
      draw({ met }) {
        const key = JSON.stringify(met);
        if (key === drawn2)
          return;
        drawn2 = key;
        write(head3, tr("Đã gặp {met}/{all}. Bấm vào khách đi dạo để làm quen.", { met: BOOK.filter(({ id }) => met[id]).length, all: BOOK.length }));
        page.replaceChildren(...[...BOOK].sort((a, b) => Number(b.isRare) - Number(a.isRare)).map(({ id, name, isRare, hint }) => {
          const times = met[id] ?? 0;
          const picture = bust(modelOf(id), "happy");
          const card = make("div", `face${isRare ? " is-rare" : ""}`);
          card.append(nodeOf(times > 0 ? picture : shadowOf(picture), 1), make("span", "", times > 0 ? tr(name) : "???"));
          explain(card, () => ({ title: times > 0 ? tr(name) : "???", state: tr(hint), ...times > 0 && { note: tr("Đã gặp {n} lần", { n: times }) } }));
          return card;
        }));
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/hooks/codex.ts
  var SILENT_MS3 = 60000;
  var WAITS_MS = 20000;
  var WINDOWS = { 300: "five_hour", 10080: "seven_day" };
  var actOf2 = (tool, file) => {
    if (tool === "run")
      return describeCall("Bash", {});
    if (tool === "edit")
      return describeCall("Edit", { file_path: file });
    if (tool === "read")
      return describeCall("Read", { file_path: file });
    if (tool === "search")
      return describeCall("WebSearch", {});
    return describeCall(tool === "task" ? "Agent" : tool, {});
  };
  function after(r, event) {
    const { at } = event;
    switch (event.is) {
      case "turn":
        return turnStarted(blocked(r, false, at), at);
      case "end":
        return turnEnded(blocked(r, false, at), false, at);
      case "said":
        return blocked(r, false, at);
      case "ask":
        return blocked(r, true, at);
      case "call": {
        const act2 = actOf2(event.tool, event.file);
        return act2 === null ? r : callStarted(r, event.agent, event.id, act2, at);
      }
      case "back":
        return callEnded(event.agent === undefined ? blocked(r, false, at) : r, event.agent, event.id, at);
      case "helper":
        return handedOver(agentStarted(r, event.id, event.role, at), "lead", event.id, "task", at);
      case "again":
        return agentStarted(r, event.id, "agent", at);
      case "gone":
        return agentsListed(r, [{ id: event.id, status: "completed", tokenCount: 0 }], at, r.agents.filter((one) => one.id === event.id));
      case "plan":
        return planChanged(r, { items: event.steps.map(([content, status]) => ({ content, status })) });
      case "count":
        return limitsRead({ ...r, left: leftOf(event.used, event.size) }, event.limits.map(([minutes, percent, resetsAt]) => ({ kind: WINDOWS[minutes] ?? `${Math.round(minutes / 60)}h`, percentUsed: percent, resetsAt: new Date(resetsAt).toISOString() })), at);
      case "file":
        return filesGiven(r, [{ path: event.path, at }]);
    }
  }
  var recordsOf = ({ isOpen, rooms }, at, now2) => rooms.map(({ id, name, at: startedAt, touched, events }) => {
    const r = events.reduce(after, newRecord(id, name, startedAt));
    const isBack = (call) => events.some((one) => one.is === "back" && one.id === call);
    const isWaiting = events.some((one) => one.is === "call" && one.isAsking === true && now2 - one.at > WAITS_MS && !isBack(one.id));
    return { ...pruned(isWaiting ? blocked(r, true, now2) : r, now2), beatAt: isOpen && now2 - at < SILENT_MS3 ? now2 : Math.min(touched, now2 - SILENT_MS3 - 1) };
  });
  var asCodex = (room) => ({ ...room, app: "codex", lead: { ...room.lead, name: "Codex" } });

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/sessions.ts
  function newSessions(drawer, toggle, does) {
    const [list, find] = [drawer.querySelector("ul"), drawer.querySelector("input")];
    const [count3, badge] = [make("span"), make("b")];
    toggle.append(count3, badge);
    const [divider, nothing] = [make("li", "divider", tr("Đang ẩn")), make("li", "nothing", tr("Không có session nào tên như vậy."))];
    const rows = new Map;
    let here = [];
    let away2 = [];
    let places = [];
    let current;
    function newRow(id) {
      const row = { root: make("li"), area: make("button"), name: make("span"), state: make("small"), start: make("button", "side", "↗"), side: make("button", "side") };
      row.area.type = row.start.type = row.side.type = "button";
      row.area.append(row.name, row.state);
      row.area.onclick = () => {
        if (away2.some((room) => room.id === id))
          does.bring(id);
        open(false);
        does.go(id);
      };
      row.side.onclick = () => away2.some((room) => room.id === id) ? does.bring(id) : does.hide(id);
      row.start.onclick = () => {
        const room = [...here, ...away2].find((room2) => room2.id === id);
        open(false);
        if (room)
          does.start(room);
      };
      row.root.append(row.area, row.start, row.side);
      rows.set(id, row);
      return row;
    }
    function fillRow(room, isAway3, now2) {
      const row = rows.get(room.id) ?? newRow(room.id);
      const { tone: tone2, words, more } = statusOf(room, now2);
      const kind = `area is-${tone2}${isAway3 ? " is-hidden" : ""}`;
      if (row.area.className !== kind)
        row.area.className = kind;
      explain(row.area, () => row.name.scrollWidth > row.name.clientWidth ? tipOfRoom(room, Date.now()) : null);
      row.area.setAttribute("aria-current", String(room.id === current));
      write(row.name, room.name);
      row.area.toggleAttribute("data-codex", room.app === "codex");
      write(row.state, more ? `${words} · ${more}` : words);
      row.start.setAttribute("aria-label", tr("Mở {name} trong {app}", { name: room.name, app: appOf(room) }));
      explain(row.start, () => ({ title: tr("Mở trong {app}", { app: appOf(room) }) }));
      write(row.side, isAway3 ? tr("Hiện") : "×");
      row.side.setAttribute("aria-label", tr(isAway3 ? "Hiện lại phòng {name}" : "Tạm ẩn phòng {name}", { name: room.name }));
      explain(row.side, () => isAway3 ? { title: tr("Hiện lại phòng này") } : { title: tr("Tạm ẩn phòng này"), note: tr("Session không bị ảnh hưởng. Phòng hiện lại khi bạn nhắn tiếp.") });
      row.root.hidden = !matches(room.name, find.value);
      return row;
    }
    function draw2() {
      const now2 = Date.now();
      const summary = summaryOf([...here, ...away2], now2);
      write(count3, summary.count);
      write(badge, summary.badge);
      badge.className = summary.tone === null ? "" : `is-${summary.tone}`;
      if (drawer.hidden)
        return;
      const placeOf2 = (room) => places.includes(room.id) ? places.indexOf(room.id) : Infinity;
      const inPlace = (rooms) => [...rooms].sort((a, b) => placeOf2(a) - placeOf2(b) || 0);
      const [shown, hidden] = [inPlace(here).map((room) => fillRow(room, false, now2).root), inPlace(away2).map((room) => fillRow(room, true, now2).root)];
      divider.hidden = hidden.every((row) => row.hidden);
      nothing.hidden = [...shown, ...hidden].some((row) => !row.hidden);
      const nodes = [...shown, divider, ...hidden, nothing];
      if (nodes.length !== list.children.length || nodes.some((node, i) => list.children[i] !== node))
        list.replaceChildren(...nodes);
    }
    function open(isOpen) {
      if (drawer.hidden === !isOpen)
        return;
      drawer.hidden = !isOpen;
      toggle.setAttribute("aria-expanded", String(isOpen));
      find.value = "";
      places = inOrder([...here, ...away2], Date.now()).map((room) => room.id);
      draw2();
      if (isOpen)
        find.focus();
    }
    find.addEventListener("input", draw2);
    find.addEventListener("keydown", (event) => {
      if (event.key !== "Enter")
        return;
      const first = [...list.children].find((row) => row instanceof HTMLLIElement && !row.hidden && row.querySelector(".area"));
      first?.querySelector("button")?.click();
    });
    return {
      open,
      isOpen: () => !drawer.hidden,
      fill(shown, hidden) {
        here = shown;
        away2 = hidden;
        for (const id of rows.keys())
          if (![...here, ...away2].some((room) => room.id === id))
            rows.delete(id);
        draw2();
      },
      mark(id) {
        current = id;
        draw2();
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/tabs.ts
  function newTabs(bar2, pages, names) {
    bar2.setAttribute("role", "tablist");
    const all = names.map(({ id, name }) => {
      const [tab, page] = [make("button", "", tr(name)), make("div", "choices")];
      Object.assign(tab, { type: "button", id: `tab-${id}` });
      Object.assign(page, { id: `page-${id}` });
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", page.id);
      page.setAttribute("role", "tabpanel");
      page.setAttribute("aria-labelledby", tab.id);
      bar2.append(tab);
      pages.append(page);
      tab.onclick = () => show(id);
      return { id, tab, page };
    });
    function show(id) {
      for (const one of all) {
        one.page.classList.toggle("is-away", one.id !== id);
        one.tab.setAttribute("aria-selected", String(one.id === id));
        one.tab.tabIndex = one.id === id ? 0 : -1;
      }
    }
    bar2.onkeydown = (event) => {
      const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      const at = all.findIndex((one) => one.tab === event.target);
      if (by === undefined || at < 0)
        return;
      event.preventDefault();
      const next = all[(at + by + all.length) % all.length];
      show(next.id);
      next.tab.focus();
    };
    show(names[0].id);
    return (id) => all.find((one) => one.id === id).page;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/support.ts
  var CODE2 = "support.png";
  var SPONSORS = "";
  function newSupport(root, ready) {
    root.append(make("p", "", tr("Văn phòng này miễn phí. Nếu nó làm bạn vui, bạn có thể mời tác giả một ly trà đá.")));
    if (SPONSORS !== "") {
      const link = Object.assign(make("a", "wide", tr("Ủng hộ qua GitHub")), { href: SPONSORS, target: "_blank", rel: "noreferrer" });
      root.append(link);
      ready();
    }
    const [frame, code] = [make("figure"), make("img")];
    const words = tr("Quét bằng app ngân hàng hoặc MoMo");
    code.alt = words;
    code.onload = () => {
      frame.append(code, make("figcaption", "", words));
      root.append(frame);
      ready();
    };
    code.src = CODE2;
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/wardrobe.ts
  var FACES3 = 8;
  var MOST3 = 1e4;
  function newWardrobe(panel3, pick2, close2) {
    const [head3, neon, shut2, body2] = [make("header"), newNeon(), make("button", "", "×"), make("div", "choices")];
    const [faces, others, kits, usual] = [make("div", "faces"), make("button", "wide", tr("Xem nhân vật khác")), make("div", "kits"), make("button", "wide", tr("Về như ban đầu"))];
    for (const button of [shut2, others, usual])
      button.type = "button";
    shut2.setAttribute("aria-label", tr("Đóng bảng trang trí"));
    shut2.onclick = close2;
    head3.append(neon.root, shut2);
    body2.append(make("h3", "", tr("Nhân vật")), faces, others, make("h3", "", tr("Phòng")), kits, usual);
    panel3.append(head3, body2);
    let open = null;
    function choice(picture, words, isChosen, look) {
      const button = make("button");
      button.type = "button";
      button.setAttribute("aria-pressed", String(isChosen));
      button.setAttribute("aria-label", words);
      button.append(picture);
      button.onclick = () => choose(look);
      return button;
    }
    function draw2() {
      if (open === null)
        return;
      const { room, tube, look, page } = open;
      const tintNow = look.tint ?? room.lead.tint;
      faces.replaceChildren(...Array.from({ length: FACES3 }, (_, i) => {
        const tint = (page * FACES3 + i) % MOST3;
        return choice(nodeOf(bust(personOf(room.id, { id: "lead", look: 0, tint }), "happy"), 1), tr("Nhân vật {n}", { n: tint + 1 }), tint === tintNow, { ...look, tint });
      }));
      kits.replaceChildren(...KITS.map((kit, i) => {
        const button = choice(nodeOf(kit.corner(), 1), tr(kit.name), i === tube, { ...look, kit: i });
        button.append(make("span", "", tr(kit.name)));
        return button;
      }));
    }
    function choose(look) {
      if (open === null)
        return;
      pick2(open.room.id, look);
      open = { ...open, look, tube: look.kit ?? open.tube };
      neon.light(open.room.name, open.tube, 520, 16);
      draw2();
    }
    others.onclick = () => {
      if (open !== null)
        open.page += 1;
      draw2();
    };
    usual.onclick = () => choose({ tint: null, kit: null });
    return {
      run: neon.run,
      show(room, tube, look) {
        open = { room, tube, look, page: Math.floor((look.tint ?? room.lead.tint) / FACES3) };
        panel3.setAttribute("aria-label", tr("Trang trí phòng {name}", { name: room.name }));
        neon.light(room.name, tube, 520, 16);
        draw2();
      }
    };
  }

  // ../../../../../../Local/Temp/claude/s/064584869265/scratchpad/office/build/agent-office/window/page.ts
  var POLL_MS = 1000;
  var QUIET_MS = 8000;
  var NOBODY = { rooms: [], moreRooms: 0, limits: [], work: [] };
  var SIGN2 = { height: 25, letter: 13, edge: 8, most: 1.8 };
  var SLACK = 4;
  var byId = (id) => document.getElementById(id);
  var canvas = byId("view");
  var ctx = canvas.getContext("2d");
  var board4 = byId("cards");
  var air = byId("air");
  var lifted = byId("lifted");
  var panel3 = byId("files");
  var told = byId("told");
  var note = byId("note");
  var tips = newTips(byId("tip"));
  for (const button of document.querySelectorAll("nav [aria-label]"))
    if (button instanceof HTMLButtonElement)
      explain(button, () => ({ title: button.getAttribute("aria-label") }));
  var drawer = byId("drawer");
  var toggle = byId("sessions");
  var calls = { before: byId("before"), after: byId("after") };
  var file = location.hash.slice(1);
  var besideIt = (name) => file.replace(/office\.js$/, name);
  var grip2 = byId("grip");
  var pin = byId("top");
  var sizer = byId("size");
  var menu = byId("options");
  var tools = document.querySelector("nav");
  var closet = byId("wardrobe");
  var shopSheet = byId("store");
  var bookSheet = byId("shelves");
  var headSheet = byId("director");
  var supportSheet = byId("support");
  var sheets = [menu, closet, shopSheet, bookSheet, headSheet, supportSheet];
  var KEPT = "agent-office";
  function middleNow() {
    const { availLeft = 0, availTop = 0, availWidth, availHeight } = screen;
    return { x: (screenX + outerWidth / 2 - availLeft) / availWidth, y: (screenY + outerHeight / 2 - availTop) / availHeight };
  }
  var settings = { place: readPlace({}, middleNow()), isTop: false };
  try {
    const old = JSON.parse(kept2(KEPT) ?? "{}");
    Object.assign(settings, { place: readPlace(old, middleNow()), isTop: old.isTop === true });
  } catch {}
  var keep = () => keepIn(KEPT, settings);
  var OPTIONS_KEPT = "agent-office-options";
  var chosen = readChosen(kept2(OPTIONS_KEPT));
  setTongue(chosen.lang === 1 ? "en" : "vi");
  document.documentElement.lang = spoken();
  if (spoken() !== "vi")
    reword(trIfOurs);
  var CROWDS = [0, 0.5, 1, 1.6];
  var world = Object.assign(newWorld(), { aside: POD });
  var lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var view = { isRows: false, zoom: 4, width: 0, height: 0, along: 0, x: 0, y: 0, sign: 1, dpr: 1 };
  var camera = { at: 0, goal: null, left: 0 };
  var cat2 = newCat();
  var PURSE_KEPT = "agent-office-purse";
  var purse = readPurse(kept2(PURSE_KEPT));
  var gains = [];
  var happening = null;
  var PAUSES = [200, 200, 70];
  var nextEventAt = 60 + Math.random() * 90;
  var isLaserOn = false;
  var guests = [];
  var limits = [];
  var codexLimits = [];
  var heard = { look: 0, at: Date.now() };
  var touchedAt = 0;
  var pointer = null;
  var follow = null;
  var rowOfBay = (bay) => world.rows[bay.row] ?? { y: 0, height: needOf(bay) };
  var MARGIN = 6;
  var startOf = (bay) => !view.isRows ? bay.spot.x : bay.row === 0 ? 0 : bay.spot.y + TOP - MARGIN;
  var lengthOf2 = (bay) => view.isRows ? rowOfBay(bay).height + (bay.row === 0 ? TOP : MARGIN) : bay.size;
  var totalOf = () => Math.max(view.isRows ? TOP + (world.rows[0]?.height ?? 0) : 0, ...world.bays.map((bay) => startOf(bay) + lengthOf2(bay)));
  var suiteNow = () => view.isRows ? { x: world.across - POD, y: 0, isOver: false } : { x: camera.at + view.along, y: 0, isOver: totalOf() > view.along };
  var centred = (from, length) => from + length / 2 - view.along / 2;
  var goalOf = (bay, length) => limit(view.isRows || length > view.along ? startOf(bay) : centred(startOf(bay), length));
  var belowOf = () => world.rows.length === 0 ? 0 : TOP + endOf() + EDGE2 + fairHeight(Math.max(view.width, widestOf())) - totalOf();
  function limit(at) {
    const total = totalOf();
    if (view.isRows)
      return Math.max(0, Math.min(total + belowOf() - view.along, at));
    if (total <= view.along)
      return centred(0, total);
    return Math.max(-view.along * 0.25, Math.min(total - view.along * 0.75, at));
  }
  var QUIET = 86;
  var BUSY = 134;
  var deskNow = () => ({ free: { w: screen.availWidth, h: screen.availHeight }, dpr: devicePixelRatio || 1, bar: tools.offsetHeight });
  var LOUNGE2 = 126;
  var scaled2 = "";
  function fit() {
    const box2 = canvas.getBoundingClientRect();
    view.dpr = devicePixelRatio || 1;
    const size = { width: Math.round(box2.width * view.dpr), height: Math.round(box2.height * view.dpr) };
    if (canvas.width !== size.width)
      canvas.width = size.width;
    if (canvas.height !== size.height)
      canvas.height = size.height;
    const { place: place4 } = settings;
    view.isRows = !isLine(place4);
    const tall = TOP + Math.max(BUSY, world.rows[0]?.height ?? 0);
    const most = zoomFor(view.isRows ? size.width / (POD - SLACK) : size.height / (tall + 4));
    view.zoom = Math.min(most, place4.kind === "strip" ? usualZoom(view.dpr) : zoomIn({ w: size.width, h: size.height }, view.dpr, world.bays.filter((bay) => !bay.isLeaving).length));
    view.width = size.width / view.zoom;
    view.height = size.height / view.zoom;
    view.along = view.isRows ? view.height : Math.max(POD, view.width - POD);
    document.body.style.setProperty("--suite", view.isRows ? "" : `${Math.round(POD * view.zoom / view.dpr)}px`);
    const columns = Math.max(1, Math.floor((view.width + SLACK) / POD));
    world.across = view.isRows ? columns * POD : null;
    view.sign = Math.max(1, Math.min(SIGN2.most, view.zoom / view.dpr / 2));
    const scale = [view.isRows, view.zoom, columns].join();
    if (scale !== scaled2) {
      world.rows = [];
      guests = [];
      happening = null;
      if (caught?.body.kind === "guest")
        caught = null;
      air.style.fontSize = `${TALK.letter * view.sign}px`;
      for (const bay of world.bays)
        if (bay.size > 1 && !bay.isLeaving)
          Object.assign(bay, { size: POD, isPlaced: false });
      board4.style.setProperty("--sign", `${SIGN2.height * view.sign}px`);
      board4.style.setProperty("--letter", `${SIGN2.letter * view.sign}px`);
    }
    scaled2 = scale;
    document.body.classList.toggle("is-rows", view.isRows);
  }
  var widestOf = () => Math.max(POD, world.across ?? 0, ...world.bays.map((bay) => bay.spot.x + bay.size));
  function place4() {
    if (view.isRows) {
      view.x = Math.max(-SLACK / 2, Math.floor((view.width - widestOf()) / 2));
      view.y = TOP - camera.at;
      return;
    }
    const free2 = view.height - TOP - (world.rows[0]?.height ?? QUIET);
    view.x = -camera.at;
    view.y = TOP + Math.floor(free2 > 0 ? Math.max(0, free2 - LOUNGE2) / 2 : free2);
  }
  function goTo(id, isUser = true) {
    const bay = world.bays.find((one) => one.id === id);
    if (!bay)
      return;
    if (isUser)
      touchedAt = performance.now();
    follow = id;
    camera.left = 0;
    camera.goal = goalOf(bay, view.isRows ? lengthOf2(bay) : POD);
    if (world.isStill)
      camera.at = camera.goal;
  }
  var isInView = (bay) => startOf(bay) + lengthOf2(bay) * 0.6 > camera.at && startOf(bay) + lengthOf2(bay) * 0.4 < camera.at + view.along;
  function currentId() {
    const chosen2 = world.bays.find((bay) => bay.id === follow);
    if (chosen2 && (camera.goal !== null || isInView(chosen2)))
      return chosen2.id;
    const middle = { x: (view.isRows ? view.width : view.along) / 2 - view.x, y: view.height / 2 - view.y };
    const far = (bay) => Math.hypot(bay.spot.x + bay.size / 2 - middle.x, view.isRows ? bay.spot.y + rowOfBay(bay).height / 2 - middle.y : 0);
    return [...world.bays].sort((a, b) => far(a) - far(b))[0]?.id;
  }
  function moveCamera(seconds) {
    if (follow !== null && camera.goal !== null) {
      const bay = world.bays.find((one) => one.id === follow);
      if (bay)
        camera.goal = goalOf(bay, lengthOf2(bay));
    }
    if (camera.goal !== null) {
      camera.at += (camera.goal - camera.at) * (1 - Math.exp(-6 * seconds));
      if (Math.abs(camera.goal - camera.at) < 0.1 && world.bays.every((bay) => Math.abs(bay.size - POD) < 0.1)) {
        camera.at = camera.goal;
        camera.goal = null;
      }
      return;
    }
    const by = world.isStill ? camera.left : camera.left * (1 - Math.exp(-16 * seconds));
    camera.left -= by;
    camera.at = limit(camera.at + by);
  }
  function bedsNow(floor2) {
    const trees = (floor2.fair?.wares ?? []).filter((one) => one.id === "cattree").map(({ x, base }) => ({ x, y: base + 4, on: { x: x + 2.5, y: base - 36.5 } }));
    const desks = world.bays.filter((bay) => bay.lead.isSettled && !bay.isLeaving && isInView(bay)).map((bay) => {
      const [x, y] = [bay.spot.x + turned(bay, LEAD_DESK.x + 12), bay.spot.y + LEAD_DESK.base];
      return { x, y: y + 6, on: { x, y: y - 14 } };
    });
    return [...trees, ...desks];
  }
  function moveCat(seconds) {
    const floor2 = floorNow();
    live(cat2, floor2, seconds, { from: -view.x, to: view.width - view.x }, isLaserOn ? handNow() : happening?.mouse ?? null, bedsNow(floor2));
  }
  function call(kind) {
    happening = startEvent(kind, guests, floorNow());
    drawNook();
  }
  var ableNow = () => possible(floorNow()).filter((kind) => view.isRows || view.height > TOP + endOf() + 90 || kind !== "pizza" && kind !== "conga");
  function direct2(seconds) {
    gains = gains.map((one) => ({ ...one, age: one.age + seconds })).filter((one) => one.age < GAIN);
    if (happening !== null) {
      if (runEvent(happening, guests, floorNow(), seconds))
        return;
      happening = null;
      nextEventAt = world.time + PAUSES[chosen.events] * (0.6 + Math.random());
      drawNook();
    }
    if (world.time < nextEventAt || chosen.events === 0)
      return;
    const able = ableNow();
    if (able.length > 0)
      call(able[Math.floor(Math.random() * able.length)]);
  }
  var endOf = () => {
    const last = world.rows.at(-1);
    return last === undefined ? 0 : last.y + last.height + (view.isRows ? 6 : 24);
  };
  var fairOn = (ground) => view.isRows ? fairOf(purse, ground) : null;
  function floorNow() {
    const widest = widestOf();
    const side2 = Math.max(0, ((view.isRows ? view.width : view.along) - widest) / 2);
    const rooms = suiteNow();
    const calls2 = world.bays.flatMap((bay) => {
      const mode = modeOf(bay);
      return mode === null ? [] : [{ id: bay.id, mode, lane: bay.row, from: bay.spot.x, to: bay.spot.x + POD, at: bay.spot.x + turned(bay, mode === "dance" ? 133 : 44) }];
    });
    const isTaken2 = (lane, x) => {
      if (lane === 0 && !rooms.isOver && x > rooms.x && x < rooms.x + POD)
        return true;
      const bay = world.bays.find((one) => one.row === lane && x >= one.spot.x && x < one.spot.x + POD);
      const at = bay === undefined ? 0 : turned(bay, x - bay.spot.x);
      return at > 8 && at < 66 || at > 76 && at < 114 || at > 118 && at < 146;
    };
    const ground = { rows: world.rows, from: -side2, to: widest + side2 + (view.isRows || rooms.isOver ? 0 : POD), end: endOf() };
    const fair = fairOn(ground);
    const props = [...propsOf(world.bays, ground, fair), ...rooms.isOver ? [] : suiteProps(rooms)];
    return { ...ground, calls: calls2, isTaken: isTaken2, solids: [...solidsOf(world.bays, ground), ...rooms.isOver ? [] : [suiteBox(rooms)], ...fair?.solids ?? []], seats: [...seatsOf(world.bays, ground), ...fair?.seats ?? []], fair, crowd: CROWDS[chosen.guests], uses: usesOf(props, world.bays), ...!rooms.isOver && { shut: { from: rooms.x, to: rooms.x + POD } }, season: scene().season, isNight: scene().phase === "night", isWild: chosen.wild === 1 };
  }
  var scenery = newLayer();
  var LIGHTS2 = 0.7;
  function paint() {
    place4();
    const today = sceneOf(new Date, chosen, happening?.kind === "ufo" ? happening.age / happening.lasts : null);
    if (today.season !== scene().season)
      forget();
    setScene(today);
    const { zoom, x: left, y: top, width, height } = view;
    const moveOn = (on2, x, y) => setStage(on2, zoom, Math.round((left + x) * zoom), Math.round((top + y) * zoom));
    const move = (x, y) => moveOn(ctx, x, y);
    ctx.imageSmoothingEnabled = false;
    const floor2 = floorNow();
    const { fair = null } = floor2;
    const isSeen = (y, tall) => y + tall > -top && y - 4 < height - top;
    const paintScreens = (on2, isInRow) => {
      moveOn(on2, 0, 0);
      world.rows.forEach((row, i) => {
        if (!isInRow(i) || !isSeen(row.y, BAND))
          return;
        const standing4 = world.bays.filter((bay) => bay.row === i);
        paintScreen(on2, -left - 1, width - left + 1, row.y, [...new Set(standing4.flatMap((bay) => [bay.spot.x, bay.spot.x + bay.size]))].sort((a, b) => a - b));
      });
      for (const bay of world.bays) {
        if (!isInRow(bay.row) || !isSeen(bay.spot.y, BAND))
          continue;
        moveOn(on2, bay.spot.x, bay.spot.y);
        paintOwnScreen(on2, bay);
      }
    };
    const rooms = suiteNow();
    const besideRooms = (on2, draw2) => {
      const [from, to] = [Math.round((left + rooms.x + FRAME.x) * zoom), Math.round((left + rooms.x + FRAME.x + FRAME.w) * zoom)];
      on2.save();
      on2.setTransform(1, 0, 0, 1, 0, 0);
      on2.beginPath();
      on2.rect(0, 0, from, on2.canvas.height);
      if (!rooms.isOver)
        on2.rect(to, 0, Math.max(0, on2.canvas.width - to), on2.canvas.height);
      on2.clip();
      draw2();
      on2.restore();
    };
    const plates = { shop: tr("{n} xu", { n: purse.coins }), library: `${metNow()}/${BOOK.length}` };
    const page = pageNow();
    const counted = page === "today" ? todayOf(work, Date.now()) : page === "codex" ? codexLimits : limits;
    const standing3 = world.bays.map(({ spot, size, kit, isMirrored, built, room, row }) => [spot, size, kit, isMirrored, [...built], room.racks.length, row]);
    const key = JSON.stringify([zoom, Math.round(left * zoom), Math.round(top * zoom), today, Math.floor(world.time / LIGHTS2) % 2, isShaking(world.time) ? world.time : 0, page, codexLimits.length > 0, counted, world.rows, standing3, purse.owned, purse.stored, rooms, plates]);
    scenery(ctx, key, (on2) => {
      moveOn(on2, 0, 0);
      paintHall(on2, -left - 1, width - left + 1, -top, height - top, world.time);
      paintBoard(on2, counted, page === "today" || codexLimits.length === 0 ? null : page === "codex" ? "Codex" : "Claude", Date.now());
      paintScreens(on2, (row) => row > 0);
      moveOn(on2, 0, 0);
      if (world.rows.length > 0)
        paintLoungeGround(on2, -left - 1, width - left + 1, floor2.end, height - top, world.time);
      if (world.rows.length > 0 && fair)
        paintFairGround(on2, fair, -left - 1, width - left + 1, -top, height - top);
      const paintGrounds = () => {
        for (const bay of world.bays) {
          moveOn(on2, bay.spot.x, bay.spot.y);
          paintBayGround(on2, bay, rowOfBay(bay).height - needOf(bay));
        }
      };
      if (rooms.isOver)
        besideRooms(on2, paintGrounds);
      else
        paintGrounds();
      moveOn(on2, rooms.x, rooms.y);
      paintSuiteGround(on2, plates);
    });
    move(0, 0);
    const extras = [...world.bays.flatMap((bay) => everyone(bay).filter((who) => who.seat !== null).map((who) => sitterOf(ctx, bay, who, world.time))), ...leaves.map((leaf) => leafOf(ctx, leaf)), ...gains.map((gain) => gainOf(ctx, gain)), ...happening?.box ? [boxOf2(ctx, happening.box)] : [], ...happening?.mouse ? [mouseOf(ctx, happening.mouse, world.time)] : []];
    const near2 = guests.filter((one) => !isHeld(one) && one.x > -left - 12 && one.x < width - left + 12);
    paintGuests(ctx, near2.filter((one) => one.y < -2), extras.filter((one) => one.y < -2), world.time);
    besideRooms(ctx, () => paintScreens(ctx, (row) => row === 0));
    move(rooms.x, rooms.y);
    paintSuiteEdge(ctx);
    const waiting = callers().length;
    const isOut = guests.some((one) => one.part === "boss");
    paintSuite(ctx, { waiting, isOut, hot: openRoom() ?? roomHere() ?? null }, world.time);
    move(0, 0);
    if (world.rows.length > 0)
      paintLounge(ctx, -left - 1, width - left + 1, floor2.end, height - top, near2.filter((one) => one.y >= floor2.end && one.y < height - top + 50), extras.filter((one) => one.y >= floor2.end), fair && isSeen(fair.top - 10, fair.low) ? fairThings(ctx, fair, guests, -top, height - top, world.time, pointed !== null && world.time < pointed.until ? pointed.id : null) : [], world.time);
    const showCat = () => {
      const feeling = cat2.joy > 0 ? "heart" : cat2.puzzled > 0 ? "question" : null;
      paintCat(ctx, cat2.x, cat2.y, cat2.pause <= 0 && cat2.joy <= 0, cat2.isFacingLeft, world.time, feeling);
    };
    const isCatHere = !world.isStill && !isHeld(cat2);
    if (isCatHere && cat2.y <= STRIP)
      showCat();
    const isBetween = ({ y }) => y >= -2 && y < floor2.end;
    const paintAreas = () => {
      const loose = new Set(near2.filter(isBetween));
      const looseExtras = new Set(extras.filter(isBetween));
      for (const bay of world.bays) {
        const row = rowOfBay(bay);
        const isHere = ({ x, y }) => x >= bay.spot.x && x < bay.spot.x + POD && y >= bay.spot.y && y < bay.spot.y + row.height;
        const here = [...loose].filter(isHere);
        const extrasHere = [...looseExtras].filter(isHere);
        for (const one of here)
          loose.delete(one);
        for (const one of extrasHere)
          looseExtras.delete(one);
        if (!isSeen(bay.spot.y, row.height) || bay.spot.x + POD < -left - 4 || bay.spot.x > width - left)
          continue;
        move(bay.spot.x, bay.spot.y);
        paintBay(ctx, bay, world.time, row.height - needOf(bay), here, extrasHere, hot === bay.id);
      }
      move(0, 0);
      paintGuests(ctx, [...loose], [...looseExtras], world.time);
    };
    if (rooms.isOver)
      besideRooms(ctx, paintAreas);
    else
      paintAreas();
    if (isCatHere && cat2.y > STRIP)
      showCat();
    for (const bay of world.bays) {
      for (const who of everyone(bay).filter((one) => isAway2(one) && one.seat === null && !isHeld(one))) {
        move(bay.spot.x, bay.spot.y);
        paintAway(ctx, bay, who, world.time);
      }
    }
    move(0, 0);
    move(rooms.x, rooms.y);
    if (!isOut)
      paintDirectorName(ctx);
    move(0, 0);
    if (isLaserOn)
      paintLaser(ctx, handNow(), world.time);
    if (happening?.kind === "blackout") {
      const lamps = [...near2, ...world.bays.filter((bay) => bay.lead.isSettled).map((bay) => ({ x: bay.spot.x + turned(bay, bay.lead.x), y: bay.spot.y + bay.lead.y }))];
      paintDark(ctx, -left - 1, width - left + 1, -top - 1, height - top + 1, lamps, happening.age, happening.lasts);
    }
    if (waiting > 0) {
      move(rooms.x, rooms.y);
      paintMark(ctx, waiting, world.time);
      move(0, 0);
    }
    if (caught !== null) {
      const seat2 = caught.floorY === null ? seatUnder(caught, floor2, guests, world.bays) : caught.seat;
      if (seat2 === null)
        shadow2(ctx, caught.x, caught.floorY ?? landingY(floor2, caught), 12);
      else
        shadow2(ctx, seat2.x, seat2.y - 6, 14);
    }
    paintDust(ctx, dust);
    placeCards();
    showLifted();
  }
  var AIR = { w: 72, h: 84, foot: { x: 36, y: 80 } };
  var TALK = { letter: 11, seconds: 4, least: 9, more: 11, gap: 9, call: 26 };
  var PAGES = { limits: 9, today: 5, held: 10 };
  var work = [];
  var turnedPage = { page: "claude", at: -Infinity };
  function pagesNow() {
    const apps = [...limits.length > 0 || codexLimits.length === 0 ? ["claude"] : [], ...codexLimits.length > 0 ? ["codex"] : []];
    return chosen.board === 1 ? apps : chosen.board === 2 ? ["today"] : [...apps, "today"];
  }
  function pageNow() {
    const pages = pagesNow();
    if (world.time - turnedPage.at < PAGES.held && pages.includes(turnedPage.page))
      return turnedPage.page;
    let left = world.time % pages.reduce((sum, page) => sum + (page === "today" ? PAGES.today : PAGES.limits), 0);
    return pages.find((page) => (left -= page === "today" ? PAGES.today : PAGES.limits) < 0) ?? pages[0];
  }
  var caught = null;
  var dust = [];
  var leaves = [];
  var droppedAt = null;
  function handNow() {
    const { x, y } = pointer ?? { x: 0, y: 0 };
    const inside2 = (at, length) => Math.max(0, Math.min(length, at * view.dpr / view.zoom));
    return { x: inside2(x, view.width) - view.x, y: inside2(y, view.height) - view.y };
  }
  var isBehindRooms = () => suiteNow().isOver && roomHere() !== undefined;
  var underHand = () => pointer === null || isBehindRooms() ? undefined : bodyAt(bodiesOf(world.bays, guests, world.isStill ? null : cat2), handNow());
  var caughtAt = 0;
  function greet(guest) {
    if (guest.part !== null)
      return;
    const known2 = meet2(purse, guest.rare ?? guestOf(guest).kind);
    if (known2 === null)
      return;
    keepPurse(known2.purse);
    if (known2.coins > 0)
      say(tr(known2.entry.isRare ? "Khách hiếm! Lần đầu gặp {name}: +{n} xu" : "Lần đầu gặp {name}: +{n} xu", { name: tr(known2.entry.name), n: known2.coins }), 4);
  }
  function pickUp2(body2) {
    if (caught !== null)
      putDown2(caught);
    caught = lift(body2);
    caughtAt = world.time;
    if (body2.kind === "guest")
      greet(body2.who);
    speak(talks.shout, body2, body2.kind === "cat" ? MEOW.held : body2.kind === "guest" && RARE.find((one) => one.id === body2.who.rare)?.line || next.held());
  }
  var roomHere = () => pointer === null || isMenuOpen() ? undefined : roomAt(suiteNow(), handNow());
  var propHere = () => pointer === null ? undefined : propAt(propsOf(world.bays, floorNow(), floorNow().fair), handNow());
  var boothHere = () => isSupported && !isMenuOpen() && propHere()?.id.startsWith("fair/donate") === true;
  var LEAVES_MOST = 80;
  function knock() {
    const prop = propHere();
    if (world.isStill)
      return;
    isLaserOn = prop === undefined;
    if (prop === undefined)
      return;
    shake(prop.id, world.time);
    leaves = [...leaves, ...leavesOf(prop)].slice(-LEAVES_MOST);
  }
  function openHand() {
    isLaserOn = false;
    if (caught !== null)
      letGo(caught, floorNow(), guests, world.bays);
  }
  function putDown2(one) {
    land(one, guests, floorNow(), world.isStill);
    const isStroke = one.body.kind === "cat" && world.time - caughtAt < 0.6;
    if (isStroke)
      cat2.joy = 3;
    if (!world.isStill)
      dust.push({ x: one.x, y: one.y, age: 0 });
    speak(talks.shout, one.body, one.body.kind === "cat" ? isStroke ? MEOW.purr : MEOW.dropped : one.flight !== null ? next.thrown() : isShaken(one) ? next.dizzy() : next.dropped());
    caught = null;
    droppedAt = pointer;
  }
  function moveHand(seconds) {
    leaves = fall(leaves, seconds);
    dust = dust.map((one) => ({ ...one, age: one.age + seconds })).filter((one) => one.age < 0.6);
    if (caught === null)
      return;
    place4();
    if (carry(caught, handNow(), view.height - view.y - 2, floorNow(), world.isStill && caught.floorY !== null ? Infinity : seconds))
      putDown2(caught);
  }
  function showLifted() {
    if (lifted.hidden !== (caught === null))
      lifted.hidden = caught === null;
    if (caught === null)
      return;
    const { zoom, dpr } = view;
    const [w, h] = [Math.round(AIR.w * zoom), Math.round(AIR.h * zoom)];
    if (lifted.width !== w || lifted.height !== h)
      Object.assign(lifted, { width: w, height: h });
    lifted.style.width = `${w / dpr}px`;
    lifted.style.transform = `translate(${Math.round((view.x + caught.x - AIR.foot.x) * zoom) / dpr}px, ${Math.round((view.y + caught.y - AIR.foot.y) * zoom) / dpr}px)`;
    const above = lifted.getContext("2d");
    above.setTransform(1, 0, 0, 1, 0, 0);
    above.clearRect(0, 0, w, h);
    setStage(above, zoom, AIR.foot.x * zoom, AIR.foot.y * zoom);
    const isWriggling = !world.isStill && (caught.floorY === null || caught.flight !== null);
    paintHeld(above, caught.body, world.isStill ? 0 : caught.swing, isWriggling && world.time % 0.24 < 0.12 ? 1 : 0, caught.flight !== null && world.time % 0.3 < 0.15);
  }
  var isMenuOpen = () => [panel3, ...sheets].some((one) => !one.hidden) || sessions.isOpen();
  function showHand() {
    const cursor = caught?.floorY === null ? "grabbing" : isMenuOpen() ? "" : underHand() ? "grab" : roomHere() || signHere() || isOnBoard() || boothHere() || !world.isStill && propHere() ? "pointer" : "";
    if (canvas.style.cursor !== cursor)
      canvas.style.cursor = cursor;
  }
  var talkIn = (id) => ({ node: byId(id), body: null, until: 0, size: { w: 0, h: 0 }, isLeft: false });
  var talks = { chat: talkIn("chat"), shout: talkIn("shout") };
  var next = { idle: deckOf(LINES.idle), party: deckOf(LINES.party), alarm: deckOf(LINES.alarm), held: deckOf(LINES.held), dropped: deckOf(LINES.dropped), thrown: deckOf(LINES.thrown), dizzy: deckOf(LINES.dizzy) };
  var talkAt = 5;
  function speak(talk, body2, words) {
    if (talks.chat.body?.who === body2.who)
      hush(talks.chat);
    talk.node.textContent = inRows(words);
    talk.node.hidden = false;
    Object.assign(talk, { body: body2, until: world.time + TALK.seconds, size: { w: talk.node.offsetWidth, h: talk.node.offsetHeight } });
  }
  function hush(talk) {
    talk.body = null;
    talk.node.hidden = true;
  }
  function headOf2(body2) {
    const { x, y } = caught?.body.who === body2.who ? caught : spotOfBody(body2);
    const unit = view.zoom / view.dpr;
    return { x: (view.x + x) * unit, y: (view.y + y - mouthOf(body2)) * unit };
  }
  function roomForTalk() {
    const bar2 = (button) => view.isRows && !button.hidden ? TALK.call : 0;
    const unit = view.zoom / view.dpr;
    return { w: (view.isRows ? view.width : view.along) * unit, top: bar2(calls.before), bottom: view.height * unit - bar2(calls.after) };
  }
  var isIn3 = ({ x, y }, room) => x > 0 && x < room.w && y > room.top && y < room.bottom;
  var pauseForTalk = () => (TALK.least + Math.random() * TALK.more) * (chosen.talk === 2 ? 0.4 : 1);
  var answer = null;
  function chatter() {
    if (world.time < talkAt || chosen.talk === 0)
      return;
    const room = roomForTalk();
    if (answer !== null) {
      const { who: who2, line } = answer;
      answer = null;
      if (guests.includes(who2) && who2.act !== null)
        speak(talks.chat, { kind: "guest", who: who2 }, line);
      talkAt = world.time + TALK.seconds + pauseForTalk();
      return;
    }
    const first = guests.find((one) => one.act?.what === "talk" && one.act.role === 0 && one.act.age < 1.5 && isIn3(headOf2({ kind: "guest", who: one }), room));
    const second = guests.find((one) => one.id === first?.act?.with);
    if (first && second) {
      const [question, line] = DIALOGUES[Math.floor(Math.random() * DIALOGUES.length)];
      speak(talks.chat, { kind: "guest", who: first }, question);
      answer = { who: second, line };
      talkAt = world.time + TALK.seconds;
      return;
    }
    const able = guests.filter((one) => one.pause <= 0 && one.act === null && one.y > 0 && one !== talks.shout.body?.who && isIn3(headOf2({ kind: "guest", who: one }), room));
    const who = able[Math.floor(Math.random() * able.length)];
    if (who === undefined)
      return;
    speak(talks.chat, { kind: "guest", who }, next[who.duty === null ? "idle" : who.duty.mode === "dance" ? "party" : "alarm"]());
    talkAt = world.time + pauseForTalk();
  }
  function placeTalks() {
    const room = roomForTalk();
    for (const talk of [talks.chat, talks.shout]) {
      const { body: body2, node, size } = talk;
      if (body2 === null)
        continue;
      const head3 = headOf2(body2);
      if (world.time > talk.until || body2.kind === "guest" && !guests.includes(body2.who) || !isIn3(head3, room)) {
        hush(talk);
        continue;
      }
      const { x, y, isLeft, tail } = bubbleAt(head3, size, room, TALK.gap * view.zoom / view.dpr, talk.isLeft);
      talk.isLeft = isLeft;
      const [transform, kind, tip] = [`translate(${x}px, ${y}px)`, isLeft ? "talk is-left" : "talk", `${tail}px`];
      if (node.style.transform !== transform)
        node.style.transform = transform;
      if (node.className !== kind)
        node.className = kind;
      if (node.style.getPropertyValue("--tail") !== tip)
        node.style.setProperty("--tail", tip);
    }
  }
  var cards = new Map;
  var hot = null;
  function placeCards() {
    const { zoom, dpr, sign: sign2 } = view;
    const unit = zoom / dpr;
    for (const [id, { root, pile: pile3 }] of cards) {
      if (world.bays.some((bay) => bay.id === id))
        continue;
      root.remove();
      pile3.remove();
      cards.delete(id);
    }
    for (const bay of world.bays) {
      let card = cards.get(bay.id);
      if (card === undefined) {
        card = newCard(() => showFiles(bay.id));
        cards.set(bay.id, card);
        board4.append(card.root, card.pile);
        const { pile: pile3 } = card;
        pile3.onpointerenter = pile3.onfocus = () => hot = bay.id;
        pile3.onpointerleave = pile3.onblur = () => hot = hot === bay.id ? null : hot;
      }
      const { style } = card.root;
      const height = SIGN2.height * sign2;
      const x = Math.round((view.x + bay.spot.x + SIGN2.edge) * zoom) / dpr;
      const top = Math.round((view.y + bay.spot.y) * zoom) / dpr;
      const y = Math.round(top + (BAND * unit - height) / 2);
      const width = Math.round((bay.size - 2 * SIGN2.edge) * unit);
      const [transform, wide, clear] = [`translate(${x}px, ${y}px)`, `${width}px`, bay.isLeaving ? "0.4" : "1"];
      if (style.transform !== transform)
        style.transform = transform;
      if (style.width !== wide)
        style.width = wide;
      if (style.opacity !== clear)
        style.opacity = clear;
      card.fill(bay.room, bay.kit, Math.round((POD - 2 * SIGN2.edge) * unit), SIGN2.letter * sign2);
      card.run(world.isStill ? 0 : world.time);
      const { style: spot } = card.pile;
      const box2 = pileBox(bay);
      const [corner2, w, h] = [`translate(${Math.round((view.x + bay.spot.x + box2.x) * unit)}px, ${Math.round((view.y + bay.spot.y + box2.y) * unit)}px)`, `${box2.w * unit}px`, `${box2.h * unit}px`];
      if (spot.transform !== corner2)
        spot.transform = corner2;
      if (spot.width !== w)
        Object.assign(spot, { width: w, height: h });
      if (!bay.built.has("rug"))
        card.pile.hidden = true;
    }
    const rooms = suiteNow();
    const covered = rooms.isOver ? `inset(0 calc(100% - ${Math.round((view.x + rooms.x + FRAME.x) * unit)}px) 0 0)` : "";
    if (board4.style.clipPath !== covered)
      board4.style.clipPath = covered;
    for (const { id, x, button } of doors) {
      const place5 = `translate(${Math.round((view.x + rooms.x + x - 25) * unit)}px, ${Math.round((view.y + rooms.y + FRAME.y) * unit)}px)`;
      if (button.style.transform !== place5)
        Object.assign(button.style, { transform: place5, width: `${50 * unit}px`, height: `${FRAME.h * unit}px` });
      const { title, state } = tipOfRoomAt(id);
      const words = `${title}. ${state}`;
      if (button.getAttribute("aria-label") !== words)
        button.setAttribute("aria-label", words);
    }
    if (listed !== null)
      fileList.run(world.isStill ? 0 : world.time - listedAt);
    if (!closet.hidden)
      wardrobe.run(world.isStill ? 0 : world.time);
  }
  var opened = newMemory("agent-office-opened");
  var removed = newMemory("agent-office-removed");
  var hidden = newMemory("agent-office-cleared");
  var stateOf = (file2) => fileStateOf(file2, opened.at(file2.key));
  var listed = null;
  var listedAt = 0;
  var fileList = newList(panel3, openFile, removeFiles, () => showFiles(null));
  function showFiles(id) {
    if (id !== listed)
      listedAt = world.time;
    const bay = world.bays.find((bay2) => bay2.id === id && bay2.room.files.length > 0);
    listed = bay === undefined ? null : id;
    panel3.hidden = bay === undefined;
    if (bay)
      fileList.fill(bay.room, bay.kit, stateOf);
  }
  function removeFiles(files) {
    for (const { key } of files)
      removed.note(key);
    show(shown, "");
    say(files.length === 1 ? tr("Đã bỏ {name} khỏi danh sách. File trên máy vẫn còn.", { name: files[0].name }) : tr("Đã bỏ {n} file khỏi danh sách. File trên máy vẫn còn.", { n: files.length }), 4);
  }
  var saying = 0;
  function say(words, seconds) {
    clearTimeout(saying);
    told.textContent = words;
    saying = window.setTimeout(() => told.textContent = "", seconds * 1000);
  }
  var ANSWER_MS = 6000;
  var noHelper = () => tr("Bấm “Mở văn phòng” trong Claude một lần, rồi thử lại.");
  var asks = [];
  var askCount = 0;
  function ask(verb, about, told2 = () => {}) {
    askCount += 1;
    asks.push({ words: `${Date.now().toString(36)}${askCount}.${verb}.${about}`, at: 0, told: told2 });
    if (asks.length === 1)
      sendAsk();
  }
  function sendAsk() {
    const [first] = asks;
    showTitle();
    if (first === undefined)
      return;
    first.at = Date.now();
    listenForAnswer(first);
  }
  function endAsk(how) {
    const first = asks.shift();
    first?.told(how);
    sendAsk();
  }
  function listenForAnswer(one) {
    if (asks[0] !== one)
      return;
    if (Date.now() - one.at > ANSWER_MS)
      return endAsk(null);
    run(besideIt("opened.js"));
    setTimeout(() => listenForAnswer(one), 300);
  }
  window.fileOpened = (words, how) => {
    if (asks[0]?.words === words)
      endAsk(how);
  };
  var ANSWERS = {
    shown: "Đã mở {name}",
    select: "Đã chỉ ra trong thư mục: {name}",
    folder: "File không còn ở đó. Đã mở thư mục của {name}",
    gone: "Không còn thấy {name}",
    failed: "Không mở được {name}"
  };
  function openFile({ key, name }) {
    showFiles(null);
    say(tr("Đang mở {name}…", { name }), ANSWER_MS / 1000);
    ask("file", key, (how) => {
      if (how === null)
        return say(`${tr("Chưa mở được {name}.", { name })} ${noHelper()}`, 10);
      if (how === "shown" || how === "select")
        opened.note(key);
      say(tr(ANSWERS[how] ?? "Không mở được {name}", { name }), 4);
    });
  }
  function openSession({ id, name, app: whose }) {
    const app = whose === "codex" ? "Codex" : "Claude";
    const hex2 = id.replaceAll("-", "");
    if (!/^[0-9a-f]{32}$/.test(hex2))
      return;
    say(tr("Đang mở {name} trong {app}…", { name, app }), ANSWER_MS / 1000);
    ask(whose === "codex" ? "codex" : "open", hex2, (how) => {
      if (how === null)
        say(`${tr("Chưa mở được {name}.", { name })} ${noHelper()}`, 10);
      else if (how === "shown")
        say(tr("Đã mở {name} trong {app}.", { name, app }), 3);
      else
        say(tr("Không thấy {name} trong app {app}.", { name, app }), 6);
    });
  }
  var FRESH_MS = 5 * 60000;
  var seen = new Map;
  function showCalls() {
    for (const bay of world.bays)
      if (isInView(bay))
        seen.set(bay.id, bay.room.since);
    const isDone = ({ id, room }) => room.lead.act.icon === "done" && room.since !== null && Date.now() - room.since < FRESH_MS && seen.get(id) !== room.since;
    const isNeeding = (bay) => moodOf(bay.room) === "needs";
    const calling = world.bays.filter((bay) => (isNeeding(bay) || isDone(bay)) && !bay.isLeaving && !isInView(bay));
    const firstOf = (bays) => bays.find(isNeeding) ?? bays[0];
    const before = firstOf(calling.filter((bay) => startOf(bay) < camera.at).reverse());
    const after2 = firstOf(calling.filter((bay) => startOf(bay) > camera.at));
    for (const [side2, bay] of [["before", before], ["after", after2]]) {
      const button = calls[side2];
      button.hidden = bay === undefined;
      if (bay === undefined)
        continue;
      const arrow2 = side2 === "before" ? view.isRows ? "▲" : "◀" : view.isRows ? "▼" : "▶";
      const words = `${arrow2} ${statusOf(bay.room, Date.now()).words}: ${bay.room.name}`;
      if (button.textContent !== words)
        button.textContent = words;
      button.classList.toggle("is-done", !isNeeding(bay));
      button.onclick = () => goTo(bay.id);
    }
  }
  function bayHere() {
    if (pointer === null)
      return;
    const { x, y } = handNow();
    const bay = world.bays.find((one) => !one.isLeaving && x >= one.spot.x && x < one.spot.x + one.size && y >= one.spot.y - 3 && y < one.spot.y + rowOfBay(one).height - 3);
    return bay && { bay, spot: { x: turned(bay, x - bay.spot.x), y: y - bay.spot.y } };
  }
  var isOnSign = ({ y }) => y < BAND + 2;
  function isOnBoard() {
    const { x, y } = handNow();
    return pointer !== null && x > BOARD.x && x < BOARD.x + BOARD.w && y > BOARD.y && y < BOARD.y + BOARD.h;
  }
  var signHere = () => {
    const here = bayHere();
    return here !== undefined && isOnSign(here.spot) ? here.bay : undefined;
  };
  function tipHere() {
    if (isMenuOpen())
      return null;
    const files = world.bays.find((bay2) => bay2.id === hot)?.room.files ?? [];
    if (hot !== null && files.length > 0) {
      const at = cards.get(hot).pile.getBoundingClientRect();
      return { tip: tipOfFiles(files, stateOf), x: at.right + 8, y: at.top + 18 };
    }
    if (pointer === null || pointer === droppedAt || caught !== null)
      return null;
    const under = (tip2) => ({ tip: tip2, x: pointer.x + 16, y: pointer.y + 18 });
    const room = roomHere();
    if (room !== undefined)
      return under(tipOfRoomAt(room));
    if (boothHere())
      return under({ title: "Donate me", note: tr("Bấm để xem cách ủng hộ") });
    if (isOnBoard())
      return under(pageNow() === "codex" ? tipOfBoard(codexLimits, todayOf(work, Date.now()), tr("Hạn mức token của Codex")) : tipOfBoard(limits, todayOf(work, Date.now())));
    const here = bayHere();
    if (here === undefined)
      return null;
    const { bay, spot } = here;
    const who = [bay.lead, ...bay.helpers.values()].find((one) => Math.abs(one.x - spot.x) < 12 && spot.y < one.y + 12 && spot.y > one.y - 32);
    if (who)
      return under(tipOfFigure(who.figure));
    if (!isOnSign(spot))
      return null;
    const tip = tipOfRoom(bay.room, Date.now());
    return under({ ...tip, note: [tip.note, howOf(bay.room)].filter(Boolean).join(`
`) });
  }
  var sessions = newSessions(drawer, toggle, {
    go: goTo,
    start: openSession,
    hide(id) {
      hidden.note(id);
      show(shown, noneOpen());
    },
    bring(id) {
      hidden.forget(id);
      show(shown, noneOpen());
    }
  });
  var SIGNS = { ours: "⁣", top: "⁡", ask: "⁤", dock: "⁪", pull: "⁫" };
  var unseen = (words) => [...words].map((letter) => letter.charCodeAt(0).toString(2).padStart(7, "0")).join("").replaceAll("0", "​").replaceAll("1", "‌");
  var isPulled = false;
  function showTitle() {
    const count3 = world.bays.filter((bay) => !bay.isLeaving).length;
    const words = count3 === 0 ? tr("Phòng làm việc") : `${tr("Phòng làm việc")} · ${tr("{n} session", { n: count3 })}`;
    const title = `${words}${SIGNS.ours}${settings.isTop ? SIGNS.top : ""}${isPulled ? SIGNS.pull : ""}${SIGNS.dock}${unseen(codeFor(settings.place, deskNow()))}${asks[0] ? SIGNS.ask + unseen(asks[0].words) : ""}`;
    if (document.title !== title)
      document.title = title;
  }
  function showPin() {
    pin.setAttribute("aria-pressed", String(settings.isTop));
    showTitle();
  }
  var current;
  function markCurrent() {
    const id = currentId();
    if (id === current)
      return;
    current = id;
    sessions.mark(id);
  }
  var LOOKS_KEPT = "agent-office-looks";
  var looks = JSON.parse(kept2(LOOKS_KEPT) ?? "{}");
  function dressedUp(room) {
    const look = looks[room.id];
    return look === undefined ? room : { ...room, kit: look.kit, lead: { ...room.lead, tint: look.tint ?? 0 } };
  }
  var notKept = (how) => how !== "shown" && say(`${tr("Chưa lưu được cho mọi session.")} ${noHelper()}`, 8);
  var wardrobe = newWardrobe(closet, (id, look) => {
    looks[id] = look;
    keepIn(LOOKS_KEPT, looks);
    show(shown, noneOpen());
    const tint = look.tint === null ? "xxxx" : String(look.tint).padStart(4, "0");
    ask("look", `${id.replaceAll("-", "")}${tint}${look.kit ?? "x"}`, notKept);
  }, () => closet.hidden = true);
  function openWardrobe(bay) {
    closeMenus();
    closet.hidden = false;
    wardrobe.show(bay.room, bay.kit, looks[bay.id] ?? { tint: bay.room.lead.tint === 0 ? null : bay.room.lead.tint, kit: bay.room.kit ?? null });
  }
  var DIRECTOR_KEPT = "agent-office-director";
  var director = readDirector(kept2(DIRECTOR_KEPT));
  setHead(director);
  var badge = newBadge(byId("badge"), (next2) => {
    if (next2.face !== director.face)
      forget();
    director = next2;
    keepIn(DIRECTOR_KEPT, director);
    setHead(director);
  });
  function chooseDirector() {
    closeMenus();
    headSheet.hidden = false;
    badge.show(director);
  }
  var isSupported = false;
  function openSupport() {
    closeMenus();
    supportSheet.hidden = false;
  }
  byId("support-shut").onclick = closeMenus;
  var callers = () => world.bays.filter((bay) => !bay.isLeaving && moodOf(bay.room) === "needs");
  var metNow = () => BOOK.filter(({ id }) => purse.met[id]).length;
  var openRoom = () => !shopSheet.hidden ? "shop" : !bookSheet.hidden ? "library" : undefined;
  var tipOfRoomAt = (id) => tipOfSuite(id, { waiting: callers().map((bay) => bay.room.name), coins: purse.coins, met: metNow(), all: BOOK.length });
  var answered = null;
  function enter(id) {
    if (id !== "director") {
      closeMenus();
      (id === "shop" ? shopSheet : bookSheet).hidden = false;
      return drawNook();
    }
    const bay = callerAfter(callers(), answered);
    if (bay === undefined)
      return chooseDirector();
    answered = bay.id;
    goTo(bay.id);
    openSession(bay.room);
  }
  var doors = ROOMS.map(({ id, x }) => ({ id, x, button: byId(`room-${id}`) }));
  for (const { id, button } of doors)
    button.onclick = () => enter(id);
  for (const id of ["store-shut", "shelves-shut", "director-shut"])
    byId(id).onclick = closeMenus;
  var POINTS = 8;
  var pointed = null;
  function showWare(id) {
    const ware = floorNow().fair?.wares.find((one) => one.id === id);
    if (ware === undefined)
      return;
    closeMenus();
    touchedAt = performance.now();
    follow = null;
    camera.left = 0;
    camera.goal = limit(TOP + ware.base - ware.tall / 2 - view.along / 2);
    if (world.isStill)
      camera.at = camera.goal;
    pointed = { id, until: world.time + POINTS };
  }
  var shop2 = newShop(byId("shop"), {
    buy(id) {
      const next2 = buy(purse, id);
      if (next2 === null)
        return;
      keepPurse(next2);
      if (view.isRows)
        return showWare(id);
      closeMenus();
      say(tr("Đã mua. Hội chợ không hiện khi cửa sổ là dải trên hoặc dưới."), 5);
    },
    store(id) {
      keepPurse(store(purse, id));
      if (view.isRows && !purse.stored.includes(id))
        showWare(id);
    },
    find: showWare,
    call(kind) {
      const next2 = spend(purse, TREATS.find((one) => one.id === kind).price);
      if (next2 === null || happening !== null)
        return;
      keepPurse(next2);
      call(kind);
      closeMenus();
    }
  });
  var book2 = newBook(byId("book"));
  function drawNook() {
    byId("coins").textContent = tr("{n} xu", { n: purse.coins });
    if (!shopSheet.hidden)
      shop2.draw(purse, happening === null && !world.isStill ? ableNow() : []);
    if (!bookSheet.hidden)
      book2.draw(purse);
  }
  function keepPurse(next2) {
    purse = next2;
    keepIn(PURSE_KEPT, purse);
    drawNook();
  }
  function earn() {
    const { purse: next2, won } = payFor(purse, work, Date.now());
    if (won.length === 0)
      return;
    keepPurse(next2);
    for (const { name, coins } of won) {
      const bay = world.bays.find((one) => one.room.name === name);
      if (bay)
        gains.push({ x: bay.spot.x + turned(bay, 65), y: bay.spot.y + 40, age: 0, coins });
    }
  }
  var noneOpen = () => tr("Chưa có session nào đang mở.");
  var shown = NOBODY;
  function show(whole, words) {
    shown = whole;
    const away2 = whole.rooms.filter((room) => isHidden(room, hidden.at(room.id)));
    const here = whole.rooms.filter((room) => !away2.includes(room));
    const office = { ...whole, rooms: here.map((room) => ({ ...dressedUp(room), files: room.files.filter((file2) => isListed(file2, removed.at(file2.key))) })) };
    const known2 = new Set(world.bays.map((bay) => bay.id));
    const isFirst = !world.isOpen;
    limits = office.limits;
    work = whole.work ?? [];
    earn();
    listen(world, office);
    if (!callers().some((bay) => bay.id === answered))
      answered = null;
    if (chosen.party === 0)
      for (const bay of world.bays)
        bay.party = 0;
    note.textContent = office.rooms.length > 0 ? "" : away2.length > 0 ? tr("Mọi session đều đang được ẩn.") : words;
    showTitle();
    sessions.fill(office.rooms, away2);
    if (listed !== null)
      showFiles(listed);
    current = undefined;
    fit();
    if (isFirst) {
      camera.at = limit(0);
      return;
    }
    const newest = office.rooms.filter((room) => !known2.has(room.id)).at(-1);
    if (newest && performance.now() - touchedAt > QUIET_MS)
      goTo(newest.id, false);
  }
  var claude = null;
  var codex = null;
  function refresh() {
    const now2 = Date.now();
    const others = codex === null || chosen.codex === 0 ? NOBODY : floorOf(recordsOf(codex.report, codex.at, now2), now2, { ...DEFAULTS, done: chosen.done, open: chosen.open });
    const { office, words } = claude ?? { office: NOBODY, words: noneOpen() };
    codexLimits = others.limits;
    show({ ...office, rooms: [...office.rooms, ...others.rooms.map(asCodex)], work: [...office.work ?? [], ...others.work] }, words);
  }
  window.showCodex = (at, report) => codex = { at, report };
  var pictures = null;
  function prepare() {
    pictures ??= floorNow().fair ? preparing(floorNow().fair) : null;
    if (pictures?.next().done !== true)
      setTimeout(prepare, 150);
  }
  setTimeout(prepare, 1500);
  window.showOffice = ({ look = 1, at, office }) => {
    const reading = readingOf(look, heard, Date.now());
    if (reading === "reload")
      location.reload();
    if (reading === "reload" || reading === "skip")
      return;
    heard = { look, at };
    if (reading === "old")
      claude = { office: NOBODY, words: tr("Các session đang mở còn chạy bản cũ. Hãy nhắn một câu ở một session để nó lên bản mới.") };
    else if (Date.now() - at < SILENT_MS2)
      claude = { office, words: noneOpen() };
    else
      return;
    refresh();
  };
  var free2 = "";
  function watchScreen() {
    const now2 = [screen.availWidth, screen.availHeight].join();
    if (now2 === free2)
      return;
    free2 = now2;
    showTitle();
    takeSoon();
  }
  var pulledAt = Infinity;
  function watchPlace() {
    if (performance.now() - pulledAt < PULLED_MS)
      return;
    pulledAt = Infinity;
    setPlace(nearestTo(settings.place, middleNow()));
  }
  function poll() {
    watchScreen();
    if (pulledAt < Infinity)
      watchPlace();
    if (Date.now() - heard.at > SILENT_MS2)
      claude = null;
    if (claude === null && performance.now() > POLL_MS)
      refresh();
    run(besideIt("codex.js"));
    run(file);
  }
  function run(url) {
    const script = document.createElement("script");
    script.async = false;
    script.src = `${url}?${Date.now()}`;
    script.onload = script.onerror = () => script.remove();
    document.head.append(script);
  }
  var isLively = () => caught !== null || isLaserOn || camera.goal !== null || Math.abs(camera.left) > 0.5;
  var EARLY_MS = 9;
  var drawnAt = 0;
  function frame(time) {
    setTimeout(() => requestAnimationFrame(frame), Math.max(0, time + 1000 / paceOf(chosen.pace, isLively()) - EARLY_MS - performance.now()));
    const seconds = Math.min(0.1, (time - drawnAt) / 1000);
    drawnAt = time;
    world.isStill = lessMotion.matches;
    step(world, seconds);
    moveCamera(seconds);
    if (!world.isStill)
      moveCat(seconds);
    if (!world.isStill || guests.length === 0)
      guests = stroll(guests, floorNow(), world.isStill ? 0 : seconds);
    if (world.isStill) {
      gains = [];
      happening = null;
    } else
      direct2(seconds);
    moveHand(seconds);
    paint();
    showCalls();
    chatter();
    placeTalks();
    showHand();
    tips.show(tipHere());
    markCurrent();
  }
  function closeMenus() {
    showFiles(null);
    showOptions(false);
    sessions.open(false);
    for (const sheet3 of sheets)
      sheet3.hidden = true;
  }
  toggle.onclick = () => {
    const isOpening = !sessions.isOpen();
    closeMenus();
    sessions.open(isOpening);
  };
  function follows(event) {
    const box2 = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - box2.left, y: event.clientY - box2.top };
  }
  canvas.addEventListener("pointerdown", (event) => {
    const wasOpen = isMenuOpen();
    closeMenus();
    if (wasOpen || event.button !== 0 || !event.isPrimary)
      return;
    follows(event);
    canvas.setPointerCapture(event.pointerId);
    const body2 = underHand();
    if (body2 === undefined) {
      const room = roomAt(suiteNow(), handNow());
      const bay = signHere();
      if (room !== undefined)
        enter(room);
      else if (bay !== undefined)
        openSession(bay.room);
      else if (isOnBoard())
        turnedPage = { page: pagesNow()[(pagesNow().indexOf(pageNow()) + 1) % pagesNow().length], at: world.time };
      else if (boothHere())
        openSupport();
      else
        knock();
      return;
    }
    pickUp2(body2);
  });
  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    follows(event);
    const room = roomAt(suiteNow(), handNow());
    const here = bayHere();
    if (room === "director")
      chooseDirector();
    else if (room === undefined && here !== undefined)
      openWardrobe(here.bay);
  });
  canvas.addEventListener("pointermove", (event) => {
    follows(event);
    if (event.buttons === 0)
      openHand();
  });
  for (const end of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(end, openHand);
  canvas.addEventListener("pointerleave", () => pointer = null);
  byId("hall").addEventListener("wheel", (event) => {
    if ([panel3, drawer, ...sheets].some((one) => one.contains(event.target)))
      return;
    event.preventDefault();
    if (event.ctrlKey)
      return;
    const lines = event.deltaMode === 1 ? 32 : 1;
    touchedAt = performance.now();
    follow = null;
    camera.goal = null;
    camera.left += (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * lines * view.dpr / view.zoom;
  }, { passive: false });
  addEventListener("wheel", (event) => event.ctrlKey && event.preventDefault(), { passive: false });
  addEventListener("keydown", (event) => {
    if (event.ctrlKey && ["+", "-", "=", "0"].includes(event.key))
      event.preventDefault();
    if (event.key === "Escape") {
      closeMenus();
      return;
    }
    if (event.target instanceof HTMLInputElement)
      return;
    if (event.key === "/") {
      event.preventDefault();
      toggle.click();
    }
    if (!event.key.startsWith("Arrow") || world.bays.length === 0 || isMenuOpen())
      return;
    event.preventDefault();
    const next2 = beside2(event.key);
    if (next2)
      goTo(next2.id);
  });
  function beside2(key) {
    const index = world.bays.findIndex((bay) => bay.id === currentId());
    const from = world.bays[index];
    const by = key === "ArrowRight" || key === "ArrowDown" ? 1 : -1;
    if (from === undefined || !view.isRows || key === "ArrowLeft" || key === "ArrowRight")
      return world.bays[index + by];
    const row = world.bays.filter((bay) => bay.row === from.row + by);
    return row.sort((a, b) => Math.abs(a.spot.x - from.spot.x) - Math.abs(b.spot.x - from.spot.x))[0];
  }
  function refit(isUser = false) {
    openHand();
    const id = currentId();
    fit();
    step(world, 0);
    if (id !== undefined)
      goTo(id, isUser);
    if (camera.goal !== null)
      camera.at = camera.goal;
    if (world.isOpen)
      paint();
  }
  var DOCKED_MS = 1500;
  var PULLED_MS = 2500;
  var settling = 0;
  function takeSoon() {
    clearTimeout(settling);
    settling = window.setTimeout(takePlace, DOCKED_MS);
  }
  function takePlace() {
    const desk2 = deskNow();
    if (isThere(settings.place, { w: innerWidth, h: innerHeight }, desk2))
      return;
    const { x, y, w, h } = boxFor(settings.place, desk2);
    const { availLeft = 0, availTop = 0 } = screen;
    resizeTo(Math.min(desk2.free.w, w + outerWidth - innerWidth), Math.min(desk2.free.h, h + outerHeight - innerHeight));
    moveTo(availLeft + x, availTop + y);
  }
  addEventListener("resize", takeSoon);
  function setPlace(place5) {
    settings.place = place5;
    keep();
    showTitle();
  }
  var pageOf = newTabs(byId("tabs"), byId("pages"), OPTIONS);
  var placer = newPlacer(pageOf("window"), (place5) => {
    setPlace(place5);
    placer.draw(place5, deskNow());
    takeSoon();
    refit(true);
  });
  function changeOption(option, value) {
    chosen[option.key] = value;
    keepIn(OPTIONS_KEPT, chosen);
    const told2 = (how) => option.key === "lang" && how === "shown" ? location.reload() : notKept(how);
    if (option.isShared)
      ask("set", `${option.key}${value}`, told2);
    if (option.key === "guests" && world.isStill)
      guests = [];
    if (option.key === "party" && value === 0)
      for (const bay of world.bays)
        bay.party = 0;
  }
  for (const { id, options } of OPTIONS)
    addOptions(pageOf(id), options, chosen, changeOption);
  newSupport(byId("thanks"), () => {
    if (isSupported)
      return;
    isSupported = true;
    const button = Object.assign(make("button", "wide", "Donate me"), { type: "button", onclick: openSupport });
    pageOf("general").append(button);
  });
  function showOptions(isOpen) {
    menu.hidden = !isOpen;
    sizer.setAttribute("aria-expanded", String(isOpen));
    if (isOpen)
      placer.draw(settings.place, deskNow());
  }
  byId("options-shut").onclick = () => showOptions(false);
  sizer.onclick = () => {
    const isOpening = menu.hidden;
    closeMenus();
    showOptions(isOpening);
  };
  new ResizeObserver(() => refit()).observe(canvas);
  pin.onclick = () => {
    settings.isTop = !settings.isTop;
    keep();
    showPin();
  };
  function pullWindow(isHeld2) {
    if (isPulled && !isHeld2)
      pulledAt = performance.now();
    isPulled = isHeld2;
    showTitle();
  }
  grip2.addEventListener("pointerdown", (event) => {
    grip2.setPointerCapture(event.pointerId);
    pullWindow(true);
  });
  for (const end of ["pointerup", "pointercancel", "lostpointercapture"])
    grip2.addEventListener(end, () => pullWindow(false));
  byId("shut").onclick = () => close();
  keep();
  showPin();
  fit();
  takeSoon();
  if (file.startsWith("file:///") && file.endsWith("/agent-office/office.js")) {
    poll();
    setInterval(poll, POLL_MS);
    requestAnimationFrame(frame);
  } else {
    note.textContent = tr('Hãy mở cửa sổ này bằng nút "Mở văn phòng" trong pane agent-office.');
  }
})();
