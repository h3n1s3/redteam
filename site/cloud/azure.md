# 3. Azure / Entra ID

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu mô hình token của Entra ID (Azure AD), cách liệt kê, managed identity, và vì sao **Azure AD Connect** là cầu nguy hiểm giữa AD nội bộ và cloud.

</div>

## Hiểu: Entra ID xoay quanh token

Azure/Entra ID (tên cũ: Azure AD) xác thực bằng **token OAuth**, không phải vé Kerberos. Các loại token cần nhớ:

- **Access token**: dùng để gọi API, thời hạn ngắn.
- **Refresh token**: lấy access token mới, thời hạn dài hơn.
- **Primary Refresh Token (PRT)**: token "chủ" trên máy đã join Entra — rất giá trị, lấy được PRT ≈ mạo danh người dùng trên nhiều dịch vụ.
- **FOCI refresh token**: một refresh token dùng được cho *nhiều* ứng dụng client — mở rộng phạm vi.

Lấy được token = thao tác cloud với tư cách nạn nhân, thường *bỏ qua được MFA* (vì token đã qua MFA rồi) — liên hệ [phishing AiTM](/initial-access/phishing).

## Liệt kê

```bash
# đăng nhập và xem ngữ cảnh
az login; az account show
az ad user list; az ad group list
az role assignment list --all        # ai có vai trò gì
# công cụ: AzureHound (đồ thị quyền Azure cho BloodHound), ROADtools (roadrecon)
```

AzureHound + BloodHound cho bạn *đồ thị* quyền Azure, tìm đường tới Global Admin — tư duy giống [BloodHound on-prem](/active-directory/liet-ke).

## Managed Identity (tương tự metadata SSRF)

Máy ảo Azure có thể gắn **managed identity**; credential lấy qua metadata endpoint — y như [AWS metadata SSRF](/cloud/aws#metadata-ssrf-tu-web-cloud):

```bash
# trên Azure VM (hoặc qua SSRF):
curl -H "Metadata: true" \
 "http://169.254.169.254/metadata/identity/oauth2/token?api-version=2018-02-01&resource=https://management.azure.com/"
# → access token của managed identity → az rest / API
```

## Azure AD Connect — cầu on-prem ↔ cloud

Đây là điểm giao thoa quan trọng nhất giữa [AD nội bộ](/active-directory/) và cloud. **Azure AD Connect** đồng bộ danh tính AD on-prem lên Entra ID, chạy bằng một tài khoản đặc quyền. Ba chế độ, mỗi chế độ một rủi ro:

| Chế độ | Rủi ro khi bị chiếm |
| --- | --- |
| **Password Hash Sync (PHS)** | Server AD Connect lưu đủ để trích; tài khoản `MSOL_*` thường có **quyền DCSync** → chiếm được AD Connect → DCSync cả domain on-prem |
| **Pass-Through Auth (PTA)** | Cài agent độc để bắt mật khẩu dạng rõ khi người dùng đăng nhập |
| **Federation (ADFS)** | Lấy khóa ký token → rèn token ("Golden SAML") mạo danh bất kỳ ai lên cloud |

Mấu chốt: **chiếm được server Azure AD Connect = cầu hai chiều** — từ cloud xuống on-prem (DCSync qua MSOL) hoặc từ on-prem lên cloud. Đây là một trong những mục tiêu giá trị nhất trong môi trường lai (hybrid).

## Ví dụ: vì sao hybrid làm ranh giới mờ đi

Nhiều tổ chức nghĩ "cloud và AD nội bộ tách biệt". Nhưng Azure AD Connect nối chúng: chiếm AD on-prem → lấy được tài khoản MSOL/khóa → leo lên Entra ID (Global Admin); hoặc chiếm Entra → qua AD Connect xuống on-prem. Khi đánh giá môi trường lai, **server AD Connect phải được bảo vệ ngang Domain Controller** — đây là khuyến nghị quan trọng cho báo cáo.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Entra ID (Azure AD) xác thực chủ yếu bằng gì?</p>
<ul class="mcq-opts">
<li>Vé Kerberos</li>
<li data-correct="true">Token OAuth (access/refresh/PRT)</li>
<li>Hash NTLM</li>
<li>Chứng chỉ x509 bắt buộc</li>
</ul>
<div class="mcq-exp">

Lấy được token (nhất là PRT/refresh) ≈ mạo danh người dùng, thường bỏ qua MFA vì token đã qua MFA.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao server Azure AD Connect là mục tiêu giá trị cao?</p>
<ul class="mcq-opts">
<li>Vì nó chạy nhanh</li>
<li data-correct="true">Nó là cầu hai chiều on-prem ↔ cloud; tài khoản MSOL thường có quyền DCSync</li>
<li>Vì nó lưu mật khẩu root AWS</li>
<li>Vì nó không có log</li>
</ul>
<div class="mcq-exp">

Chiếm AD Connect → DCSync domain on-prem (qua MSOL) hoặc leo lên Entra ID. Phải bảo vệ ngang DC.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. "Golden SAML" liên quan chế độ nào của AD Connect?</p>
<ul class="mcq-opts">
<li>Password Hash Sync</li>
<li>Pass-Through Auth</li>
<li data-correct="true">Federation (ADFS) — lấy khóa ký để rèn token mạo danh bất kỳ ai</li>
<li>Seamless SSO</li>
</ul>
<div class="mcq-exp">

Có khóa ký token của ADFS, kẻ tấn công rèn SAML token hợp lệ cho bất kỳ danh tính nào lên cloud — persistence rất mạnh.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/cloud/phong-thu)
