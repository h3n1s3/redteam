# Truy cập ban đầu (Initial Access)

<div class="muc-tieu">

**Mục tiêu chủ đề:** Hiểu *cách kẻ tấn công có được chỗ đứng đầu tiên* — tức cách tạo ra chính cái RCE là gốc của [cây kỹ năng](/). Trọng tâm là **hiểu cơ chế để phòng thủ**, vì đây là giai đoạn chạm nhiều nhất tới con người thật.

**Thời lượng gợi ý:** 3–5 buổi. **Mức độ:** <span class="the tb">Trung bình</span>

</div>

::: danger Đọc kỹ — ranh giới đạo đức & pháp lý
Giai đoạn này nhắm vào *con người* (nhân viên) chứ không chỉ máy móc, nên dễ gây hại thật và dễ phạm luật nhất. Chỉ thực hiện trong **engagement được ủy quyền bằng văn bản** (có phạm vi, danh sách mục tiêu, và quy tắc rõ ràng). Trang này **không** cung cấp bộ công cụ lừa đảo dùng-liền hay mẫu giả mạo thương hiệu thật — nó dạy *cơ chế* để bạn (a) đánh giá và nâng khả năng phòng thủ của tổ chức được phép kiểm thử, và (b) nhận ra tấn công thật. Phần [Phát hiện & phòng thủ](/initial-access/phong-thu) là trọng tâm.
:::

## Vị trí trong cây kỹ năng

Trong [cây kỹ năng](/), các nhánh khác là "sau khi đã có shell". **Truy cập ban đầu là nhánh *tạo ra* shell đó** — gắn liền với gốc RCE. Hiểu nó giúp bạn thấy bức tranh đầy đủ: kẻ tấn công vào bằng cách nào trước khi leo thang, pivot, đánh AD.

## Bức tranh: ba bài toán của kẻ tấn công

Để có chỗ đứng, kẻ tấn công phải giải ba việc:

1. **Tiếp cận** — đưa được "thứ gì đó" tới nạn nhân (email, link, file, tin nhắn).
2. **Vượt rào** — qua được bộ lọc perimeter (gateway email, proxy, SmartScreen).
3. **Khiến thực thi** — làm nạn nhân (hoặc hệ thống) chạy payload, hoặc trao credential.

| Bài | Kỹ thuật | Giải bài toán nào |
| --- | --- | --- |
| [Phishing](/initial-access/phishing) | Email/credential/device-code | Tiếp cận + lấy credential hoặc chạy payload |
| [HTML smuggling](/initial-access/html-smuggling) | Dựng file ngay trong trình duyệt | Vượt rào perimeter |
| [Office macro](/initial-access/office-macro) | Macro/VBA trong tài liệu | Khiến thực thi |
| [ClickFix](/initial-access/clickfix) | Social engineering "tự dán lệnh" | Khiến thực thi (không cần macro) |

## Hai loại mục tiêu của phishing

- **Lấy credential** (credential harvesting): dụ nhập mật khẩu vào trang giả → dùng để đăng nhập. Với MFA, cần kỹ thuật cao hơn (reverse proxy, device-code).
- **Chạy payload**: dụ mở file/link để chạy mã → có shell (chính là RCE gốc).

## Vì sao nặng kiến thức, nhẹ "vũ khí"

Giống [né tránh EDR](/evasion/), đây là lĩnh vực mèo-vờn-chuột và nhạy cảm. Trang tập trung *nguyên lý + phòng thủ*; thực hành thật chỉ nên làm trong lab/engagement được ủy quyền với công cụ hợp pháp (GoPhish cho mô phỏng phishing nội bộ có phép, v.v.).

Bắt đầu với [bài 1: Phishing](/initial-access/phishing).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [The Hacker Recipes — Phishing](https://www.thehacker.recipes/social-engineering/phishing) — social engineering & phishing bài bản.
- [HackTricks — Phishing Methodology](https://book.hacktricks.wiki/) — quy trình phishing đầu-cuối.
- [Outflank Blog](https://www.outflank.nl/blog/) — HTML smuggling, maldoc, kỹ thuật initial access tiên tiến.
- [MITRE ATT&CK — Initial Access (TA0001)](https://attack.mitre.org/tactics/TA0001/) — bản đồ kỹ thuật + cách phát hiện.
- [Red Canary Threat Detection Report](https://redcanary.com/threat-detection-report/) — kỹ thuật phổ biến nhất ngoài thực tế.
