# agent-office

A pixel-art office that shows what your Claude Code sessions do, and those of the Codex desktop app.

Each session is a room. Claude or Codex sits at a desk, helper agents sit beside it, and a sign shows the name of the session. When one of them needs you, a red mark appears in your own room at the top. Press it to go to that session.

![The office, the night fair and the options](docs/office.png)

> **New:** sessions of the Codex desktop app have rooms too, with or without Claude. See [Codex](#codex).

## What it shows

- One room for each session: who works, on which step, and which files are ready for you. Press the pile of files to open one.
- A list of all sessions, with the ones that need you first.
- The token limits of your account, and what was done today.
- A pane beside the chat with the same rooms in short.

## For fun

- Guests stroll around, talk, dance and fight. Pick one up, throw it, or shake it.
- Each finished turn brings coins. Spend them in the shop on things for the night fair below the office.
- Rooms have eight decorations. Right-click a room to change it.

Nothing in the office changes the work of Claude or Codex.

## What you need

- Windows 10 or 11
- The Claude desktop app with sessions in the Code tab, the Codex desktop app, or both
- Microsoft Edge

The office window needs PowerShell to stay at the edge of the screen and to open files. If Windows blocks scripts, the window still opens, but as a normal window. To allow local scripts for your user, run this command once in PowerShell:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Install

In the desktop app: press **+** beside the prompt box, then **Plugins**, then **Add marketplace**. Type `s4LA4s/agent-office`, then add the plugin.

At the prompt of a terminal session:

```
/plugin install agent-office --marketplace s4LA4s/agent-office
```

Answer `y` to add the marketplace, then choose the user scope.

A session that was open before gets its room when you open it again.

## Use

1. Open a session in the Code tab. A pane with the rooms appears beside the chat. If you closed it, type `/office`.
2. Press **Open office** ("Mở văn phòng") in the pane. The office opens in its own window at the edge of the screen.
3. Open the options with the sliders button at the bottom. The language is on the last tab: Vietnamese or English. The office can also open by itself with Claude.

## Codex

The office reads the logs that the Codex desktop app writes on your computer, in `~/.codex/sessions`. There is nothing to set up in Codex.

- **With Claude:** open the office as above. The rooms of Codex have a green tag, and the board on the wall shows the limits of Codex too.
- **Without Claude:** get this repository with `git clone`, then double-click `open-office.cmd`. If you download the ZIP file instead, open its properties and select **Unblock** before you extract it.
- Press the arrow beside a session in the list to open it in the Codex app.
- To hide these rooms, set **Codex rooms** to **Off** on the last tab of the options.

What to know:

- Sessions of the Codex command line have no rooms.
- The logs do not say when Codex waits for your approval. If a command asks for more rights and brings no result for 20 seconds, the room calls you. This is a guess, so it can be late or wrong.
- The logs are internal to Codex. An update of Codex can change them, and then rooms can be incomplete.

## Your data

Everything stays on your computer. The plugin sends nothing over the network. In `~/.claude/agent-office` and in the store of the plugin it keeps the names of your sessions and their steps, short labels of what runs, your options, and the paths of files that Claude gave you. From the logs of Codex it takes the same things and nothing more. It does not keep the text of prompts, answers, commands or files. Coins and what you bought are kept by the window itself.

## Change it

- `hooks/` turns the events of a session into rooms. `window/` draws the office. `window/frame.ps1` holds the window at its place, and `window/codexlog.cs` reads the logs of Codex.
- After a change in `window/` or `hooks/rooms.ts`, raise `LOOK` in `hooks/rooms.ts`, then build the page:

  ```
  bun build window/page.ts --outfile window/page.js --format=iife --target=browser
  ```

- Run the tests with `claude plugin test .`
- The design is written down in Vietnamese in [docs/agent-office-design.md](docs/agent-office-design.md).

## License

[MIT](LICENSE)

---

**Tiếng Việt:** văn phòng pixel cho các session của Claude Code và của app Codex. Mặc định là tiếng Việt, đổi sang tiếng Anh ở Tùy chọn, tab "Chung". Nếu chỉ dùng Codex, bạn tải repo về rồi chạy `open-office.cmd`.
