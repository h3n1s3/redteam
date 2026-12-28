# Tự kiểm tra — Né tránh phòng thủ

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Chương này nặng khái niệm và đạo đức — hiểu *vì sao* quan trọng hơn thuộc lệnh.

</div>

## Phần 1 — AMSI & EDR

<div class="quiz">

<details>
<summary>1. Vì sao AMSI đặt điểm quét "sau khi giải mã, trước khi thực thi"?</summary>

<div class="dap-an">

Vì script độc thường được làm rối/mã hóa trên đĩa và chỉ giải mã trong bộ nhớ ngay trước khi chạy. Quét file tĩnh không thấy nội dung thật; quét sau giải mã bắt được payload đã bung. Xem [AMSI](/evasion/amsi).

</div>
</details>

<details>
<summary>2. Liệt kê bốn nguồn telemetry chính của EDR và xếp theo độ khó né.</summary>

<div class="dap-an">

Hook userland (dễ né nhất: unhooking/syscall) → ETW userland (ETW patching) → phân tích hành vi/call stack (khó hơn) → ETW-TI & kernel callback (khó nhất, cần tấn công kernel). Càng gần kernel càng khó né. Xem [cơ chế EDR](/evasion/edr-co-che).

</div>
</details>

<details>
<summary>3. Vì sao "phá cảm biến" kém bền hơn "giảm hành vi đáng ngờ"?</summary>

<div class="dap-an">

Mỗi lần phá một cảm biến lại tạo dấu vết mới (sửa bộ nhớ ntdll, call stack lạ, ETW ngừng đột ngột) và tầng kernel gần như không vô hiệu được an toàn. Giảm hành vi đáng ngờ tránh *kích hoạt* cảm biến ngay từ đầu.

</div>
</details>

</div>

## Phần 2 — Kỹ thuật & tình huống

<div class="quiz">

<details>
<summary>4. Bạn dùng direct syscall để né hook ntdll. Nêu hai cách EDR vẫn bắt được.</summary>

<div class="dap-an">

(1) **ETW-TI** phát từ kernel vẫn ghi hành động (cấp bộ nhớ, tạo thread) dù hook userland bị bỏ qua. (2) **Call stack analysis** thấy lệnh `syscall` xuất phát từ vùng nhớ không thuộc ntdll hợp lệ. Xem [né tránh](/evasion/ne-tranh).

</div>
</details>

<details>
<summary>5. Một payload được làm rối nặng (fully obfuscated) nhưng vẫn inject vào lsass. EDR có bắt không? Vì sao?</summary>

<div class="dap-an">

Có. Obfuscation chỉ né *signature tĩnh*; việc inject vào lsass là *hành vi* mà EDR hành vi + Sysmon Event 10 (truy cập lsass) + ETW-TI bắt được bất kể payload trông thế nào. Credential Guard còn làm bước đọc bí mật thất bại.

</div>
</details>

<details>
<summary>6. Vì sao "sống nhờ danh tính hợp lệ" là cách né tránh bền nhất?</summary>

<div class="dap-an">

Đăng nhập hợp lệ qua WinRM/WMI/RDP bằng credential đã chiếm (từ các chủ đề AD) *không* kích hoạt các cảm biến dành cho inject/exploit. Bạn hành động như admin thật, hòa vào UBA. Ít đụng cảm biến = ít dấu vết. Xem [LOLBAS](/evasion/lolbas).

</div>
</details>

</div>

## Phần 3 — Phòng thủ (trọng tâm)

<div class="quiz">

<details>
<summary>7. Một bypass AMSI đã vá AmsiScanBuffer thành công. Blue team vẫn bắt được nhờ đâu?</summary>

<div class="dap-an">

**Script Block Logging (Event 4104)** ghi nội dung script đã giải mã *độc lập* với AMSI, nên vẫn thấy mẫu bypass. Thêm nữa, việc sửa bộ nhớ amsi.dll bị EDR theo dõi toàn vẹn phát hiện. Xem [phòng thủ](/evasion/phong-thu).

</div>
</details>

<details>
<summary>8. Kể ba cấu hình chi phí thấp giúp phát hiện/chặn phần lớn né tránh phổ biến.</summary>

<div class="dap-an">

(1) **Script Block Logging (4104)** + chuyển về SIEM. (2) **Sysmon** (cấu hình tốt) cho process/image/lsass telemetry. (3) **ASR rules** của Defender chặn nhiều mẫu LOLBAS/Office. Cộng thêm Credential Guard để chặn credential theft.

</div>
</details>

<details>
<summary>9. Trong báo cáo pentest về né tránh, điều gì giá trị hơn "tôi né được Defender"?</summary>

<div class="dap-an">

Chỉ ra *vì sao không có cảnh báo* (thiếu 4104? chưa bật ASR? chưa tiêu thụ ETW-TI?), đưa khuyến nghị cấu hình cụ thể, và đo "thời gian phát hiện" ở từng lớp. Mục tiêu là nâng khả năng phát hiện của khách hàng, không khoe đã qua mặt một sản phẩm.

</div>
</details>

</div>

## Thử thách tổng hợp (purple team)

Trên [lab thử nghiệm](/evasion/phong-thu#lab-thu-nghiem) (Windows + Defender + Sysmon, hoặc Elastic):

1. Thử một kỹ thuật đơn giản (vd chạy một script bị AMSI chặn, hay `certutil` tải file).
2. **Ngay lập tức xem nó hiện ra thế nào** trong Sysmon/Defender/log 4104.
3. Viết một quy tắc phát hiện cho nó.
4. Lặp lại với kỹ thuật khác.

Làm được vòng lặp "thử → quan sát → viết phát hiện" nghĩa là bạn đã nắm chủ đề đúng cách — hiểu cả hai phía, và tạo ra giá trị phòng thủ thật.

→ Luyện chuyên sâu (có EDR): các khóa **OSEP/CRTO**, hoặc lab Windows trong [GOAD](/luyen-tap/ad-lab-lon). Quay lại [Lộ trình](/lo-trinh).
