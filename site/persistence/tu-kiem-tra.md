# Tự kiểm tra — Persistence

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Nhớ: chỉ thực hành khi được ủy quyền, và luôn dọn sạch.

</div>

## Phần 1 — Khái niệm

<div class="quiz">

<details>
<summary>1. Nguyên lý chung của mọi kỹ thuật persistence là gì?</summary>

<div class="dap-an">

Gắn việc thực thi mã vào một *sự kiện sẽ lặp lại*: khởi động, đăng nhập, theo lịch, hay một hành động hệ thống. cron, Run key, service, WMI, authorized_keys... đều là biến thể của ý này. Xem [tổng quan](/persistence/).

</div>
</details>

<details>
<summary>2. Vì sao persistence cấp AD nguy hiểm hơn persistence trên một máy?</summary>

<div class="dap-an">

Nó cho lại quyền trên *cả domain* và bám vào nền tảng danh tính (krbtgt, chứng chỉ, ACL) nên thường sống sót qua reset mật khẩu, dựng lại máy — rất khó làm sạch. Xem [AD persistence](/persistence/active-directory).

</div>
</details>

</div>

## Phần 2 — Tình huống

<div class="quiz">

<details>
<summary>3. Bạn (red team, có phép) muốn persistence Windows kín, khó bị threat hunting. Chọn gì?</summary>

<div class="dap-an">

WMI event subscription — không nằm ở vị trí autorun thông thường nên khó bị bắt hơn Run key/task/service. Cần Sysmon Event 19/20/21 để giám sát. Xem [Windows persistence](/persistence/windows).

</div>
</details>

<details>
<summary>4. Khách hàng đã reset mật khẩu toàn bộ user sau khi phát hiện xâm nhập AD. Vì sao có thể vẫn chưa sạch?</summary>

<div class="dap-an">

Nếu kẻ tấn công có hash **krbtgt** (Golden Ticket), vé vẫn vào được; có **chứng chỉ** (ADCS) thì nó độc lập mật khẩu; có **AdminSDHolder** ACE thì quyền tự khôi phục. Phải đổi krbtgt *hai lần*, thu hồi chứng chỉ, dọn ACL. Xem [AD persistence](/persistence/active-directory).

</div>
</details>

</div>

## Phần 3 — Phòng thủ

<div class="quiz">

<details>
<summary>5. Công cụ và nguồn log nào để săn persistence Windows?</summary>

<div class="dap-an">

**Autoruns** (Sysinternals) gom mọi điểm autorun; **Sysmon** Event 11/12/13 (file/registry), 19/20/21 (WMI), 7045 (service), 4698 (task). Kết hợp baseline. Xem [phòng thủ](/persistence/phong-thu).

</div>
</details>

<details>
<summary>6. Vì sao "ghi lại mọi cơ chế đã cài" là bắt buộc với red team?</summary>

<div class="dap-an">

Một cơ chế persistence bị bỏ quên là *cửa sau thật* cho kẻ tấn công khác. Red team phải liệt kê đầy đủ và xác nhận đã gỡ trước khi kết thúc engagement — đây vừa là đạo đức vừa là an toàn cho khách hàng.

</div>
</details>

</div>

## Thử thách tổng hợp (có ủy quyền)

Trên lab của bạn:

1. Cài một cơ chế persistence ở mỗi cấp (Linux, Windows, và — nếu có lab AD — domain).
2. Đóng vai blue team: dùng Autoruns/Sysmon/AIDE + baseline để *tự tìm lại* chúng. Mất bao lâu?
3. Dọn sạch, xác nhận đã gỡ.
4. Viết: mỗi cơ chế *bám vào sự kiện gì, phát hiện bằng gì, dọn thế nào*.

Đây là nhánh khép lại vòng kill-chain: [truy cập ban đầu](/initial-access/) → [leo quyền](/windows-privesc/) → [pivot](/pivoting/) → [AD](/active-directory/) → **persistence** → [né tránh](/evasion/) xuyên suốt.

→ Xem [Lộ trình](/lo-trinh) · [Bản đồ kỹ năng](/)
