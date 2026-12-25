# agent-office

A pixel-art office for your Claude Code and Codex sessions, on Windows.

Each session is a room. Claude or Codex sits at a desk, helper agents sit beside it, and a sign shows the name of the session. When one of them needs you, a red mark appears in your own room at the top. Press it to go to that session.

![The office with rooms of Claude and Codex, the park, and the list of sessions](docs/office.png)

**Install:** [with Claude](#with-claude) · [with Codex only](#with-codex-only) · [Tiếng Việt](#tiếng-việt) · [What is new](CHANGELOG.md)

## What it shows

- One room for each session: who works, on which step, and which files are ready for you. Press the pile of files to open one.
- A list of all sessions, with the ones that need you first. Press the arrow beside one to open it in its app.
- The token limits of Claude and of Codex, and what was done today.
- A warning on the sign of a room when its session has little context left.
- A small calendar on the wall that shows how much was done on each day. Click it to enlarge it.
- A Windows notification when a session has waited for you for 15 minutes. Click it to open the session.
- With Claude: a pane beside the chat, with the rooms of Claude in short.

For fun:

- Guests stroll around, talk, dance and fight. Pick one up, throw it, or shake it. The book in the library has 50 characters to meet, and 23 of them are rare.
- Each finished turn brings coins. Spend them in the shop: 23 things for the night fair and the park below the office, and small happenings such as a lion dance or fireworks.
- Rooms have 16 decorations, from a library to a space station. Right-click a room to change it.
- The office dresses up for Christmas, Tet, Halloween, the Moon Festival and Valentine's Day.

![The night fair and the park in a wide window, with guests at every booth](docs/1.3/park.png)

Nothing in the office changes the work of Claude or Codex.

## Install

You need Windows 10 or 11 and Microsoft Edge. The rest depends on the app that you use.

| You use | You install | You open the office with |
|---|---|---|
| Claude, or Claude and Codex | the plugin, in the Claude desktop app | the button in the pane beside the chat |
| Codex only | nothing: you download this repository | `open-office.cmd` |

### With Claude

1. Allow local scripts for your user. Run this command once in PowerShell:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

2. In the Claude desktop app, press **+** beside the prompt box, then **Plugins**, then **Add marketplace**.
3. Type `s4LA4s/agent-office`, then add the plugin.
4. Open a session in the Code tab. A pane with the rooms appears beside the chat. If you closed it, type `/office`.
5. Press **Open office** ("Mở văn phòng") in the pane.

If you use the Codex desktop app too, its sessions appear in the same window. There is nothing more to install.

A session that was open before you installed the plugin gets its room when you open it again. Without step 1, the office opens as a normal window: it does not stay at the edge of the screen, does not open files, and has no rooms of Codex.

### With Codex only

1. Press **Code** at the top of this page, then **Download ZIP**.
2. Right-click the ZIP file and select **Properties**. Select **Unblock**, then press **OK**. If you skip this step, Windows blocks the office.
3. Extract the file to a folder that you want to keep.
4. Double-click `open-office.cmd` in that folder. The office opens in its own window.
5. Send a message in the Codex desktop app. Its room appears.

There is nothing to set up in Codex. To update, download the ZIP file again and replace the folder.

## Use

- **Language:** open the options with the sliders button at the bottom, then go to the last tab. The office starts in Vietnamese. English is the other choice.
- **Place:** the first tab of the options has the size and the place of the window. The pin button keeps it above other windows.
- **Open by itself:** with Claude, the office can open when Claude starts. The option is on the last tab.
- **Rooms of Codex:** they have a green tag. To hide them, set **Codex rooms** to **Off** on the last tab.
- **Little context:** a room warns when 15% of the context is left. On the last tab you can choose 10% or 25%, or turn it off.
- **Notifications:** **Windows alerts** on the last tab has three levels: **Off**, **Remind me** (after 15 minutes, the usual level) and **At once** (also when a session starts to wait). Windows shows them under the name "Windows PowerShell".
- **Newer versions:** set **Update alert** to **On** on the last tab. The office then tells you when a newer version is out. It is off at the start.
- **Close:** press **×** at the bottom.

## Rooms of Codex: what to know

The office reads the logs that the Codex desktop app writes on your computer, in `~/.codex/sessions`.

- The logs do not say when Codex waits for your approval. If a command asks for more rights and brings no result for 20 seconds, the room calls you. This is a guess, so it can be late or wrong.
- The logs are internal to Codex. An update of Codex can change them, and then rooms can be incomplete.

## Your data

Everything stays on your computer. The office sends nothing over the network, with one exception that is off at the start: if you turn on **Update alert**, the window asks GitHub twice a day for the number of the newest version. It sends nothing about you or your sessions.

- It keeps the names of your sessions and their steps, short labels of what runs, your options, and the paths of files that Claude or Codex gave you.
- It does not keep the text of prompts, answers, commands or files.
- This data is in `~/.claude/agent-office` and in the store of the plugin. The window itself keeps your coins, what you bought, and the calendar: for each day, how many tasks were done and how long they took.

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

## Tiếng Việt

agent-office là một văn phòng pixel cho các session Claude Code và Codex của bạn, chạy trên Windows. Mỗi session là một phòng. Bạn nhìn vào đó để biết ai đang làm, đang ở bước nào, và ai cần bạn.

Bạn cần Windows 10 hoặc 11 và Microsoft Edge.

### Nếu bạn dùng Claude, hoặc dùng cả Claude và Codex

1. Cho phép tài khoản Windows của bạn chạy script trên máy. Chạy lệnh này một lần trong PowerShell:

   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

2. Trong app Claude trên máy tính, bấm **+** cạnh ô nhập tin nhắn, rồi bấm **Plugins**, rồi bấm **Add marketplace**.
3. Gõ `s4LA4s/agent-office`, rồi thêm plugin.
4. Mở một session trong tab Code. Một pane có các phòng hiện ra cạnh khung chat. Nếu bạn đã đóng nó, gõ `/office`.
5. Bấm **Mở văn phòng** trong pane.

Các session của app Codex hiện trong cùng cửa sổ đó. Bạn không cần cài thêm gì.

### Nếu bạn chỉ dùng Codex

1. Bấm **Code** ở đầu trang này, rồi bấm **Download ZIP**.
2. Bấm chuột phải vào file ZIP và chọn **Properties**. Chọn **Unblock**, rồi bấm **OK**. Nếu bạn bỏ qua bước này, Windows sẽ chặn văn phòng.
3. Giải nén file vào một thư mục mà bạn muốn giữ lại.
4. Bấm đúp vào `open-office.cmd` trong thư mục đó.
5. Gửi một tin nhắn trong app Codex. Phòng của session đó sẽ hiện ra.

### Nên biết

- Văn phòng mở lần đầu bằng tiếng Việt. Để dùng tiếng Anh, mở Tùy chọn, tab "Chung".
- Để ẩn các phòng của Codex, chỉnh "Phòng Codex" thành "Tắt" trong cùng tab đó.
- Nhật ký của Codex không cho biết khi nào nó đang chờ bạn duyệt, nên văn phòng chỉ đoán. Lời gọi có thể đến muộn hoặc sai.
- Mọi thứ đều nằm trên máy của bạn. Văn phòng không lưu nội dung câu nhắn, câu trả lời hay câu lệnh.
- Khi bạn bật "Báo có bản mới", cửa sổ hỏi GitHub số phiên bản mới nhất, ngày hai lần. Mục này tắt sẵn, và không gửi gì về bạn hay session của bạn.
