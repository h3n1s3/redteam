# 2. Kênh liên lạc

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu các kênh C2 dùng để "hòa vào" lưu lượng bình thường (HTTPS, DNS, domain fronting, malleable profile) và vì sao mỗi kênh vẫn để lại dấu vết.

</div>

## Nguyên lý: trông như lưu lượng bình thường

Implant phải liên lạc với C2 *qua mạng của nạn nhân* — nơi có firewall, proxy, IDS. Mục tiêu của kênh C2: **hòa vào lưu lượng hợp lệ** để không bị chú ý. Các kênh phổ biến:

## HTTP/HTTPS

Kênh phổ biến nhất: beacon đi qua cổng 443, mã hóa TLS, trông như duyệt web bình thường.

- **Ưu**: hầu như mạng nào cũng cho ra 443; TLS giấu nội dung.
- **Dấu vết**: đích là domain lạ/mới đăng ký; *vân tay TLS* (JA3/JA4) lệch khỏi trình duyệt thật; nhịp beacon đều (xem [kiến trúc](/c2/kien-truc)); User-Agent/URI bất thường.

## DNS

Khi HTTP bị chặn/kiểm soát chặt, C2 có thể tunnel qua **DNS** (truy vấn/đáp ứng DNS mang dữ liệu mã hóa). Vì DNS gần như luôn được phép ra, nó vượt nhiều firewall.

- **Ưu**: vượt được nơi chặn HTTP trực tiếp.
- **Nhược**: chậm, băng thông thấp.
- **Dấu vết**: *rất nhiều* truy vấn DNS tới subdomain dài/ngẫu nhiên của một domain; khối lượng DNS bất thường.

## Domain fronting & CDN

Lạm dụng CDN lớn: kết nối TLS tới một domain "mặt tiền" uy tín (của CDN), nhưng header bên trong trỏ tới C2 — khiến lưu lượng *trông như* đi tới dịch vụ tin cậy. Nhiều CDN đã siết kỹ thuật này, nhưng biến thể (domain borrowing, dùng dịch vụ hợp lệ làm trung gian) vẫn xuất hiện.

## Malleable C2 profile

Các framework cao cấp (Cobalt Strike) cho phép **tùy biến hình dạng lưu lượng** bằng "malleable profile": định nghĩa URI, header, cookie, cách mã hóa dữ liệu — để beacon *bắt chước* một ứng dụng hợp lệ (vd giả lưu lượng của một dịch vụ phổ biến).

- Mục tiêu: khớp với mẫu lưu lượng "bình thường" để qua mặt chữ ký IDS.
- **Dấu vết**: profile mặc định/công khai đã bị ký nhận diện; sai lệch nhỏ so với dịch vụ thật mà nó giả; vẫn lộ qua phân tích beaconing và JA3.

## Ví dụ: vì sao "HTTPS mã hóa" không đủ để tàng hình

Nhiều người nghĩ "beacon qua HTTPS là blue team mù". Thực tế blue team *không cần giải mã*: họ nhìn **metadata** — ai nối tới đâu, bao lâu một lần, vân tay TLS, kích thước gói. Một máy gọi tới cùng một domain lạ *đều đặn mỗi 60 giây suốt nhiều giờ* là mẫu beaconing kinh điển, bất kể nội dung mã hóa. Đây là lý do kênh C2 là cuộc đua "hòa vào tiếng ồn", không phải "ẩn hoàn toàn".

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao HTTPS là kênh C2 phổ biến nhất?</p>
<ul class="mcq-opts">
<li>Vì nó nhanh nhất</li>
<li data-correct="true">Hầu như mạng nào cũng cho ra 443, và TLS giấu nội dung — trông như duyệt web</li>
<li>Vì nó không cần domain</li>
<li>Vì firewall không thấy nó</li>
</ul>
<div class="mcq-exp">

Nhưng blue team nhìn *metadata* (đích, nhịp, JA3) chứ không cần giải mã nội dung.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Khi nào kẻ tấn công chọn kênh DNS?</p>
<ul class="mcq-opts">
<li>Khi cần băng thông cao</li>
<li data-correct="true">Khi HTTP bị chặn/kiểm soát chặt — DNS gần như luôn được phép ra</li>
<li>Khi muốn tốc độ nhanh</li>
<li>Khi không có domain</li>
</ul>
<div class="mcq-exp">

Đổi lại DNS chậm, băng thông thấp, và để lại dấu rất nhiều truy vấn subdomain ngẫu nhiên.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Vì sao "beacon qua HTTPS mã hóa" vẫn bị phát hiện?</p>
<ul class="mcq-opts">
<li>Vì TLS yếu</li>
<li data-correct="true">Blue team phân tích metadata: nhịp beaconing đều, domain lạ, vân tay JA3 lệch — không cần giải mã</li>
<li>Vì antivirus đọc được nội dung</li>
<li>Vì HTTPS đã lỗi thời</li>
</ul>
<div class="mcq-exp">

Mã hóa giấu *nội dung*, không giấu *hành vi kết nối*. Beaconing + JA3 + domain reputation là nền phát hiện C2.

</div>
</div>

→ Tiếp theo: [3. Các framework](/c2/frameworks)
