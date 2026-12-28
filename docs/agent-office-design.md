# Phòng làm việc của agent: bản thiết kế

Ngày: 2026-12-22. Trạng thái: đã duyệt và đã cài.

## 1. Mục đích

Khi giao việc cho Claude hay Codex, người dùng phải ngồi chờ và đọc log. Việc đó khó hình dung và chán.
Phòng làm việc biến mỗi session thành một căn phòng pixel. Nhìn vào là biết ai đang làm gì, việc đã đến khâu nào, và khi nào Claude cần mình.

**Thành công nghĩa là:**

- Nhìn 2 giây là trả lời được: "Claude đang làm khâu nào?" và "Có cần mình không?".
- Cảnh khớp với việc thật, trễ không quá 3 giây. Riêng lúc task ngầm kết thúc có thể trễ hơn, vì Claude Code báo muộn.
- Người dùng không phải bật hay bảo trì gì sau khi cài.

## 2. Phạm vi

**Có trong bản này**

- Mỗi session một phòng. Thêm session thì ghép thêm phòng và camera lùi ra.
- Claude, agent phụ, task ngầm và bảng khâu công việc, lấy từ dữ liệu thật.
- Báo hiệu khi Claude chờ người dùng.
- Thanh context trên đầu mỗi nhân vật, ngoại hình cố định theo loại agent, và một con mèo.

- Âm báo khi có phòng cần người dùng hoặc vừa xong việc.
- Bảng hạn mức 5 giờ và hạn mức tuần, treo trên tường.
- Phòng cho session của app Codex: xem mục 12.

**Để sau, chỉ làm khi người dùng yêu cầu**

1. Mở hội thoại của từng agent phụ.
2. Xem văn phòng trên điện thoại.

**Không làm**

- Không điều khiển agent từ phòng: không mở, dừng hay nhắn tin.
- Chỉ session trong app Claude desktop và app Codex mới có phòng. Không hỗ trợ VS Code.
- Không gửi dữ liệu ra ngoài máy. Ngoại lệ duy nhất, tắt sẵn: hỏi GitHub số phiên bản mới nhất.

**Coi là thất bại nếu**

- Làm Claude chạy chậm hoặc làm hỏng một lượt làm việc.
- Hiển thị sai: báo đang làm khi đã xong, hoặc ngược lại.
- Hình nháy hoặc nhảy liên tục đến mức khó chịu.

## 3. Các hướng đã cân nhắc

| Hướng | Được | Mất | Kết quả |
|---|---|---|---|
| **Mod với pane cạnh chat** | Tự mở, không cần server, xem ngay lúc chờ | Mỗi lần cập nhật phải thay cả hình | **Người dùng chọn** |
| Trang web với server riêng | Chuyển động mượt nhất | Phải giữ server chạy, phải thêm hook vào cài đặt | Loại |
| Dùng Pixel Agents có sẵn | Nhiều tính năng, không phải viết | Không có phòng theo session, chưa thể hiện task ngầm | Người dùng chọn làm bản riêng |
| Dùng Pixel Agent Desk có sẵn | Có thống kê token và lịch hoạt động | Mã không được cập nhật từ 10/3/2026; tự thêm hook khi cài | Loại |

Về cách vẽ, người dùng chọn kiểu pixel, góc nhìn 3/4 từ trên xuống.
Cảnh là một hình SVG ghép từ sprite. Cách ghép bằng các khối hộp đã thử và bị loại vì không đủ chi tiết.

## 4. Người dùng nhìn thấy gì

### 4.1 Văn phòng dài (cửa sổ riêng)

- Một văn phòng dài vô hạn. Mỗi session đang mở là một khu, xếp theo giờ mở. Session mới nối vào cuối dãy.
- Cửa sổ luôn là một phần của màn hình, khít mép và không viền, không bao giờ nổi ở giữa. Có bốn kiểu (`window/places.ts`):
  - **Dải mép:** trái, phải (rộng đúng một khu), trên, dưới (cao đủ một hàng khu).
  - **Nửa màn hình:** trái, phải, trên, dưới.
  - **Góc:** bốn góc, thấy ba phòng và khoảng bốn session.
  - **Toàn màn hình:** kín phần trống, chừa thanh tác vụ.
- Người dùng chọn kiểu trước, rồi chọn vị trí. Mỗi lựa chọn là một hình thu nhỏ của chính màn hình đang dùng (`window/placer.ts`).
- Mức phóng tự tính: lớn nhất có thể mà cửa sổ vẫn thấy ít nhất 6 khu và đủ mọi session, nhưng không nhỏ hơn ở dải mép. Màn hình có tỉ lệ 125%, 150%, 200% cũng tính theo cách này. `tests/places.test.ts` kiểm tra 12 loại màn hình.
- Kéo bằng nút di chuyển rồi thả ở đâu thì cửa sổ về vị trí gần đó nhất cùng kiểu, kể cả ở màn hình khác. Trang nhìn chỗ đứng của mình để biết vị trí mới.
- Ở dải mép và nửa màn hình, văn phòng đăng ký với Windows như một thanh tác vụ (`SHAppBarMessage`), nên cửa sổ phóng to dừng ở sát mép nó, không bị che. Đóng, thu nhỏ hoặc chọn kiểu khác thì chỗ đó được trả lại. Góc và toàn màn hình không giữ chỗ: chúng nằm trên các cửa sổ khác.
- Nút bốn mũi tên không tự di chuyển cửa sổ, vì Edge giữ trang web ở lại màn hình của nó. Trang chỉ báo "đang giữ nút" qua tiêu đề, còn `frame.ps1` dời cửa sổ theo chuột, sang màn hình nào cũng được.
- Cửa sổ không có nút trên taskbar (`ITaskbarList.DeleteTab`), nhưng vẫn có trong Alt+Tab. `frame.ps1` đặt một icon ở khay hệ thống:
  - Bấm icon: cửa sổ đang ghim thì ẩn hoặc hiện. Cửa sổ không ghim có thể nằm sau cửa sổ khác, nên bấm là đưa nó lên trước.
  - Bấm chuột phải: Ẩn hoặc Hiện văn phòng, Đóng văn phòng.
  - Khi `frame.ps1` thoát, nó trả nút lại cho taskbar, vì lúc đó không còn gì khác mở lại được cửa sổ đã ẩn.
- Icon nằm ở `window/icon.ico` (16, 32, 48, 64 điểm ảnh, phóng từ một hình 16 × 16). Cửa sổ và khay dùng chung.
- Trang chỉ nhờ `frame.ps1` làm được bốn việc, qua tiêu đề, dạng `<số>.<việc>.<nội dung>`: `file` mở file, `open` mở session trong app Claude, `set` lưu một tùy chọn chung, `look` lưu nhân vật và bộ trang trí. Mỗi việc có mẫu nội dung riêng, sai mẫu thì bị từ chối.
- Mở session: `frame.ps1` tìm file của app (`claude-code-sessions/…/local_….json`) có `cliSessionId` trùng, rồi mở link `claude://claude.ai/epitaxy/local_…`. Đây là cách lưu nội bộ của app, nên bản app mới có thể làm hỏng việc này.
- Tùy chọn chung và nhân vật nằm trong `~/.claude/agent-office/settings.json`, do `frame.ps1` ghi và mọi session đọc mỗi 5 giây. Tùy chọn về hình ảnh chỉ nằm trong `localStorage` của cửa sổ.
- Icon khay có dấu đỏ khi có session cần người dùng, dấu xanh trong 5 phút sau khi có việc xong. Âm thanh (`call.wav`, `done.wav`) cũng do `frame.ps1` phát, nên vẫn kêu khi cửa sổ đang ẩn. Session mà app đã tắt thì không báo.
- Chỉ được chạy một `frame.ps1`. Hai bản chạy cùng lúc sẽ giằng cửa sổ của nhau, nên bản mới bảo bản cũ dừng trước.
- Cỡ dọc xếp nhiều hàng và cuộn dọc. Cỡ ngang xếp một hàng và cuộn ngang. Chỉ cuộn bằng con lăn chuột.
- Cả văn phòng là một mặt sàn liền. Tường, cửa sổ, cửa ra vào và quầy cà phê chỉ có một lần ở trên cùng. Các hàng ngăn nhau bằng vách thấp, có lối đi giữa hai khu.
- Chỗ đã chọn được nhớ cho lần sau. Cỡ của bản cũ được đổi sang chỗ gần giống nhất.
- Dưới hàng cuối là góc dùng chung: kệ sách, cây, sofa và bàn họp. Con mèo chỉ đi dọc chân tường, để không che ai.
- Mỗi khu rộng cố định 172 đơn vị. Tranh có 2 điểm ảnh cho mỗi đơn vị, nên nét nhất ở mức phóng 2, 4 và 6. Ở mức khác, tranh được thu mềm nên hơi mờ. Mọi cỡ trong danh sách đều ở mức 2 hoặc 4.
- Phong cách là "Ấm cúng": sàn gỗ, vách vải khung gỗ, viền đậm, sáng từ góc trên bên trái.
- Thảm chỉ vừa một bàn. Agent phụ ngồi thành dãy bàn phía dưới, tối đa hai dãy. Khu cao thêm khi có dãy bàn, và chỉ thấp lại khi mọi người đã rời dãy.
- Màu của thảm và đồ đạc đều dịu. Màu gắt chỉ dành cho trạng thái. Màu tím và vàng chỉ dành cho advisor.
- Mỗi khu có một trong mười sáu bộ trang trí, chọn theo mã session: Gỗ ấm, Trà đá, Thư viện, Nhà kính, Arcade, Biển, Xưởng, Tết, Vũ trụ, Đại dương, Cắm trại, Nhà Nhật, Lâu đài, Kẹo ngọt, Phòng thu, Phố đêm. Mỗi bộ có thảm, sofa, vải vách, đồ ở góc, đồ cạnh vách và đồ treo riêng (`window/kits.ts`). Hai khu cạnh nhau không trùng bộ.
- Khoảng một nửa số khu quay ngược trái phải. Đường đi trong `world.ts` không biết điều đó, chỉ phần vẽ lật lại.
- Bảng hạn mức treo trên tường, giữa cửa sổ và quầy cà phê: phần trăm đã dùng của 5 giờ và của tuần, và khi nào làm mới. Xanh dưới 70%, vàng từ 70%, đỏ từ 90%. Rê chuột để đọc đủ chữ. Số lấy từ `$.session.usage()`, dùng lần đọc mới nhất trong mọi session. Gói nào không có cửa sổ 5 giờ thì chỉ hiện tuần.
- Bảng tên là bảng neon gắn giữa vách của khu. Bảng chỉ có tên session, chữ 13 px ở mức phóng 2. Tên chạy ngang 18 px mỗi giây, lặp lại không có khoảng trống, và nghỉ 3 giây ở đầu mỗi vòng để kịp đọc.
- Đèn có mười sáu màu, mỗi bộ trang trí một màu, nên hai khu cạnh nhau luôn khác màu. Màu này không nói về trạng thái.
- Trạng thái đọc qua Claude, không đọc qua bảng:
  - Cần bạn: Claude ngồi ở bàn, giơ tay, có dấu "!" đỏ.
  - Đã xong: Claude ngồi sofa, có dấu tích xanh.
- Khi một lượt vừa xong: 20 giây disco. Khu tối đi, đèn màu quét, quả cầu gương, giấy màu; bốn khách đến nhảy và Claude nhún trên sofa. Đèn đổi màu 2 lần mỗi giây, cả văn phòng cùng nhịp. Cửa sổ vừa mở hoặc vừa tự tải lại thì vẫn ăn mừng việc xong trong 2 phút trước.
- Khi cần bạn: một khách giơ bảng đỏ "!" chạy dọc khu trong 20 giây, rồi đứng giữ bảng. Cứ 2 phút người đó chạy lại 5 giây. Sau 10 phút thì chỉ đứng.
- Máy đặt chế độ giảm chuyển động thì không có tiệc và không ai chạy.
- Có ba trường hợp cần bạn:
  - Claude đang hỏi bạn.
  - Lượt kết thúc bằng `wrap_up` có `blocked: true`. Khu sáng cho đến khi có lượt mới.
  - Lượt dừng khi còn khâu chưa xong. Sau 10 phút thì khu nghỉ như thường. Nếu agent phụ còn chạy thì Claude vẫn "đợi agent".
- Mọi lượt khác đã kết thúc là đã xong, kể cả khi `wrap_up` chỉ có câu hỏi (`ask`).
- Rê chuột vào bảng để đọc phần còn lại: tên đủ, trạng thái và thời gian, khâu đang làm với số thứ tự, và tên các task ngầm.
- Khu ở ngoài khung nhìn mà cần bạn, hoặc vừa xong trong 5 phút, thì có nút báo ở mép.
- File của session là một chồng tài liệu trên thảm, bên trái bàn Claude. Chồng cao theo số file: dưới 3, dưới 10, từ 10 trở lên. Nó bấm được, nên có viền sáng và nhãn vàng ghi số file, chỉ xuống chồng. Rê chuột vào thì chồng nhấc lên và hiện chữ "Bấm để…". Khi số file thay đổi, nhãn nhún ba lần. Khách đi dạo không dừng trước chồng này.
- Chồng này chỉ giữ file **giao cho người dùng**, mới nhất trước, nhiều nhất 20 file. Bấm vào chồng thì luôn hiện danh sách, kể cả khi chỉ có một file. Tiêu đề danh sách là bảng neon của khu đó. Có hai nguồn:
  - File Claude gửi bằng `SendUserFile`.
  - File có link trong câu trả lời cuối lượt (`turn.complete`), nếu nó được tạo hoặc sửa từ lúc phiên bắt đầu. Vì vậy file do Bash hoặc PowerShell tạo ra cũng được tính.
- File Claude đọc hoặc sửa ngầm, file chỉ được nhắc tên, và link trỏ tới một dòng code (`a.ts:42`) thì không hiện.
- Mỗi file có một trạng thái:
  - **Mới:** người dùng chưa mở nó từ văn phòng.
  - **Mới update:** một lượt của Claude đã sửa file sau khi nó có trong danh sách, và người dùng chưa mở lại. File người dùng tự lưu giữa hai lượt thì không tính.
  - **Đã mở:** người dùng đã mở nó từ văn phòng, sau lần sửa cuối. Cửa sổ nhớ việc này trong `localStorage`, tối đa 300 file.
- Mỗi file có nút × để bỏ nó khỏi danh sách, dù đã mở hay chưa. Nút này không xóa file trên máy. Nếu Claude sửa file đó lần nữa, nó hiện lại với nhãn "Mới update".
- Nút "Bỏ tất cả" dưới danh sách bỏ mọi file của phòng đó một lần. Nó chỉ hiện khi có từ hai file.
- Màu ở thanh điều hướng và nút báo ở mép: đỏ là cần bạn, xanh lá là đang làm, xanh dương là đã xong, xám là đang nghỉ.
- Thanh dưới có một nút ghi số session, và nhãn "N cần bạn" (đỏ) hoặc "N đang làm" (xanh). Bấm vào thì danh sách mở dọc lên trên:
  - Mỗi session một dòng: tên, trạng thái và thời gian. Bấm vào dòng thì lướt tới phòng đó và danh sách đóng lại.
  - Thứ tự: cần người dùng, đang làm, rồi đến session hoạt động gần nhất. Khi danh sách đang mở, các dòng giữ nguyên chỗ để người dùng không bấm nhầm.
  - Ô tìm nằm sát nút và nhận phím ngay, không cần gõ dấu. Enter đi tới kết quả đầu tiên, Esc đóng danh sách.
- Session cần bạn mà nằm ngoài khung nhìn thì có nút đỏ ở mép, bấm để tới.
- Phím mũi tên sang khu bên cạnh, phím "/" mở danh sách và vào ô tìm. Ctrl và lăn chuột không làm gì, để trình duyệt không phóng trang làm mờ hình.
- Rê chuột vào nhân vật hoặc bảng để đọc đủ chữ.

### 4.2 Nhân vật

- Mỗi agent là một nhân vật bốc ngẫu nhiên: 19 dáng (người, robot, động vật, vài con lạ), 16 bộ đồ, 13 thứ đội đầu, 7 phụ kiện. Người dùng chọn cách này theo tinh thần các NPC của Tiny Tower. Hình tự vẽ, không lấy của game.
- Vẻ ngoài bốc từ mã session, mã agent và một con số lưu trong hồ sơ. Vì vậy agent giữ nguyên vẻ ngoài khi cửa sổ mở lại, và giống nhau ở pane lẫn cửa sổ.
- Lúc agent mới vào, số đó được chọn sao cho nó không trùng loài, đồ hay mũ với ai đang ở trong khu.
- Vai trò đọc qua lưng ghế và cái cốc: Claude cam, Explore xanh ngọc, Plan xanh dương, general-purpose vàng, web-fetch hồng. Claude mỗi session là một con khác.

- Session vừa tạo: Claude vào cửa, lần lượt mang thảm, bàn, máy tính ra đặt, rồi ngồi vào.
- Agent phụ mang bàn của mình vào rồi ngồi. Xong việc thì ra sofa khoảng 20 giây, rồi rời đi và bàn biến mất.
- Claude xong lượt thì ra sofa. Có việc mới thì về bàn.
- Người mang bàn vào đi lối bên trái, để không che Claude.
- Chuyển việc: người đưa giơ tờ giấy trên đầu, chạy đến cạnh bàn người nhận, đưa giấy rồi quay về. Người nhận hiện tờ giấy trên đầu 2 giây.
  - Bảng kẹp cam: giao việc cho agent mới. Tờ giấy có dấu tích xanh: agent nộp báo cáo khi xong hoặc bị lỗi. Phong bì: nhắn tin.
  - Claude giao nhiều agent thì đi một vòng qua từng bàn. Nhiều agent cùng nộp thì vào lần lượt.
  - Người nhận ngồi chờ tại chỗ cho đến khi nhận xong. Agent hết chỗ trên sofa vẫn nộp báo cáo rồi mới về.
- Phòng hết hạn giữ hoặc được người dùng dọn: đồ đạc được dọn, Claude đi ra, các khu sau dồn lại.
- Lúc mở cửa sổ, các session có sẵn đã ngồi sẵn. Chỉ session tạo sau đó mới có cảnh dọn vào.
- Trên đầu chỉ có một ô biểu tượng. Màn hình máy tính đổi màu theo công cụ: sửa xanh dương, chạy lệnh cam, tìm xanh ngọc, đọc vàng.
- Cần bạn: Claude ngồi ở bàn, giơ tay, có dấu "!" đỏ.
- Nghỉ 10 phút: Claude ngủ trên sofa. Im lặng 60 giây thì coi là app đã tắt session, phòng vẫn ở lại.
- Tối đa 8 bàn agent phụ. Nhiều hơn thì hiện "+N agent".

### 4.2.0 Khách đi dạo

- Người dùng thích cảm giác đông đúc, nên văn phòng có thêm những nhân vật không làm việc. Số khách tăng theo số khu và bề rộng cửa sổ, nhiều nhất 56. Khoảng một nửa ở hội chợ.
- Khách đi chậm, dừng ở cửa sổ, quầy cà phê, kệ sách, ngồi sofa chung ở góc dưới, hoặc đứng tán chuyện với nhau. Khoảng một đến ba phút thì ra về và có người mới vào.
- Khách không bao giờ ngồi bàn, không ngồi sofa của khu, và chỉ có bong bóng trên đầu khi đang chơi hoặc dùng đồ. Rê chuột vào khách thì không hiện gì.
- Nhấc và thả: giữ chuột trên bất kỳ nhân vật nào (cả Claude, advisor và con mèo) để nhấc lên, thả đâu thì rơi ở đó rồi tự đi về việc của mình. Chỉ để vui, không ảnh hưởng công việc (`window/hands.ts`).
- Thả nhân vật lên ghế thì nhân vật ngồi lại: khách đi dạo 12 đến 20 giây, Claude và agent phụ 10 giây rồi về chỗ làm. Ghế là sofa của mỗi khu, sofa và ghế bàn ở sảnh, và ghế của Claude khi Claude không ngồi đó. Người của khu về chỗ thì khách đứng dậy.
- Mọi người đi vòng qua đồ vật. Khách đổi hàng ở đúng giữa khe của hai vách ngăn, kể cả khi khe nằm ở mép cửa sổ (lúc đó chỉ thấy nửa người).
- Câu nói vui: 202 câu tiếng Anh soạn sẵn (`window/lines.ts`). Cứ 9 đến 20 giây có một khách nói một câu. Nhân vật có việc chỉ nói khi bị nhấc hoặc thả. Hết một lượt câu mới lặp lại.
- Khách không dừng trước bàn Claude, trước advisor hay trước chỗ Claude ngồi trên sofa, và chỉ sang hàng khác qua lối đi giữa hai vách.
- Khách chỉ có trong cửa sổ (`window/guests.ts`), không nằm trong dữ liệu session.

### 4.2.0a Ba phòng ở đầu văn phòng

- Ba phòng nhỏ đứng cạnh nhau, tổng cộng rộng bằng một khu session: phòng giám đốc, shop và thư viện. Cỡ dọc: ở cuối hàng đầu tiên, ngay dưới bảng hạn mức. Cỡ ngang: luôn ở mép phải cửa sổ. Khi phải cuộn thì các khu session trôi ra sau ba phòng.
- **Phòng giám đốc** là phòng của người dùng. Có session cần người dùng thì hiện dấu ! lớn, đèn đỏ quay, và số session nếu nhiều hơn một. Bấm vào thì văn phòng lướt tới khu đó và mở session đó trong Claude. Lần bấm đầu tới session chờ lâu nhất, bấm nữa thì sang session kế.
- Không có session nào cần thì bấm vào phòng để mở bảng giám đốc. Bấm chuột phải thì lúc nào cũng mở bảng này. Trong bảng, người dùng đặt tên (tối đa 16 chữ, để trống thì không hiện) và chọn nhân vật: mọi nhân vật của plugin, gồm sếp ria mép, shipper, mèo bán hàng, cú thủ thư, đầu bếp, phi công, giáo sư, ca sĩ, 23 khách hiếm, và 10.000 khách thường.
- Tên hiện trên đầu nhân vật. Khi có chuyện "sếp đi kiểm tra" thì chính nhân vật này đi, tên đi theo, và ghế trong phòng trống.
- Tên và nhân vật nằm trong `localStorage` của cửa sổ (`agent-office-director`). Mỗi người dùng plugin có một giám đốc riêng trên máy của họ.
- **Shop** mở bảng mua đồ. Biển nhỏ trong phòng ghi số xu. **Thư viện** mở sổ khách. Biển nhỏ ghi số khách đã gặp.
- Khách đi qua trước cửa, không vào phòng. Khách có thể ghé shop và thư viện. Thả khách vào phòng nào thì khách ghé phòng đó.
- Ba phòng nằm trong `window/suite.ts` (chỗ đứng, bấm vào đâu, đi tới session nào) và `window/suiteart.ts` (hình).

### 4.2.0b Trò vui

- **Khách chơi với nhau:** tán chuyện, kể chuyện cười, đập tay, ôm, oẳn tù tì, đánh nhau trong đám bụi, nhảy, đá bóng, hù nhau. Noel có thêm ném tuyết và tặng quà, Tết có lì xì. Người thua trận đánh bị choáng. Thả một khách cạnh khách khác thì hai người chơi ngay một trò.
- **Khách dùng đồ:** pha cà phê, đọc sách, tưới cây, chơi máy. Thả khách vào một món đồ thì khách dùng món đó.
- **Ném và lắc:** thả tay lúc đang vung chuột nhanh thì nhân vật bay, nảy rồi choáng 3,5 giây. Lắc qua lắc lại nhiều lần rồi thả thì chóng mặt 5 giây. Claude và agent phụ cũng vậy, và không ảnh hưởng công việc.
- **Mèo:** bấm nhanh vào mèo là vuốt, mèo gừ và có tim. Giữ chuột trên sàn trống thì hiện chấm laser, mèo chạy vòng qua đồ vật để đuổi. Mèo ngủ trên nhà cây, hoặc trên bàn của Claude.
- **Chuyện bất ngờ:** shipper mang pizza, chuột chạy qua, sếp đi kiểm tra và ai ở gần cũng giả vờ bận, mất điện 7 giây, rồng rắn, UFO ngoài cửa sổ (chỉ ban đêm), múa lân (nhiều hơn vào Tết và Trung thu), đoàn sáu chim cánh cụt, và pháo hoa trên hội chợ (tự có vào chiều tối và đêm). Người múa lân và người đánh trống không phải khách, nên không nhấc lên được. Mặc định cách nhau khoảng 2 đến 5 phút. Bảng "cần bạn" vẫn hiện khi mất điện.
- **Xu:** mỗi lượt xong được 10 xu, thêm 1 xu mỗi phút làm, nhiều nhất 40 xu một lượt. Mỗi lượt chỉ trả một lần, và chỉ trả cho lượt của 24 giờ qua. Người dùng có sẵn 100 xu.
- **Shop:** 23 món đồ cho hội chợ và công viên ở cuối văn phòng, và 9 chuyện bất ngờ gọi được ngay. Hội chợ không hiện ở cỡ một hàng ngang vì không đủ chỗ. **Mọi con số cân bằng nằm ở đầu tệp `window/shop.ts`.**
- **Sổ khách** (thư viện): 27 loại khách thường và 23 khách hiếm. Nhấc một khách lên là làm quen. Lần đầu gặp được 10 xu, khách hiếm được 100 xu. Ma, bộ xương, người ngoài hành tinh, xác ướp và ma cà rồng chỉ đến ban đêm. Noel có người tuyết, tuần lộc, ông già Noel và bánh gừng. Tết có lân và Thần Tài. Trung thu có thỏ ngọc và chú Cuội. Halloween có đầu bí ngô, Valentine có thần tình yêu.
- Hai tùy chọn "Khách nghịch nhau" và "Chuyện bất ngờ" để tắt khi cần tập trung. Khi tắt tùy chọn đầu, khách chỉ nói chuyện và kể chuyện cười. Khi Windows đặt chế độ giảm chuyển động thì không có trò nào chạy.
- Xu, đồ đã mua và sổ khách nằm trong `localStorage` của cửa sổ (`agent-office-purse`), không nằm trong dữ liệu session.

### 4.2.0c Hội chợ đêm

- Dưới sàn chung là một hội chợ đêm. Nó thay cho góc chơi cũ, một tấm thảm với đồ xếp hai cột. Người dùng chọn hướng này từ ba bản vẽ (phòng giải trí, sân vườn, hội chợ).
- Hội chợ có bốn khu trên nền đất: cổng vào và gian trò chơi, sân khấu và quán ăn, rạp lớn, bàn ăn dưới đèn lồng. Tiếp theo là công viên và khu vườn trên bãi cỏ, có con suối và cây cầu ở giữa.
- Cửa sổ một cột xếp các khu thành một dải, không có bàn ăn. Cửa sổ rộng xếp các khu cạnh nhau: nền đất ở trên, bãi cỏ ở dưới, liền một mảng. Khu bàn ăn nằm giữa hai bãi cỏ thì cũng đứng trên cỏ (`plan` trong `window/fair.ts`).
- Khách ngồi thật trong cabin vòng quay, trên ngựa gỗ và trên xích đu. Lúc đó không nhấc họ lên được.
- Mỗi món của shop có **một chỗ cố định**. Món chưa mua hoặc đang cất thì chỗ đó có thứ khác, ví dụ gian cá đóng cửa cuốn, hồ câu vịt, loa thùng, bảng chụp hình. Vì vậy chưa mua gì hội chợ vẫn đầy.
- Mua hoặc bày ra một món thì bảng shop đóng lại, cửa sổ chạy tới đúng chỗ của món đó và có mũi tên chỉ vào trong 8 giây. Bấm vào hình của món đã có trong shop cũng tới được chỗ đó.
- Khách đi theo con đường lát đá. Mỗi khu có vài "làn" (`lanes`), mỗi làn có một điểm trên đường (`via`) và các chỗ đứng. Khách ở hội chợ chơi, ngồi ghế nhựa, hoặc nhảy nhiều hơn khách ở văn phòng.
- Trò có hai người chơi thì có thể có người đứng xem. Sàn nhảy có bốn chỗ. Đủ hai người thì bóng bàn bay qua lại.
- Người của hội chợ luôn ở đó: thầy bói, đầu bếp, ca sĩ, người đứng quầy Donate me, người bán bóng bay. Họ không nằm trong sổ khách.
- Chuyển động nhẹ, hai hoặc ba nhịp: đèn, đèn lồng, khói bếp, sàn nhảy, vịt, thước đo sức, loa. Chi phí đo được không cao hơn bản trước.
- **Quầy "Donate me"** có một mã QR nhỏ, chỉ để trang trí. Bấm vào thì hiện mã QR ngân hàng thật cỡ lớn ở giữa cửa sổ, và nút tới GitHub Sponsors khi có link (`window/support.ts`). Tab "Chung" trong Tùy chọn cũng có nút này, vì dải ngang không có hội chợ. Chưa có ảnh `window/support.png` và chưa có link thì bấm vào quầy không mở gì. Văn phòng không bao giờ tự nhắc người dùng ủng hộ.
- Muốn dời hay thêm gì thì chỉ sửa dữ liệu trong `window/fair.ts`. `tests/fair.test.ts` kiểm tra mọi chỗ đứng đều đi tới được và không món nào thiếu chỗ.

### 4.2.1 Advisor

- Khu nào cũng có một advisor ngồi ghế bành tím viền vàng, giữa bàn Claude và sofa. Mỗi session một ông, có thể khác loài, nhưng luôn râu trắng, kính vàng, áo tím. Session mới thì advisor tự vác ghế vào.
- Không ai cần thì advisor ngủ gật: gục đầu, có chữ z, đèn tắt.
- Khi cần, Claude (hoặc agent gọi) cầm giấy chạy sang, hiện "!!" và lay ghế khoảng 1 giây. Advisor tỉnh, đèn sáng, rồi mới nhận giấy. Rảnh 5 giây thì ngủ lại.
- Hỏi advisor có sẵn của Claude Code: tờ giấy có dấu "?". Claude đứng chờ đến khi có câu trả lời, rồi cầm tờ giấy có ngôi sao về bàn.
- Gọi agent có loại tên chứa từ "advisor": người trong ghế chính là agent đó. Claude đưa bảng kẹp rồi về làm tiếp. Xong việc, advisor mang báo cáo sang bàn Claude rồi về ngủ.
- Agent của người dùng nằm ở `.claude/agents/advisor.md` trong thư mục người dùng, chạy Fable, chỉ đọc.
- Claude Code sẽ tắt advisor có sẵn ngày 5/1/2027. Phần còn lại không phụ thuộc vào nó.

### 4.3 Pane cạnh chat

- Mỗi session là một thẻ: ảnh Claude, tên, trạng thái, khâu đang làm, thanh tiến độ, việc của agent phụ và task ngầm.
- Thẻ làm bằng chữ và ô màu của app. Ảnh không đổi theo công việc, nên không có gì phải tải lại và không nháy.
- Pane giữ tối đa 6 session hoạt động gần nhất, bỏ session đã nghỉ quá 20 phút.
- Pane tự mở khi session bắt đầu. Nếu chính người dùng đóng pane, các session sau không tự mở nữa. `/office` mở lại pane, và mở luôn cửa sổ riêng.
- Nút "Mở văn phòng" mở cửa sổ riêng.

### 4.4 Luôn ở trên cùng, không viền và dính vào màn hình

- Trang không tự làm được các việc này. `window/frame.ps1` làm thay: nó mở cửa sổ Edge, ghim lên trên cùng, cắt bỏ thanh tiêu đề cùng viền, bỏ viền kéo giãn, và đặt trang khít vào mép màn hình (phần khung nằm ngoài mép, không thấy).
- Trang báo lựa chọn bằng các ký tự ẩn ở cuối tiêu đề cửa sổ. Chương trình đọc tiêu đề 4 đến 8 lần mỗi giây.
- Mở file cũng đi đường này. Trang chỉ gửi khóa của file; chương trình tìm khóa đó trong `office.js` nên không mở được file nào ngoài danh sách. Nó trả lời qua `opened.js`.
- Mở file không bao giờ chạy file. Code mở bằng trình soạn thảo, tài liệu mở bằng ứng dụng của nó, loại khác (như `.exe`, `.zip`) chỉ được chỉ ra trong thư mục.
- Vì không có viền, thanh dưới luôn có nút di chuyển và nút đóng.
- Đã có cửa sổ thì `/office` và nút "Mở văn phòng" đưa nó lên trước, không mở thêm.
- Edge vẽ lên một lớp riêng trong cửa sổ ("Intermediate D3D Window"). Có lúc lớp này nằm lệch ra ngoài, và cửa sổ trống trơn. `frame.ps1` xem ở mỗi nhịp và kéo nó về góc trên bên trái.
- Chương trình tự tắt 20 giây sau khi cửa sổ đóng.
- Chỉ chạy trên Windows với Edge. Nếu PowerShell không chạy được thì cửa sổ vẫn mở, nhưng có viền và không giữ chỗ trên màn hình.

### 4.5 Cửa sổ riêng lấy dữ liệu thế nào

- Session mở sớm nhất ghi trạng thái vào `.claude/agent-office/office.js`. Cửa sổ đọc lại tệp này mỗi giây.
- Session đó im lặng 30 giây thì session kế tiếp ghi thay.
- Tệp không có tin mới trong 60 giây: cửa sổ báo không có session nào đang mở.
- Sau lần bấm đầu tiên, mod luôn cập nhật tệp, kể cả khi cửa sổ đã đóng.

### 4.6 Ngôn ngữ

- Tiếng Việt (mặc định) và tiếng Anh. Đổi ở Tùy chọn, tab "Chung". Cửa sổ đổi ngay, còn pane và câu do session ghi ra đổi sau khoảng 5 đến 10 giây.
- Câu tiếng Việt nằm ngay tại chỗ dùng nó và cũng là khóa: `tr('Đang mở {name}…', { name })`. Bản tiếng Anh nằm trong `hooks/english.ts`. Câu nào chưa có bản tiếng Anh thì không qua được kiểm tra kiểu.
- `{name}` là chỗ điền giá trị. `{n|session|sessions}` chọn số ít hoặc số nhiều theo `n`.
- Bản ghi của session giữ chữ tiếng Việt. Chữ chỉ được dịch khi vẽ phòng, nên đổi ngôn ngữ có hiệu lực với cả phòng cũ.
- Chữ có sẵn trong `index.html` được dịch lúc trang tải (`reword` trong `window/dom.ts`). Chữ menu ở khay nằm trong `frame.ps1`.
- Tên session, tên khâu, tên file không bao giờ bị dịch. Câu nói của khách luôn là tiếng Anh.

### 4.7 Tự mở cùng Claude

- Tùy chọn "Tự mở cùng Claude", mặc định tắt. Mod chỉ chạy bên trong session, nên văn phòng mở khi session đầu tiên chạy, không phải ở trang trống lúc app vừa mở.
- Mỗi lần mở app chỉ tự mở một lần. Người dùng đóng văn phòng thì nó không tự mở lại, cho đến lần mở app sau.
- Cách biết "lần mở app": `frame.ps1 -Auto` tìm `claude.exe` trên cùng trong các tiến trình cha, lấy số tiến trình và giờ bắt đầu, rồi so với `~/.claude/agent-office/auto.txt`. Nhiều session cùng chạy thì lần lượt kiểm tra, nên chỉ có một cửa sổ.
- Bấm "Mở văn phòng" cũng ghi `auto.txt`, nên bật tùy chọn giữa chừng không làm cửa sổ vừa đóng hiện lại.
- Cửa sổ tự mở không lấy bàn phím khỏi cửa sổ đang dùng.

## 5. Dữ liệu lấy từ đâu

Mỗi session chạy một bản của mod. Bản đó chỉ ghi trạng thái của session mình vào kho chung của mod trên máy.
Pane nào đang mở thì đọc cả kho mỗi giây và vẽ mọi phòng.

| Cần biết | Nguồn |
|---|---|
| Session có mở trong app desktop không | `$.session.surfaces()` có `desktop`, hỏi lại mỗi giây. Lúc `session.start` chưa biết. |
| Claude đang làm hay đã xong lượt | `turn.start` và `turn.complete` không có `agentId` |
| Có đang chờ người dùng không | `session.state` là `waiting`, trừ lý do `dialog open` |
| Agent phụ bắt đầu, loại, mô tả | `agent.spawn`. Mã agent nằm trong kết quả, không nằm trong đầu vào. |
| Agent phụ chạy, đợi hay kết thúc | `$.agent.list()`, đọc lại sau mỗi `turn.complete` có `agentId` |
| Ai giao việc cho ai | `agent.spawn`: `parentAgentId` là bên giao, không có thì là Claude |
| Ai nộp báo cáo cho ai | Agent chuyển sang kết thúc trong `$.agent.list()`, `parentId` là bên nhận. Agent bị dừng (`killed`) thì không có báo cáo |
| Ai nhắn cho ai | `session.send` với `isDelivered`. Tên người nhận được tra trong `$.agent.list()` |
| Advisor chạy model nào | Cài đặt `advisorModel`, đọc lại mỗi 5 giây. Chỉ dùng để ghi tên khi rê chuột |
| Đang hỏi advisor hay không | Khối `server_tool_use` tên `advisor` và khối `advisor_tool_result` trong `session.append`. Chưa thử với một lần hỏi thật |
| Ai đang dùng công cụ gì | Dòng gọi công cụ và dòng kết quả trong `session.append`; `agentId` cho biết là agent nào |
| Task ngầm bắt đầu | `tool.call` của Bash, PowerShell và Monitor: kết quả có mã task |
| Task ngầm kết thúc | Thông báo `task-notification` trong `session.append` |
| Task ngầm còn sót | Danh sách `background_tasks` mỗi khi Claude xong lượt |
| Context của Claude và agent phụ | `$.session.usage()`, và số token trong `$.agent.list()` |
| Các khâu công việc | Lời gọi `update_plan` của app |
| Lượt dừng vì cần người dùng | Lời gọi `wrap_up` của app có `blocked: true`. Chỉ lưu có hay không, không lưu câu hỏi |
| Tên session | Trường `name` trong `.claude/sessions/<pid>.json`, tìm theo mã session; nếu không có thì dùng tên thư mục làm việc |

**Các bẫy đã biết**

- Chỉ cần nghe `tool.call` của công cụ web hoặc MCP là đã làm chúng chậm đi. Vì vậy mod chỉ nghe ba công cụ chạy lệnh.
- `turn.complete` của agent phụ không có nghĩa là agent đã xong. Agent có thể đang đợi, hoặc được gọi dậy với cùng mã. Vì vậy phải xem trạng thái trong `$.agent.list()`.
- `session.state` vẫn là `busy` khi chỉ còn agent phụ chạy. Không dùng nó để biết Claude đang làm hay không.
- Có task ngầm kết thúc mà không gửi thông báo. Đối chiếu với `background_tasks` để máy không nháy mãi.
- Một thông báo có thể đến hai lần. Nhận diện theo mã task.
- Sau `/clear`, mã session đổi mà không có `session.start`. Tín hiệu định kỳ phải tự đăng ký lại phòng.
- Người dùng bấm Esc cũng là hết lượt. Việc nén hội thoại không phải là agent đang làm việc.
- Agent có mã lạ, không nằm trong `$.agent.list()`, thì bỏ qua.

**Quy tắc**

- **Không cản việc của Claude:** hook luôn chuyển sự kiện đi tiếp nguyên vẹn. Lỗi khi ghi trạng thái được bỏ qua, lần sau ghi lại.
- **Chuyển việc:** chỉ lưu mã hai bên và loại giấy, không lưu nội dung. Giữ 30 giây, nên cửa sổ bị ẩn lâu không diễn lại chuyện cũ. Cùng một cặp trong 5 giây chỉ tính một lần, vì nhắn cho agent đang nghỉ cũng đánh thức nó.
- **Riêng tư:** chỉ lưu đường dẫn của file giao cho người dùng, tên file đang làm, tên công cụ và mô tả ngắn. Không lưu nguyên văn lệnh, vì lệnh có thể chứa mật khẩu. Lệnh không có mô tả thì chỉ lưu từ đầu tiên.
- **Ghi vừa phải:** ghi khi trạng thái đổi, nhiều nhất mỗi giây một lần. Khi không đổi, gửi tín hiệu mỗi 20 giây.
- **Dọn dẹp:** dữ liệu của một session bị xóa khi phòng của nó hết hạn giữ, lúc có pane đọc kho.

## 6. Vẽ và chuyển động

- Cửa sổ riêng giữ một khung vẽ (canvas) và vẽ lại 30 lần mỗi giây. Dữ liệu mới chỉ đổi đích đến của nhân vật, không thay cả hình.
- Chỉ đổi kích thước canvas khi cửa sổ thật sự đổi cỡ, vì mỗi lần đổi là xóa trắng khung.
- Người dùng bật giảm chuyển động thì mọi thứ vào chỗ ngay, không đi lại, và không có cảnh đưa giấy.
- Mỗi nhân vật có một chỗ của mình (`home`). `direct` cho lượt đưa giấy bắt đầu khi cả hai bên đang rảnh, rồi mới cho ai về chỗ nấy.

### 6.1 Chi phí

- Chi phí của cửa sổ tỉ lệ với số khung hình mỗi giây, gần như không phụ thuộc vào mã của trang (khoảng 3% một nhân). Vì vậy văn phòng tự chạy ở 20 khung/giây, và 30 khung/giây khi người dùng kéo, ném, cuộn hoặc dùng laser. Tùy chọn "Chuyển động" đổi hai số này (`paceOf` trong `window/options.ts`).
- Trang chỉ xin khung hình khi sắp tới lượt. Nếu xin ở mỗi nhịp của màn hình thì trình duyệt làm việc 60 lần mỗi giây dù không vẽ gì.
- Những thứ đứng yên và không ai đi ra sau được (sàn, tường, vách, thảm, bóng của đồ vật, ba phòng) nằm trong một lớp riêng (`newLayer` trong `window/stage.ts`), và chỉ vẽ lại khi khóa của lớp đổi. Thêm thứ gì vào lớp này thì thêm vào khóa trong `paint()` của `window/page.ts`.
- Mỗi session chỉ đọc bản ghi của các session khác mỗi 5 giây. Chỉ session đang ghi `office.js`, hoặc pane đang hiện trên màn hình, mới đọc mỗi giây.
- Trợ lý (`window/frame.ps1`) xem cửa sổ 4 lần mỗi giây, và 8 lần khi người dùng bấm chuột hoặc cửa sổ đang về chỗ.
- Đã thử và không có ích: đổi canvas nhỏ thành `ImageBitmap`, gộp mọi hình vào một tấm lớn, canvas vẽ bằng CPU, canvas không trong suốt.

## 7. Mã nguồn

| Tệp | Trách nhiệm |
|---|---|
| `hooks/describe.ts`, `hooks/record.ts` | Sự kiện thành bản ghi của session |
| `hooks/rooms.ts` | Bản ghi thành khu: `officeOf` cho pane, `floorOf` cho cửa sổ |
| `hooks/register.tsx` | Nối với app, kho chung và pane |
| `hooks/codex.ts` | Nhật ký của Codex thành bản ghi như của Claude |
| `hooks/people/` | Hình nhân vật. `roll.ts` gieo hai lượt: lượt sau thay loài, áo hoặc mũ của khoảng một phần ba, còn lại giữ nguyên |
| `window/world.ts` | Kích thước khu, lối đi, nhân vật đi lại và khiêng đồ, các hàng nới và dồn |
| `window/paint.ts`, `window/room.ts`, `window/kits.ts` | Vẽ lên canvas, hình của sảnh, và tám bộ trang trí đầu |
| `window/kitparts.ts`, `window/kitsafar.ts`, `window/kitsplay.ts` | Hình khối chung của các bộ trang trí, và tám bộ sau |
| `window/signs.ts` | Hình bong bóng, và những thứ agent mang cho nhau |
| `window/memory.ts` | Những gì cửa sổ nhớ giữa hai lần mở |
| `window/page.ts` | Camera, kéo, thanh điều hướng, tìm, các nút của cửa sổ |
| `window/cards.ts` | Bảng tên và danh sách file của mỗi khu |
| `window/sessions.ts` | Danh sách session mở từ thanh dưới |
| `window/tips.ts` | Tooltip: thẻ pixel tối, viền theo màu trạng thái, các khâu là ô màu, số phần trăm là thanh. Nội dung lấy từ các hàm `tipOf…` trong `words.ts`. Không dùng thuộc tính `title` của trình duyệt |
| `window/options.ts`, `window/chooser.ts`, `window/tabs.ts` | Danh sách tùy chọn (dữ liệu), cách vẽ thành từng dòng, và các tab |
| `window/places.ts`, `window/placer.ts` | Chỗ của cửa sổ, mức phóng và mã gửi cho trợ lý (dữ liệu), rồi bảng chọn bằng hình |
| `window/wardrobe.ts` | Bảng chọn nhân vật và bộ trang trí của một session, mở bằng chuột phải vào phòng |
| `window/scene.ts` | Giờ và mùa lúc này, theo đồng hồ máy hoặc theo tùy chọn |
| `window/sky.ts` | Cửa sổ theo bốn buổi, có tuyết vào Noel, trăng lớn vào Trung thu và Halloween, và đồng hồ chỉ giờ thật |
| `window/season.ts`, `window/feasts.ts` | Trang trí Noel (10/12 đến 2/1), Tết (20 tháng Chạp đến mùng 7), Halloween (25/10 đến 1/11), Trung thu (mùng 8 đến 16 tháng 8 âm), Valentine (10 đến 14/2, nhường Tết), và mũ của khách |
| `hooks/settings.ts` | Đọc `settings.json`: thời gian giữ phòng, ngôn ngữ, tự mở, nhân vật và bộ trang trí của từng session |
| `hooks/tongue.ts`, `hooks/english.ts` | Hàm dịch `tr`, và bản tiếng Anh của mọi câu |
| `window/dom.ts` | Các hàm nhỏ để tạo, ghi và dịch thẻ HTML |
| `window/solids.ts` | Đồ vật chắn đường, các ghế ngồi được, và hàm tìm đường vòng (`around`). Khi dời hay thêm đồ trong `paint.ts` thì sửa cả ở đây |
| `window/props.ts` | Đồ vật bấm được: rung nhẹ 0,4 giây. Cây thì rụng lá, lá nằm lại 5 giây rồi biến mất. Màu lá của mỗi bộ trang trí nằm trong `kits.ts` (`leaves`) |
| `window/suite.ts`, `window/suiteart.ts` | Ba phòng ở đầu văn phòng |
| `window/director.ts`, `window/badge.ts` | Tên và nhân vật của giám đốc (dữ liệu), và bảng để chọn |
| `window/acts.ts` | Các trò của khách: ai làm gì ở giây nào. Chỉ có dữ liệu, không vẽ |
| `window/uses.ts` | Món đồ nào dùng được, đứng ở đâu, và thấy gì |
| `window/cat.ts` | Mèo: đi dạo, đuổi mồi, ngủ |
| `window/events.ts` | Chín chuyện bất ngờ, từ lúc bắt đầu đến lúc dọn dẹp |
| `window/parade.ts`, `window/paintparade.ts`, `window/paintfire.ts` | Hình và cách vẽ của múa lân, đoàn cánh cụt và pháo hoa |
| `window/park.ts`, `window/parkart.ts`, `window/parkwares.ts`, `window/rides.ts` | Công viên: dữ liệu hai khu, hình bãi cỏ và cây cối, hình 10 món, và cách vẽ ba món có người ngồi |
| `window/shop.ts`, `window/nook.ts` | Xu, giá và sổ khách (dữ liệu), rồi hai trang vẽ ra chúng |
| `window/fair.ts`, `window/fairart.ts`, `window/paintfair.ts` | Hội chợ: cái gì đứng ở đâu (dữ liệu), hình của nó, và cách vẽ theo thứ tự trước sau |
| `window/wares.ts`, `window/fx.ts` | Hình 13 món đồ đầu, và hình bong bóng, đám bụi, pizza, chuột, UFO, xu |
| `hooks/people/rare.ts` | 23 khách hiếm, sếp và shipper |
| `window/words.ts` | Câu trạng thái, thời gian đã qua và chữ khi rê chuột vào bảng |
| `window/frame.ps1` | Mở cửa sổ, ghim lên trên, bỏ viền, mở file. Chỉ dùng ký tự ASCII |
| `window/codexlog.cs` | Đọc nhật ký của app Codex. Chỉ dùng ký tự ASCII |
| `open-office.cmd` | Mở văn phòng khi không có Claude |

- Khi sửa gì trong `window`, hoặc `art.ts`, `rooms.ts`: tăng số `LOOK` trong `rooms.ts`, rồi tạo lại `page.js` bằng `bun build window/page.ts --outfile window/page.js --format=iife --target=browser`.
- `LOOK` cao hơn làm cửa sổ đang mở tự tải lại, và pane bỏ dữ liệu của bản cũ.
- App tự tắt tiến trình của session để lâu (khoảng 10 phút trở lên), dù người dùng chưa xong việc. Vì vậy phòng không phụ thuộc vào tiến trình:
  - Session đã làm việc giữ phòng một thời gian sau lần hoạt động cuối: 24 giờ khi đã xong, 72 giờ khi còn việc (khâu chưa xong, đang chờ người dùng, bị lỗi hoặc bị ngắt giữa chừng). Người dùng đổi hai mức này trong Tùy chọn, từ 1 giờ đến 7 ngày. Bản ghi chỉ bị xóa hẳn sau 7 ngày, nên tăng mức lên thì phòng cũ hiện lại. Hạn này tính cả khi session vẫn mở.
  - Session mới, chưa chạy lượt nào thì có phòng khi còn mở, và mất phòng ngay khi tắt.
  - Session cũ chỉ được mở lên xem (`$.session.turns()` lớn hơn 0, `isReopened`) thì không có phòng, cho đến khi có lượt mới.
  - Phòng của session đã tắt có `isAway`: không còn agent hay việc nền. Session chạy lại thì phòng hoạt động lại, giữ nguyên chỗ và danh sách file.
  - Mỗi dòng trong danh sách session có nút × để tạm ẩn phòng. Session đang ẩn nằm ở nhóm "Đang ẩn" cuối danh sách, có nút "Hiện". Phòng cũng tự hiện lại khi session có lượt mới (`turnAt`).
  - `session.end` không xóa bản ghi. Lý do `unload` chỉ có nghĩa là mod nạp bản mới.
- `$.session.surfaces()` trống khi không ai đang xem session đó. Vì vậy sau khi nạp lại, mod nhận ra session của app bằng bản ghi đã có trong kho chung.
- Mỗi session chỉ lên bản mới khi lượt tiếp theo của nó kết thúc, nên có lúc các session chạy khác bản nhau. Vì vậy:
  - Bản ghi của session có số `look`. Session có bản mới nhất ghi `office.js`; nếu bằng nhau thì session mở sớm nhất ghi.
  - Cửa sổ vẫn vẽ dữ liệu của bản cũ, từ `OLDEST` trong `window/report.ts` trở lên, khi không có session bản mới nào đang ghi. Khi đổi cấu trúc dữ liệu mà bản cũ không vẽ được nữa, tăng `OLDEST`.

## 8. Cài đặt và cách kiểm tra

Cách cài nằm trong `README.md`: người dùng Claude cài plugin, người chỉ dùng Codex tải repo về và chạy `open-office.cmd`.

- Mỗi quy tắc ở mục 4 và mỗi bẫy ở mục 5 có bài thử tự động trong `tests/`.
- Cảnh vẽ được kiểm tra bằng ảnh chụp: 1 phòng, 6 phòng, phòng đông, phòng tắt đèn, và các tư thế.

## 9. Giới hạn đã biết

- Nếu Edge tự thu nhỏ cửa sổ mới, chương trình phải bật nó lên và lúc đó cửa sổ lấy bàn phím một lần.
- Máy ngủ giữa một lượt thì thời gian ngủ được tính là thời gian làm việc của lượt đó.
- Session mở trước khi cài mod sẽ không có phòng cho đến khi được mở lại.
- Tệp tên session là tệp nội bộ của Claude Code. Nếu định dạng đổi, phòng dùng tên thư mục.
- Máy ngủ hơn 1 phút: các phòng khác biến mất rồi hiện lại trong 2 giây.
- Máy vừa thức dậy: phòng đang làm việc có thể báo "Bị lỗi" trong một, hai giây, đến khi session ghi lại bản ghi.
- Tin nhắn giữa hai session khác nhau không có cảnh chạy. Agent của workflow không có nhân vật nên cũng không có.
- Session không dùng `update_plan` thì pane ghi "chưa có kế hoạch".
- Nhật ký của Codex là tệp nội bộ của Codex. Nếu định dạng đổi, dòng nào không hiểu thì bỏ qua.
- Nhật ký Codex không ghi lúc app chờ bạn duyệt. Phòng chỉ đoán: lệnh xin thêm quyền mà 20 giây chưa có kết quả thì gọi bạn. Chưa thử với một lần chờ duyệt thật.

## 10. Ý tưởng học từ công cụ khác

- **Pixel Agents:** thanh context, thú cưng, nhân vật dễ nhận ra, âm báo, tin nhắn giữa các agent. Hai bẫy về phím Esc và việc nén hội thoại cũng lấy từ lỗi họ đã sửa.
- **Pixel Agent Desk:** lịch hoạt động theo ngày.
- Chỉ học ý tưởng. Không dùng hình hay mã của họ. Bộ hình của Pixel Agent Desk có giấy phép cấm phân phối lại và cấm sửa. Nguồn gốc đồ nội thất của Pixel Agents chưa được làm rõ.

## 11. Để người làm tự quyết

Tên hàm, cấu trúc dữ liệu bên trong, màu từng nhân vật, đồ trang trí thêm, và cách sắp 5–6 phòng trên lưới.

## 12. Phòng Codex

- Phòng cho session của **app Codex** (OpenAI) trên máy.
- `window/codexlog.cs` chạy trong chương trình trợ giúp. Mỗi giây nó đọc phần mới của `~/.codex/sessions/**/rollout-*.jsonl` và ghi `codex.js` cạnh `office.js`.
- Chữ của câu nhắn, câu trả lời và câu lệnh không ra khỏi bộ đọc. Chỉ có loại việc, giờ, tên công cụ, tên tệp, các khâu của kế hoạch và tên session.
- `hooks/codex.ts` đổi các sự kiện đó thành bản ghi như của Claude. Vì vậy phòng, đèn, bảng việc và thời gian giữ phòng theo cùng một luật.
- Agent phụ của Codex ngồi trong phòng của session mẹ. Agent chỉ để duyệt lệnh cho Codex thì bỏ qua.
- Kế hoạch của lượt trước không dính sang lượt sau.
- Tệp trong chồng file: tệp mà câu trả lời cuối có liên kết tới, và đã đổi từ khi session bắt đầu.
- Bấm mở session thì chương trình mở `codex://threads/<id>`, chỉ với id mà bộ đọc đã thấy.
- Bảng trên tường có thêm trang hạn mức của Codex. Khi có số liệu của cả hai, mỗi trang có biển nhỏ ghi tên app.
- Âm báo và dấu trên biểu tượng tính cả phòng Codex.
- Tùy chọn "Phòng Codex" ở tab Chung tắt hết phần này.
- Không có Claude: chạy `open-office.cmd`. Khi đó dữ liệu cũng nằm ở `~/.claude/agent-office`.
- Pane cạnh chat chỉ có phòng của Claude.

## 13. Context, lịch và bản mới

- **Sắp hết context:** khi còn từ mức đã chọn trở xuống (mặc định 15 %, làm tròn theo bậc 5 %), biển tên có nhãn cam và danh sách ghi số còn lại. Cửa sổ nhắc một lần. Nó chỉ nhắc lại sau khi context đã tăng lên ít nhất 10 điểm trên mức đó.
- Phòng đã thấp sẵn lúc mở cửa sổ thì chỉ có nhãn, không nhắc.
- **Lịch** (`window/days.ts`, `window/calendar.ts`) treo nhỏ trên tường, cạnh bảng hạn mức, 16 tuần. Bấm vào thì hiện lịch lớn 17 tuần. Mỗi lượt xong tính một lần, vào ngày nó kết thúc. Session giữ các lượt của 7 ngày, cửa sổ tự đếm tiếp và lưu trong `localStorage` (`agent-office-days`), nhiều nhất 400 ngày.
- Màu của một ngày so với ngày làm lâu nhất trong 17 tuần đang hiện. Ngày có việc thì không bao giờ trông như ngày trống.
- **Bản mới** (`window/news.ts`): chỉ hỏi khi tùy chọn bật, cách nhau 12 giờ, hoặc 1 giờ nếu lần trước không có mạng. Chỉ nhận số phiên bản dạng `1.4.0`. Số của bản đang chạy lấy từ `plugin.json`.
- **Thông báo Windows** (`window/frame.ps1`, tùy chọn `notify`): app Claude đã tự báo một lần khi session bắt đầu chờ, nên mức mặc định `1` chỉ nhắc khi session đã chờ 15 phút, mỗi lần chờ nhắc một lần. Mức `2` báo cả lúc bắt đầu chờ. Mức `0` là tắt. Bấm vào thông báo thì mở session đó. Khi đổi tùy chọn, một thông báo mẫu hiện ra. Thông báo có tiếng riêng, nên lúc đó âm báo của văn phòng không kêu. Windows ghi tên nguồn là "Windows PowerShell".
- **Chương trình trợ giúp bị tắt ngang** (ví dụ app Claude tự cập nhật): nó ghi `codex.js` ít nhất 20 giây một lần, và xóa tệp này khi cửa sổ đóng. Tệp còn đó mà cũ hơn 90 giây thì session đang ghi `office.js` gọi `frame.ps1 -Again` để bật lại, cách nhau ít nhất 5 phút.
