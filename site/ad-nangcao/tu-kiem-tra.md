# Tự kiểm tra — Active Directory nâng cao

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Chương này nặng về khái niệm — nếu câu nào mơ hồ, quay lại đúng bài. Thực hành thật trên [GOAD/HTB](/luyen-tap/ad-lab-lon).

</div>

## Phần 1 — ADCS

**1. Vì sao một chứng chỉ client-auth nguy hiểm hơn một mật khẩu bị lộ?**

::: details Đáp án
Chứng chỉ chứng minh danh tính qua chữ ký CA, độc lập với mật khẩu, và có thời hạn dài (thường nhiều năm). Nó *vẫn dùng được kể cả sau khi nạn nhân đổi mật khẩu* → là đường persistence. Mật khẩu bị lộ thì mất tác dụng ngay khi đổi. Xem [ADCS nền tảng](/ad-nangcao/adcs-nen-tang).
:::

**2. ESC1 và ESC8 khác nhau ở điều kiện khai thác thế nào?**

::: details Đáp án
ESC1 cần một *template cấu hình sai* (`ENROLLEE_SUPPLIES_SUBJECT` + client auth + Domain Users enroll được) — bạn tự khai danh tính khi xin cert. ESC8 *không* cần template sai; nó cần Web Enrollment bật NTLM mà thiếu EPA, rồi bạn coerce + relay xác thực của một máy (thường DC) để lấy cert của máy đó. ESC1 là lỗi template; ESC8 là lỗi relay.
:::

**3. Trong `certipy req`, cờ `-upn` và `-sid` để làm gì?**

::: details Đáp án
`-upn` khai danh tính muốn mạo nhận (điền vào SAN) — lạm dụng `ENROLLEE_SUPPLIES_SUBJECT`. `-sid` cung cấp SID của nạn nhân, cần cho các bản AD đã vá CVE-2022-26931/26923 vốn buộc chứng chỉ gắn SID. Thiếu `-sid`, cert có thể không được DC chấp nhận để xác thực. Xem [ESC1](/ad-nangcao/adcs-esc1).
:::

## Phần 2 — Relay, coerce, delegation

**4. Vì sao kẻ tấn công relay NTLM *không cần* biết mật khẩu/hash của nạn nhân?**

::: details Đáp án
Relay chỉ đóng vai "người chuyển thư": nhận thông điệp thách-đáp NTLM từ nạn nhân rồi chuyển nguyên vẹn sang dịch vụ đích. Dịch vụ đích xác thực nạn nhân, còn kẻ tấn công chỉ chuyển tiếp — không bao giờ cần giải mã hay biết bí mật. Đây là lý do SMB signing/EPA (ràng phiên với bên thật sự biết bí mật) mới chặn được. Xem [relay & coerce](/ad-nangcao/relay-coerce).
:::

**5. Bạn có `GenericWrite` trên đối tượng máy `FILES01$`. Mô tả đường biến quyền đó thành shell trên FILES01.**

::: details Đáp án
RBCD: (1) tạo tài khoản máy `EVIL$` (MachineAccountQuota mặc định cho phép); (2) dùng GenericWrite ghi `msDS-AllowedToActOnBehalfOfOtherIdentity` của FILES01$ để cho EVIL$ được ủy quyền; (3) S4U (`getST.py -impersonate administrator`) xin service ticket tới FILES01 với tư cách administrator; (4) dùng vé đó truy cập/secretsdump FILES01. Xem [delegation](/ad-nangcao/delegation).
:::

**6. Vì sao SMB signing bắt buộc chặn được relay mà không vá "lỗ hổng" nào?**

::: details Đáp án
Signing yêu cầu mỗi gói SMB sau xác thực được ký bằng khóa phiên dẫn xuất từ quá trình xác thực. Kẻ relay chỉ chuyển tiếp thông điệp xác thực, không nắm khóa phiên, nên không ký được gói tiếp theo → phiên bị từ chối. Nó gắn phiên với bên thực sự biết bí mật, phá vai trò trung gian. Relay không phải lỗ hổng phần mềm mà là thiếu xác minh nguồn gốc phiên.
:::

## Phần 3 — Trust & phòng thủ

**7. Vì sao "ranh giới bảo mật của AD là forest, không phải domain"?**

::: details Đáp án
Trong cùng forest, SID filtering không lọc SID nội bộ, nên chiếm một domain con (lấy hash krbtgt của nó) đủ để rèn vé liên-domain nhồi SID Enterprise Admins và leo lên forest root. Tách domain không cô lập thật; chỉ tách forest (SID filtering bật) mới là ranh giới đáng tin. Xem [trust](/ad-nangcao/trust).
:::

**8. Vì sao "Golden Certificate" là đường persistence đặc biệt khó gỡ?**

::: details Đáp án
Nó dùng chính *khóa riêng của CA* để rèn chứng chỉ hợp lệ cho bất kỳ ai, vô thời hạn. Không reset mật khẩu, không thu hồi từng cert nào xử lý được, vì kẻ tấn công rèn cert mới tùy ý. Khắc phục triệt để là *thay khóa CA / dựng lại PKI*. Vì thế phải bảo vệ máy CA ngang DC. Xem [phòng thủ](/ad-nangcao/phong-thu#golden-certificate).
:::

## Thử thách tổng hợp (Windows thật)

Chương này cần Windows AD. Lộ trình thực hành đề xuất:

1. **HTB EscapeTwo** — chạy chuỗi tới ADCS ESC1 (và ESC4), lấy cert → auth → domain.
2. **GOAD / GOAD-Light** — dựng lab nhiều domain, thực hành: coerce + relay (ESC8), RBCD từ một cạnh GenericWrite, và trust child → parent.
3. Với mỗi kỹ thuật, viết 3–4 câu *vì sao khai thác được + khắc phục + cách phát hiện (Event ID)* — đây là chất liệu báo cáo thật.

Làm được chuỗi coerce → relay → cert DC → DCSync trên GOAD nghĩa là bạn đã nắm phần "đáng tiền" nhất của pentest AD.

→ Xem [Lab AD lớn (GOAD)](/luyen-tap/ad-lab-lon) để dựng môi trường, hoặc quay lại [Lộ trình](/lo-trinh).
