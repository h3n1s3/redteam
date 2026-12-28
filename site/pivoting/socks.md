# 3. SOCKS proxy & proxychains

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu SOCKS proxy mở cả một mạng thay vì một cổng, dùng `ssh -D` + `proxychains` để quét và truy cập mạng trong, và thực hiện *double pivot* để tới mạng sâu hơn.

**Lab:** container pivoting. **Flag 2:** `RTA{socks_mo_ca_mang_noi_bo}` · **Flag 3:** `RTA{hai_lan_pivot_toi_mang_sau}`

</div>

## Hiểu: vì sao cần SOCKS khi đã có `-L`

`-L` chuyển *một* cặp đích cố định. Nếu bạn muốn quét cả dải `10.77.20.0/24` trên nhiều cổng, bạn sẽ phải mở hàng trăm forward — bất khả thi.

**SOCKS proxy** giải quyết: thay vì cố định đích, nó dựng một proxy *động*. Công cụ của bạn nói với proxy "tôi muốn tới `10.77.20.37:445`", và proxy (chạy trên máy pivot) nối hộ tới bất kỳ đâu nó với tới được. Một đường hầm, mở cả mạng.

`ssh -D` dựng đúng một proxy SOCKS như vậy:

```
ssh -D 1080 dev@10.77.10.10
       │
       └── mở proxy SOCKS ở 127.0.0.1:1080 trên máy bạn
```

## Hiểu: proxychains đưa công cụ "chui" qua proxy

Phần lớn công cụ (nmap, curl, netexec...) không tự biết dùng SOCKS. `proxychains` chen vào giữa: nó *ép* mọi kết nối TCP của một chương trình đi qua proxy đã khai báo.

Cấu hình ở `/etc/proxychains4.conf`, dòng cuối:

```
[ProxyList]
socks5 127.0.0.1 1080
```

Rồi chạy công cụ với tiền tố `proxychains4 -q` (`-q` cho đỡ ồn log).

::: warning SOCKS chỉ cho TCP, và phân giải DNS phải khéo
SOCKS (qua `-D`) chuyển TCP. Quét UDP hay ICMP (ping) **không** đi qua được. Với nmap, phải dùng `-sT` (TCP connect) chứ không `-sS`, và thêm `-Pn` (bỏ bước ping). Để DNS cũng đi qua proxy, dùng `socks5` (không phải `socks4`) và với curl dùng `socks5h://` (chữ `h` = phân giải tên ở phía xa).
:::

## Làm: pivot tầng 1 với SOCKS động

```bash
# Trên container attacker — dựng SOCKS qua jump
ssh -f -N -D 1080 dev@10.77.10.10

# Quét web nội bộ qua proxychains (TCP connect, không ping)
proxychains4 -q nmap -sT -Pn -n -p22,80 10.77.20.20

# Truy cập trang web nội bộ
proxychains4 -q curl http://10.77.20.20/
```

Trang web trả về **Flag 2** `RTA{socks_mo_ca_mang_noi_bo}`, kèm ghi chú vận hành: tài khoản `ops / ops456`, và có máy `db` ở `10.77.30.30:9000` thuộc *mạng sâu hơn nữa*.

## Làm: double pivot tới mạng sâu

`db` ở `10.77.30.0/24` — mạng mà *chỉ `web`* thấy, cả jump lẫn attacker đều không. Ta cần pivot lần hai, bắc cầu từ web.

Cách gọn nhất ở đây: từ attacker, mở một `-L` *đi qua proxychains* (tức qua tầng SOCKS sẵn có) để SSH vào `web`, rồi từ web forward tiếp tới db:

```bash
# Đi qua SOCKS tầng 1 để SSH vào web, mở forward tới db
proxychains4 -q ssh -f -N -L 9000:10.77.30.30:9000 ops@10.77.20.20

# Giờ db:9000 hiện ra ở cổng 9000 trên máy bạn
curl http://127.0.0.1:9000/
```

Trả về **Flag 3** `RTA{hai_lan_pivot_toi_mang_sau}`.

Hình dung đường đi của gói tin:

```
curl 127.0.0.1:9000
   → đường hầm SSH-qua-SOCKS tới web (10.77.20.20)
      → web nối tiếp tới db (10.77.30.30:9000)
```

Mỗi lần "nhảy" thêm một tầng là một lần pivot. Ngoài đời gặp mạng 3–4 tầng là bình thường, và việc quản lý nhiều tầng SOCKS lồng nhau bắt đầu rối — đó chính là lúc [Ligolo-ng](/pivoting/chisel-ligolo) tỏa sáng.

## Chứng minh

Lấy **Flag 2** và **Flag 3**.

**Câu hỏi vì sao:** Vì sao phải dùng `nmap -sT -Pn` khi quét qua proxychains, chứ không phải `-sS` mặc định?

::: details Đáp án
`-sS` (SYN scan) tự tạo gói tin thô ở tầng thấp, proxychains không chặn và chuyển được qua SOCKS. SOCKS chỉ hiểu kết nối TCP *đầy đủ*, nên phải dùng `-sT` (TCP connect, để OS tạo kết nối chuẩn mà proxychains hook được). `-Pn` bỏ bước ping vì ICMP cũng không qua SOCKS; không có nó nmap tưởng host chết và bỏ qua.
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. SOCKS proxy khác port forwarding <code>-L</code> ở điểm căn bản nào?</p>
<ul class="mcq-opts">
<li>SOCKS nhanh hơn do nén dữ liệu</li>
<li>SOCKS chỉ dùng cho HTTP</li>
<li data-correct="true">SOCKS mở động cả mạng cho mọi IP:cổng, còn <code>-L</code> cố định một đích</li>
<li>SOCKS không cần máy pivot</li>
</ul>
<div class="mcq-exp">

Một đường hầm SOCKS phục vụ truy cập nhiều máy/nhiều cổng; `-L` chỉ một cặp đích.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao <code>curl</code> cần <code>socks5h://</code> thay vì <code>socks5://</code> khi gọi bằng tên?</p>
<ul class="mcq-opts">
<li data-correct="true">Chữ <code>h</code> khiến phân giải DNS diễn ra ở phía xa (qua proxy)</li>
<li>Chữ <code>h</code> bật mã hóa HTTPS</li>
<li>Không có khác biệt gì</li>
<li><code>socks5h</code> nhanh gấp đôi</li>
</ul>
<div class="mcq-exp">

Máy bạn thường không phân giải được tên nội bộ của mạng đích; `socks5h` để phía proxy làm việc đó.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. "Double pivot" nghĩa là gì?</p>
<ul class="mcq-opts">
<li>Mở hai cổng cùng lúc trên một máy</li>
<li data-correct="true">Pivot hai lần liên tiếp: bạn → pivot 1 → pivot 2 → mạng sâu</li>
<li>Dùng cả SSH và chisel song song</li>
<li>Chạy hai phiên SOCKS cho dự phòng</li>
</ul>
<div class="mcq-exp">

Mạng sâu chỉ pivot thứ hai thấy (vd `db` chỉ `web` thấy, mà `web` chỉ tới qua `jump`), nên phải bắc cầu hai lần.

</div>
</div>

→ Tiếp theo: [4. Chisel & Ligolo-ng](/pivoting/chisel-ligolo)
