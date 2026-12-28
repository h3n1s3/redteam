# 3. Các framework C2

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết các C2 framework phổ biến, điểm mạnh/định vị của từng cái, và vì sao việc chọn framework ảnh hưởng tới cả vận hành lẫn khả năng bị phát hiện.

</div>

::: danger Chỉ dùng khi được ủy quyền
Đây là giới thiệu *định vị* các công cụ lưỡng dụng, không phải hướng dẫn vũ khí hóa. Chỉ dùng trong lab/engagement được ủy quyền.
:::

## Bức tranh chung

Mọi framework đều có cùng bộ phận ([kiến trúc](/c2/kien-truc)): implant, listener, server, giao diện operator. Khác nhau ở: mức độ tinh vi, khả năng tùy biến kênh ([malleable](/c2/kenh-lien-lac)), độ "sạch" trước EDR, giá, và việc mã nguồn có mở không.

| Framework | Định vị | Ghi chú |
| --- | --- | --- |
| **Metasploit / Meterpreter** | Mã mở, miễn phí, "con dao Thụy Sĩ" | Tuyệt vời để học; implant mặc định *rất* bị nhận diện — ít dùng cho engagement cần kín |
| **Cobalt Strike** | Thương mại, chuẩn công nghiệp red team | Beacon mạnh, malleable C2; cũng bị kẻ xấu lạm dụng nhiều nên EDR/IDS nhận diện profile mặc định tốt |
| **Sliver** | Mã mở (BishopFox), hiện đại | Miễn phí, nhiều kênh (mTLS/HTTP/DNS/WireGuard); phổ biến để học và engagement |
| **Mythic** | Mã mở, kiến trúc module/agent | Linh hoạt, nhiều agent cộng đồng; tốt để nghiên cứu/tùy biến |

## Hiểu: chọn framework là đánh đổi

- **Để học**: Metasploit (dễ, tài liệu nhiều) hoặc Sliver/Mythic (hiện đại, mã mở, quan sát được telemetry).
- **Độ kín**: implant/profile *mặc định* của mọi framework phổ biến đều đã bị ký nhận diện. Một cấu hình "ăn liền" sẽ bị EDR bắt — đây là lý do [chương né tránh](/evasion/) quan trọng, và vì sao red team thật phải tùy biến (trong phạm vi được phép).
- **Mã mở vs thương mại**: mã mở (Sliver/Mythic) cho bạn *đọc và hiểu* cơ chế — rất quý cho cả red lẫn blue.

## Ví dụ: vì sao "tải Cobalt Strike về là tàng hình" là sai

Cobalt Strike mạnh, nhưng chính vì bị *kẻ tấn công thật lạm dụng rộng rãi*, các profile và beacon mặc định của nó nằm trong tập mẫu mà mọi EDR/IDS nhận diện. Dùng cấu hình mặc định = bị bắt gần như ngay. "Sức mạnh" của nó nằm ở khả năng *tùy biến* (malleable C2, tùy biến beacon) trong tay người hiểu rõ — không phải ở việc cài đặt. Bài học: *công cụ không tạo ra sự kín đáo; hiểu biết mới tạo ra.*

## Góc nhìn blue team

Hiểu các framework giúp blue team:
- Nhận diện **mẫu mặc định** (profile, named pipe, chuỗi đặc trưng) của từng framework.
- Biết **IOC công khai** (nhiều dự án chia sẻ chữ ký Cobalt Strike, Sliver...).
- Dựng lab với Sliver/Mythic để *tự tạo telemetry* và luyện phát hiện (purple team) — xem [phát hiện](/c2/phong-thu).

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Framework nào mã nguồn mở, hiện đại, hay dùng để vừa học vừa làm?</p>
<ul class="mcq-opts">
<li>Cobalt Strike</li>
<li data-correct="true">Sliver (và Mythic)</li>
<li>Không có cái nào mã mở</li>
<li>Chỉ Metasploit</li>
</ul>
<div class="mcq-exp">

Sliver/Mythic mã mở, miễn phí, nhiều kênh — tốt để học và quan sát telemetry (purple team). Metasploit cũng mã mở nhưng implant mặc định rất bị nhận diện.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao dùng cấu hình <em>mặc định</em> của một C2 phổ biến dễ bị bắt?</p>
<ul class="mcq-opts">
<li>Vì nó chậm</li>
<li data-correct="true">Implant/profile mặc định đã bị ký nhận diện rộng rãi (EDR/IDS có sẵn chữ ký)</li>
<li>Vì nó cần internet</li>
<li>Vì nó mã hóa yếu</li>
</ul>
<div class="mcq-exp">

Công cụ không tạo ra sự kín đáo; phải tùy biến (và hiểu [né tránh](/evasion/)) trong phạm vi được phép.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Hiểu các framework giúp blue team thế nào?</p>
<ul class="mcq-opts">
<li>Không giúp gì</li>
<li data-correct="true">Nhận diện mẫu mặc định + IOC công khai, và dựng lab tự tạo telemetry để luyện phát hiện</li>
<li>Chỉ để cài đặt nhanh hơn</li>
<li>Để tắt EDR</li>
</ul>
<div class="mcq-exp">

Biết C2 trông thế nào là nền phát hiện; purple team dùng Sliver/Mythic trong lab để luyện.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/c2/phong-thu)
