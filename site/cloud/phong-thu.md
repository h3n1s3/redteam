# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết log/dịch vụ nào phát hiện tấn công cloud và cách khắc phục các lỗi cấu hình kinh điển.

</div>

## Log là bạn thân nhất

Cloud ghi lại gần như mọi lời gọi API — đây là lợi thế lớn cho phòng thủ nếu biết dùng:

| Nền tảng | Nguồn log/giám sát |
| --- | --- |
| **AWS** | **CloudTrail** (mọi API call), GuardDuty (phát hiện mối đe dọa), Config (cấu hình sai) |
| **Azure** | **Entra ID sign-in/audit logs**, Microsoft Defender for Cloud, Azure Activity Log |

## Dấu vết & phát hiện

| Kỹ thuật | Phát hiện bằng |
| --- | --- |
| Credential rò rỉ bị dùng | CloudTrail: API call từ IP/vùng lạ; GuardDuty cảnh báo "credential dùng ngoài" |
| IAM privesc | CloudTrail: `AttachUserPolicy`, `CreateAccessKey`, `PassRole` bất thường |
| Metadata SSRF | Gọi metadata từ tiến trình web; credential role dùng ngoài EC2 (GuardDuty `InstanceCredentialExfiltration`) |
| Token theft / AiTM | Entra sign-in: đăng nhập từ IP lạ với token hợp lệ; "impossible travel" |
| AD Connect abuse | Giám sát server AD Connect; DCSync bất thường (Event 4662) on-prem |

## Khắc phục các lỗi kinh điển

### IAM (gốc rễ phần lớn)
- **Đặc quyền tối thiểu**: không cấp `*:*`; rà các quyền nguy hiểm (`iam:AttachUserPolicy`, `iam:PassRole`, `iam:CreateAccessKey`).
- Dùng **role tạm** thay access key dài hạn; bật MFA cho mọi user.
- Audit định kỳ bằng ScoutSuite/Config, và rà đường privesc bằng Pacu (blue team cũng dùng được).

### Metadata / managed identity
- **Bật IMDSv2** (AWS) và hạn chế truy cập metadata; vá SSRF ở tầng ứng dụng.

### S3 / storage
- **Chặn public access** mặc định ở cấp account; không để bucket/blob public trừ khi cố ý.
- Không lưu credential/secret trong S3, git, biến môi trường — dùng Secrets Manager/Key Vault.

### Azure / hybrid
- **Bảo vệ server Azure AD Connect ngang Domain Controller**; hạn chế quyền tài khoản MSOL.
- Dùng **MFA chống phishing** (FIDO2) để chống token theft/AiTM.
- Bật **Conditional Access** (chặn đăng nhập từ vị trí/thiết bị lạ).
- Giám sát việc cấp quyền app OAuth (consent) và các vai trò admin.

## Góc nhìn báo cáo

Với cloud, báo cáo nên: **(1)** chỉ ra đường tấn công (vd SSRF → metadata → IAM privesc → admin), **(2)** gốc rễ là *cấu hình IAM/exposure* nào, **(3)** khuyến nghị đặc quyền tối thiểu + IMDSv2 + chặn public + bảo vệ AD Connect, **(4)** nhấn mạnh *bật và giám sát CloudTrail/Entra logs* — nhiều tổ chức có log nhưng không ai xem.

→ Tiếp theo: [Tự kiểm tra](/cloud/tu-kiem-tra)
