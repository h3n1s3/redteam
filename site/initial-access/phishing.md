# 1. Phishing

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu các dạng phishing (lấy credential, chạy payload, vượt MFA, device-code, consent), vì sao chúng hiệu quả, và cách phát hiện/phòng thủ.

</div>

::: danger Chỉ trong engagement được ủy quyền
Phishing nhắm vào người thật. Chỉ mô phỏng trên nhân viên của tổ chức *đã đồng ý bằng văn bản*, với phạm vi rõ ràng. Không giả mạo thương hiệu/người thật ngoài phạm vi. Trang này giải thích cơ chế để phòng thủ.
:::

## Hiểu: vì sao phishing hiệu quả

Phishing khai thác *con người*, không phải lỗ hổng phần mềm — nên nó vượt qua mọi lớp vá kỹ thuật. Nó dựa vào: uy tín giả (giả người/bộ phận đáng tin), sự khẩn cấp ("tài khoản sắp khoá"), và thói quen (bấm link, mở file, nhập mật khẩu). Đây thường là *cửa vào đầu tiên* của phần lớn xâm nhập thực tế.

## Các dạng phishing

### 1. Lấy credential (credential harvesting)

Dụ nạn nhân nhập mật khẩu vào một trang đăng nhập giả. Cơ chế đơn giản nhất: trang web nhái giao diện, gửi mật khẩu về kẻ tấn công.

**Giới hạn:** nếu có **MFA**, chỉ mật khẩu là không đủ — cần kỹ thuật dưới đây.

### 2. Vượt MFA bằng reverse proxy (AiTM)

Công cụ như **Evilginx** đứng *giữa* nạn nhân và trang thật (adversary-in-the-middle): nạn nhân đăng nhập qua proxy, kẻ tấn công *bắt lại session cookie* đã qua MFA → dùng cookie để vào mà không cần MFA nữa.

```
Nạn nhân ──▶ [proxy Evilginx] ──▶ trang thật (login + MFA)
                   │
                   └── bắt session cookie đã qua MFA → kẻ tấn công dùng lại
```

Phòng thủ mạnh nhất: **MFA chống phishing** (FIDO2/passkey) — gắn chặt vào tên miền thật nên proxy không bắt được.

### 3. Device-code phishing

Lạm dụng luồng đăng nhập "device code" của OAuth (kiểu đăng nhập trên TV/thiết bị không bàn phím): kẻ tấn công khởi tạo luồng, gửi nạn nhân mã + link *thật* của nhà cung cấp, nạn nhân nhập mã → kẻ tấn công nhận token. Vì link là *thật*, nạn nhân khó nghi.

### 4. Consent phishing (OAuth)

Dụ nạn nhân *cấp quyền* cho một ứng dụng OAuth độc (vd "đọc email của bạn"). Không lấy mật khẩu, nhưng app có token truy cập dữ liệu — và vẫn còn hiệu lực kể cả khi đổi mật khẩu.

## Ví dụ: vì sao MFA thường vẫn bị vượt

Nhiều người tưởng "có MFA là an toàn tuyệt đối". Thực tế: MFA kiểu OTP/push *vẫn* bị AiTM (Evilginx bắt cookie sau MFA) hoặc "MFA fatigue" (spam push tới khi nạn nhân bấm chấp nhận cho đỡ phiền). Chỉ **FIDO2/passkey** (gắn vào origin) mới chặn được AiTM. Đây là lý do khuyến nghị phòng thủ phải nói rõ *loại* MFA, không chỉ "bật MFA".

## Mô phỏng hợp pháp

Trong engagement có phép, **[GoPhish](https://getgophish.com/)** là nền tảng mô phỏng phishing nội bộ phổ biến: gửi chiến dịch tới nhân viên (đã đồng ý), đo tỉ lệ bấm/nhập, phục vụ *đào tạo nhận thức*. Mục tiêu là nâng đề kháng của tổ chức, không phải "gài bẫy".

## Dấu vết & phát hiện (cho blue team)

- **Gateway email**: SPF/DKIM/DMARC fail, tên miền mới đăng ký, tên miền nhìn giống (typosquatting).
- **Đăng nhập bất thường**: vị trí/thiết bị lạ ngay sau một chiến dịch email; session hợp lệ từ IP lạ (dấu hiệu AiTM).
- **Device-code/consent**: cảnh báo khi có luồng device-code hoặc cấp quyền OAuth cho app lạ.
- **Đào tạo + nút "báo cáo phishing"** cho nhân viên là lớp phát hiện rẻ và hiệu quả.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao phishing vượt qua được mọi bản vá kỹ thuật?</p>
<ul class="mcq-opts">
<li>Vì nó khai thác lỗ hổng 0-day</li>
<li data-correct="true">Vì nó khai thác <em>con người</em>, không phải phần mềm</li>
<li>Vì nó mã hóa mạnh</li>
<li>Vì nó chạy ở kernel</li>
</ul>
<div class="mcq-exp">

Phishing dựa vào uy tín giả, khẩn cấp, thói quen của người dùng — không có bản vá nào "vá" được con người, chỉ có đào tạo + kiểm soát quy trình.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Loại MFA nào chống được tấn công AiTM (Evilginx bắt cookie)?</p>
<ul class="mcq-opts">
<li>OTP qua SMS</li>
<li>Push notification</li>
<li data-correct="true">FIDO2 / passkey (gắn vào tên miền thật)</li>
<li>Mọi loại MFA đều an toàn như nhau</li>
</ul>
<div class="mcq-exp">

FIDO2/passkey gắn xác thực vào origin thật, nên reverse proxy không dùng lại được. OTP/push vẫn bị AiTM hoặc MFA fatigue.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Device-code phishing khó bị nghi vì sao?</p>
<ul class="mcq-opts">
<li>Vì nó không cần internet</li>
<li data-correct="true">Vì link nạn nhân bấm là trang đăng nhập <em>thật</em> của nhà cung cấp</li>
<li>Vì nó tắt được MFA</li>
<li>Vì nó dùng mã hóa AES</li>
</ul>
<div class="mcq-exp">

Kẻ tấn công khởi tạo luồng device-code rồi gửi mã + link thật; nạn nhân nhập mã trên trang thật nên khó nghi, còn token lại về tay kẻ tấn công.

</div>
</div>

→ Tiếp theo: [2. HTML smuggling](/initial-access/html-smuggling)
