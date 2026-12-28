# Leo thang đặc quyền Windows

<div class="muc-tieu">

**Mục tiêu chủ đề:** Từ một shell quyền thấp trên Windows (user thường, hoặc `IIS APPPOOL`/`nt authority\local service` sau RCE web), tìm đường lên **SYSTEM** hoặc Administrator — song song với [chủ đề Linux](/linux-privesc/) nhưng theo cơ chế của Windows.

**Thời lượng gợi ý:** 4–6 buổi. **Mức độ:** <span class="the tb">Trung bình</span>

</div>

## Vì sao học sau Linux

Bạn đã rèn tư duy *liệt kê trước, khai thác sau* ở [leo quyền Linux](/linux-privesc/). Windows dùng lại đúng tư duy đó, nhưng cơ chế khác hẳn: không có SUID/sudo, mà là **token đặc quyền**, **dịch vụ (service)**, **registry**, và **UAC**. Rất nhiều máy sau một lỗi web (RCE) cho bạn shell dưới tài khoản dịch vụ quyền thấp — và chương này là bước "biến chỗ đứng đó thành SYSTEM".

## Bức tranh: các đường lên SYSTEM

| Bài | Cơ chế bị lạm dụng | Ý tưởng một câu |
| --- | --- | --- |
| [Liệt kê](/windows-privesc/liet-ke) | — | Thu thập manh mối: quyền, phiên bản, dịch vụ, mật khẩu lộ |
| [Token đặc quyền](/windows-privesc/token-dac-quyen) | Quyền đặc biệt của tài khoản dịch vụ | `SeImpersonate` → "Potato" → SYSTEM |
| [Dịch vụ cấu hình sai](/windows-privesc/dich-vu) | Service chạy bằng SYSTEM | Quyền sửa service/binary → chạy lệnh bằng SYSTEM |
| [Registry & MSI](/windows-privesc/registry-msi) | Cài đặt sai trong registry | `AlwaysInstallElevated`, autorun, đường dẫn ghi được |
| [UAC bypass](/windows-privesc/uac) | Cơ chế nâng quyền của Windows | Từ admin "lọc token" → admin đầy đủ |

## Khác biệt cốt lõi so với Linux

- **Danh tính dịch vụ quyền thấp** (`IIS APPPOOL\...`, `LOCAL SERVICE`, `NETWORK SERVICE`) thường *có* các quyền đặc biệt như `SeImpersonate` — đủ để lên SYSTEM bằng Potato. Đây là đường cực phổ biến sau RCE web.
- **SYSTEM** là đích (tương đương root), cao hơn cả Administrator thường về mặt tiến trình.
- **UAC** làm một admin "thường" chạy với *token bị lọc* (quyền thấp) cho tới khi nâng quyền — nên "là admin" chưa chắc là admin đầy đủ.

## Công cụ chủ lực

- **[winPEAS](https://github.com/peass-ng/PEASS-ng)** / **[Seatbelt](https://github.com/GhostPack/Seatbelt)** — liệt kê tự động.
- **[PrintSpoofer](https://github.com/itm4n/PrintSpoofer)** / **[GodPotato](https://github.com/BeichenDream/GodPotato)** — khai thác `SeImpersonate`.
- **[accesschk](https://learn.microsoft.com/sysinternals/downloads/accesschk)** (Sysinternals) — kiểm tra quyền service/file.
- **[PowerUp](https://github.com/PowerShellMafia/PowerSploit)** — tự tìm và khai thác cấu hình sai.

::: warning Môi trường thực hành
Chương này cần một máy Windows. Dựng một VM Windows 10/11 (hoặc Server eval), hoặc luyện trên [HackTheBox máy Windows](/luyen-tap/may-theo-chu-de). Nhiều máy HTB Windows "Easy" đi đúng chuỗi: RCE web → `SeImpersonate` → PrintSpoofer → SYSTEM.
:::

Bắt đầu với [bài 1: Liệt kê hệ thống](/windows-privesc/liet-ke).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [HackTricks — Windows Local Privilege Escalation](https://book.hacktricks.wiki/) — checklist leo quyền Windows.
- [LOLBAS](https://lolbas-project.github.io/) — binary/script Windows ký hợp lệ bị lạm dụng.
- [PEASS-ng (winPEAS)](https://github.com/peass-ng/PEASS-ng) — tự động liệt kê điểm yếu trên Windows.
- [FuzzySecurity — Windows Privilege Escalation](https://www.fuzzysecurity.com/tutorials/16.html) — hướng dẫn chi tiết từng kỹ thuật.
- [ired.team — Privilege Escalation](https://www.ired.team/) — ghi chú kỹ thuật kèm lệnh.
