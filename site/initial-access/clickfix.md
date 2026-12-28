# 4. ClickFix

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu ClickFix — kỹ thuật social engineering dụ *chính nạn nhân tự dán và chạy lệnh* — vì sao nó né được nhiều lớp phòng thủ, và cách chặn.

</div>

## Hiểu: cơ chế

**ClickFix** là kỹ thuật initial access nổi lên gần đây, thay cho macro (vốn đã bị siết). Ý tưởng rất "con người": thay vì gài payload vào file, kẻ tấn công **dụ nạn nhân tự tay chạy lệnh**.

Kịch bản điển hình:

```
1. Nạn nhân vào trang web (qua phishing/quảng cáo độc) hiện thông báo giả:
   "Lỗi hiển thị. Để sửa, làm theo 3 bước:"
2. Hướng dẫn: nhấn Win+R → Ctrl+V → Enter
   (trang đã tự copy sẵn một lệnh PowerShell độc vào clipboard)
3. Nạn nhân dán vào hộp Run và Enter → lệnh tải & chạy payload → shell
```

Biến thể **FileFix**: dụ nạn nhân dán đường dẫn vào thanh địa chỉ của File Explorer (thực chất là một lệnh).

## Hiểu: vì sao ClickFix né được nhiều lớp

- **Không có file đính kèm độc** → gateway email/quét file không có gì để chặn.
- **Không có macro** → chính sách chặn macro vô tác dụng.
- **Chính nạn nhân chạy lệnh** → trông như hành động người dùng hợp lệ, qua mặt nhiều kiểm soát "chặn tự động thực thi".
- Khai thác lòng tin + sự bối rối ("làm theo để sửa lỗi").

Đây là lý do ClickFix bùng lên: khi macro bị chặn, kẻ tấn công chuyển gánh nặng "thực thi" sang chính nạn nhân.

## Ví dụ: vì sao nó qua mặt phòng thủ kỹ thuật

Hãy để ý: toàn bộ chuỗi *không có file độc nào đi qua mạng*. Lệnh PowerShell nằm trong clipboard do trang web đặt; nạn nhân tự dán vào Run. Với hệ thống, đây là "người dùng mở Run và chạy một lệnh" — hợp lệ về hình thức. Chỉ có **nội dung lệnh** (tải từ URL lạ, mã hóa base64) và **parent-child** (`explorer.exe`→`powershell.exe` với dòng lệnh đáng ngờ) mới tố cáo. Phòng thủ do đó dựa nhiều vào *đào tạo nhận thức* + command-line logging, hơn là bộ lọc file.

## Dấu vết & phát hiện (cho blue team)

- **Command-line logging** (Event 4688 / Sysmon 1): bắt `powershell.exe` với lệnh tải từ URL lạ, base64, `iwr`/`DownloadString`, chạy từ `explorer.exe`.
- **Đào tạo**: dạy nhân viên rằng *không trang web hợp lệ nào* bảo bạn mở Win+R và dán lệnh để "sửa lỗi". Đây là lá chắn chính.
- **Chặn/giám sát** thực thi script từ hộp Run; hạn chế PowerShell cho người dùng không cần (Constrained Language Mode, AppLocker/WDAC).
- **ASR** chặn các mẫu thực thi đáng ngờ.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Điểm cốt lõi của ClickFix là gì?</p>
<ul class="mcq-opts">
<li>Khai thác lỗ hổng trình duyệt</li>
<li data-correct="true">Dụ chính nạn nhân tự dán và chạy một lệnh độc (vd qua Win+R)</li>
<li>Gài macro vào file Word</li>
<li>Bẻ khóa mật khẩu</li>
</ul>
<div class="mcq-exp">

Trang web đặt sẵn lệnh vào clipboard và hướng dẫn nạn nhân dán vào Run — chuyển gánh nặng "thực thi" sang người dùng.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao ClickFix né được chính sách chặn macro và quét file?</p>
<ul class="mcq-opts">
<li>Vì nó mã hóa file</li>
<li data-correct="true">Vì không có file đính kèm hay macro nào — chỉ là lệnh người dùng tự chạy</li>
<li>Vì nó dùng 0-day</li>
<li>Vì nó chạy ở kernel</li>
</ul>
<div class="mcq-exp">

Không file, không macro → các bộ lọc đó không có gì để bắt. Chỉ nội dung lệnh + parent-child tố cáo.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Lá chắn chính chống ClickFix là gì?</p>
<ul class="mcq-opts">
<li>Antivirus mạnh hơn</li>
<li>Firewall chặt hơn</li>
<li data-correct="true">Đào tạo nhận thức + command-line logging (không trang web nào bảo bạn dán lệnh vào Run để "sửa lỗi")</li>
<li>Mã hóa ổ đĩa</li>
</ul>
<div class="mcq-exp">

Vì tấn công nhắm vào hành vi người dùng, phòng thủ chính là đào tạo, cộng giám sát command-line và hạn chế PowerShell/Run.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/initial-access/phong-thu)
