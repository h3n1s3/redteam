# 4. Living off the land

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu triết lý "sống nhờ đất địch" (LOLBAS) — dùng công cụ hợp lệ sẵn có để hành động mà ít tạo tín hiệu — và vì sao nó khó phát hiện hơn mã độc riêng.

</div>

## Hiểu: triết lý LOLBAS

**LOLBAS (Living Off the Land Binaries, Scripts and Libraries)** là ý tưởng: thay vì mang mã độc riêng vào (dễ bị signature + hành vi bắt), hãy dùng các **chương trình hợp lệ, có sẵn, được Microsoft ký** để làm việc của mình. Chúng chạy hằng ngày trên mọi máy, nên hành động của bạn "lẫn vào tiếng ồn" của hoạt động bình thường.

Ví dụ kinh điển (dự án [LOLBAS](https://lolbas-project.github.io/) liệt kê đầy đủ):

| Binary hợp lệ | Lạm dụng được để |
| --- | --- |
| `certutil.exe` | Tải file từ xa, giải mã base64 |
| `bitsadmin` / `curl` | Tải file qua dịch vụ nền hợp lệ |
| `rundll32.exe` | Chạy code trong DLL |
| `regsvr32.exe` | Chạy script từ xa (kỹ thuật "squiblydoo") |
| `mshta.exe` | Chạy HTA/JScript |
| `msbuild.exe` | Biên dịch & chạy C# inline |
| `wmic` / `schtasks` | Thực thi, lập lịch, di chuyển ngang |

**Vì sao khó phát hiện:** các binary này ký hợp lệ nên qua static detection; chúng chạy bình thường nên parent-child đôi khi không bất thường. Phát hiện phải dựa vào *ngữ cảnh* (certutil tải .exe từ IP lạ) chứ không phải bản thân binary.

## Hiểu: "sống nhờ đất địch" ở tầng danh tính

LOLBAS mở rộng ra ngoài binary. Nguyên tắc chung của né tránh hiện đại: **dùng thứ hợp lệ thay vì mang thứ lạ**:

- **Dùng thông tin đăng nhập hợp lệ** (từ các chủ đề AD trước) để đăng nhập *đúng cách* qua WinRM/SMB thay vì exploit ồn ào. Một phiên đăng nhập hợp lệ ít bị soi hơn một lần inject.
- **Dùng giao thức quản trị hợp lệ** (WMI, PowerShell Remoting, RDP) cho di chuyển ngang — chúng là công cụ của chính admin.
- **Hành động trong giờ làm việc**, từ máy đã có lý do kết nối tới đích — hòa vào UBA.

Đây là lý do các chủ đề trước ([AD](/active-directory/), [AD nâng cao](/ad-nangcao/)) quan trọng cho né tránh: khi bạn *có danh tính hợp lệ*, bạn ít cần tới kỹ thuật ồn ào.

## Hiểu: đánh đổi

LOLBAS không "miễn phí":

- Nhiều kỹ thuật LOLBAS kinh điển *đã* được phát hiện tốt (vd `certutil -urlcache` tải exe là mẫu cảnh báo phổ biến).
- **ASR (Attack Surface Reduction)** của Defender chặn nhiều mẫu LOLBAS (vd Office spawn tiến trình con, lạm dụng `rundll32`).
- Phát hiện dựa ngữ cảnh ngày càng tốt: không phải cứ dùng binary hợp lệ là an toàn.

Nên LOLBAS là *một phần* của bức tranh "giảm tín hiệu", không phải viên đạn bạc. Kết hợp: danh tính hợp lệ + công cụ hợp lệ + hành vi giống người dùng thật = khó phát hiện nhất.

## Dấu vết & phát hiện (cho blue team)

- **Command-line logging** (Event **4688** với dòng lệnh, hoặc Sysmon Event **1**): bắt `certutil` tải file, `regsvr32` gọi URL lạ, `rundll32` với tham số bất thường.
- **ASR rules** của Defender chặn và log nhiều mẫu LOLBAS.
- **Parent-child + ngữ cảnh:** `winword.exe → certutil.exe` là cờ đỏ dù cả hai hợp lệ.
- **Baseline:** biết binary nào *bình thường* chạy trên máy nào giúp phát hiện cái bất thường.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao dùng binary hợp lệ (LOLBAS) khó phát hiện hơn mang mã độc riêng?</p>
<ul class="mcq-opts">
<li>Vì chúng chạy nhanh hơn</li>
<li data-correct="true">Chúng được Microsoft ký, có sẵn và chạy hằng ngày nên "lẫn vào tiếng ồn"; phải dựa vào ngữ cảnh</li>
<li>Vì chúng mã hóa dữ liệu</li>
<li>Vì chúng không ghi log</li>
</ul>
<div class="mcq-exp">

Phát hiện phải dựa vào tham số/nguồn/parent chứ không chỉ bản thân file.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao các chủ đề AD quan trọng cho việc né tránh?</p>
<ul class="mcq-opts">
<li data-correct="true">Có danh tính hợp lệ → đăng nhập/di chuyển qua WinRM/WMI/RDP, ít đụng inject/exploit ồn ào</li>
<li>Vì AD tắt được EDR</li>
<li>Vì AD không có log</li>
<li>Vì AD cho quyền kernel</li>
</ul>
<div class="mcq-exp">

"Sống nhờ đất địch" ở tầng danh tính là cách né tránh bền nhất.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Nêu một cơ chế của Defender chống lại nhiều mẫu LOLBAS.</p>
<ul class="mcq-opts">
<li>BitLocker</li>
<li>Windows Update</li>
<li data-correct="true">ASR (Attack Surface Reduction)</li>
<li>Disk Cleanup</li>
</ul>
<div class="mcq-exp">

ASR chặn Office spawn con, lạm dụng rundll32/regsvr32, thực thi từ macro... và log khi chặn.

</div>
</div>

<div class="mcq">
<p class="mcq-q">4. Blue team dùng log nào để bắt <code>certutil</code> tải payload?</p>
<ul class="mcq-opts">
<li>Log DNS đơn thuần</li>
<li data-correct="true">Command-line logging — Event 4688 (có dòng lệnh) hoặc Sysmon Event 1</li>
<li>Log BIOS</li>
<li>Không có cách nào</li>
</ul>
<div class="mcq-exp">

Thấy `certutil -urlcache ... http://...`; kết hợp phân tích parent-child và baseline.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/evasion/phong-thu)
