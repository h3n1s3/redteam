# 2. Cơ chế EDR

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu EDR thu thập dữ liệu và phát hiện bằng những cơ chế nào (userland hooking, ETW, kernel callback, phân tích hành vi) — nền tảng để hiểu vì sao các kỹ thuật né tránh ở bài sau nhắm vào đâu.

</div>

## Hiểu: EDR khác antivirus thế nào

Antivirus truyền thống chủ yếu quét *file* theo signature. **EDR (Endpoint Detection and Response)** giám sát *hành vi* theo thời gian thực: nó theo dõi tiến trình tạo tiến trình, API được gọi, kết nối mạng, truy cập file/registry, rồi phân tích và cảnh báo. Mục tiêu của EDR không chỉ là chặn một file xấu, mà là *nhận ra một chuỗi hành vi đáng ngờ* (vd Word mở → spawn PowerShell → tải payload → inject vào lsass).

Để làm vậy, EDR cần *nhìn thấy* những gì diễn ra. Nó dùng nhiều nguồn dữ liệu (telemetry), mỗi nguồn là một điểm mà né tránh nhắm tới.

## Nguồn telemetry 1 — Userland API hooking

**Cơ chế:** Hầu hết hành động nhạy cảm cuối cùng gọi xuống các hàm trong `ntdll.dll` (vd `NtAllocateVirtualMemory`, `NtWriteVirtualMemory`, `NtCreateThreadEx` — những hàm dùng để cấp bộ nhớ, ghi code, tạo thread, tức để inject). EDR thường **chèn hook** (inline hook) vào đầu các hàm này trong mỗi tiến trình: một lệnh `jmp` nhảy sang code của EDR để kiểm tra tham số *trước khi* hàm thật chạy.

```
Code của bạn gọi NtWriteVirtualMemory
        │
        ▼
  [đầu hàm bị EDR chèn jmp] ──▶ code EDR kiểm tra ──▶ (ghi log / chặn / cho qua)
        │
        ▼
  phần còn lại của hàm thật
```

**Điểm yếu (mà né tránh khai thác):** hook nằm *trong không gian bộ nhớ của chính tiến trình bạn*. Nếu bạn kiểm soát tiến trình, bạn có thể gỡ hook (unhooking) hoặc đi vòng qua nó (direct/indirect syscalls) — xem [bài né tránh](/evasion/ne-tranh).

## Nguồn telemetry 2 — ETW (Event Tracing for Windows)

**Cơ chế:** ETW là hệ thống ghi sự kiện tích hợp của Windows. Nhiều thành phần phát sự kiện qua ETW, và EDR *lắng nghe* các provider quan trọng:

| Provider ETW | Cung cấp gì |
| --- | --- |
| `Microsoft-Windows-Threat-Intelligence` (ETW-TI) | Sự kiện bảo mật nhạy cảm (cấp bộ nhớ RWX, inject...) — rất giá trị cho EDR |
| `Microsoft-Windows-PowerShell` | Hoạt động PowerShell |
| `Microsoft-Antimalware-Scan-Interface` | Các lần quét AMSI |
| `.NET CLR` | Nạp assembly .NET |

**Điểm yếu:** một số provider ETW phát từ userland có thể bị "làm câm" trong tiến trình của kẻ tấn công (ETW patching). Nhưng **ETW-TI phát từ kernel**, khó vô hiệu hơn nhiều — đó là lý do nó quý với blue team.

## Nguồn telemetry 3 — Kernel callbacks

**Cơ chế:** Windows cho phép driver (EDR chạy một driver ở kernel) đăng ký **callback** để được *thông báo* mỗi khi có sự kiện hệ thống: tạo tiến trình (`PsSetCreateProcessNotifyRoutine`), tạo thread, nạp image/DLL (`PsSetLoadImageNotifyRoutine`), thao tác handle (`ObRegisterCallbacks`). Vì chạy ở kernel, dữ liệu này đáng tin hơn telemetry userland và khó can thiệp hơn.

**Điểm yếu:** chỉ bị vô hiệu bởi tấn công ở mức kernel (BYOVD — "mang driver dễ bị khai thác của mình vào", hoặc gỡ callback) — rủi ro cao, ồn, và thường ngoài phạm vi engagement thường.

## Nguồn telemetry 4 — Phân tích hành vi & ngữ cảnh

Ngoài thu thập thô, EDR còn phân tích:

- **Static detection:** quét file/chuỗi theo signature (né bằng obfuscation, API hashing).
- **Call stack analysis:** kiểm tra *nguồn gốc* một lời gọi — vd `NtAllocateVirtualMemory` gọi từ vùng bộ nhớ không gắn với module hợp lệ là dấu hiệu shellcode.
- **Parent-child bất thường:** `winword.exe` sinh `powershell.exe` → cờ đỏ.
- **UBA (User Behavioral Analysis):** so với hành vi bình thường của người dùng/máy.

## Ví dụ: EDR "thấy" gì trong một cuộc tấn công

Giả sử nạn nhân mở file Word độc. Chuỗi hành vi và cái EDR ghi lại ở mỗi bước:

| Bước tấn công | Telemetry EDR bắt được |
| --- | --- |
| `winword.exe` chạy macro → spawn `powershell.exe` | **Kernel callback** (tạo tiến trình) + phân tích *parent-child*: Word đẻ PowerShell = cờ đỏ |
| PowerShell tải & giải mã script | **AMSI** quét nội dung; **ETW PowerShell** ghi Script Block (4104) |
| Script cấp bộ nhớ RWX, ghi shellcode | **Userland hook** trên `NtAllocateVirtualMemory`/`NtWriteVirtualMemory`; **ETW-TI** ghi cấp RWX |
| Inject vào `lsass.exe` để dump hash | **Kernel callback** + Sysmon Event 10 (truy cập lsass); **call stack** trỏ về bộ nhớ ẩn danh |

Thấy rõ: *một* hành động tấn công chạm *nhiều* cảm biến độc lập. Đó là lý do "defense in depth" hiệu quả — và vì sao né tránh phải xử lý từng cảm biến một (các bài sau), mà vẫn khó né hết.

## Bức tranh: né tránh nhắm vào đâu

Hiểu các nguồn trên cho bạn bản đồ của [bài né tránh](/evasion/ne-tranh):

```
Userland hooks (ntdll)  → unhooking, direct/indirect syscalls
ETW (userland provider) → ETW patching
ETW-TI / kernel callback → rất khó; thường tránh hành vi thay vì vô hiệu
Static signature        → obfuscation, API hashing
Call stack / hành vi    → giả call stack, dùng kỹ thuật "sạch" hơn (LOLBAS)
```

Nguyên tắc vàng: **tầng telemetry càng gần kernel càng khó né**. Vì thế xu hướng hiện đại là *giảm hành vi đáng ngờ* (ít inject, ít RWX, sống nhờ công cụ hợp lệ) hơn là cố vô hiệu từng cảm biến.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. EDR khác antivirus truyền thống ở điểm căn bản nào?</p>
<ul class="mcq-opts">
<li data-correct="true">EDR giám sát *hành vi* thời gian thực; AV truyền thống quét *file* theo signature</li>
<li>EDR rẻ hơn</li>
<li>EDR chỉ chạy trên Linux</li>
<li>Không có khác biệt</li>
</ul>
<div class="mcq-exp">

EDR nhận ra chuỗi hành vi đáng ngờ, kể cả tấn công không dùng file xấu rõ ràng.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao userland API hooking là điểm yếu kẻ tấn công khai thác được?</p>
<ul class="mcq-opts">
<li>Vì hook rất chậm</li>
<li data-correct="true">Hook nằm trong bộ nhớ của chính tiến trình bị theo dõi; kẻ tấn công gỡ hook hoặc đi vòng qua bằng syscall</li>
<li>Vì hook chỉ có trên Windows XP</li>
<li>Vì hook cần Internet</li>
</ul>
<div class="mcq-exp">

Direct/indirect syscall bỏ qua `jmp` mà EDR cài ở đầu hàm ntdll.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Vì sao ETW-TI và kernel callback khó né hơn ETW userland?</p>
<ul class="mcq-opts">
<li>Vì chúng mã hóa</li>
<li>Vì chúng chạy nhanh hơn</li>
<li data-correct="true">Chúng phát/ghi từ kernel, ngoài tầm với của code userland của kẻ tấn công</li>
<li>Vì chúng không ghi gì</li>
</ul>
<div class="mcq-exp">

Vô hiệu chúng cần tấn công mức kernel (BYOVD) — rủi ro cao và ồn.

</div>
</div>

<div class="mcq">
<p class="mcq-q">4. "Call stack analysis" phát hiện shellcode bằng cách nào?</p>
<ul class="mcq-opts">
<li data-correct="true">Kiểm tra nguồn gốc lời gọi; xuất phát từ vùng nhớ không thuộc module hợp lệ = shellcode</li>
<li>Đếm số dòng code</li>
<li>Quét chữ ký file</li>
<li>Đo thời gian chạy</li>
</ul>
<div class="mcq-exp">

Một lời gọi API nhạy cảm từ bộ nhớ ẩn danh (không có backing module) là dấu hiệu code được inject.

</div>
</div>

→ Tiếp theo: [3. Kỹ thuật né tránh](/evasion/ne-tranh)
