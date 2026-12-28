# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết mỗi kỹ thuật AD để lại sự kiện log nào (Event ID cụ thể), cách phát hiện, và cách khắc phục. Kèm cập nhật quan trọng 2026 về RC4.

</div>

## Vì sao phần này quan trọng với red team

Phần lớn kỹ thuật AD ở chủ đề này *không* phải lỗ hổng phần mềm — chúng là hành vi hợp lệ bị lạm dụng. Nên phát hiện không dựa vào "có lỗ hổng", mà dựa vào **nhận ra mẫu bất thường** trong log. Hiểu điều này giúp bạn (a) viết khuyến nghị khắc phục có giá trị, và (b) biết hành động nào ồn để cân nhắc khi cần kín.

## Sự kiện log theo kỹ thuật

| Kỹ thuật | Event ID (DC) | Dấu hiệu phát hiện |
| --- | --- | --- |
| Password spraying | **4771** (Kerberos pre-auth thất bại, mã lỗi `0x18`) và/hoặc 4625 | Nhiều tài khoản khác nhau cùng sai trong thời gian ngắn từ một nguồn |
| AS-REP roasting | **4768** (cấp TGT) với **Pre-Authentication Type = 0** | TGT cấp cho tài khoản mà không hề pre-auth |
| Kerberoasting | **4769** (cấp service ticket) với **Ticket Encryption Type = 0x17** (RC4) | Một tài khoản xin nhiều ST cho nhiều SPN trong thời gian ngắn, nhất là với RC4 |
| Lạm dụng ACL | **4738** (user bị sửa), **5136** (đối tượng thư mục bị sửa) | Thay đổi ACL/thuộc tính bất thường (gán SPN, đổi mk, sửa DACL) |
| DCSync | **4662** với quyền replication (GUID `1131f6aa`/`1131f6ad`) | Yêu cầu replication từ một nguồn *không phải DC* |

::: tip Đọc các Event ID quan trọng
- **4768** là "đã cấp TGT". Trường **Pre-Authentication Type**: giá trị `2` là bình thường (PA-ENC-TIMESTAMP, tức có pre-auth); giá trị **`0`** nghĩa *không* pre-auth — dấu hiệu AS-REP roasting. Microsoft khuyến nghị mọi tài khoản đều nên bật pre-auth.
- **4769** là "đã cấp service ticket". Trường **Ticket Encryption Type**: `0x12` = AES256, `0x11` = AES128 (bình thường); **`0x17`** = RC4 — nên giám sát vì là mục tiêu ưa thích của Kerberoasting.
- **4771** là "Kerberos pre-auth thất bại". Mã lỗi **`0x18`** = sai mật khẩu. Nhiều 4771 với `0x18` trên nhiều tài khoản trong vài phút là dấu hiệu spraying. Lưu ý: event này *không* sinh ra cho tài khoản đã tắt pre-auth.
:::

## Khắc phục từng kỹ thuật

### Password spraying
- **Mật khẩu mạnh, cấm mật khẩu phổ biến** (password filter / banned-password list). Đây là biện pháp hiệu quả nhất.
- Bật **MFA** ở mọi nơi có thể.
- Cấu hình **lockout** hợp lý và cảnh báo khi `badPwdCount` tăng rải trên nhiều tài khoản.

### AS-REP roasting
- **Bật pre-authentication cho mọi tài khoản.** Rà soát định kỳ tài khoản có cờ `DONT_REQ_PREAUTH` và loại bỏ nếu không thật sự cần.
- Nếu buộc phải tắt (ứng dụng cũ), đặt mật khẩu *rất dài, ngẫu nhiên* cho tài khoản đó để không crack được.

### Kerberoasting
- Service account dùng **Group Managed Service Accounts (gMSA)** hoặc mật khẩu ≥ 25–30 ký tự ngẫu nhiên → không crack nổi offline.
- Giảm tối đa số tài khoản *người dùng thường* có SPN; không để service account trong nhóm quyền cao.
- Chuyển sang **AES** (xem dưới).

### Lạm dụng ACL
- Rà soát ACL định kỳ bằng chính BloodHound (blue team cũng dùng được!): tìm quyền thừa, ForceChangePassword, WriteDACL lạ.
- Áp dụng đặc quyền tối thiểu; dọn các uỷ quyền (delegation) cũ không còn cần.
- Bảo vệ nhóm nhạy cảm bằng *Protected Users* và *AdminSDHolder*.

### DCSync
- Giám sát **4662** cho yêu cầu replication từ nguồn không phải DC — đây là tín hiệu gần như chắc chắn.
- Rà các principal có quyền *Get-Changes* / *Get-Changes-All* trên domain; chỉ DC và tài khoản hợp lệ được có.
- Đổi mật khẩu `krbtgt` (hai lần) nếu nghi ngờ bị lộ.

## Cập nhật 2026: Microsoft siết RC4 {#rc4-2026}

Một thay đổi lớn ảnh hưởng trực tiếp tới Kerberoasting, liên quan **CVE-2026-20833** (rò rỉ thông tin qua vé service mã hóa yếu). Microsoft triển khai theo lộ trình nhiều giai đoạn:

- **13/1/2026 — Giai đoạn triển khai ban đầu:** bản vá thêm *sự kiện kiểm toán* (cảnh báo) khi còn dùng RC4, và thêm khóa registry `RC4DefaultDisablementPhase`. Cài bản vá *chưa* tự khắc phục — vẫn cần bật Enforcement thủ công.
- **14/4/2026 — Giai đoạn Enforcement (có thể rollback):** đổi mặc định của KDC. Tài khoản *không* khai báo `msDS-SupportedEncryptionTypes` sẽ được coi là **AES-only** (`DefaultDomainSupportedEncTypes = 0x18`). Từ mốc này không tắt được auditing.
- **Từ 7/2026 — Giai đoạn Enforcement cứng:** bản vá gỡ bỏ khóa `RC4DefaultDisablementPhase`; Enforcement được bật theo chương trình.

Ý nghĩa với bạn:
- Trên AD **đã cập nhật và bật Enforcement**, Kerberoasting sẽ nhận **vé AES** (etype 17/18) thay vì RC4 — crack khó hơn rất nhiều. Đây là thắng lợi cho phòng thủ.
- Giám sát các sự kiện **KDCSVC 201–209** trong System log để biết tài khoản/thiết bị nào còn phụ thuộc RC4 *trước khi* bật Enforcement.
- Nếu còn dịch vụ bắt buộc RC4, khai báo rõ RC4 trong `msDS-SupportedEncryptionTypes` của riêng dịch vụ đó (vd `0x24` = RC4 kèm khóa phiên AES), thay vì để RC4 mở toàn domain.

::: info Vì sao red team cần biết điều này
Khi đi đánh một môi trường năm 2026+, đừng ngạc nhiên nếu Kerberoasting chỉ ra vé AES và không crack nổi — đó là dấu hiệu khách hàng đã vá đúng. Trong báo cáo, hãy *ghi nhận* điều này như một điểm mạnh, và chuyển trọng tâm sang các service account vẫn còn khai báo RC4 hoặc dùng mật khẩu yếu. Lộ trình trên có thể đã qua nhiều mốc tùy thời điểm bạn đọc — luôn kiểm chứng trạng thái thực tế của DC (`RC4DefaultDisablementPhase`, `DefaultDomainSupportedEncTypes`) theo KB chính thức.
:::

## Góc nhìn báo cáo

Với mỗi phát hiện AD, trình bày đủ ba phần: **(1)** đường tấn công cụ thể (ưu tiên kèm sơ đồ BloodHound), **(2)** cấu hình sai gốc rễ (quyền thừa / mật khẩu yếu / cờ nguy hiểm), **(3)** khắc phục theo đặc quyền tối thiểu + cách giám sát (Event ID cụ thể). Chính phần (3) biến một bản "đã chiếm được domain" thành một báo cáo khách hàng thực sự dùng được.

→ Tiếp theo: [Tự kiểm tra](/active-directory/tu-kiem-tra)
