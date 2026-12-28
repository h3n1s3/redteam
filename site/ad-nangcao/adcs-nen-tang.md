# 1. ADCS — nền tảng

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu ADCS/PKI là gì, vì sao chứng chỉ tương đương danh tính, và biết dùng Certipy để liệt kê template chứng chỉ cấu hình sai.

</div>

## Hiểu: ADCS và PKI là gì

**AD Certificate Services (ADCS)** là vai trò máy chủ của Windows cung cấp một hạ tầng khóa công khai (**PKI**): nó tạo, cấp và quản lý **chứng chỉ số**. Trong AD, chứng chỉ được dùng cho nhiều việc — mã hóa, ký, và quan trọng nhất với chúng ta: **xác thực** (đăng nhập bằng smart card, VPN, Wi-Fi...).

Các thành phần cần nhớ:

- **CA (Certificate Authority):** máy chủ ký và cấp chứng chỉ. "Nguồn tin cậy" của cả PKI. Chiếm được khóa riêng của CA = giả mạo *mọi* chứng chỉ (xem Golden Certificate ở [phòng thủ](/ad-nangcao/phong-thu)).
- **Certificate Template:** khuôn mẫu định nghĩa *ai được xin* loại chứng chỉ nào, với *thuộc tính gì*. Phần lớn lỗ hổng ADCS nằm ở template cấu hình sai.
- **EKU (Extended Key Usage):** quy định chứng chỉ dùng để làm gì. EKU **Client Authentication** (hoặc Smart Card Logon, Any Purpose, hoặc không EKU) nghĩa là chứng chỉ *dùng để đăng nhập được* — đây là thứ kẻ tấn công săn.
- **Web Enrollment:** giao diện web (`/certsrv/`) để xin chứng chỉ qua HTTP — là bề mặt cho [ESC8](/ad-nangcao/adcs-esc8).

## Hiểu: vì sao chứng chỉ = danh tính

Khi bạn có một chứng chỉ với EKU cho phép client authentication **và** nó định danh bạn là user X, bạn dùng nó để xin TGT Kerberos *với tư cách X* (qua PKINIT). Nói cách khác, chứng chỉ chứng minh "tôi là X" thay cho mật khẩu.

Hai điểm khiến điều này nguy hiểm:

1. **Chứng chỉ không đổi theo mật khẩu.** Chứng chỉ có thời hạn dài (thường nhiều năm) và **vẫn hợp lệ kể cả khi nạn nhân đổi mật khẩu**. Nó là một đường *persistence* tuyệt vời.
2. **Nếu template cho phép bạn tự chọn danh tính**, bạn xin được chứng chỉ "là Administrator" — đây chính là [ESC1](/ad-nangcao/adcs-esc1).

Có một họ lỗ hổng ESC (ESC1 đến ESC16+) do SpecterOps đặt tên, mỗi cái là một kiểu cấu hình sai. Chương này tập trung hai cái quan trọng và phổ biến nhất: **ESC1** (template tự chọn danh tính) và **ESC8** (relay tới Web Enrollment).

## Làm: liệt kê ADCS với Certipy

[Certipy](https://github.com/ly4k/Certipy) (phiên bản 5.x) là công cụ chủ lực. Lệnh `find` truy vấn LDAP để liệt kê CA và template, đồng thời chấm điểm lỗ hổng:

```bash
certipy find \
    -u 'attacker@corp.local' -p 'Passw0rd!' \
    -dc-ip '10.0.0.100' -text \
    -enabled -hide-admins
```

Giải thích vài cờ:
- `-text` — xuất kết quả ra file văn bản dễ đọc (cũng có `-json`, `-csv`, hoặc `-bloodhound` để nạp vào BloodHound).
- `-enabled` — chỉ xét các template *đang bật* (có thể enroll được).
- `-hide-admins` — bỏ bớt các quyền admin mặc định cho gọn.

Certipy sẽ gắn nhãn như `ESC1 : Enrollee supplies subject and template allows client authentication` cho từng template có vấn đề. Đây là điểm khởi đầu: đọc kết quả, tìm template bị gắn ESC nào, rồi sang bài tương ứng.

::: warning Điểm mù của Certipy với Web Enrollment
`certipy find` chỉ soi *CA host*. Nó **không** dò Web Enrollment chạy trên một máy IIS riêng. Nếu kết quả báo Web Enrollment `Enabled: False`, vẫn có thể có một máy IIS khác expose `/certsrv/` — đáng kiểm tra thủ công cho [ESC8](/ad-nangcao/adcs-esc8).
:::

### Nhận diện ESC1 trong kết quả

Một template dính ESC1 khi hội đủ:
- **Cho phép client authentication** (EKU Client Authentication / Smart Card Logon / Any Purpose / không EKU).
- Có cờ **`ENROLLEE_SUPPLIES_SUBJECT`** — nghĩa là *người xin tự điền danh tính* vào chứng chỉ.
- **Domain Users được phép enroll** (quyền enrollment rộng).

Ba điều đó cộng lại: một user thường xin được chứng chỉ, *tự khai mình là Administrator*, và chứng chỉ đó dùng để đăng nhập. Đó là [ESC1](/ad-nangcao/adcs-esc1).

## Chứng minh (trên môi trường Windows thật)

Trên một máy HTB có ADCS (vd **EscapeTwo**) hoặc GOAD, chạy `certipy find` và trả lời:

1. Có bao nhiêu CA? Tên CA là gì?
2. Template nào bị Certipy gắn nhãn ESC? Nhãn nào?
3. Với template ESC1, EKU của nó là gì, và nhóm nào được phép enroll?

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao một chứng chỉ client-auth nguy hiểm hơn một mật khẩu bị lộ?</p>
<ul class="mcq-opts">
<li data-correct="true">Nó xác thực độc lập với mật khẩu và vẫn dùng được kể cả sau khi nạn nhân đổi mật khẩu</li>
<li>Nó ngắn hơn nên dễ dùng</li>
<li>Nó tự động là Domain Admin</li>
<li>Nó không bị log</li>
</ul>
<div class="mcq-exp">

Chứng chỉ là đường persistence bền: chỉ hết hạn hoặc bị thu hồi (revoke) mới vô hiệu.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. <code>ENROLLEE_SUPPLIES_SUBJECT</code> nghĩa là gì?</p>
<ul class="mcq-opts">
<li>CA tự chọn danh tính ghi vào chứng chỉ</li>
<li data-correct="true">Người xin tự điền danh tính (SAN) vào chứng chỉ</li>
<li>Chứng chỉ không có danh tính</li>
<li>Chỉ admin mới xin được</li>
</ul>
<div class="mcq-exp">

Kết hợp với client-auth + Domain Users enroll được = ESC1: tự khai mình là Administrator.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. EKU nào khiến một chứng chỉ "dùng để đăng nhập được"?</p>
<ul class="mcq-opts">
<li>Document Signing</li>
<li>Encrypting File System</li>
<li data-correct="true">Client Authentication (hoặc Smart Card Logon, Any Purpose, không EKU)</li>
<li>Code Signing</li>
</ul>
<div class="mcq-exp">

Chỉ chứng chỉ có các EKU này mới dùng để xin TGT (PKINIT) — thứ kẻ tấn công săn.

</div>
</div>

→ Tiếp theo: [2. ADCS — ESC1](/ad-nangcao/adcs-esc1)
