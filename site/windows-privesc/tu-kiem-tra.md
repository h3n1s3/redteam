# Tự kiểm tra — Leo thang đặc quyền Windows

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Câu nào ngập ngừng, quay lại đúng bài.

</div>

## Phần 1 — Khái niệm

<div class="quiz">

<details>
<summary>1. Vì sao danh tính dịch vụ (IIS APPPOOL, LOCAL SERVICE) sau RCE web thường dễ lên SYSTEM?</summary>

<div class="dap-an">

Chúng thường được cấp `SeImpersonatePrivilege` — đủ để thực hiện tấn công "Potato" (ép SYSTEM authenticate rồi mạo danh token). Luôn chạy `whoami /priv` đầu tiên. Xem [token đặc quyền](/windows-privesc/token-dac-quyen).

</div>
</details>

<details>
<summary>2. SYSTEM, Administrator và một admin bị UAC lọc khác nhau thế nào?</summary>

<div class="dap-an">

SYSTEM là quyền cao nhất (tương đương root). Administrator đầy đủ (High Integrity) gần tương đương. Một admin *bị UAC lọc* chạy ở Medium Integrity — quyền như user thường cho tới khi được nâng. Xem [UAC](/windows-privesc/uac).

</div>
</details>

</div>

## Phần 2 — Tình huống

<div class="quiz">

<details>
<summary>3. <code>whoami /priv</code> cho thấy <code>SeImpersonatePrivilege Enabled</code> nhưng PrintSpoofer báo lỗi (Spooler tắt). Làm gì?</summary>

<div class="dap-an">

Dùng biến thể Potato khác cùng nguyên lý (GodPotato, RoguePotato) dựa trên RPC/cơ chế khác thay vì Spooler. `SeImpersonate` vẫn là chìa khóa; chỉ đổi cách dụ SYSTEM kết nối. Xem [token đặc quyền](/windows-privesc/token-dac-quyen).

</div>
</details>

<details>
<summary>4. Bạn tìm thấy service <code>C:\Program Files\Vuln App\svc.exe</code> (không ngoặc kép) và ghi được <code>C:\Program Files\</code>. Khai thác?</summary>

<div class="dap-an">

Unquoted service path: đặt `C:\Program Files\Vuln.exe` (payload của bạn). Khi service khởi động, Windows thử đường dẫn đó *trước* và SYSTEM chạy nó. Xem [dịch vụ](/windows-privesc/dich-vu).

</div>
</details>

<details>
<summary>5. Cả hai khóa <code>AlwaysInstallElevated</code> = 1. Lên SYSTEM thế nào?</summary>

<div class="dap-an">

Tạo một gói `.msi` độc (vd `msfvenom ... -f msi`) rồi `msiexec /quiet /i payload.msi` — Windows cài nó với quyền SYSTEM. Xem [registry & MSI](/windows-privesc/registry-msi).

</div>
</details>

</div>

## Phần 3 — Phòng thủ

<div class="quiz">

<details>
<summary>6. Khuyến nghị gì cho lỗi "app web có SeImpersonate dẫn tới SYSTEM"?</summary>

<div class="dap-an">

Gỡ `SeImpersonate`/`SeAssignPrimaryToken` khỏi tài khoản app nếu không cần; bật Credential Guard; giám sát Sysmon (parent-child `w3wp.exe`→`cmd.exe`, named pipe lạ). Nguyên tắc đặc quyền tối thiểu. Xem [phòng thủ](/windows-privesc/phong-thu).

</div>
</details>

<details>
<summary>7. Vì sao LAPS quan trọng cho phòng thủ leo quyền/di chuyển ngang?</summary>

<div class="dap-an">

LAPS đặt mật khẩu admin cục bộ *ngẫu nhiên và khác nhau từng máy*. Khi một máy bị chiếm, hash/mật khẩu admin cục bộ đó không dùng lại được trên máy khác → chặn lan rộng (pass-the-hash hàng loạt).

</div>
</details>

</div>

## Thử thách tổng hợp

Trên một máy Windows (VM Defender hoặc HTB):

1. Chạy `whoami /priv` + winPEAS, viết ra *mọi* đường leo quyền tiềm năng bạn thấy.
2. Chọn một đường và khai thác tới SYSTEM (ưu tiên `SeImpersonate` nếu có).
3. Với mỗi phát hiện, viết 2–3 câu: *lỗi là gì, khai thác được vì sao, khắc phục + Event ID phát hiện.*

→ Ghép với kill-chain: xem [Lộ trình](/lo-trinh) · luyện trên [máy Windows HTB](/luyen-tap/may-theo-chu-de)
