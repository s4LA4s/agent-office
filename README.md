# agent-office

A pixel-art office that shows what your Claude Code sessions do.

Each session is a room. Claude sits at a desk, helper agents sit beside it, and a sign shows the name of the session. When Claude needs you, a red mark appears in your own room at the top. Press it to go to that session.

![The office, the night fair and the options](docs/office.png)

> **Coming next:** versions for Google Antigravity and for ChatGPT (Codex) are in preparation. Today the office works with Claude Code only.

## What it shows

- One room for each session: who works, on which step, and which files are ready for you. Press the pile of files to open one.
- A list of all sessions, with the ones that need you first.
- The token limits of your account, and what was done today.
- A pane beside the chat with the same rooms in short.

## For fun

- Guests stroll around, talk, dance and fight. Pick one up, throw it, or shake it.
- Each finished turn brings coins. Spend them in the shop on things for the night fair below the office.
- Rooms have eight decorations. Right-click a room to change it.

Nothing in the office changes the work of Claude.

## What you need

- Windows 10 or 11
- The Claude desktop app, with sessions in the Code tab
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

## Your data

Everything stays on your computer. The plugin sends nothing over the network. In `~/.claude/agent-office` and in the store of the plugin it keeps the names of your sessions and their steps, short labels of what runs, your options, and the paths of files that Claude gave you. It does not keep the text of prompts, answers, commands or files. Coins and what you bought are kept by the window itself.

## Change it

- `hooks/` turns the events of a session into rooms. `window/` draws the office. `window/frame.ps1` holds the window at its place.
- After a change in `window/` or `hooks/rooms.ts`, raise `LOOK` in `hooks/rooms.ts`, then build the page:

  ```
  bun build window/page.ts --outfile window/page.js --format=iife --target=browser
  ```

- Run the tests with `claude plugin test .`
- The design is written down in Vietnamese in [docs/agent-office-design.md](docs/agent-office-design.md).

## License

[MIT](LICENSE)

---

**Tiếng Việt:** văn phòng pixel cho các session của Claude Code. Mặc định là tiếng Việt, đổi sang tiếng Anh ở Tùy chọn, tab "Chung". Bản cho Google Antigravity và ChatGPT (Codex) đang được chuẩn bị.
