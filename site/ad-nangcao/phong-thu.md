# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết cách phát hiện và khắc phục các kỹ thuật nâng cao (ADCS, relay/coerce, delegation, trust), và hiểu vì sao chúng khó vá hơn lỗi cấu hình cơ bản.

</div>

## Vì sao chương này khó phòng thủ hơn

Các kỹ thuật ở đây lạm dụng *tính năng lõi* của Windows (chứng chỉ, NTLM, delegation, trust), nên không thể "tắt" mà phải *cấu hình đúng* và *giám sát*. Với red team, điều này nghĩa là khuyến nghị khắc phục phải cụ thể và khả thi, không chỉ "hãy vá".

## ADCS

**Phát hiện:**
- Sự kiện cấp chứng chỉ bất thường: Event **4886/4887** (yêu cầu/cấp chứng chỉ) trên CA — chú ý chứng chỉ có SAN khác chủ thể (dấu hiệu ESC1), hoặc cấp cho tài khoản máy bất ngờ (ESC8).
- Dùng chính [Certipy](https://github.com/ly4k/Certipy) hoặc [PSPKIAudit](https://github.com/GhostPack/PSPKIAudit) để *tự audit* template như kẻ tấn công.

**Khắc phục:**
- **ESC1:** bỏ cờ `ENROLLEE_SUPPLIES_SUBJECT` trên template client-auth; siết quyền enroll (không để Domain Users enroll template nhạy cảm); bật yêu cầu phê duyệt của manager.
- **ESC8:** bật **EPA** trên Web Enrollment và **tắt NTLM** ở đó; tốt nhất gỡ Web Enrollment nếu không dùng.
- Cài các bản vá liên quan (CVE-2022-26923/26931) buộc chứng chỉ gắn SID.
- **Thu hồi (revoke)** mọi chứng chỉ nghi bị lạm dụng — nhớ rằng reset mật khẩu *không* vô hiệu hóa chứng chỉ.

::: danger Golden Certificate
Nếu kẻ tấn công lấy được **khóa riêng của CA** (vd qua `certipy ca ... -backup` khi đã là admin trên CA), chúng rèn được chứng chỉ cho *bất kỳ ai*, vô thời hạn — gọi là **Golden Certificate**, một đường persistence rất khó gỡ. Khắc phục duy nhất triệt để là *thay khóa CA* (dựng lại PKI). Bảo vệ máy CA như bảo vệ DC.
:::

## NTLM relay & coerce

**Phát hiện:**
- Kết nối SMB/HTTP bất thường từ DC hoặc máy chủ tới một host lạ (dấu hiệu bị coerce).
- Nhiều yêu cầu RPC tới các giao diện MS-RPRN/MS-EFSR/MS-DFSNM.

**Khắc phục:**
- **Bắt buộc SMB signing** (nhất là trên DC) — chặn relay tới SMB.
- **Bật EPA + LDAP signing + channel binding** — chặn relay tới HTTP/LDAPS.
- **Tắt NTLM** ở nơi có thể; ưu tiên Kerberos.
- Giảm bề mặt coerce: tắt Print Spooler trên DC (chặn PrinterBug); chặn lưu lượng RPC từ mạng không tin cậy tới DC.
- Egress/segmentation: không cho DC mở kết nối tùy tiện ra ngoài.

## Kerberos delegation

**Phát hiện:**
- Kiểm kê định kỳ tài khoản có cờ delegation: unconstrained (`TRUSTED_FOR_DELEGATION`), constrained (`msDS-AllowedToDelegateTo`), RBCD (`msDS-AllowedToActOnBehalfOfOtherIdentity`).
- Tài khoản máy mới tạo bất thường (dấu hiệu lạm dụng MachineAccountQuota cho RBCD).

**Khắc phục:**
- **Loại bỏ unconstrained delegation** ở mọi nơi có thể — nó gần như không còn cần thiết; thay bằng constrained/RBCD.
- Đặt tài khoản nhạy cảm vào nhóm **Protected Users** và/hoặc gắn cờ *"Account is sensitive and cannot be delegated"* — ngăn vé của họ bị delegation.
- **Đặt `MachineAccountQuota = 0`** để user thường không tạo được tài khoản máy (chặn bước đầu của RBCD).
- Rà ACL trên đối tượng máy (GenericWrite) — đây là cạnh dẫn tới RBCD.

## Trust

**Phát hiện:**
- Giám sát việc dùng inter-realm TGT bất thường; Event **4769** cho service ở domain cha từ principal domain con lạ.
- Kiểm tra cấu hình trust: SID filtering có bật không, SID history có bị bật trên trust inter-forest không.

**Khắc phục:**
- **Bật SID filtering** trên các trust (mặc định bật cho inter-forest; kiểm tra kỹ).
- Coi **forest** là ranh giới bảo mật: đặt tài sản quan trọng ở forest riêng, không chỉ domain riêng.
- Đổi mật khẩu `krbtgt` (hai lần) và trust key nếu nghi domain con bị lộ.
- Giám sát và hạn chế thành viên **Enterprise Admins**.

## Nguyên tắc chung cho báo cáo

Các phát hiện nâng cao thường cho phép **chiếm domain/forest nhanh**, nên trong báo cáo hãy:
1. Xếp chúng ở mức rủi ro cao nhất, nêu rõ đường đi (coerce → relay → cert DC → DCSync chẳng hạn).
2. Chỉ ra *gốc rễ* là tính năng bị cấu hình sai (template, thiếu signing/EPA, unconstrained delegation), không phải "lỗ hổng phần mềm".
3. Khuyến nghị khắc phục theo đặc quyền tối thiểu + giám sát (Event ID cụ thể), và nhấn mạnh các đường **persistence** khó gỡ (Golden Certificate, chứng chỉ đã cấp) để khách hàng xử lý đúng mức.

→ Tiếp theo: [Tự kiểm tra](/ad-nangcao/tu-kiem-tra)
