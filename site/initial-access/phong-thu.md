# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết phòng thủ theo lớp cho giai đoạn truy cập ban đầu — nơi con người là mắt xích yếu nhất — và viết khuyến nghị có giá trị.

</div>

## Vì sao đây là trọng tâm

Truy cập ban đầu nhắm vào *con người*, nên không có một bản vá nào đóng được. Phòng thủ phải nhiều lớp: chặn ở perimeter, giảm bề mặt thực thi trên endpoint, và — quan trọng nhất — **đào tạo con người**. Một báo cáo red team tốt về giai đoạn này đo được *tổ chức phát hiện/chặn tới đâu*, không chỉ "tôi vào được".

## Phòng thủ theo lớp

### Lớp 1 — Perimeter (email & web)
- **SPF/DKIM/DMARC** cấu hình chặt để chống giả mạo tên miền.
- Gateway email: chặn/cách ly loại file nguy hiểm (`.iso`, `.lnk`, `.hta`, `.js`), dò mẫu HTML smuggling, sandbox đính kèm.
- Lọc web/proxy: chặn tên miền mới đăng ký, typosquatting.

### Lớp 2 — Danh tính
- **MFA chống phishing (FIDO2/passkey)** — chặn AiTM/Evilginx; OTP/push *không đủ*.
- Giám sát & chặn **device-code** và **consent OAuth** cho app lạ.
- Cảnh báo đăng nhập bất thường (vị trí/thiết bị/IP), session từ IP lạ ngay sau chiến dịch email.

### Lớp 3 — Endpoint (giảm bề mặt thực thi)
- **Giữ bật chặn macro từ internet** (mặc định từ 2022); không ngoại lệ rộng.
- **Bật đầy đủ ASR rules**: Office spawn con, Office tạo file thực thi, chặn `.lnk`/script chạy từ file tải, chặn thực thi file có MOTW.
- **Buộc kế thừa Mark of the Web** cho file trong container; chặn mount `.iso` tự động.
- Hạn chế PowerShell cho người dùng không cần (Constrained Language Mode, AppLocker/WDAC) — chống ClickFix.
- **Command-line logging** (4688/Sysmon 1) để bắt chuỗi `explorer/winword → powershell`.

### Lớp 4 — Con người (quan trọng nhất)
- **Đào tạo nhận thức** định kỳ + mô phỏng phishing nội bộ (GoPhish) có phép.
- Dạy các dấu hiệu cụ thể: "Enable Content", trang bảo dán lệnh vào Win+R để "sửa lỗi", link lạ.
- **Nút "báo cáo phishing"** dễ dùng — biến nhân viên thành cảm biến.

## Bản đồ kỹ thuật → phòng thủ

| Kỹ thuật | Phòng thủ chính |
| --- | --- |
| Phishing credential | MFA chống phishing (FIDO2), DMARC, đào tạo |
| AiTM / Evilginx | FIDO2/passkey (OTP/push không đủ), cảnh báo session IP lạ |
| Device-code / consent | Chặn/giám sát luồng device-code & app OAuth lạ |
| HTML smuggling | Dò mẫu HTML+base64, MOTW, chặn `.iso`, ASR |
| Office macro | Giữ chặn macro từ internet, ASR, parent-child |
| ClickFix | Đào tạo, hạn chế PowerShell/Run, command-line logging |

## Góc nhìn báo cáo

Với giai đoạn này, báo cáo nên nêu: **(1)** chuỗi vào cụ thể đã thành công (và vì sao qua được lớp nào), **(2)** lớp phòng thủ nào *thiếu hoặc tắt* (chưa FIDO2? chưa bật ASR? chưa chặn macro?), **(3)** khuyến nghị theo lớp + chương trình đào tạo. Nhấn mạnh rằng MFA thường *vẫn bị vượt* nếu không phải FIDO2 — một hiểu lầm phổ biến của khách hàng.

→ Tiếp theo: [Tự kiểm tra](/initial-access/tu-kiem-tra)
