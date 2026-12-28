# 1. Kiến trúc C2

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu các thành phần của một hệ C2 (implant/beacon, listener, team server, redirector) và vì sao kiến trúc đó vừa giúp vận hành vừa để lại dấu vết.

</div>

## Các thành phần

```
[Máy nạn nhân]        [Redirector]         [Team server / C2]      [Operator]
   implant  ──────▶   (chuyển tiếp)  ──────▶   listener  ◀────────  giao diện
   (beacon)            che IP thật           lưu session, lệnh      điều khiển
```

- **Implant / agent / beacon**: chương trình nhỏ chạy trên máy đã chiếm, *gọi về* C2 để nhận lệnh. ("Beacon" là tên implant của Cobalt Strike, nay dùng chung.)
- **Listener**: dịch vụ trên C2 lắng nghe implant kết nối tới (theo một giao thức/cổng).
- **Team server / C2 server**: bộ não — lưu các session, hàng đợi lệnh, cho nhiều operator cùng làm.
- **Redirector**: máy trung gian chuyển tiếp lưu lượng, *che địa chỉ thật* của team server (nếu redirector bị lộ/chặn, team server vẫn an toàn).

## Hiểu: mô hình "beacon" (gọi về theo nhịp)

Implant hiện đại thường **không mở cổng chờ** (dễ bị quét/chặn) mà *chủ động gọi về* C2 theo chu kỳ — gọi là **beaconing**:

```
cứ mỗi N giây (± jitter): implant → C2: "có lệnh gì không?"
                          C2 → implant: lệnh (hoặc rỗng)
```

- **Sleep/interval**: khoảng nghỉ giữa các lần gọi về (vd 60s).
- **Jitter**: dao động ngẫu nhiên quanh interval để nhịp *không đều* (chống phát hiện).

Mô hình beacon giúp vượt firewall "chỉ cho ra" (implant chủ động nối ra, như [reverse tunnel ở pivoting](/pivoting/chisel-ligolo)), nhưng chính **nhịp gọi về đều đặn** lại là dấu hiệu blue team săn (xem [phát hiện](/c2/phong-thu)).

## Hiểu: vì sao có redirector

Nếu implant nối thẳng tới team server, địa chỉ C2 lộ ngay khi một máy bị điều tra → cả hạ tầng bị cháy. **Redirector** (một VPS rẻ, hoặc CDN) đứng giữa: implant chỉ biết redirector; blue team chặn redirector thì ta dựng cái mới, team server vẫn sống. Đây là nguyên tắc *hạ tầng nhiều lớp, có thể vứt bỏ*.

## Ví dụ: vòng đời một session

```
1. Payload chạy trên nạn nhân → implant khởi động
2. Implant beacon về redirector mỗi 60s (±jitter)
3. Redirector chuyển tiếp tới team server
4. Operator thấy session mới → gửi lệnh (nằm hàng đợi)
5. Lần beacon tới, implant nhận lệnh, chạy, trả kết quả
```

Chú ý: operator không "điều khiển trực tiếp thời gian thực" — mọi thứ đi theo nhịp beacon. Đây là đặc trưng khiến C2 khác một reverse shell thường (shell tương tác, kết nối liên tục — ồn hơn nhưng tức thời).

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. "Beacon" trong C2 nghĩa là gì?</p>
<ul class="mcq-opts">
<li>Implant mở cổng chờ kết nối tới</li>
<li data-correct="true">Implant chủ động gọi về C2 theo chu kỳ để nhận lệnh</li>
<li>Một loại firewall</li>
<li>Kênh mã hóa AES</li>
</ul>
<div class="mcq-exp">

Mô hình beacon (gọi về theo nhịp) vượt firewall chỉ-cho-ra, nhưng nhịp đều là dấu hiệu blue team săn.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Redirector dùng để làm gì?</p>
<ul class="mcq-opts">
<li>Tăng tốc độ implant</li>
<li data-correct="true">Che địa chỉ thật của team server; bị chặn thì dựng cái mới, C2 vẫn sống</li>
<li>Mã hóa payload</li>
<li>Lưu trữ session</li>
</ul>
<div class="mcq-exp">

Hạ tầng nhiều lớp, có thể vứt bỏ: implant chỉ biết redirector, nên team server không lộ khi một máy bị điều tra.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. "Jitter" giúp gì cho implant?</p>
<ul class="mcq-opts">
<li>Tăng băng thông</li>
<li>Mã hóa mạnh hơn</li>
<li data-correct="true">Dao động ngẫu nhiên nhịp beacon để kết nối <em>không đều</em>, khó bị phát hiện beaconing</li>
<li>Giảm dung lượng implant</li>
</ul>
<div class="mcq-exp">

Nhịp đều tăm tắp dễ bị phân tích beaconing; jitter làm nhịp ngẫu nhiên hơn. Nhưng phân tích hiện đại vẫn bắt được mẫu.

</div>
</div>

→ Tiếp theo: [2. Kênh liên lạc](/c2/kenh-lien-lac)
