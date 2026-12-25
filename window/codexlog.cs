// Reads the logs that the Codex app writes for itself, and tells the window in codex.js what its sessions do: see hooks/codex.ts.
// No text of a prompt, an answer or a command leaves this file: only kinds, times, names of tools and files, and the steps of a plan.
// The logs are Codex's own: when their form changes, a line that is not understood is passed over.
// Keep this file ASCII.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

public static class CodexLog {
  class Log { public string Path, Room, Agent; public long At; public int Tries; public bool IsOther; }
  class Room {
    public string Id, Name, Folder; public double Started, Touched; public bool AsksPerson;
    public List<Dictionary<string, object>> Events = new List<Dictionary<string, object>>();
    public Dictionary<string, string> Files = new Dictionary<string, string>();
  }

  // Of a long log only the end is read: what was before it is over.
  const long Tail = 6 * 1024 * 1024;
  const int Newest = 100, BeatSeconds = 20, DarkMinutes = 10;
  // A command that asked for more rights and brings nothing back for so long most likely waits for the person.
  const int WaitsSeconds = 20;
  static readonly System.Globalization.CultureInfo Plain = System.Globalization.CultureInfo.InvariantCulture;
  static readonly DateTime Epoch = new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc);
  static readonly Regex Head = new Regex("^\\{\"timestamp\":\"([^\"]+)\",(?:\"ordinal\":\\d+,)?\"type\":\"(\\w+)\",\"payload\":\\{(?:\"type\":\"(\\w+)\")?");
  static readonly Regex CallId = new Regex("\"call_id\":\"([^\"]+)\"");
  static readonly Regex Patched = new Regex("\\*\\*\\* (?:Update|Add|Delete) File: ([^\\r\\n\\\\\"]+(?:\\\\+[^\\r\\n\\\\\"]+)*)");
  static readonly Regex InCode = new Regex("tools\\.(\\w+)");
  static readonly Regex Link = new Regex("\\]\\((?:<([^<>\\n]+)>|((?:[^()\\n]|\\([^()\\n]*\\))+))\\)");
  static readonly Regex Elsewhere = new Regex("^([a-z][a-z\\d+.-]+:|#)", RegexOptions.IgnoreCase), PlaceInCode = new Regex("(:\\d+(-\\d+)?|#L\\d+.*)$");

  static readonly object gate = new object();
  static readonly Dictionary<string, Log> logs = new Dictionary<string, Log>();
  static readonly Dictionary<string, Room> rooms = new Dictionary<string, Room>();
  static readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue, RecursionLimit = 200 };
  static string home, target, written = "";
  static DateTime writtenAt, namesAt;
  static bool isOpen, isOver;
  public static volatile bool IsOn = true;
  public static volatile string Trouble = "";

  // home: the folder of Codex; target: the file for the window.
  public static void Start(string from, string to) {
    home = from; target = to;
    new Thread(Loop) { IsBackground = true, Priority = ThreadPriority.BelowNormal }.Start();
  }
  static void Loop() {
    for (int beat = 0; ; beat += 1) {
      try { Pass(beat % 5 == 0, beat % 60 == 0); Trouble = ""; } catch (Exception trouble) { Trouble = trouble.GetType().Name; }
      Thread.Sleep(1000);
    }
  }

  // One look at the logs. isSearch: for new ones; isWide: also for old ones that go on.
  public static void Pass(bool isSearch, bool isWide) {
    lock (gate) {
      if (IsOn && Directory.Exists(home)) {
        if (isSearch) { Search(isWide); isOpen = Process.GetProcessesByName("ChatGPT").Length > 0; Names(); }
        foreach (Log log in logs.Values.Where(one => !one.IsOther).OrderBy(one => one.Agent == null ? 0 : 1).ToList()) {
          // Codex moves the log of a session that goes to its archive.
          if (!File.Exists(log.Path)) { logs.Remove(log.Path); if (log.Agent == null && log.Room != null) rooms.Remove(log.Room); continue; }
          try { Read(log); } catch (IOException) { }
        }
      }
      Write();
    }
  }
  static void Search(bool isWide) {
    string root = Path.Combine(home, "sessions");
    if (!Directory.Exists(root)) return;
    IEnumerable<string> found;
    if (isWide) found = Directory.GetFiles(root, "rollout-*.jsonl", SearchOption.AllDirectories);
    else found = new[] { 0, 1 }.Select(back => Path.Combine(root, DateTime.Now.AddDays(-back).ToString("yyyy\\\\MM\\\\dd", Plain))).Where(Directory.Exists).SelectMany(day => Directory.GetFiles(day, "rollout-*.jsonl"));
    foreach (string path in found.Where(one => (DateTime.UtcNow - File.GetLastWriteTimeUtc(one)).TotalDays < 7).OrderByDescending(File.GetLastWriteTimeUtc).Take(Newest).Where(one => !logs.ContainsKey(one))) logs[path] = new Log { Path = path };
  }
  static void Names() {
    string index = Path.Combine(home, "session_index.jsonl");
    if (!File.Exists(index) || File.GetLastWriteTimeUtc(index) == namesAt) return;
    namesAt = File.GetLastWriteTimeUtc(index);
    foreach (string line in ReadFrom(index, 0).Split('\n')) {
      if (line.Trim() == "") continue;
      Dictionary<string, object> one;
      try { one = json.Deserialize<Dictionary<string, object>>(line); } catch (Exception) { continue; }
      Room room;
      if (rooms.TryGetValue(Text(one, "id"), out room) && Text(one, "thread_name") != "") room.Name = Text(one, "thread_name");
    }
  }

  // The log stays open in Codex, so what the folder says about its size can be old: only the file itself knows.
  static void Read(Log log) {
    using (FileStream file = new FileStream(log.Path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) {
      if (file.Length <= log.At) return;
      if (log.At == 0) {
        string first = FirstLine(file);
        if (first == null) return;
        Take(log, first);
        // A helper is met when its parent is known, which can be read after it.
        if (log.Room == null && (log.Tries += 1) > 5) log.IsOther = true;
        if (log.IsOther || log.Room == null) return;
        // A log that is read from its middle begins after the next end of a line.
        file.Position = Math.Max(0, file.Length - Tail);
        if (file.Position > 0) { int one; do one = file.ReadByte(); while (one != 10 && one != -1); }
        log.At = file.Position;
      }
      file.Position = log.At;
      byte[] bytes = new byte[file.Length - log.At];
      int count = 0, got;
      while (count < bytes.Length && (got = file.Read(bytes, count, bytes.Length - count)) > 0) count += got;
      int from = 0;
      for (int i = 0; i < count; i += 1) {
        if (bytes[i] != 10) continue;
        try { Take(log, Encoding.UTF8.GetString(bytes, from, i - from)); } catch (Exception) { }
        from = i + 1;
      }
      log.At += from;
    }
  }
  static string FirstLine(FileStream file) {
    file.Position = 0;
    List<byte> bytes = new List<byte>();
    byte[] part = new byte[65536];
    for (int got; bytes.Count < 4194304 && (got = file.Read(part, 0, part.Length)) > 0; ) {
      int end = Array.IndexOf(part, (byte)10, 0, got);
      bytes.AddRange(part.Take(end < 0 ? got : end));
      if (end >= 0) return Encoding.UTF8.GetString(bytes.ToArray());
    }
    return null;
  }
  static string ReadFrom(string path, long at) {
    using (FileStream file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
    using (StreamReader reader = new StreamReader(file, Encoding.UTF8)) { file.Position = at; return reader.ReadToEnd(); }
  }

  static string Text(Dictionary<string, object> from, string name) { object value; return from != null && from.TryGetValue(name, out value) ? value as string ?? "" : ""; }
  static Dictionary<string, object> Part(Dictionary<string, object> from, string name) { object value; return from != null && from.TryGetValue(name, out value) ? value as Dictionary<string, object> : null; }
  static double Number(Dictionary<string, object> from, string name) { object value; return from != null && from.TryGetValue(name, out value) && value != null && !(value is string) ? Convert.ToDouble(value) : 0; }
  static double Now() { return Math.Floor((DateTime.UtcNow - Epoch).TotalMilliseconds); }

  static Dictionary<string, object> Add(Room room, string kind, double at, params object[] more) {
    Dictionary<string, object> one = new Dictionary<string, object> { { "is", kind }, { "at", at } };
    for (int i = 0; i + 1 < more.Length; i += 2) if (more[i + 1] != null) one[(string)more[i]] = more[i + 1];
    room.Events.Add(one);
    return one;
  }
  static bool Is(Dictionary<string, object> one, params string[] kinds) { return kinds.Contains((string)one["is"]); }
  static string AgentOf(Dictionary<string, object> one) { object value; return one.TryGetValue("agent", out value) ? (string)value : null; }

  static void Take(Log log, string line) {
    Match head = Head.Match(line);
    if (!head.Success) return;
    string type = head.Groups[2].Value, kind = head.Groups[3].Value;
    double at = Math.Floor((DateTime.Parse(head.Groups[1].Value, Plain, System.Globalization.DateTimeStyles.RoundtripKind).ToUniversalTime() - Epoch).TotalMilliseconds);
    if (type == "session_meta") { if (log.Room == null) Meet(log, Payload(line), at); return; }
    Room room;
    if (log.Room == null || !rooms.TryGetValue(log.Room, out room)) return;
    room.Touched = Math.Max(room.Touched, at);
    string agent = log.Agent;
    if (type == "turn_context") { if (agent == null) room.AsksPerson = line.Contains("\"approvals_reviewer\":\"user\""); return; }
    if (type == "event_msg") {
      if (kind == "task_started") { if (agent == null) { room.Events.RemoveAll(one => Is(one, "plan")); Add(room, "turn", at); } else Add(room, "again", at, "id", agent); }
      else if (kind == "task_complete" || kind == "turn_aborted") End(room, agent, at, kind, line);
      else if (kind == "token_count" && agent == null) Count(room, Payload(line), at);
      return;
    }
    if (type != "response_item") return;
    if (kind.EndsWith("_output")) { Match id = CallId.Match(line, 0, Math.Min(line.Length, 600)); if (id.Success) Add(room, "back", at, "id", id.Groups[1].Value, "agent", agent); }
    else if (kind == "function_call" || kind == "custom_tool_call") Call(room, agent, Payload(line), at);
    else if (kind == "message" && agent == null && line.Substring(0, Math.Min(line.Length, 400)).Contains("\"role\":\"user\"")) Add(room, "said", at);
  }
  static Dictionary<string, object> Payload(string line) { return Part(json.Deserialize<Dictionary<string, object>>(line), "payload"); }

  // Only what the person began in the app has a room. A helper sits in the room of its parent; what checks commands for Codex is no helper.
  static void Meet(Log log, Dictionary<string, object> about, double at) {
    string id = Text(about, "id");
    Dictionary<string, object> source = Part(Part(about, "source"), "subagent"), born = Part(source, "thread_spawn");
    if (Text(about, "originator") != "Codex Desktop" || (source != null && born == null)) { log.IsOther = true; return; }
    if (born != null) {
      Room parent;
      if (!rooms.TryGetValue(Text(born, "parent_thread_id"), out parent)) return;
      log.Room = parent.Id; log.Agent = id;
      string role = Text(born, "agent_role");
      Add(parent, "helper", at, "id", id, "role", role == "" ? "agent" : role);
      return;
    }
    log.Room = id;
    if (!rooms.ContainsKey(id)) rooms[id] = new Room { Id = id, Folder = Text(about, "cwd").Replace('\\', '/'), Name = "", Started = at, Touched = at };
    namesAt = DateTime.MinValue;
  }

  static void Call(Room room, string agent, Dictionary<string, object> call, double at) {
    string name = Text(call, "name"), id = Text(call, "call_id"), input = Text(call, "arguments");
    if (input == "") input = Text(call, "input");
    if (name == "update_plan") { if (agent == null) Plan(room, input, at); return; }
    if (name.StartsWith("request_user_input")) { if (agent == null) Add(room, "ask", at, "id", id); return; }
    // In its newer form a call is a piece of code that calls the tools.
    if (name == "exec") { Match inner = InCode.Match(input); if (inner.Success) name = inner.Groups[1].Value; }
    string tool = name, file = null;
    if (name == "apply_patch") { tool = "edit"; Match path = Patched.Match(input); if (path.Success) file = path.Groups[1].Value.Replace("\\\\", "\\"); }
    else if (name == "view_image") tool = "read";
    else if (name.StartsWith("web") || name.Contains("search")) tool = "search";
    else if (name == "spawn_agent" || name == "followup_task") tool = "task";
    else if (name == "shell_command" || name == "shell" || name == "exec" || name == "exec_command" || name == "write_stdin") tool = "run";
    bool isAsking = agent == null && room.AsksPerson && input.Contains("require_escalated");
    Add(room, "call", at, "id", id, "tool", tool, "file", file == null ? null : file.Replace('\\', '/').Split('/').Last(), "agent", agent, "isAsking", isAsking ? (object)true : null);
  }
  static void Plan(Room room, string input, double at) {
    object plan;
    Dictionary<string, object> about = json.Deserialize<Dictionary<string, object>>(input);
    if (!about.TryGetValue("plan", out plan) || !(plan is System.Collections.IEnumerable)) return;
    List<string[]> steps = new List<string[]>();
    foreach (object one in (System.Collections.IEnumerable)plan) { Dictionary<string, object> step = one as Dictionary<string, object>; if (step != null) steps.Add(new[] { Text(step, "step"), Text(step, "status") }); }
    room.Events.RemoveAll(one => Is(one, "plan"));
    Add(room, "plan", at, "steps", steps);
  }
  static void Count(Room room, Dictionary<string, object> about, double at) {
    Dictionary<string, object> info = Part(about, "info"), rates = Part(about, "rate_limits");
    if (info == null) return;
    List<double[]> limits = new List<double[]>();
    foreach (string name in new[] { "primary", "secondary" }) { Dictionary<string, object> one = Part(rates, name); if (one != null) limits.Add(new[] { Number(one, "window_minutes"), Number(one, "used_percent"), Number(one, "resets_at") * 1000 }); }
    room.Events.RemoveAll(one => Is(one, "count"));
    Add(room, "count", at, "used", Number(Part(info, "last_token_usage"), "total_tokens"), "size", Number(info, "model_context_window"), "limits", limits);
  }
  // What a finished turn did in between is of no use any more.
  static void End(Room room, string agent, double at, string kind, string line) {
    room.Events.RemoveAll(one => Is(one, "call", "back") && AgentOf(one) == agent);
    if (agent != null) { Add(room, "gone", at, "id", agent); return; }
    room.Events.RemoveAll(one => Is(one, "ask", "said"));
    Add(room, "end", at);
    if (kind != "task_complete") return;
    foreach (Match link in Link.Matches(Text(Payload(line), "last_agent_message"))) Give(room, link.Groups[1].Success ? link.Groups[1].Value : link.Groups[2].Value);
  }
  // A file that the answer links to, when this session made or changed it. A link to a line points at code; it hands nothing over.
  static void Give(Room room, string link) {
    if (Elsewhere.IsMatch(link) && !Regex.IsMatch(link, "^[a-z]:[\\\\/]", RegexOptions.IgnoreCase)) return;
    if (PlaceInCode.IsMatch(link)) return;
    string path = Uri.UnescapeDataString(link).Replace('\\', '/');
    if (Regex.IsMatch(path, "^/[a-z]:/", RegexOptions.IgnoreCase)) path = path.Substring(1);
    // Only to ask for a file on another computer would already greet that computer.
    if (path.StartsWith("//") || room.Folder.StartsWith("//")) return;
    if (!Regex.IsMatch(path, "^([a-z]:)?/", RegexOptions.IgnoreCase)) path = room.Folder + "/" + Regex.Replace(path, "^\\./", "");
    if (!File.Exists(path)) return;
    double changed = Math.Floor((File.GetLastWriteTimeUtc(path) - Epoch).TotalMilliseconds);
    if (changed < room.Started) return;
    room.Events.RemoveAll(one => Is(one, "file") && (string)one["path"] == path && (double)one["changed"] == changed);
    Add(room, "file", changed, "path", path, "changed", changed);
    room.Files[KeyOf(path)] = path;
  }

  // Each helper has a log of its own, so what it did comes in behind what its parent did. Helpers that were gone before the present turn are of no use any more.
  static void Tidy(Room room) {
    room.Events = room.Events.OrderBy(one => (double)one["at"]).ToList();
    double turn = room.Events.Where(one => Is(one, "turn")).Select(one => (double)one["at"]).DefaultIfEmpty(0).Max();
    foreach (string id in room.Events.Where(one => Is(one, "helper")).Select(one => (string)one["id"]).ToList()) {
      Dictionary<string, object> last = room.Events.Last(one => Is(one, "helper", "again", "gone") && (string)one["id"] == id);
      if (Is(last, "gone") && (double)last["at"] < turn) room.Events.RemoveAll(one => (Is(one, "helper", "again", "gone") && (string)one["id"] == id) || AgentOf(one) == id);
    }
  }
  // Takes the file away, and writes no other.
  public static void Stop() { lock (gate) { isOver = true; File.Delete(target); } }
  static void Write() {
    if (isOver) return;
    double now = Now();
    List<object> list = new List<object>();
    if (IsOn) foreach (Room room in rooms.Values.Where(one => one.Events.Count > 0 && now - one.Touched < 7 * 864e5).OrderBy(one => one.Started)) {
      Tidy(room);
      list.Add(new Dictionary<string, object> { { "id", room.Id }, { "name", room.Name == "" ? room.Folder.Split('/').Last() : room.Name }, { "at", room.Started }, { "touched", room.Touched }, { "events", room.Events } });
    }
    string news = json.Serialize(new Dictionary<string, object> { { "isOpen", isOpen }, { "rooms", list } });
    if (news == written && (DateTime.UtcNow - writtenAt).TotalSeconds < BeatSeconds) return;
    File.WriteAllText(target, "showCodex(" + ((long)now).ToString(Plain) + ", " + news + ")\n", new UTF8Encoding(false));
    written = news; writtenAt = DateTime.UtcNow;
  }

  // ---- for frame.ps1
  // The name that the page has for a file: cardOf in hooks/rooms.ts.
  static string KeyOf(string path) {
    uint sum = 7;
    for (int i = 0; i < path.Length; i += char.IsSurrogatePair(path, i) ? 2 : 1) sum = unchecked(sum * 31 + (uint)(char.IsSurrogatePair(path, i) ? char.ConvertToUtf32(path, i) : path[i]));
    return Base36(sum) + Base36((uint)path.Length);
  }
  static string Base36(uint number) { string text = ""; do { text = "0123456789abcdefghijklmnopqrstuvwxyz"[(int)(number % 36)] + text; number /= 36; } while (number > 0); return text; }
  public static string PathOf(string key) { lock (gate) { foreach (Room room in rooms.Values) { string path; if (room.Files.TryGetValue(key, out path)) return path; } return ""; } }
  public static bool Has(string id) { lock (gate) { return rooms.ContainsKey(id); } }
  public static string NameOf(string id) { lock (gate) { Room room; return !rooms.TryGetValue(id, out room) ? "" : room.Name == "" ? room.Folder.Split('/').Last() : room.Name; } }
  // What each session is at, for the sounds and the icon: needs, works, done or asleep. As moodOf in hooks/rooms.ts.
  public static Dictionary<string, string> Moods() {
    lock (gate) {
      Dictionary<string, string> moods = new Dictionary<string, string>();
      if (!IsOn || !isOpen) return moods;
      double now = Now();
      foreach (Room room in rooms.Values) {
        Dictionary<string, object> last = room.Events.LastOrDefault(one => Is(one, "turn", "end"));
        if (last == null) continue;
        HashSet<string> back = new HashSet<string>(room.Events.Where(one => Is(one, "back")).Select(one => (string)one["id"]));
        double said = room.Events.Where(one => Is(one, "said")).Select(one => (double)one["at"]).DefaultIfEmpty(0).Max();
        bool isWaiting = room.Events.Any(one => (Is(one, "ask") && !back.Contains((string)one["id"]) && (double)one["at"] > said) || (one.ContainsKey("isAsking") && !back.Contains((string)one["id"]) && now - (double)one["at"] > WaitsSeconds * 1000));
        bool isHelped = room.Events.Where(one => Is(one, "helper", "again", "gone")).GroupBy(one => (string)one["id"]).Any(all => !Is(all.Last(), "gone"));
        bool isLeftOpen = room.Events.Any(one => Is(one, "plan") && ((List<string[]>)one["steps"]).Any(step => step[1] != "completed"));
        moods[room.Id] = isWaiting ? "needs" : Is(last, "turn") || isHelped ? "works" : now - (double)last["at"] >= DarkMinutes * 60000 ? "asleep" : isLeftOpen ? "needs" : "done";
      }
      return moods;
    }
  }
}
