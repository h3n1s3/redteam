# 1. Mô hình mạng nhiều lớp

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu vì sao có máy "khuất", đọc được bảng định tuyến và danh sách card mạng của một máy đã chiếm, và xác định đâu là bước pivot tiếp theo.

</div>

## Hiểu: máy "khuất" là gì

Một máy A "thấy" máy B khi có đường mạng định tuyến từ A tới B *và* không bị firewall chặn. Trong mạng phân lớp, điều này được dựng có chủ đích để hạn chế thiệt hại khi một máy bị chiếm:

- Máy web ở DMZ: thấy internet, và thấy một ít máy ở mạng trong.
- Máy ở mạng trong: **không** thấy internet, chỉ thấy nhau và vài dịch vụ.
- Máy ở mạng sâu (DB, quản trị): chỉ vài máy chọn lọc thấy chúng.

Khi bạn chiếm máy web, máy tấn công của bạn *vẫn* không thấy mạng trong — nhưng máy web thì thấy. Pivoting là cách để mượn tầm nhìn của máy web.

## Làm: đọc "địa hình" trên máy đã chiếm

Ngay khi có shell trên một máy, trước khi nghĩ tới pivot, hãy trả lời: *máy này nối với những mạng nào?*

```bash
# Các card mạng và IP — máy có >1 card là ứng viên pivot
ip -br a
# hoặc: ifconfig -a

# Bảng định tuyến — máy biết đường tới những mạng nào
ip route
# hoặc: route -n

# Máy đang nói chuyện với ai (gợi ý có mạng/dịch vụ khác)
ss -tunp
# hoặc: netstat -tunp
```

Ví dụ trên máy `jump` của lab:

```
eth0   UP   10.77.10.10/24     ← cùng mạng DMZ với attacker
eth1   UP   10.77.20.10/24     ← MỘT MẠNG KHÁC: mạng nội bộ!
```

Hai card ở hai dải khác nhau là tín hiệu vàng: máy này bắc cầu giữa hai mạng. `10.77.20.0/24` là vùng bạn muốn vươn tới, và hiện chỉ `jump` thấy nó.

## Làm: dò mạng mới từ máy pivot

Khi biết có mạng `10.77.20.0/24`, dò xem có gì sống trong đó. Nếu máy pivot nghèo công cụ (thường vậy), dùng chính shell:

```bash
# Quét ping cả dải bằng bash thuần (không cần nmap)
for i in $(seq 1 254); do (ping -c1 -W1 10.77.20.$i >/dev/null 2>&1 && echo "10.77.20.$i sống") & done; wait

# Kiểm tra một cổng cụ thể bằng /dev/tcp của bash
timeout 1 bash -c 'echo > /dev/tcp/10.77.20.20/80' && echo "80 mở"
```

Nhưng quét từ máy pivot bất tiện: thiếu công cụ, mỗi lần một lệnh. Đây chính là lý do ta muốn *mang cả mạng đó về* máy tấn công của mình — nội dung ba bài sau.

## Hiểu: chọn kỹ thuật nào

Sau khi biết có mạng mới và vài máy sống trong đó, chọn kỹ thuật theo nhu cầu:

```
Chỉ cần tới 1 dịch vụ (vd web nội bộ)?        → Port forwarding -L  (bài SSH)
Cần quét/truy cập nhiều máy nhiều cổng?        → SOCKS động -D       (bài SOCKS)
Máy pivot không có SSH, chỉ chạy được binary?  → Chisel              (bài Chisel/Ligolo)
Muốn dùng nmap/công cụ như đang ở trong mạng?  → Ligolo-ng (TUN)     (bài Chisel/Ligolo)
```

## Chứng minh

Trên [lab pivoting](/lab/pivoting), vào container attacker và SSH sang `jump` (`dev / dev123`). Chạy `ip -br a` và `ip route`. Trả lời:

1. `jump` nối với mấy mạng? Dải nào là mạng "mới" mà attacker không thấy?
2. Từ `jump`, máy nào sống trong mạng mới đó?
3. Bạn định dùng kỹ thuật gì để tới được dịch vụ web trên máy đó?

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao máy tấn công không thấy mạng nội bộ, mà máy <code>jump</code> thì thấy?</p>
<ul class="mcq-opts">
<li>Vì máy tấn công thiếu quyền root</li>
<li data-correct="true">Vì mạng nội bộ không định tuyến tới từ ngoài, còn <code>jump</code> có card nối trực tiếp vào đó</li>
<li>Vì firewall chặn riêng máy tấn công</li>
<li>Vì máy tấn công dùng IPv6</li>
</ul>
<div class="mcq-exp">

Pivoting là mượn tầm nhìn mạng của máy đã chiếm (`jump`), vốn có một chân trong mạng nội bộ.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Hai lệnh nào cho biết một máy nối với những mạng nào?</p>
<ul class="mcq-opts">
<li><code>whoami</code> và <code>id</code></li>
<li><code>ps</code> và <code>top</code></li>
<li data-correct="true"><code>ip -br a</code> và <code>ip route</code></li>
<li><code>ls</code> và <code>cat</code></li>
</ul>
<div class="mcq-exp">

`ip -br a` liệt kê card mạng/IP; `ip route` cho biết đường tới các dải mạng. Máy nhiều card ở dải khác nhau là ứng viên pivot.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Khi nào chọn port forwarding <code>-L</code> thay vì SOCKS?</p>
<ul class="mcq-opts">
<li data-correct="true">Khi chỉ cần tới một dịch vụ cố định (một cặp IP:cổng)</li>
<li>Khi cần quét cả một dải mạng</li>
<li>Khi máy pivot là Windows</li>
<li>Khi cần gánh cả lưu lượng UDP</li>
</ul>
<div class="mcq-exp">

SOCKS hợp khi cần tới nhiều máy/nhiều cổng; `-L` gọn khi chỉ nhắm đúng một dịch vụ.

</div>
</div>

→ Tiếp theo: [2. Port forwarding với SSH](/pivoting/ssh)
