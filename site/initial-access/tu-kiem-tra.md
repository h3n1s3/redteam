# Tự kiểm tra — Truy cập ban đầu

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Nhớ: chủ đề này nhắm vào con người, chỉ thực hành khi được ủy quyền.

</div>

## Phần 1 — Khái niệm

<div class="quiz">

<details>
<summary>1. Ba bài toán kẻ tấn công phải giải để có chỗ đứng ban đầu là gì?</summary>

<div class="dap-an">

(1) **Tiếp cận** nạn nhân, (2) **vượt rào** perimeter, (3) **khiến thực thi** (chạy payload hoặc trao credential). Mỗi kỹ thuật giải một hoặc vài bài toán này. Xem [tổng quan](/initial-access/).

</div>
</details>

<details>
<summary>2. Vì sao "có MFA" chưa chắc an toàn trước phishing?</summary>

<div class="dap-an">

MFA kiểu OTP/push vẫn bị AiTM (Evilginx bắt session cookie sau MFA) hoặc MFA fatigue. Chỉ **FIDO2/passkey** (gắn vào origin thật) mới chặn AiTM. Khuyến nghị phải nói rõ *loại* MFA. Xem [phishing](/initial-access/phishing).

</div>
</details>

</div>

## Phần 2 — Tình huống

<div class="quiz">

<details>
<summary>3. Gateway email chặn mọi .exe/.js. Kẻ tấn công vẫn đưa payload tới nạn nhân bằng cách nào?</summary>

<div class="dap-an">

HTML smuggling: gửi trang HTML + base64 "vô hại"; JS dựng lại file độc *phía client* nên không file nào đi qua mạng. Thường bọc trong `.iso` để né Mark of the Web. Xem [HTML smuggling](/initial-access/html-smuggling).

</div>
</details>

<details>
<summary>4. Tổ chức đã bật chặn macro từ internet. Kẻ tấn công xoay sang đâu?</summary>

<div class="dap-an">

Bọc file trong container (.iso/.zip mật khẩu) để né MOTW cho macro chạy lại, hoặc bỏ hẳn macro chuyển sang **ClickFix** (dụ nạn nhân tự dán lệnh vào Run). Xem [office macro](/initial-access/office-macro) và [ClickFix](/initial-access/clickfix).

</div>
</details>

<details>
<summary>5. Vì sao ClickFix né được cả chặn-macro lẫn quét-file?</summary>

<div class="dap-an">

Vì không có file đính kèm hay macro — chính nạn nhân dán và chạy lệnh (vd Win+R). Với hệ thống trông như hành động người dùng hợp lệ; chỉ nội dung lệnh + parent-child (`explorer`→`powershell`) tố cáo. Xem [ClickFix](/initial-access/clickfix).

</div>
</details>

</div>

## Phần 3 — Phòng thủ

<div class="quiz">

<details>
<summary>6. Một hiểu lầm phổ biến về MFA mà báo cáo nên đính chính là gì?</summary>

<div class="dap-an">

Rằng "bật MFA là an toàn tuyệt đối". Thực tế OTP/push vẫn bị AiTM/fatigue; chỉ FIDO2/passkey chống phishing. Báo cáo nên khuyến nghị *loại* MFA cụ thể. Xem [phòng thủ](/initial-access/phong-thu).

</div>
</details>

<details>
<summary>7. Lá chắn quan trọng nhất cho cả giai đoạn truy cập ban đầu là gì?</summary>

<div class="dap-an">

**Con người** — đào tạo nhận thức + mô phỏng phishing + nút báo cáo. Vì tấn công nhắm vào con người, không bản vá kỹ thuật nào thay thế được. Kết hợp với phòng thủ nhiều lớp (perimeter, danh tính, endpoint).

</div>
</details>

</div>

## Thử thách tổng hợp

Trong một engagement *được ủy quyền* (hoặc lab của riêng bạn):

1. Lập một chiến dịch mô phỏng phishing nội bộ bằng GoPhish (có phép), đo tỉ lệ bấm/báo cáo.
2. Với mỗi kỹ thuật (HTML smuggling, macro, ClickFix), viết: *né được lớp phòng thủ nào, và lớp nào chặn được nó.*
3. Viết khuyến nghị theo 4 lớp (perimeter, danh tính, endpoint, con người).

Giai đoạn này nối thẳng vào gốc **RCE** của [cây kỹ năng](/): khi đã có chỗ đứng, sang [leo quyền](/windows-privesc/) → [pivot](/pivoting/) → [AD](/active-directory/). Và đừng quên [duy trì quyền truy cập](/persistence/).

→ Xem [Persistence](/persistence/) · [Lộ trình](/lo-trinh)
