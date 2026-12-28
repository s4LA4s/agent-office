# Opens the office window, then keeps it the way its own buttons ask: at its place on the screen, without a frame, and above other windows.
# The window has no button on the task bar. An icon in the notification area shows and hides it.
# The page writes what the person chose, and the file they pressed, as unseen letters at the end of its title.
# Keep this file ASCII.
param([string]$Url = '', [string]$Data = '', [switch]$New, [switch]$Auto, [switch]$Open, [switch]$Again)
$ErrorActionPreference = 'Stop'

# Only the helper, for a window that lost its own. A window that is not there ends it after some seconds.
if ($Again) {
  Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoProfile', '-File', "`"$PSCommandPath`"", '-Data', "`"$Data`""
  exit 0
}

# Without a session of Claude, for who has only Codex: open-office.cmd starts it this way.
if ($Open) {
  $Data = Join-Path $env:USERPROFILE '.claude\agent-office\office.js'
  [void](New-Item -ItemType Directory -Force (Split-Path -LiteralPath $Data))
  $Url = ([Uri](Join-Path $PSScriptRoot 'index.html')).AbsoluteUri + '#' + ([Uri]$Data).AbsoluteUri
}

# The office opens by itself once for each run of the app. Whoever closes it then has it closed until the app starts again.
# The app is the first of the programs that led to this one. A parent that is younger than its child is another program with the same number.
function Test-NewRun {
  $run = ''; $child = $null
  for ($id = $PID; $id; $id = $child.ParentProcessId) {
    $program = Get-CimInstance Win32_Process -Filter "ProcessId=$id"
    if (-not $program -or ($child -and $program.CreationDate -gt $child.CreationDate)) { break }
    if ($program.Name -eq 'claude.exe') { $run = "$id $($program.CreationDate.Ticks)" }
    $child = $program
  }
  $note = Join-Path (Split-Path -LiteralPath $Data) 'auto.txt'
  if ($run -eq '' -or ((Test-Path -LiteralPath $note) -and [IO.File]::ReadAllText($note) -eq $run)) { return $false }
  [IO.File]::WriteAllText($note, $run)
  return $true
}
if ($Auto) {
  $one = New-Object System.Threading.Mutex($false, 'Local\agent-office-auto')
  try { [void]$one.WaitOne(15000) } catch [System.Threading.AbandonedMutexException] { }
  if (-not (Test-NewRun)) { exit 1 }
}

Add-Type @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public static class OfficeWindow {
  delegate bool Each(IntPtr window, IntPtr extra);
  [StructLayout(LayoutKind.Sequential)] struct Box { public int Left, Top, Right, Bottom; }
  [DllImport("user32.dll")] static extern bool EnumWindows(Each each, IntPtr extra);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr window, Each each, IntPtr extra);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int size);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr window, StringBuilder text, int size);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr window);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr window, int how);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr window, out Box box);
  [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr window, IntPtr after, int x, int y, int width, int height, uint flags);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr window, int index);
  [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr window, int index, int value);
  [DllImport("user32.dll")] static extern int GetWindowRgnBox(IntPtr window, out Box box);
  [DllImport("user32.dll")] static extern int SetWindowRgn(IntPtr window, IntPtr region, bool redraw);
  [DllImport("gdi32.dll")] static extern IntPtr CreateRectRgn(int left, int top, int right, int bottom);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);

  const char Ours = '\u2063', Top = '\u2061', Ask = '\u2064', Docked = '\u206A', Pulled = '\u206B', Zero = '\u200B', One = '\u200C';
  const int Longest = 2000;
  static readonly IntPtr Topmost = new IntPtr(-1), NotTopmost = new IntPtr(-2);
  const uint StayPut = 0x0013;
  // The sizing border and the maximize button: the page has a list of sizes in their place.
  const int Sizable = 0x00040000 | 0x00010000;

  static OfficeWindow() { SetProcessDpiAwarenessContext(new IntPtr(-4)); }

  static string TitleOf(IntPtr window) {
    StringBuilder text = new StringBuilder(Longest);
    GetWindowText(window, text, Longest);
    return text.ToString();
  }

  const string Unseen = "\u2061\u2063\u2064\u206A\u206B\u200B\u200C";

  // The title of the office ends with unseen letters. A browser puts its own name behind the title of a page in a tab, so no page can pass for the office.
  static bool IsOffice(IntPtr window) {
    if (!IsWindowVisible(window)) return false;
    string title = TitleOf(window);
    if (title.IndexOf(Ours) < 0 || Unseen.IndexOf(title[title.Length - 1]) < 0) return false;
    StringBuilder name = new StringBuilder(100);
    GetClassName(window, name, 100);
    return name.ToString() == "Chrome_WidgetWin_1";
  }

  static List<IntPtr> All() {
    List<IntPtr> found = new List<IntPtr>();
    EnumWindows(delegate(IntPtr window, IntPtr extra) {
      if (IsOffice(window)) found.Add(window);
      return true;
    }, IntPtr.Zero);
    return found;
  }
  // As Keep has found them in this beat: to look through all windows once is enough.
  static List<IntPtr> here = new List<IntPtr>();

  public static bool IsOpen() { return All().Count > 0; }

  // Brings a window that is open already to the front. False when there is none.
  public static bool Raise() {
    List<IntPtr> all = All();
    foreach (IntPtr window in all) {
      if (IsIconic(window)) ShowWindow(window, 9);
      SetWindowPos(window, Topmost, 0, 0, 0, 0, StayPut);
      if (TitleOf(window).IndexOf(Top) < 0) SetWindowPos(window, NotTopmost, 0, 0, 0, 0, StayPut);
    }
    return all.Count > 0;
  }

  // ---- the task bar. A button that was taken away stays away until the task bar itself starts again.
  [ComImport, Guid("56FDF342-FD6D-11d0-958A-006097C9A090"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface ITaskbarList { void HrInit(); void AddTab(IntPtr window); void DeleteTab(IntPtr window); void ActivateTab(IntPtr window); void SetActiveAlt(IntPtr window); }
  [ComImport, Guid("56FDF344-FD6D-11d0-958A-006097C9A090")] class TaskbarList { }
  [DllImport("user32.dll")] static extern bool PostMessage(IntPtr window, uint message, IntPtr first, IntPtr second);
  static ITaskbarList taskbar;
  static int beats = 0;
  const int Again = 40;

  static void SetButton(IntPtr window, bool isThere) {
    try {
      if (taskbar == null) {
        taskbar = (ITaskbarList)new TaskbarList();
        taskbar.HrInit();
      }
      if (isThere) taskbar.AddTab(window); else taskbar.DeleteTab(window);
    } catch (COMException) { taskbar = null; }
  }

  // The part of the title that a person can read. Nothing when no window is open.
  public static string Name() {
    foreach (IntPtr window in here) {
      string title = TitleOf(window);
      int end = title.IndexOf(Ours);
      if (end >= 0) return title.Substring(0, end);
    }
    return "";
  }
  // Whether it stays above other windows, so that it can be seen for sure when it is not minimized.
  public static bool IsOnTop() {
    foreach (IntPtr window in All()) if (TitleOf(window).IndexOf(Top) >= 0) return true;
    return false;
  }
  public static void Minimize() { foreach (IntPtr window in All()) ShowWindow(window, 6); }
  public static void Close() { foreach (IntPtr window in All()) PostMessage(window, 0x0010, IntPtr.Zero, IntPtr.Zero); }

  public static bool IsMinimized() {
    foreach (IntPtr window in All()) if (IsIconic(window)) return true;
    return false;
  }

  // The words behind a mark in a title: seven unseen letters stand for one plain one.
  static string WordsOf(string title, char mark) {
    int at = title.IndexOf(mark);
    if (at < 0) return null;
    StringBuilder words = new StringBuilder();
    int letter = 0, bits = 0;
    for (int i = at + 1; i < title.Length && (title[i] == Zero || title[i] == One); i++) {
      letter = letter * 2 + (title[i] == One ? 1 : 0);
      if (++bits < 7) continue;
      words.Append((char)letter);
      letter = 0; bits = 0;
    }
    return words.ToString();
  }

  // What the pages ask to open now.
  public static string[] Asked() {
    List<string> asked = new List<string>();
    foreach (IntPtr window in here) {
      string words = WordsOf(TitleOf(window), Ask);
      if (words != null) asked.Add(words);
    }
    return asked.ToArray();
  }

  [DllImport("shlwapi.dll", CharSet = CharSet.Unicode)] static extern uint AssocQueryString(uint flags, uint what, string kind, string verb, StringBuilder text, ref uint size);

  // The program that opens files of a kind, or nothing.
  public static string ProgramOf(string kind) {
    uint size = 1000;
    StringBuilder text = new StringBuilder(1000);
    return AssocQueryString(0x20, 2, kind, null, text, ref size) == 0 ? text.ToString() : "";
  }

  static bool PageOf(IntPtr window, out Box page) {
    Box widest = new Box();
    EnumChildWindows(window, delegate(IntPtr child, IntPtr extra) {
      StringBuilder name = new StringBuilder(100);
      GetClassName(child, name, 100);
      Box box;
      if (name.ToString() == "Chrome_RenderWidgetHostHWND" && IsWindowVisible(child) && GetWindowRect(child, out box) && box.Right - box.Left > widest.Right - widest.Left) widest = box;
      return true;
    }, IntPtr.Zero);
    page = widest;
    return widest.Right > widest.Left;
  }

  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindowEx(IntPtr window, IntPtr after, string kind, string title);
  [DllImport("user32.dll")] static extern bool ScreenToClient(IntPtr window, ref Spot at);

  // Edge draws on a layer of its own inside the window. It can come to lie beside the window, as wide as the strip off, and Edge never puts it back: then the window is blank.
  static void Reseat(IntPtr window) {
    IntPtr layer = FindWindowEx(window, IntPtr.Zero, "Intermediate D3D Window", null);
    Box box;
    if (layer == IntPtr.Zero || !GetWindowRect(layer, out box)) return;
    Spot at = new Spot();
    at.X = box.Left;
    at.Y = box.Top;
    // 0x4015: only its place changes, and nobody waits for Edge.
    if (ScreenToClient(window, ref at) && (at.X != 0 || at.Y != 0)) SetWindowPos(layer, IntPtr.Zero, 0, 0, 0, 0, 0x4015);
  }

  // Cuts the window down to its page, or gives it back its frame.
  static void Trim(IntPtr window, bool isBare) {
    Box now;
    bool isCut = GetWindowRgnBox(window, out now) != 0;
    // An earlier helper may have left its cut. Ours always takes the title bar away, so it begins below the top; one of Edge does not.
    if (isCut && now.Top > 0) cut.Add(window);
    if (!isBare) {
      if (cut.Remove(window) && isCut) SetWindowRgn(window, IntPtr.Zero, true);
      return;
    }
    Box whole, page;
    if (!GetWindowRect(window, out whole) || !PageOf(window, out page)) return;
    int left = page.Left - whole.Left, top = page.Top - whole.Top, right = page.Right - whole.Left, bottom = page.Bottom - whole.Top;
    if (isCut && now.Left == left && now.Top == top && now.Right == right && now.Bottom == bottom) return;
    SetWindowRgn(window, CreateRectRgn(left, top, right, bottom), true);
    cut.Add(window);
  }
  static readonly HashSet<IntPtr> cut = new HashSet<IntPtr>();

  [StructLayout(LayoutKind.Sequential)] struct Monitor { public int Size; public Box Whole, Work; public uint Flags; }
  [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr window, uint flags);
  [DllImport("user32.dll")] static extern bool GetMonitorInfo(IntPtr monitor, ref Monitor about);
  [DllImport("user32.dll")] static extern uint GetDpiForWindow(IntPtr window);
  static readonly Dictionary<IntPtr, Box> stood = new Dictionary<IntPtr, Box>();

  // ---- the strip of the screen that Windows keeps free for a docked window, as it does for the task bar.
  // It is kept in the name of the office window itself, so a helper that starts later can give back what an earlier one took.
  [StructLayout(LayoutKind.Sequential)] struct Bar { public int Size; public IntPtr Window; public uint Callback, Edge; public Box Place; public IntPtr Extra; }
  [DllImport("shell32.dll")] static extern IntPtr SHAppBarMessage(uint message, ref Bar bar);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern uint RegisterWindowMessage(string name);
  const uint Register = 0, Unregister = 1, Claim = 3;
  static readonly Dictionary<IntPtr, Box> strips = new Dictionary<IntPtr, Box>();
  static readonly HashSet<IntPtr> met = new HashSet<IntPtr>();

  static bool IsSame(Box a, Box b) { return a.Left == b.Left && a.Top == b.Top && a.Right == b.Right && a.Bottom == b.Bottom; }

  static Bar BarOf(IntPtr window) {
    Bar bar = new Bar();
    bar.Size = Marshal.SizeOf(typeof(Bar));
    bar.Window = window;
    bar.Callback = RegisterWindowMessage("agent-office-strip");
    return bar;
  }

  static void GiveBack(IntPtr window) {
    Bar bar = BarOf(window);
    strips.Remove(window);
    SHAppBarMessage(Unregister, ref bar);
  }

  // edge: 0 left, 1 top, 2 right, 3 bottom.
  static void Take(IntPtr window, uint edge, Box place) {
    Box old;
    bool isKnown = strips.TryGetValue(window, out old);
    if (isKnown && IsSame(old, place)) return;
    if (isKnown) GiveBack(window);
    Bar bar = BarOf(window);
    bar.Edge = edge;
    bar.Place = place;
    // Without an answer there is no strip yet: the next beat asks again.
    if (SHAppBarMessage(Register, ref bar) == IntPtr.Zero) return;
    SHAppBarMessage(Claim, ref bar);
    strips[window] = place;
  }

  // The free part of the screen as it is without our own strip.
  static Box FreeWithout(IntPtr window, Box work, Box screen) {
    Box ours;
    // Screens touch each other, so the strip must lie on this one.
    if (!strips.TryGetValue(window, out ours) || ours.Left < screen.Left || ours.Right > screen.Right || ours.Top < screen.Top || ours.Bottom > screen.Bottom) return work;
    bool isBeside = ours.Top < work.Bottom && ours.Bottom > work.Top, isAbove = ours.Left < work.Right && ours.Right > work.Left;
    if (isBeside && ours.Right == work.Left) work.Left = ours.Left;
    if (isBeside && ours.Left == work.Right) work.Right = ours.Right;
    if (isAbove && ours.Bottom == work.Top) work.Top = ours.Top;
    if (isAbove && ours.Top == work.Bottom) work.Bottom = ours.Bottom;
    return work;
  }

  // The screen that a window is docked on, as it was then. When it has another size or scale now, or is gone, the window needs a new place.
  // free: without the task bar. Our own strip changes it, so it counts only for a window that takes none.
  struct Home { public IntPtr Screen; public Box Whole, Free; public uint Scale; }
  static readonly Dictionary<IntPtr, Home> homes = new Dictionary<IntPtr, Home>();
  [DllImport("shcore.dll")] static extern int GetDpiForMonitor(IntPtr screen, int kind, out uint x, out uint y);

  static Home HomeOf(IntPtr screen) {
    Home home = new Home();
    home.Screen = screen;
    Monitor about = new Monitor();
    about.Size = Marshal.SizeOf(typeof(Monitor));
    uint across;
    if (!GetMonitorInfo(screen, ref about)) return home;
    home.Whole = about.Whole;
    home.Free = about.Work;
    GetDpiForMonitor(screen, 0, out across, out home.Scale);
    return home;
  }

  static bool HasMoved(IntPtr window) {
    Home old;
    if (!homes.TryGetValue(window, out old)) return false;
    Home now = HomeOf(old.Screen);
    return now.Scale != old.Scale || !IsSame(now.Whole, old.Whole) || (!strips.ContainsKey(window) && !IsSame(now.Free, old.Free));
  }

  // When Explorer starts again it knows of no strips, and shows every button.
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr FindWindow(string kind, string title);
  // A new task bar needs some seconds before it has taken its own part of the screen.
  static IntPtr shell = IntPtr.Zero, seen = IntPtr.Zero;
  static int since = 0;
  static void WatchShell() {
    IntPtr now = FindWindow("Shell_TrayWnd", null);
    since = now == seen ? since + 1 : 0;
    seen = now;
    if (now == IntPtr.Zero || now == shell || (shell != IntPtr.Zero && since < Again)) return;
    if (shell != IntPtr.Zero) {
      taskbar = null;
      met.Clear();
      kinds.Clear();
    }
    shell = now;
  }

  // Gives back every strip whose window is closed, minimized or not docked any more.
  static void Tidy(HashSet<IntPtr> docked) {
    foreach (IntPtr window in new List<IntPtr>(goals.Keys)) {
      if (docked.Contains(window)) continue;
      if (strips.ContainsKey(window)) GiveBack(window);
      goals.Remove(window);
      kinds.Remove(window);
      homes.Remove(window);
    }
  }
  // Without this program nothing else brings a minimized window back, so the button returns.
  public static void Leave() {
    Tidy(new HashSet<IntPtr>());
    foreach (IntPtr window in All()) SetButton(window, true);
    foreach (IntPtr window in cut) SetWindowRgn(window, IntPtr.Zero, true);
  }

  static readonly Dictionary<IntPtr, int> still = new Dictionary<IntPtr, int>();
  const int Calm = 4;

  // The place that a page asks for (see codeFor in places.ts): l, r, t or b for a strip along that side, and how wide or high it is; the same as a large letter for that half of the screen;
  // c for a corner, 0 to 3 from the top left, and its size; f for all of the screen. The numbers are page pixels.
  struct Plan { public char Kind; public int Corner, Across, Down; }

  static bool PlanOf(string words, out Plan plan) {
    plan = new Plan();
    if (words.Length == 0) return false;
    plan.Kind = words[0];
    string[] numbers = words.Substring(1).Split('x');
    if ("fLRTB".IndexOf(plan.Kind) >= 0) return words.Length == 1;
    if (plan.Kind == 'c') return numbers.Length == 3 && int.TryParse(numbers[0], out plan.Corner) && int.TryParse(numbers[1], out plan.Across) && int.TryParse(numbers[2], out plan.Down);
    return "lrtb".IndexOf(plan.Kind) >= 0 && numbers.Length == 1 && int.TryParse(numbers[0], out plan.Across);
  }

  static void CutAcross(ref Box box, bool isLeft, int width) { if (isLeft) box.Right = Math.Min(box.Right, box.Left + width); else box.Left = Math.Max(box.Left, box.Right - width); }
  static void CutDown(ref Box box, bool isUp, int height) { if (isUp) box.Bottom = Math.Min(box.Bottom, box.Top + height); else box.Top = Math.Max(box.Top, box.Bottom - height); }

  // Where the page of a window lies on its screen. isPulled: the person has moved the window, so it goes to the nearest place of the same kind.
  // edge: the side of the screen that the window takes for itself; Nowhere when it lies over other windows.
  const uint Nowhere = 9;
  static bool GoalOf(IntPtr window, Plan plan, Box page, bool isPulled, out Box goal, out uint edge) {
    goal = new Box();
    edge = Nowhere;
    Monitor screen = new Monitor();
    screen.Size = Marshal.SizeOf(typeof(Monitor));
    if (!GetMonitorInfo(MonitorFromWindow(window, 2), ref screen)) return false;
    goal = FreeWithout(window, screen.Work, screen.Whole);
    if (plan.Kind == 'f') return true;
    uint scale = GetDpiForWindow(window);
    int across = (int)Math.Ceiling(plan.Across * scale / 96.0), down = (int)Math.Ceiling(plan.Down * scale / 96.0);
    bool isLeft = page.Left + page.Right <= goal.Left + goal.Right, isUp = page.Top + page.Bottom <= goal.Top + goal.Bottom;
    if (plan.Kind == 'c') {
      CutAcross(ref goal, isPulled ? isLeft : plan.Corner % 2 == 0, across);
      CutDown(ref goal, isPulled ? isUp : plan.Corner < 2, down);
      return true;
    }
    bool isHalf = char.IsUpper(plan.Kind);
    char side = char.ToLowerInvariant(plan.Kind);
    if (side == 'l' || side == 'r') {
      if (!isPulled) isLeft = side == 'l';
      CutAcross(ref goal, isLeft, isHalf ? (goal.Right - goal.Left) / 2 : across);
      edge = isLeft ? 0u : 2u;
    } else {
      if (!isPulled) isUp = side == 't';
      CutDown(ref goal, isUp, isHalf ? (goal.Bottom - goal.Top) / 2 : across);
      edge = isUp ? 1u : 3u;
    }
    return true;
  }

  // Lays the page of a window at its place. The frame lies beyond the edge, unseen. A window that the person is moving is left alone until it rests.
  static void Dock(IntPtr window, string words) {
    Box whole, page, last, goal;
    Plan plan;
    string before;
    uint edge;
    if (!PlanOf(words, out plan) || !GetWindowRect(window, out whole) || !PageOf(window, out page)) return;
    bool isHeld = IsButtonDown();
    bool isSame = stood.TryGetValue(window, out last) && IsSame(last, whole);
    stood[window] = whole;
    still[window] = isSame ? still[window] + 1 : 0;
    if (!isSame && isHeld) moved.Add(window);
    if (isHeld || still[window] < Calm) { isBusy = true; return; }
    // Edge and Windows push a window off a strip that has just been taken, even to another screen. Only the hand of the person gives it a new place.
    bool isAsked = !kinds.TryGetValue(window, out before) || before != words || moved.Contains(window) || HasMoved(window);
    if (isAsked || !goals.TryGetValue(window, out goal)) {
      if (!GoalOf(window, plan, page, moved.Contains(window), out goal, out edge)) return;
      if (edge != Nowhere) Take(window, edge, goal);
      else if (strips.ContainsKey(window)) GiveBack(window);
      goals[window] = goal;
      still[window] = Calm;
      homes[window] = HomeOf(MonitorFromWindow(window, 2));
      // Without its strip the window asks again in the next beat.
      if (edge == Nowhere || strips.ContainsKey(window)) {
        kinds[window] = words;
        moved.Remove(window);
      }
    }
    // Where Windows does not let it, some tries are enough: until there is a new place, or something moves the window.
    if (IsSame(page, goal) || still[window] > Calm + 8) return;
    isBusy = true;
    int left = goal.Left - (page.Left - whole.Left), top = goal.Top - (page.Top - whole.Top);
    SetWindowPos(window, IntPtr.Zero, left, top, goal.Right + (whole.Right - page.Right) - left, goal.Bottom + (whole.Bottom - page.Bottom) - top, 0x0014);
  }
  static readonly Dictionary<IntPtr, Box> goals = new Dictionary<IntPtr, Box>();
  static readonly HashSet<IntPtr> moved = new HashSet<IntPtr>();
  static readonly Dictionary<IntPtr, string> kinds = new Dictionary<IntPtr, string>();
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int key);
  // Whether the next beat should come soon: the person uses the mouse, or a window is on its way to its place.
  static bool isBusy = false;
  public static bool IsBusy() { return isBusy || (GetAsyncKeyState(1) & 0x8001) != 0 || (GetAsyncKeyState(2) & 0x8001) != 0; }
  static bool IsButtonDown() { return (GetAsyncKeyState(1) & 0x8000) != 0; }

  [StructLayout(LayoutKind.Sequential)] struct Spot { public int X, Y; }
  [DllImport("user32.dll")] static extern bool GetCursorPos(out Spot at);
  static bool IsMouseAt(out Spot at) { return GetCursorPos(out at); }

  // The window goes with the mouse for as long as the person holds its handle, to any screen.
  static void Follow(IntPtr window) {
    Spot from, at;
    Box whole;
    if (!IsButtonDown() || !IsMouseAt(out from) || !GetWindowRect(window, out whole)) return;
    Spot last = from;
    while (IsButtonDown() && IsMouseAt(out at)) {
      if (at.X != last.X || at.Y != last.Y) {
        // 0x0015: neither its size, nor its order, nor the focus.
        if (!SetWindowPos(window, IntPtr.Zero, whole.Left + at.X - from.X, whole.Top + at.Y - from.Y, 0, 0, 0x0015)) return;
        moved.Add(window);
      }
      last = at;
      System.Threading.Thread.Sleep(10);
    }
  }

  public static bool Keep() {
    List<IntPtr> all = here = All();
    isBusy = false;
    WatchShell();
    HashSet<IntPtr> docked = new HashSet<IntPtr>();
    beats = (beats + 1) % Again;
    foreach (IntPtr window in all) {
      bool isNew = met.Add(window);
      if (isNew) GiveBack(window);
      if (isNew || beats == 0) SetButton(window, false);
      if (IsIconic(window)) continue;
      string title = TitleOf(window);
      bool isTop = title.IndexOf(Top) >= 0;
      if (isTop != ((GetWindowLong(window, -20) & 8) != 0)) SetWindowPos(window, isTop ? Topmost : NotTopmost, 0, 0, 0, 0, StayPut);
      int style = GetWindowLong(window, -16);
      if ((style & Sizable) != 0) SetWindowLong(window, -16, style & ~Sizable);
      if (title.IndexOf(Pulled) >= 0) Follow(window);
      string dock = WordsOf(title, Docked);
      if (dock != null) {
        docked.Add(window);
        Dock(window, dock);
      }
      Trim(window, dock != null);
      Reseat(window);
    }
    Tidy(docked);
    return all.Count > 0;
  }
}
'@

if ($Url -ne '') {
  $rest = @('-NoProfile', '-File', "`"$PSCommandPath`"", '-Data', "`"$Data`"")
  if ($Auto -and [OfficeWindow]::IsOpen()) { exit 1 }
  if (-not [OfficeWindow]::Raise()) {
    Start-Process msedge -WindowStyle Normal -ArgumentList "--app=$Url"
    $rest += '-New'
  }
  Start-Process powershell -WindowStyle Hidden -ArgumentList $rest
  if (-not $Auto) { [void](Test-NewRun) }
  exit 0
}

# Edge may minimize a window it opens for a hidden program, some moments after it shows it.
if ($New) {
  $isUp = $false
  for ($i = 0; $i -lt 40; $i += 1) {
    if (-not $isUp -or [OfficeWindow]::IsMinimized()) { $isUp = [OfficeWindow]::Raise() }
    Start-Sleep -Milliseconds 125
  }
}

$documents = '.txt .md .log .csv .tsv .pdf .doc .docx .xls .xlsx .ppt .pptx .rtf .odt .ods .html .htm .png .jpg .jpeg .gif .webp .bmp .svg .ico .mp4 .webm .mov .mp3 .wav .ogg .psd .ai .fig .sketch' -split ' '
$programs = '.exe .com .msi .msix .appx .scr .pif .cpl .dll .sys .lnk .url .reg .hta .jar .jnlp .chm .application .gadget .inf .scf .msc .apk .aab .zip .rar .7z .iso .img .vhd .vhdx' -split ' '
# Without the digits at the end of their names. Whatever is not here could run a file instead of showing it.
$editors = 'code code-insiders cursor windsurf antigravity zed notepad notepad++ sublime_text atom brackets textpad editplus uedit devenv rider idea webstorm pycharm clion goland phpstorm rustrover rubymine datagrip studio fleet gvim emacs geany kate obsidian typora' -split ' '

function Get-Editor([string]$kind) {
  $program = [OfficeWindow]::ProgramOf($kind)
  $name = [IO.Path]::GetFileNameWithoutExtension($program).ToLower() -replace '[\d.]+$', ''
  if ($program -ne '' -and (Test-Path -LiteralPath $program) -and $editors -contains $name) { return $program }
  $usual = "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe", "$env:ProgramFiles\Microsoft VS Code\Code.exe", "$env:LOCALAPPDATA\Programs\cursor\Cursor.exe"
  foreach ($one in $usual) { if (Test-Path -LiteralPath $one) { return $one } }
  return "$env:WINDIR\System32\notepad.exe"
}

# Shows a file, and never runs it: code goes to an editor, documents to their program, anything else to its folder.
function Show-File([string]$path) {
  $path = $path.Replace('/', '\')
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
    $folder = Split-Path -LiteralPath $path
    if (-not (Test-Path -LiteralPath $folder -PathType Container)) { return 'gone' }
    Start-Process explorer.exe -ArgumentList "`"$folder`""
    return 'folder'
  }
  $kind = [IO.Path]::GetExtension($path).ToLower()
  $isText = $false
  if ($documents -notcontains $kind -and $programs -notcontains $kind) {
    $stream = [IO.File]::Open($path, 'Open', 'Read', 'ReadWrite')
    try { $bytes = New-Object byte[] 4096; $count = $stream.Read($bytes, 0, 4096) } finally { $stream.Dispose() }
    $isText = [Array]::IndexOf($bytes, [byte]0, 0, $count) -lt 0
  }
  if ($documents -contains $kind) { [void][Diagnostics.Process]::Start((New-Object Diagnostics.ProcessStartInfo $path -Property @{ UseShellExecute = $true })) }
  elseif ($isText) { Start-Process -FilePath (Get-Editor $kind) -ArgumentList "`"$path`"" }
  else { Start-Process explorer.exe -ArgumentList "/select,`"$path`""; return 'select' }
  return 'shown'
}

# The sessions of the Codex app, from its own logs: see codexlog.cs. The first look at them is not for this program to wait for.
Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'codexlog.cs'))) -ReferencedAssemblies System.Web.Extensions
function Open-Codex([string]$hex) {
  $id = Get-Whole $hex
  if (-not [CodexLog]::Has($id)) { return 'gone' }
  Start-Process explorer.exe -ArgumentList "`"codex://threads/$id`""
  return 'shown'
}

function Get-Rooms {
  $report = [IO.File]::ReadAllText($Data) -replace '^showOffice\(', '' -replace '\)\s*$', ''
  return (ConvertFrom-Json $report).office.rooms
}

# Only a file that the office itself lists is opened; a title can name one by its key, never by a path.
function Open-File([string]$key) {
  $path = [CodexLog]::PathOf($key)
  if ($path -ne '') { return Show-File $path }
  if (-not (Test-Path -LiteralPath $Data)) { return 'gone' }
  foreach ($room in Get-Rooms) {
    foreach ($file in $room.files) { if ($file.key -ceq $key) { return Show-File "$($file.folder)/$($file.name)" } }
  }
  return 'gone'
}

# The Claude app has a name of its own for each session, in one file for each. The file of the session that was asked for is mostly one of the latest.
$homes = @((Join-Path $env:APPDATA 'Claude\claude-code-sessions'), (Join-Path $env:LOCALAPPDATA 'Packages\Claude_pzs8sxrjxfjjc\LocalCache\Roaming\Claude\claude-code-sessions'))
function Get-Whole([string]$hex) { return $hex.Insert(20, '-').Insert(16, '-').Insert(12, '-').Insert(8, '-') }
function Open-Session([string]$hex) {
  $id = Get-Whole $hex
  if (@(Get-Rooms | Where-Object { $_.id -ceq $id }).Count -eq 0) { return 'gone' }
  $files = $homes | Where-Object { Test-Path -LiteralPath $_ } | ForEach-Object { Get-ChildItem -LiteralPath $_ -Recurse -Filter 'local_*.json' -File } | Sort-Object LastWriteTime -Descending
  foreach ($file in $files) {
    if ($file.BaseName -cnotmatch '^local_[0-9a-f-]{36}$') { continue }
    try { $isIt = [IO.File]::ReadAllText($file.FullName) -cmatch "`"cliSessionId`"\s*:\s*`"$id`"" } catch { continue }
    if (-not $isIt) { continue }
    # Explorer hands the link on at once; to open it from here would hold this program for seconds.
    Start-Process explorer.exe -ArgumentList "`"claude://claude.ai/epitaxy/$($file.BaseName)`""
    return 'shown'
  }
  return 'gone'
}

# ---- what the person chose for all sessions. The sessions read this file too: see hooks/settings.ts.
$chosen = Join-Path (Split-Path -LiteralPath $Data) 'settings.json'
function Read-Chosen {
  $all = @{ done = 24; open = 72; sound = 1; lang = 0; auto = 0; codex = 1; notify = 1; looks = @{} }
  try { $old = ConvertFrom-Json ([IO.File]::ReadAllText($chosen)) } catch { return $all }
  foreach ($name in 'done', 'open', 'sound', 'lang', 'auto', 'codex', 'notify') { if ($old.$name -is [int]) { $all[$name] = $old.$name } }
  if ($old.looks) { foreach ($one in $old.looks.PSObject.Properties) { $all.looks[$one.Name] = @{ tint = $one.Value.tint; kit = $one.Value.kit } } }
  return $all
}
function Write-Chosen($all) {
  [IO.File]::WriteAllText($chosen, (ConvertTo-Json $all -Depth 4 -Compress))
  $script:isLoud = $all.sound -ne 0
  $script:lang = [Math]::Min(1, [Math]::Max(0, $all.lang))
  [CodexLog]::IsOn = $all.codex -ne 0
  $script:notify = $all.notify
  return 'shown'
}
function Set-Choice([string]$what) {
  if ($what -cnotmatch '^(done|open|sound|lang|auto|codex|notify)([0-9]{1,3})$') { return 'failed' }
  $all = Read-Chosen
  $key = $Matches[1]
  $all[$key] = [int]$Matches[2]
  $how = Write-Chosen $all
  # Who turns it on sees at once what it looks like, and whether Windows lets it through.
  if ($key -eq 'notify' -and $script:notify -gt 0) { Show-Notice $null (Get-Word 'sample') (Get-Word 'sampled') }
  return $how
}
# 32 letters for the session, 4 for the character, 1 for the decoration from 0 to f; x stands for no choice.
function Set-Look([string]$what) {
  if ($what -cnotmatch '^([0-9a-f]{32})([0-9]{4}|xxxx)([0-9a-f]|x)$') { return 'failed' }
  $id = Get-Whole $Matches[1]; $tint = $null; $kit = $null
  if ($Matches[2] -ne 'xxxx') { $tint = [int]$Matches[2] }
  if ($Matches[3] -ne 'x') { $kit = [Convert]::ToInt32($Matches[3], 16) }
  $all = Read-Chosen
  if ($null -eq $tint -and $null -eq $kit) { $all.looks.Remove($id) } else { $all.looks[$id] = @{ tint = $tint; kit = $kit } }
  return Write-Chosen $all
}

function Invoke-Asked([string]$verb, [string]$about) {
  switch -CaseSensitive ($verb) {
    'file' { return Open-File $about }
    'open' { if ($about -cmatch '^[0-9a-f]{32}$') { return Open-Session $about } }
    'codex' { if ($about -cmatch '^[0-9a-f]{32}$') { return Open-Codex $about } }
    'set' { return Set-Choice $about }
    'look' { return Set-Look $about }
  }
  return 'failed'
}

# Only one helper works. A newer one asks an older one to go, so that it gives back its strip of the screen first.
# The number in the name of the mutex goes up with every change of this file: that is how a newer one is told from a second one.
$leave = New-Object System.Threading.EventWaitHandle($false, 'ManualReset', 'Local\agent-office-frame-leave')
$alone = New-Object System.Threading.Mutex($false, 'Local\agent-office-frame-16')
if (-not $alone.WaitOne(0)) { exit 0 }
function Get-Older {
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
    Where-Object { $_.ProcessId -ne $PID -and "$($_.CommandLine)".Replace('/', '\').Contains("-File `"$PSCommandPath`"") -and "$($_.CommandLine)" -notmatch '-Url|-Open|-Again' }
}
if (Get-Older) {
  [void]$leave.Set()
  Start-Sleep -Milliseconds 800
  Get-Older | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  [void]$leave.Reset()
}
# ---- the icon in the notification area: a click shows or hides the window, the other button opens a menu.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
function Show-Office {
  # A window that is not on top may lie behind others, so a click brings it forward first.
  if ([OfficeWindow]::IsMinimized() -or -not [OfficeWindow]::IsOnTop()) { [void][OfficeWindow]::Raise() } else { [OfficeWindow]::Minimize() }
}
# In Vietnamese and in English.
$words = @{ show = 'Hi\u1EC7n v\u0103n ph\u00F2ng', 'Show the office'; hide = '\u1EA8n v\u0103n ph\u00F2ng', 'Hide the office'; close = '\u0110\u00F3ng v\u0103n ph\u00F2ng', 'Close the office'
  now = 'C\u1EA7n b\u1EA1n: {0}', '{0} needs you'
  open = 'B\u1EA5m \u0111\u1EC3 m\u1EDF session.', 'Click to open the session.'
  still = '{0} v\u1EABn \u0111ang ch\u1EDD b\u1EA1n', '{0} is still waiting for you'
  long = '\u0110\u00E3 {1} ph\u00FAt r\u1ED3i. B\u1EA5m \u0111\u1EC3 m\u1EDF.', 'It''s been {1} min. Click to open.'
  many = '{0} session \u0111ang ch\u1EDD b\u1EA1n', '{0} sessions are waiting for you'
  sample = 'Th\u00F4ng b\u00E1o s\u1EBD hi\u1EC7n nh\u01B0 th\u1EBF n\u00E0y', 'This is how an alert looks'
  sampled = 'B\u1EA5m v\u00E0o th\u00F4ng b\u00E1o \u0111\u1EC3 m\u1EDF \u0111\u00FAng session.', 'Click an alert to open the right session.'
}
$lang = [Math]::Min(1, [Math]::Max(0, (Read-Chosen).lang))
function Get-Word([string]$name) { return [regex]::Unescape($words[$name][$script:lang]) }
$tray = New-Object System.Windows.Forms.NotifyIcon
$icons = @{}
foreach ($pair in @(@('plain', 'icon.ico'), @('needs', 'icon-call.ico'), @('done', 'icon-done.ico'))) { $icons[$pair[0]] = New-Object System.Drawing.Icon((Join-Path $PSScriptRoot $pair[1]), [System.Windows.Forms.SystemInformation]::SmallIconSize) }
$tray.Icon = $icons.plain
$tray.add_MouseClick({ $script:doneAt = [DateTime]::MinValue; if ($_.Button -eq 'Left') { Show-Office } })
$menu = New-Object System.Windows.Forms.ContextMenu
$first = $menu.MenuItems.Add((Get-Word 'show'), { if ([OfficeWindow]::IsMinimized()) { [void][OfficeWindow]::Raise() } else { [OfficeWindow]::Minimize() } })
$first.DefaultItem = $true
$second = $menu.MenuItems.Add((Get-Word 'close'), { [OfficeWindow]::Close() })
$menu.add_Popup({
  if ([OfficeWindow]::IsMinimized()) { $first.Text = Get-Word 'show' } else { $first.Text = Get-Word 'hide' }
  $second.Text = Get-Word 'close'
})
$tray.ContextMenu = $menu

# ---- the news: the icon wears a red mark while a session needs the person, and a green one for some minutes after a task is done.
$sounds = @{}
foreach ($pair in @(@('needs', 'call.wav'), @('done', 'done.wav'))) { $sounds[$pair[0]] = New-Object System.Media.SoundPlayer (Join-Path $PSScriptRoot $pair[1]) }
$isLoud = (Read-Chosen).sound -ne 0
$moods = @{}
# Of the sessions of Claude, as the file told them last.
$told = @{}
$readAt = 0
$doneAt = [DateTime]::MinValue
function Get-Mood($room) {
  if ('wait', 'error' -contains $room.lead.act.icon) { return 'needs' }
  # After some minutes of rest the light goes out, whether the work was done or not.
  if (-not $room.isLit) { return 'asleep' }
  if ($room.lead.act.icon -eq 'done') { return 'done' }
  return 'works'
}
function Read-News {
  $at = [IO.File]::GetLastWriteTimeUtc($Data).Ticks
  if ($at -ne $script:readAt -and (Test-Path -LiteralPath $Data)) {
    # The file can be half written: then the next beat reads it.
    try { $rooms = @(Get-Rooms) } catch { return }
    $script:readAt = $at
    $script:told = @{}
    # A session that the app stopped has no news.
    foreach ($room in $rooms | Where-Object { -not $_.isAway }) { $script:told[$room.id] = Get-Mood $room }
  }
  $now = $script:told.Clone()
  foreach ($one in [CodexLog]::Moods().GetEnumerator()) { $now[$one.Key] = $one.Value }
  $news = ''
  foreach ($one in $now.GetEnumerator()) {
    $mood = $one.Value
    $old = $script:moods[$one.Key]
    if ($null -eq $old -or $old -eq $mood) { continue }
    if ($mood -eq 'needs') { $news = 'needs' } elseif ($mood -eq 'done' -and $news -eq '') { $news = 'done' }
  }
  $before = $script:moods
  $script:moods = $now
  if ($news -eq 'done') { $script:doneAt = [DateTime]::UtcNow }
  # A notification of Windows has a sound of its own.
  $isShown = Show-Waiting $before $now
  if ($news -ne '' -and $script:isLoud -and -not $isShown) { $sounds[$news].Play() }
}

# ---- notifications of Windows. The Claude app shows one by itself when a session begins to wait, and never again: so the usual choice is only to remind.
# notify: 0 never, 1 when a session has waited for some minutes, 2 also at once.
$notify = (Read-Chosen).notify
$REMIND = 15
# Since when each session waits, and which of them the person was reminded of.
$waits = @{}
$reminded = @{}
# What to tell now: the sessions that began to wait, or those that have waited for long. $before: the moods of the last look.
function Get-Notice([hashtable]$before, [hashtable]$now, [DateTime]$time) {
  foreach ($id in @($script:waits.Keys)) { if ($now[$id] -ne 'needs') { $script:waits.Remove($id); $script:reminded.Remove($id) } }
  $fresh = @(); $long = @()
  foreach ($id in @($now.Keys | Where-Object { $now[$_] -eq 'needs' })) {
    if (-not $script:waits.ContainsKey($id)) {
      $script:waits[$id] = $time
      # What waited already when this program began is no news.
      if ($null -ne $before[$id]) { $fresh += $id }
    } elseif (-not $script:reminded.ContainsKey($id) -and ($time - $script:waits[$id]).TotalMinutes -ge $script:REMIND) {
      $script:reminded[$id] = $true
      $long += $id
    }
  }
  if ($script:notify -lt 2) { $fresh = @() }
  if ($script:notify -lt 1 -or $fresh.Count + $long.Count -eq 0) { return $null }
  return @{ kind = $(if ($fresh.Count -gt 0) { 'now' } else { 'still' }); ids = $fresh + $long }
}
# The session that a click on the notification opens.
$noticed = $null
function Show-Notice($id, [string]$title, [string]$text) {
  $script:noticed = $id
  $tray.ShowBalloonTip(10000, $title.Substring(0, [Math]::Min(63, $title.Length)), $text.Substring(0, [Math]::Min(255, $text.Length)), 'None')
}
function Show-Waiting($before, $now) {
  $notice = Get-Notice $before $now ([DateTime]::UtcNow)
  if ($null -eq $notice) { return $false }
  $names = @($notice.ids | ForEach-Object { Get-NameOf $_ })
  if ($names.Count -gt 1) { Show-Notice $notice.ids[0] ((Get-Word 'many') -f $names.Count) ($names -join "`n") }
  elseif ($notice.kind -eq 'now') { Show-Notice $notice.ids[0] ((Get-Word 'now') -f $names[0]) (Get-Word 'open') }
  else { Show-Notice $notice.ids[0] ((Get-Word 'still') -f $names[0]) ((Get-Word 'long') -f $names[0], [int][Math]::Floor(([DateTime]::UtcNow - $waits[$notice.ids[0]]).TotalMinutes)) }
  return $true
}
function Get-NameOf([string]$id) {
  if ([CodexLog]::Has($id)) { return [CodexLog]::NameOf($id) }
  return [string](Get-Rooms | Where-Object { $_.id -ceq $id } | Select-Object -First 1).name
}
$tray.add_BalloonTipClicked({
  if ($null -eq $script:noticed) { return }
  $hex = $script:noticed -replace '-', ''
  try { if ([CodexLog]::Has($script:noticed)) { [void](Open-Codex $hex) } else { [void](Open-Session $hex) } } catch { }
})
function Show-News {
  $which = 'plain'
  if ($moods.Values -contains 'needs') { $which = 'needs' } elseif (([DateTime]::UtcNow - $doneAt).TotalMinutes -lt 5) { $which = 'done' }
  if ($tray.Icon -ne $icons[$which]) { $tray.Icon = $icons[$which] }
}

[CodexLog]::IsOn = (Read-Chosen).codex -ne 0
[CodexLog]::Start((Join-Path $env:USERPROFILE '.codex'), (Join-Path (Split-Path -LiteralPath $Data) 'codex.js'))

$missing = 0
$broken = 0
$done = New-Object System.Collections.Generic.HashSet[string]
try {
  while ($missing -lt 100 -and $broken -lt 40 -and -not $leave.WaitOne(0)) {
    # A window can close, a file can be locked and Explorer can restart in the middle of a beat: the next one tries again. What fails each time ends the program, so that a new one can start.
    try {
      if ([OfficeWindow]::Keep()) { $missing = 0 } else { $missing += 1 }
      $name = [OfficeWindow]::Name()
      if ($name -ne '' -and $tray.Text -ne $name) { $tray.Text = $name.Substring(0, [Math]::Min(60, $name.Length)) }
      if ($tray.Visible -ne ($missing -eq 0)) { $tray.Visible = $missing -eq 0 }
      Read-News
      Show-News
      [System.Windows.Forms.Application]::DoEvents()
      foreach ($ask in [OfficeWindow]::Asked()) {
        # The answer becomes a script that the page runs, so nothing but plain letters may go into it.
        if ($ask -cnotmatch '^[0-9a-z]+\.[a-z]+\.[0-9a-z]+$' -or -not $done.Add($ask)) { continue }
        $parts = $ask.Split('.')
        try { $how = Invoke-Asked $parts[1] $parts[2] } catch { $how = 'failed' }
        try { [IO.File]::WriteAllText((Join-Path (Split-Path -LiteralPath $Data) 'opened.js'), "fileOpened('$ask', '$how')") } catch { }
      }
      $broken = 0
    } catch { $broken += 1 }
    # Twice as slow while nobody touches the mouse.
    Start-Sleep -Milliseconds 125
    if (-not [OfficeWindow]::IsBusy()) { Start-Sleep -Milliseconds 125 }
  }
} finally {
  $tray.Dispose()
  [OfficeWindow]::Leave()
  # The window was closed: this tells the sessions that nobody misses the helper.
  if ($missing -ge 100) { [CodexLog]::Stop() }
}
