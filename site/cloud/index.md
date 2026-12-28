# Tấn công Cloud (AWS / Azure)

<div class="muc-tieu">

**Mục tiêu chủ đề:** Hiểu pentest môi trường đám mây khác on-prem thế nào, và các đường tấn công kinh điển trên **AWS** và **Azure/Entra ID** — từ một credential rò rỉ tới kiểm soát cả tài khoản cloud.

**Thời lượng gợi ý:** 4–6 buổi. **Mức độ:** <span class="the kho">Nâng cao</span>

</div>

::: warning Chỉ trên tài khoản cloud được ủy quyền
Tấn công cloud nhắm vào tài nguyên thật, tốn tiền thật, và thuộc nhiều khu vực pháp lý. Chỉ thực hành trên tài khoản của chính bạn, hoặc trong engagement *được ủy quyền bằng văn bản* với phạm vi rõ. Nhiều lab miễn phí hợp pháp: [CloudGoat](https://github.com/RhinoSecurityLabs/cloudgoat), [flaws.cloud](http://flaws.cloud/), [PwnedLabs](https://pwnedlabs.io/).
:::

## Vì sao cloud khác on-prem

Pentest truyền thống xoay quanh *máy* và *mạng*. Cloud xoay quanh **danh tính và API**:

- **Mọi thứ là API.** Tạo máy, đọc dữ liệu, cấp quyền — đều qua API, xác thực bằng *credential/token*, không phải mật khẩu đăng nhập máy.
- **IAM là vua.** Quyền (IAM policy/role) quyết định tất cả. Leo thang trong cloud = tìm đường từ quyền thấp tới quyền cao *trong IAM*, không phải SUID/token Windows.
- **Không có "chu vi mạng" rõ.** Một access key rò rỉ (trong git, trong metadata) là đủ để vào — không cần vượt firewall.
- **Metadata service** là điểm yếu đặc trưng: một SSRF trên máy cloud có thể lấy được credential của role gắn với máy đó.

## Chuỗi bài

| Bài | Nội dung |
| --- | --- |
| [Nền tảng cloud](/cloud/nen-tang) | Mô hình danh tính, API, metadata, shared responsibility |
| [AWS](/cloud/aws) | Liệt kê, IAM privesc, S3, metadata SSRF |
| [Azure / Entra ID](/cloud/azure) | Token, liệt kê, Azure AD Connect, managed identity |

## Nguồn vào phổ biến

- **Access key rò rỉ**: trong repo git, file config, biến môi trường, S3 public.
- **Metadata SSRF**: lỗi web trên EC2/VM → lấy credential của role gắn máy.
- **Phishing cloud**: lấy token/đăng nhập portal (liên hệ [truy cập ban đầu](/initial-access/)).
- **Liên thông từ on-prem**: Azure AD Connect nối AD nội bộ với Entra ID — một cầu hai chiều (xem [bài Azure](/cloud/azure)).

Bắt đầu với [bài 1: Nền tảng cloud](/cloud/nen-tang).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [HackTricks Cloud](https://cloud.hacktricks.wiki/) — AWS, Azure, GCP tấn công & cấu hình sai.
- [MITRE ATT&CK — Cloud Matrix](https://attack.mitre.org/matrices/enterprise/cloud/) — kỹ thuật theo nền tảng cloud.
- [Rhino Security Labs](https://rhinosecuritylabs.com/) — pentest AWS & công cụ Pacu.
- [dirkjanm.io](https://dirkjanm.io/) — tấn công Entra ID / Azure AD.
- [Microsoft Learn — bảo mật Entra ID](https://learn.microsoft.com/entra/identity/) — góc phòng thủ để đối chiếu.
