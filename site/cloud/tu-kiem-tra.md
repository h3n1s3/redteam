# Tự kiểm tra — Tấn công Cloud

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Thực hành trên lab hợp pháp (CloudGoat, flaws.cloud) hoặc tài khoản được ủy quyền.

</div>

## Phần 1 — Khái niệm

<div class="quiz">

<details>
<summary>1. Pentest cloud khác on-prem ở điểm căn bản nào?</summary>

<div class="dap-an">

Cloud xoay quanh *danh tính + API*: có credential/token là làm được mọi thứ quyền cho phép, từ bất cứ đâu; "leo thang" = tìm đường trong IAM; không có chu vi mạng rõ. Xem [nền tảng](/cloud/nen-tang).

</div>
</details>

<details>
<summary>2. Metadata service là gì và vì sao nguy hiểm?</summary>

<div class="dap-an">

Endpoint nội bộ (`169.254.169.254`) cho máy ảo lấy thông tin về chính nó, *gồm credential tạm của role gắn máy*. Một SSRF trên app → ép gọi metadata → lấy credential → thao tác cloud. Chống bằng IMDSv2. Xem [nền tảng](/cloud/nen-tang) + [AWS](/cloud/aws).

</div>
</details>

</div>

## Phần 2 — Tình huống

<div class="quiz">

<details>
<summary>3. Bạn có access key lạ. Hai bước đầu tiên?</summary>

<div class="dap-an">

`aws sts get-caller-identity` (tôi là ai) rồi liệt kê quyền (enumerate-iam/Pacu). Xác định danh tính + quyền trước khi tìm đường nâng quyền — giống `whoami`/`id` on-prem. Xem [AWS](/cloud/aws).

</div>
</details>

<details>
<summary>4. App web trên EC2 có SSRF. Vẽ chuỗi tới kiểm soát account.</summary>

<div class="dap-an">

SSRF → `curl` metadata lấy credential role EC2 → `aws sts get-caller-identity` xem quyền → nếu role có `iam:AttachUserPolicy`/`PassRole`, tự gắn AdministratorAccess hoặc chạy tài nguyên với role cao → kiểm soát account. Xem [AWS](/cloud/aws#ví-dụ-chuỗi-từ-ssrf-tới-admin).

</div>
</details>

<details>
<summary>5. Vì sao server Azure AD Connect là mục tiêu giá trị cao trong môi trường lai?</summary>

<div class="dap-an">

Nó là cầu hai chiều on-prem ↔ cloud; tài khoản MSOL thường có quyền DCSync (chiếm AD Connect → DCSync domain), và federation cho phép Golden SAML. Phải bảo vệ ngang DC. Xem [Azure](/cloud/azure).

</div>
</details>

</div>

## Phần 3 — Phòng thủ

<div class="quiz">

<details>
<summary>6. Nguồn log nào là trụ cột để phát hiện tấn công AWS? Azure?</summary>

<div class="dap-an">

AWS: **CloudTrail** (mọi API call) + GuardDuty. Azure: **Entra sign-in/audit logs** + Defender for Cloud. Nhiều tổ chức có log nhưng không ai xem — khuyến nghị bật *và giám sát*. Xem [phòng thủ](/cloud/phong-thu).

</div>
</details>

<details>
<summary>7. Khắc phục gốc rễ cho phần lớn lỗ hổng cloud là gì?</summary>

<div class="dap-an">

Đặc quyền tối thiểu trong IAM: không `*:*`, rà quyền nguy hiểm (AttachUserPolicy, PassRole, CreateAccessKey), dùng role tạm thay key dài hạn, bật MFA. Cộng IMDSv2, chặn public storage, bảo vệ AD Connect. Xem [phòng thủ](/cloud/phong-thu).

</div>
</details>

</div>

## Thử thách tổng hợp

Trên lab hợp pháp:

1. **[flaws.cloud](http://flaws.cloud/)** — chuỗi lỗi S3/metadata/IAM cho người mới, miễn phí.
2. **[CloudGoat](https://github.com/RhinoSecurityLabs/cloudgoat)** — kịch bản IAM privesc do bạn tự dựng (trên tài khoản của bạn).
3. Với mỗi bước: viết *lỗi cấu hình là gì, khai thác thế nào, khắc phục + log phát hiện*.

Cloud là một *nhánh mục tiêu* song song với [Active Directory](/active-directory/) — nhiều tổ chức có cả hai, nối bởi [Azure AD Connect](/cloud/azure).

→ Xem [Lộ trình](/lo-trinh) · [Bản đồ kỹ năng](/)
