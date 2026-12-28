# Tự kiểm tra — Active Directory

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Cuối trang có thử thách tổng hợp nối cả chuỗi.

</div>

## Phần 1 — Nền tảng

**1. TGT và Service Ticket (ST) khác nhau thế nào? Mỗi loại mã bằng khóa của ai?**

::: details Đáp án
TGT là vé gốc do DC cấp sau khi bạn xác thực, mã bằng khóa của `krbtgt`. ST là vé tới một dịch vụ cụ thể, mã bằng khóa (dẫn xuất từ mật khẩu) của *tài khoản chạy dịch vụ đó*. Việc ST mã bằng hash service account chính là nền của Kerberoasting. Xem [nền tảng](/active-directory/nen-tang).
:::

**2. Vì sao AS-REP roasting không cần tài khoản, còn Kerberoasting thì cần?**

::: details Đáp án
AS-REP roasting lạm dụng bước AS-REP: với tài khoản tắt pre-auth, DC trả AS-REP trước khi xác thực → không cần là ai. Kerberoasting lạm dụng bước TGS-REQ, mà để xin ST bạn phải đã có TGT → phải có một tài khoản hợp lệ.
:::

## Phần 2 — Kỹ thuật

**3. `nxc ldap DC -u user -p pass --asreproast out.txt` trả về rỗng. Nêu hai lý do có thể.**

::: details Đáp án
(a) Không có tài khoản nào bị đặt cờ `DONT_REQ_PREAUTH` trong domain — không có mục tiêu roastable. (b) Có nhưng tài khoản của bạn/bộ lọc không thấy, hoặc tên user sai. Có thể thử `GetNPUsers.py -no-pass -usersfile` với danh sách tên để kiểm tra độc lập.
:::

**4. Bạn kerberoast và nhận hash `$krb5tgs$18$...`. hashcat mode nào? Dễ hay khó crack hơn `$23$`?**

::: details Đáp án
`$18$` là AES256 → hashcat mode **19700** (AES128 `$17$` → 19600; RC4 `$23$` → 13100). AES **khó crack hơn nhiều** so với RC4. Nhận được vé AES thường nghĩa môi trường đã siết RC4 (xem [cập nhật 2026](/active-directory/phong-thu#rc4-2026)).
:::

**5. Bạn có `GenericWrite` trên một user không có SPN. Làm sao kerberoast được họ?**

::: details Đáp án
Targeted Kerberoasting: dùng `GenericWrite` để *tự gán* một `servicePrincipalName` tạm cho user đó, xin ST (kerberoast), crack, rồi xóa SPN để dọn dấu vết. `GenericWrite` cho phép ghi thuộc tính, và `servicePrincipalName` là một thuộc tính ghi được. Xem [Kerberoasting](/active-directory/kerberoasting) và [ACL](/active-directory/acl).
:::

**6. Vì sao quyền DCSync tương đương "sở hữu domain" dù tài khoản không ở nhóm Domain Admins?**

::: details Đáp án
DCSync lấy được hash *mọi* tài khoản, gồm Administrator (→ pass-the-hash) và `krbtgt` (→ Golden Ticket, kiểm soát lâu dài). Chỉ cần hai quyền replication trên domain là đủ, không cần là Domain Admin. Xem [ACL](/active-directory/acl).
:::

## Phần 3 — Phòng thủ

**7. Event ID nào, với giá trị trường nào, là dấu hiệu AS-REP roasting? Và Kerberoasting?**

::: details Đáp án
AS-REP roasting: **4768** (cấp TGT) với **Pre-Authentication Type = 0**. Kerberoasting: **4769** (cấp ST) với **Ticket Encryption Type = 0x17** (RC4), nhất là khi một tài khoản xin nhiều ST cho nhiều SPN liên tiếp. Xem [phòng thủ](/active-directory/phong-thu).
:::

**8. Biện pháp khắc phục hiệu quả nhất cho Kerberoasting là gì, và vì sao?**

::: details Đáp án
Dùng gMSA hoặc mật khẩu ≥25–30 ký tự ngẫu nhiên cho service account — vì crack diễn ra offline nên biện pháp *phát hiện* chỉ là bổ trợ; chặn tận gốc là làm cho hash *không thể crack* trong thời gian thực tế. Chuyển sang AES và loại RC4 (lộ trình 2026) cũng làm vé khó crack hơn nhiều.
:::

## Thử thách tổng hợp

Trên [lab AD](/lab/active-directory), đi **trọn đồ thị tấn công** chỉ với tài khoản khởi đầu `hoc.vien / Welcome2026`:

1. Liệt kê → tìm tài khoản, SPN, mô tả đáng ngờ.
2. Spray → chiếm `minh.pham`, lấy flag `kinhdoanh`.
3. AS-REP roast `lan.tran` → crack → lấy flag `ketoan`.
4. Kerberoast `svc_sql` → crack → lấy flag `sql`.
5. Dùng ACL của `svc_sql` đổi mật khẩu `quan.ly` → lấy flag `hatang`.
6. Kiểm chứng `quan.ly` có quyền DCSync (đọc ACL domain).

Lấy đủ 4 flag chạy được trên Samba (`kinhdoanh`, `ketoan`, `sql`, `hatang`) và viết 2–3 câu "vì sao + khắc phục" cho mỗi bước. Sau đó ra **HTB Forest/Sauna** để chạy *đầu-cuối* cả DCSync và pass-the-hash trên Windows thật. Xem [máy theo chủ đề](/luyen-tap/may-theo-chu-de#active-directory).

→ Củng cố bằng thực hành: [Luyện tập ngoài](/luyen-tap/) · Học tiếp: [Active Directory nâng cao](/ad-nangcao/) (ADCS, relay, delegation, trust)
