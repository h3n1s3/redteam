# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết cấu hình các phòng thủ Windows để phát hiện né tránh, dựng một lab để tự thử nghiệm *cả hai phía*, và viết khuyến nghị phòng thủ có giá trị. Đây là phần quan trọng nhất của chương.

</div>

## Vì sao đây là trọng tâm

Với mọi chủ đề trước, phòng thủ là một nửa giá trị. Với né tránh, nó là *trọng tâm*: toàn bộ chương chỉ chính đáng khi phục vụ việc làm cho hệ thống **khó bị né hơn** và **dễ phát hiện hơn**. Một red team giỏi rời engagement để lại một blue team mạnh hơn.

## Bật và dùng đúng các cảm biến

### PowerShell logging (rẻ, giá trị cao)

- **Script Block Logging (Event 4104):** ghi *nội dung script đã giải mã* — bắt được payload dù AMSI bị vá. Bật qua GPO: *Turn on PowerShell Script Block Logging*.
- **Module Logging & Transcription:** bổ sung ngữ cảnh.
- Chuyển các log này về SIEM để săn mẫu bypass AMSI, obfuscation.

### ETW & ETW-TI

- EDR nên tiêu thụ **`Microsoft-Windows-Threat-Intelligence`** (kernel) — khó né nhất. Nếu tự xây phát hiện, đây là nguồn quý nhất cho inject/cấp bộ nhớ RWX.
- Theo dõi *bất thường*: một tiến trình đột ngột ngừng phát ETW/AMSI là tín hiệu ETW patching.

### Command-line & process logging

- Bật **Event 4688 kèm dòng lệnh**, hoặc triển khai **Sysmon** (Event 1 = tạo tiến trình, Event 7 = nạp image, Event 8 = CreateRemoteThread, Event 10 = truy cập lsass). Sysmon là công cụ miễn phí mạnh nhất để bắt né tránh.
- Săn parent-child bất thường (Office → shell), LOLBAS với tham số lạ.

### Attack Surface Reduction (ASR)

- Bật các **ASR rule** của Defender: chặn Office spawn con, chặn lạm dụng `rundll32`/`regsvr32`, chặn LSASS credential theft, chặn thực thi từ email/USB. Chi phí thấp, chặn nhiều mẫu phổ biến.

### Bảo vệ bộ nhớ nhạy cảm

- **Credential Guard** (bảo vệ bí mật LSASS khỏi dump), **Protected Process Light (PPL)** cho LSASS, **RunAsPPL** — khiến nhiều kỹ thuật credential theft (nền của di chuyển ngang) thất bại.

## Phát hiện từng kỹ thuật né tránh

| Kỹ thuật (từ [bài né tránh](/evasion/ne-tranh)) | Phát hiện bằng |
| --- | --- |
| AMSI bypass | Script Block Logging (4104); Defender 1116/1117; ETW AMSI ngừng |
| Unhooking | EDR theo dõi toàn vẹn vùng `.text` ntdll; so hook định kỳ |
| Direct/indirect syscall | ETW-TI; call stack analysis; vùng nhớ chứa `syscall` tự chế |
| ETW patching | Sửa bộ nhớ ntdll (`EtwEventWrite`); ETW ngừng đột ngột |
| LOLBAS | Command-line logging; ASR; parent-child + ngữ cảnh |
| Credential theft | Sysmon Event 10 (truy cập lsass); Credential Guard |

Nguyên tắc: **defense in depth**. Vì né một cảm biến thường lộ ở cảm biến khác (nhất là kernel), nhiều lớp độc lập khiến "tàng hình toàn phần" gần như bất khả.

## Lab thử nghiệm {#lab-thu-nghiem}

Chủ đề này cần Windows + một EDR/AV để *vừa tấn công vừa xem phát hiện*. Gợi ý dựng (trên máy ảo, mạng cô lập):

1. **Máy ảo Windows** (Windows 10/11 hoặc Server eval) với **Microsoft Defender bật** — đã đủ để thấy AMSI/ASR phản ứng.
2. Thêm **Sysmon** (cấu hình của SwiftOnSecurity) để có telemetry giàu, rồi quan sát các Event 1/7/8/10 khi bạn thử kỹ thuật.
3. Nâng cấp: triển khai **[Elastic Security](https://www.elastic.co/security)** (EDR miễn phí, tự host) hoặc dùng lab có EDR như trong [GOAD](/luyen-tap/ad-lab-lon) để xem cảnh báo hành vi thật.
4. Luyện bài bản: các khóa **OSEP** (PEN-300) và **CRTO** tập trung chính vào chủ đề này với lab có EDR.

::: tip Học theo kiểu "purple team"
Cách học hiệu quả nhất ở đây: thử một kỹ thuật (red), rồi ngay lập tức xem nó hiện ra thế nào trong Sysmon/Defender/Elastic (blue), rồi viết một quy tắc phát hiện. Lặp lại. Bạn học *cả hai phía* cùng lúc — đúng tinh thần purple team, và đúng cái khách hàng cần trong báo cáo.
:::

## Góc nhìn báo cáo

Với phát hiện về né tránh, báo cáo nên tập trung vào **khả năng phát hiện của khách hàng**, không chỉ "tôi né được Defender":

1. **Kỹ thuật nào qua lọt, và quan trọng hơn — vì sao *không có cảnh báo*?** (thiếu Script Block Logging? chưa bật ASR? chưa có ETW-TI?)
2. **Khuyến nghị cấu hình cụ thể:** bật 4104, triển khai Sysmon, bật ASR rule X, Credential Guard.
3. **Đo "thời gian phát hiện":** kỹ thuật bị bắt sau bao lâu, ở lớp nào — giúp khách hàng thấy giá trị của từng lớp phòng thủ.

→ Tiếp theo: [Tự kiểm tra](/evasion/tu-kiem-tra)
