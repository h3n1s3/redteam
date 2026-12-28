# 3. Office macro

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu tại sao macro Office từng là vũ khí số một, Microsoft đã siết thế nào (chặn macro từ internet), và kẻ tấn công xoay sang đâu.

</div>

## Hiểu: macro là gì và vì sao nguy hiểm

Tài liệu Office (Word/Excel) có thể chứa **macro VBA** — mã chạy khi mở tài liệu. Ban đầu dành cho tự động hoá công việc, nhưng macro có thể chạy lệnh hệ thống, tải payload... Trong nhiều năm, "tài liệu đính kèm có macro" là đường initial access phổ biến nhất: dụ nạn nhân mở file + bấm **"Enable Content"**.

```
Email → file .docm/.xlsm → nạn nhân mở → "Enable Content" → macro chạy → tải/chạy payload
```

## Hiểu: bước ngoặt — Microsoft chặn macro từ internet

Đây là thay đổi quan trọng cần nắm: từ 2022, Microsoft **chặn mặc định macro VBA trong file tải từ internet** (có Mark of the Web). Người dùng không còn thấy nút "Enable Content" dễ dãi — thay vào đó là một thanh cảnh báo đỏ chặn hẳn, phải thao tác thủ công mới mở được.

Hệ quả: macro cổ điển *giảm hiệu quả rõ rệt*. Kẻ tấn công xoay sang:

- **Bọc file trong container** (`.iso`, `.zip` có mật khẩu) để né MOTW → macro chạy lại được (xem [HTML smuggling](/initial-access/html-smuggling)).
- **Chuyển định dạng**: lạm dụng `.lnk`, `.hta`, `.vbs`, hoặc các loại file khác thay macro.
- **Bỏ hẳn macro** → chuyển sang [ClickFix](/initial-access/clickfix) (dụ người dùng tự chạy lệnh).

## Ví dụ: vì sao "macro" không còn là mặc định

Một đề nghị pentest năm nay gửi file `.docm` tải từ email thường sẽ *bị Office chặn macro* — nạn nhân không mở được dù muốn. Để macro chạy, kẻ tấn công phải né MOTW (bọc trong `.iso`/`.zip` mật khẩu) hoặc dụ người dùng gỡ chặn thủ công (khó hơn nhiều). Đây là lý do initial access hiện đại đã dịch khỏi macro sang HTML smuggling + ClickFix. Khi đánh giá, hãy kiểm tra tổ chức *đã bật* chính sách chặn macro chưa — nếu chưa, macro vẫn ăn.

## Các biến thể cũ (để nhận diện)

- **XLM (Excel 4.0 macro)**: macro kiểu cũ, từng né nhiều AV; nay bị siết.
- **Template injection**: tài liệu tải một template từ xa chứa macro.
- **DDE**: lạm dụng tính năng trao đổi dữ liệu để chạy lệnh (đã bị vá/siết).

## Dấu vết & phát hiện (cho blue team)

- **Chặn macro từ internet** (đã là mặc định) — đảm bảo chính sách này *bật*, không để ngoại lệ rộng.
- **ASR rules**: chặn Office spawn tiến trình con, chặn Office tạo nội dung thực thi, chặn macro gọi Win32 API.
- **Parent-child**: `winword.exe`/`excel.exe` → `powershell.exe`/`cmd.exe` là cờ đỏ (Sysmon Event 1).
- **Chặn/giám sát** loại file nguy hiểm (`.iso`, `.lnk`, `.hta`) ở gateway.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Thay đổi lớn nào làm giảm hiệu quả của macro Office cổ điển?</p>
<ul class="mcq-opts">
<li>Office bị xóa macro hoàn toàn</li>
<li data-correct="true">Microsoft chặn mặc định macro trong file tải từ internet (có Mark of the Web)</li>
<li>VBA bị khai tử</li>
<li>Macro cần quyền admin</li>
</ul>
<div class="mcq-exp">

Từ 2022, file có MOTW bị chặn macro bằng thanh cảnh báo đỏ (không còn "Enable Content" dễ dãi) → kẻ tấn công phải né MOTW hoặc đổi kỹ thuật.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Để macro chạy lại được, kẻ tấn công thường làm gì?</p>
<ul class="mcq-opts">
<li>Gửi file lớn hơn</li>
<li data-correct="true">Bọc file trong container (.iso/.zip mật khẩu) để né Mark of the Web</li>
<li>Đổi sang định dạng PDF</li>
<li>Tắt Office của nạn nhân</li>
</ul>
<div class="mcq-exp">

Container né MOTW nên Office không coi file là "từ internet" → không chặn macro. Hoặc chuyển hẳn sang ClickFix.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Dấu hiệu mạnh của macro độc trong log?</p>
<ul class="mcq-opts">
<li>Office dùng nhiều RAM</li>
<li data-correct="true"><code>winword.exe</code>/<code>excel.exe</code> sinh tiến trình con như <code>powershell.exe</code></li>
<li>File .docx mở chậm</li>
<li>Màn hình nhấp nháy</li>
</ul>
<div class="mcq-exp">

Office sinh shell là mẫu parent-child bất thường kinh điển; ASR rules chặn thẳng và Sysmon Event 1 ghi lại.

</div>
</div>

→ Tiếp theo: [4. ClickFix](/initial-access/clickfix)
