# 1. Nền tảng cloud

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu mô hình danh tính/API của cloud, metadata service, và shared responsibility — nền để hiểu mọi tấn công AWS/Azure sau này.

</div>

## Hiểu: cloud là "danh tính + API"

Trên cloud, bạn không "đăng nhập vào máy" để làm việc — bạn gọi **API** và xác thực bằng **credential** (access key) hoặc **token**. Hệ quả cho kẻ tấn công:

- Có credential/token = làm được *mọi thứ mà quyền của nó cho phép*, từ bất cứ đâu có internet.
- Không cần shell trên máy nào cả: bạn thao tác qua CLI/SDK (`aws`, `az`) từ máy mình.
- "Leo thang đặc quyền" = tìm đường trong **IAM** từ quyền hẹp tới quyền rộng.

## Hiểu: IAM — trái tim của cloud

**IAM (Identity & Access Management)** định nghĩa *ai được làm gì với tài nguyên nào*:

- **Identity**: user, role, service account.
- **Policy**: tập quyền (cho phép/từ chối hành động trên tài nguyên).
- **Role**: danh tính *tạm thời* mà một identity có thể "nhận" (assume) — nền của lateral movement trong cloud.

Cấu hình sai IAM (quyền quá rộng, cho phép tự nâng quyền) là lỗ hổng cloud phổ biến nhất — tương đương "đặc quyền rộng hơn mức cần" ở [leo quyền on-prem](/linux-privesc/phong-thu).

## Hiểu: metadata service — điểm yếu đặc trưng

Mỗi máy ảo cloud (EC2, Azure VM) truy cập được một **metadata service** nội bộ ở địa chỉ cố định (`169.254.169.254`) để lấy thông tin về chính nó — *bao gồm credential tạm của role gắn với máy*.

Vấn đề: nếu một ứng dụng web trên máy đó có **SSRF** (bị ép gửi request tới URL tùy ý), kẻ tấn công ép nó gọi metadata service → **lấy được credential của role** → thao tác cloud với quyền của máy.

```
Web app trên EC2 có SSRF
   → ép gọi http://169.254.169.254/.../credentials
      → nhận AccessKey + SecretKey + Token tạm của role
         → dùng với aws cli → thao tác cloud
```

Đây là cầu nối kinh điển giữa [tấn công web (RCE/SSRF)](/) và cloud. Phòng thủ: dùng **IMDSv2** (yêu cầu token, chống SSRF đơn giản).

## Hiểu: shared responsibility

Nhà cung cấp cloud lo bảo mật *của* hạ tầng (phần cứng, hypervisor); khách hàng lo bảo mật *trong* cloud (IAM, cấu hình, dữ liệu). Pentest cloud gần như luôn nhắm vào phần của *khách hàng* — cấu hình sai — chứ không phải hạ tầng nhà cung cấp. Biết ranh giới này để không vượt phạm vi (tấn công hạ tầng nhà cung cấp là ngoài phạm vi và vi phạm điều khoản).

## Công cụ chủ lực

- **AWS**: `aws` CLI, [Pacu](https://github.com/RhinoSecurityLabs/pacu) (framework khai thác), [ScoutSuite](https://github.com/nccgroup/ScoutSuite) (audit).
- **Azure**: `az` CLI, [AzureHound](https://github.com/SpecterOps/AzureHound) (BloodHound cho Azure), [ROADtools](https://github.com/dirkjanm/ROADtools).

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. "Leo thang đặc quyền" trên cloud chủ yếu là gì?</p>
<ul class="mcq-opts">
<li>Khai thác lỗ hổng kernel</li>
<li data-correct="true">Tìm đường trong IAM từ quyền hẹp tới quyền rộng</li>
<li>Bẻ khóa BitLocker</li>
<li>Vượt UAC</li>
</ul>
<div class="mcq-exp">

Cloud xoay quanh danh tính/quyền; leo thang là lạm dụng cấu hình IAM sai (quyền quá rộng, tự nâng quyền).

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao metadata service (<code>169.254.169.254</code>) nguy hiểm?</p>
<ul class="mcq-opts">
<li>Vì nó chậm</li>
<li data-correct="true">Một SSRF trên máy cloud có thể ép gọi nó để lấy credential tạm của role gắn máy</li>
<li>Vì nó lộ mật khẩu Windows</li>
<li>Vì nó mở cổng ra internet</li>
</ul>
<div class="mcq-exp">

SSRF → metadata → credential role → thao tác cloud. Phòng thủ: IMDSv2 (yêu cầu token).

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Theo mô hình shared responsibility, pentest cloud nhắm vào phần của ai?</p>
<ul class="mcq-opts">
<li>Hạ tầng của nhà cung cấp</li>
<li data-correct="true">Phần của khách hàng: IAM, cấu hình, dữ liệu</li>
<li>Phần cứng của data center</li>
<li>Hypervisor</li>
</ul>
<div class="mcq-exp">

Nhà cung cấp lo bảo mật *của* cloud; khách hàng lo *trong* cloud. Tấn công hạ tầng nhà cung cấp là ngoài phạm vi.

</div>
</div>

→ Tiếp theo: [2. AWS](/cloud/aws)
