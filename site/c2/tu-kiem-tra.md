# Tự kiểm tra — Command & Control

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Chỉ triển khai C2 trong lab/engagement được ủy quyền.

</div>

## Phần 1 — Khái niệm

<div class="quiz">

<details>
<summary>1. Kể các thành phần của một hệ C2 và vai trò mỗi cái.</summary>

<div class="dap-an">

**Implant/beacon** (chạy trên máy nạn nhân, gọi về), **listener** (lắng nghe implant), **team server** (lưu session, hàng đợi lệnh), **redirector** (che địa chỉ thật của team server). Xem [kiến trúc](/c2/kien-truc).

</div>
</details>

<details>
<summary>2. "Beaconing" là gì, và vì sao nó vừa hữu ích cho red vừa là điểm yếu?</summary>

<div class="dap-an">

Implant chủ động gọi về C2 theo chu kỳ (sleep ± jitter). Hữu ích: vượt firewall chỉ-cho-ra. Điểm yếu: nhịp gọi về đều đặn là tín hiệu blue team săn (phân tích beaconing). Xem [kiến trúc](/c2/kien-truc).

</div>
</details>

</div>

## Phần 2 — Tình huống

<div class="quiz">

<details>
<summary>3. Mạng mục tiêu chặn HTTP trực tiếp, chỉ cho DNS ra. Kênh C2 nào, và đánh đổi?</summary>

<div class="dap-an">

DNS tunneling — vượt được vì DNS gần như luôn được phép. Đánh đổi: chậm, băng thông thấp, và để lại dấu rất nhiều truy vấn subdomain ngẫu nhiên. Xem [kênh liên lạc](/c2/kenh-lien-lac).

</div>
</details>

<details>
<summary>4. Một đồng nghiệp nói "tải Cobalt Strike về cài mặc định là tàng hình". Sai ở đâu?</summary>

<div class="dap-an">

Profile/beacon mặc định của các C2 phổ biến đã bị ký nhận diện rộng rãi (bị kẻ xấu lạm dụng nhiều) → EDR/IDS bắt gần như ngay. Sức mạnh nằm ở *tùy biến* (malleable, hiểu [né tránh](/evasion/)), không ở việc cài đặt. Xem [frameworks](/c2/frameworks).

</div>
</details>

<details>
<summary>5. Vì sao "beacon qua HTTPS mã hóa" vẫn bị blue team phát hiện?</summary>

<div class="dap-an">

Blue team phân tích *metadata* (đích, nhịp beaconing, vân tay JA3, kích thước gói), không cần giải mã nội dung. Một host nối tới domain lạ đều đặn mỗi 60s là mẫu beaconing kinh điển. Xem [kênh liên lạc](/c2/kenh-lien-lac).

</div>
</details>

</div>

## Phần 3 — Phát hiện

<div class="quiz">

<details>
<summary>6. Tín hiệu mạng nào là "vàng" để phát hiện C2, và công cụ gì?</summary>

<div class="dap-an">

**Beaconing** — kết nối định kỳ tới một đích (kể cả có jitter). Dùng Zeek + RITA, hoặc rule SIEM trên NetFlow. Không cần giải mã nội dung. Kèm JA3 và domain reputation. Xem [phòng thủ](/c2/phong-thu).

</div>
</details>

<details>
<summary>7. Biện pháp mạng nào triệt được nhiều kênh C2 cùng lúc?</summary>

<div class="dap-an">

**Egress filtering**: chỉ cho ra internet qua proxy có kiểm soát, chặn DNS/HTTP trực tiếp từ endpoint. Cộng giám sát egress (JA3, beaconing, reputation). Xem [phòng thủ](/c2/phong-thu).

</div>
</details>

</div>

## Thử thách tổng hợp (purple team, trong lab)

Trong lab cô lập:

1. Dựng **Sliver**/**Mythic** + implant trên VM Windows có Sysmon.
2. Đóng vai blue: dùng **Zeek/RITA** (mạng) + **Sysmon** (host) tìm lại beaconing, named pipe, injection.
3. Chỉnh sleep/jitter/kênh (HTTP→DNS) và quan sát phát hiện thay đổi.
4. Viết rule phát hiện cho mỗi tín hiệu.

C2 là nhánh **cross-cutting** — nó đi cùng mọi giai đoạn khác, như [né tránh EDR](/evasion/). Hiểu nó khép lại bức tranh red team đầy đủ.

→ Xem [Lộ trình](/lo-trinh) · [Bản đồ kỹ năng](/)
