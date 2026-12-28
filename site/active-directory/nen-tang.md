# 1. Nền tảng AD & Kerberos

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu các khái niệm AD cốt lõi (domain, DC, user/computer, nhóm, SPN, ACL) và luồng xác thực Kerberos ở mức đủ để hiểu *vì sao* AS-REP roasting và Kerberoasting hoạt động.

</div>

## Các khái niệm cốt lõi

- **Domain:** một ranh giới quản trị chứa người dùng, máy tính, nhóm... Tên domain lab của ta là `RTA.LAB`.
- **Domain Controller (DC):** máy chủ chạy AD, giữ cơ sở dữ liệu danh tính (NTDS.dit) và đóng vai trung tâm xác thực. Chiếm được DC là chiếm domain.
- **Đối tượng (object):** user, computer, group... Mỗi cái có nhiều *thuộc tính* (attribute).
- **SID:** định danh bảo mật duy nhất của mỗi đối tượng. Administrator có RID 500.
- **Nhóm (group):** gom quyền. `Domain Admins` là nhóm quyền lực nhất.
- **SPN (Service Principal Name):** "tên dịch vụ" gắn trên tài khoản chạy một dịch vụ (vd `MSSQLSvc/db01.rta.lab:1433`). Rất quan trọng cho [Kerberoasting](/active-directory/kerberoasting).
- **ACL/ACE:** danh sách kiểm soát truy cập trên *mỗi đối tượng* — ai được làm gì với nó (đọc, ghi thuộc tính, đổi mật khẩu, sao chép...). Lạm dụng ACL là nền của [bài ACL](/active-directory/acl).
- **userAccountControl (UAC):** một trường bit điều khiển hành vi tài khoản — trong đó có bit "không yêu cầu Kerberos pre-authentication" rất quan trọng cho [AS-REP roasting](/active-directory/asrep).

## Kerberos trong 5 phút

Kerberos là giao thức xác thực mặc định của AD. Hiểu nó là chìa khóa cho hai kỹ thuật roasting. Có ba bước, với ba loại "vé":

```
1. AS-REQ / AS-REP   (bạn ⇄ DC)
   "Tôi là user X, chứng minh bằng mật khẩu."
   DC trả về TGT (Ticket Granting Ticket) — vé gốc, mã bằng khóa của krbtgt.

2. TGS-REQ / TGS-REP (bạn ⇄ DC)
   "Tôi có TGT, cho tôi vé tới dịch vụ MSSQLSvc/db01."
   DC trả về ST (Service Ticket) — mã bằng khóa (= hash mật khẩu) của tài khoản chạy dịch vụ đó.

3. AP-REQ           (bạn ⇄ dịch vụ)
   "Đây là ST của tôi." Dịch vụ giải mã bằng khóa của chính nó → cho vào.
```

Hai chi tiết quyết định toàn bộ chủ đề roasting:

### Chi tiết 1 — Pre-authentication (cho AS-REP roasting)

Ở bước 1, bình thường bạn phải *chứng minh biết mật khẩu* bằng cách gửi một dấu thời gian đã mã hóa bằng hash mật khẩu của mình (gọi là **pre-authentication**). DC chỉ trả TGT nếu giải mã được.

Nhưng một số tài khoản bị đặt cờ **"Do not require Kerberos preauthentication"** (bit `DONT_REQ_PREAUTH` trong UAC). Với chúng, DC trả về AS-REP *mà không cần bạn chứng minh gì cả*. Trong AS-REP có một phần được mã bằng hash mật khẩu của tài khoản đó → bạn mang về crack offline. Đó là [AS-REP roasting](/active-directory/asrep).

### Chi tiết 2 — Service Ticket mã bằng hash service account (cho Kerberoasting)

Ở bước 2, ST được mã bằng *khóa của tài khoản chạy dịch vụ* — mà khóa đó dẫn xuất từ **mật khẩu của tài khoản**. Mấu chốt: **bất kỳ user đã xác thực nào cũng xin được ST cho bất kỳ SPN nào.** Nghĩa là bạn — một user thường — xin được vé mã bằng hash của service account, rồi crack offline để lấy mật khẩu của nó. Đó là [Kerberoasting](/active-directory/kerberoasting).

## Vì sao "crack offline" lại nguy hiểm

Cả hai kỹ thuật đều cho bạn một *mẩu dữ liệu mã hóa bằng hash mật khẩu*, mang về máy mình thử hàng triệu mật khẩu mỗi giây **mà DC không hề hay biết**. Không có khóa tài khoản, không có cảnh báo đăng nhập sai. Đây là lý do mật khẩu yếu trên service account cực kỳ nguy hiểm.

Loại mã hóa (*encryption type*) ảnh hưởng lớn tới tốc độ crack:
- **RC4** (etype 23, `$krb5...$23$`): yếu, crack rất nhanh. Kẻ tấn công *thích* RC4.
- **AES** (etype 17/18): mạnh hơn nhiều, crack chậm hơn hẳn.

::: info Thay đổi lớn năm 2026: Microsoft siết RC4
Từ tháng 1/2026, Microsoft bắt đầu lộ trình (liên quan **CVE-2026-20833**) chuyển DC sang chỉ dùng AES cho vé service theo mặc định, loại dần RC4. Với AD đã cập nhật và bật *Enforcement*, tài khoản không khai báo `msDS-SupportedEncryptionTypes` sẽ được coi là **AES-only**, khiến Kerberoasting ra vé AES (khó crack hơn) thay vì RC4. Đây là tin tốt cho phòng thủ. Khi luyện trên máy/HTB cũ bạn vẫn gặp RC4; trên môi trường mới, đừng ngạc nhiên nếu chỉ nhận được vé AES. Chi tiết ở [phần phòng thủ](/active-directory/phong-thu#rc4-2026).
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. TGT và Service Ticket (ST) được mã bằng khóa của ai?</p>
<ul class="mcq-opts">
<li>Cả hai mã bằng mật khẩu của bạn</li>
<li data-correct="true">TGT mã bằng khóa <code>krbtgt</code>; ST mã bằng khóa (từ mật khẩu) của tài khoản chạy dịch vụ</li>
<li>Cả hai mã bằng khóa của DC</li>
<li>TGT mã bằng AES, ST mã bằng RC4 luôn</li>
</ul>
<div class="mcq-exp">

Việc ST mã bằng hash service account chính là nền của Kerberoasting.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao tài khoản tắt pre-authentication lại nguy hiểm?</p>
<ul class="mcq-opts">
<li data-correct="true">DC trả AS-REP mà không cần chứng minh mật khẩu; trong đó có phần mã bằng hash của tài khoản để crack offline</li>
<li>Nó cho phép đăng nhập không mật khẩu vào mọi dịch vụ</li>
<li>Nó tự động là Domain Admin</li>
<li>Nó vô hiệu hóa logging</li>
</ul>
<div class="mcq-exp">

Đây là AS-REP roasting — lấy hash để bẻ offline mà không cần tài khoản nào.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Vì sao bất kỳ user đã xác thực nào cũng kerberoast được?</p>
<ul class="mcq-opts">
<li>Vì mọi user đều là admin</li>
<li>Vì DC không mã hóa service ticket</li>
<li>Vì service account luôn dùng mật khẩu yếu</li>
<li data-correct="true">Vì cấp service ticket cho bất kỳ SPN nào là hành vi bình thường của Kerberos; DC không kiểm tra quyền ở bước cấp vé</li>
</ul>
<div class="mcq-exp">

ST mã bằng hash service account, nên ai xin cũng lấy được vé để crack offline.

</div>
</div>

<div class="mcq">
<p class="mcq-q">4. Vì sao kẻ tấn công thích vé RC4 (etype 23) hơn AES?</p>
<ul class="mcq-opts">
<li data-correct="true">RC4 yếu, crack nhanh hơn AES rất nhiều</li>
<li>RC4 mã hóa mạnh hơn nên khó bị phát hiện</li>
<li>AES không crack được nên vô dụng</li>
<li>RC4 cho quyền cao hơn</li>
</ul>
<div class="mcq-exp">

Lộ trình siết RC4 2026 của Microsoft (CVE-2026-20833) chính là để buộc vé service dùng AES, khó crack hơn.

</div>
</div>

→ Tiếp theo: [2. Liệt kê domain](/active-directory/liet-ke)
