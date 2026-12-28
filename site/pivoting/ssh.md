# 2. Port forwarding với SSH

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu và phân biệt ba kiểu chuyển cổng của SSH (`-L`, `-R`, `-D`), và dùng `-L` để tới một dịch vụ khuất trong mạng nội bộ.

**Lab:** container pivoting. **Flag 1:** `RTA{local_forward_toi_loopback}`

</div>

## Hiểu: SSH chuyển cổng là gì

OpenSSH có sẵn trên gần như mọi máy Linux, và ngoài việc cho shell, nó còn *tạo đường hầm chuyển tiếp cổng* qua kết nối đã mã hóa. Bạn không cần cài thêm gì — đây là lý do đây là kỹ thuật pivot đầu tiên nên biết.

Có ba kiểu, khác nhau ở *chiều* và *điểm mở cổng*:

| Cờ | Tên | Mở cổng ở đâu | Dùng để |
| --- | --- | --- | --- |
| `-L` | Local forward | Trên máy **bạn** | Tới một dịch vụ bên kia đường hầm |
| `-R` | Remote forward | Trên máy **bên kia** | Mở ngược một dịch vụ của bạn cho bên kia (vd nhận reverse shell) |
| `-D` | Dynamic (SOCKS) | Trên máy **bạn** | Một proxy động tới *mọi* đích (xem [bài SOCKS](/pivoting/socks)) |

## Hiểu: `-L` hoạt động thế nào

```
ssh -L 8888:10.77.20.20:80 dev@10.77.10.10
         │    │          │   └── đăng nhập SSH vào jump
         │    │          └── cổng đích trên máy đích
         │    └── IP đích (máy khuất, tính theo tầm nhìn của jump)
         └── cổng mở trên MÁY BẠN
```

Đọc thành lời: "Mở cổng `8888` trên máy tôi. Mọi thứ gửi vào `127.0.0.1:8888` hãy chui qua đường hầm SSH tới `jump`, rồi *từ jump* nối tiếp tới `10.77.20.20:80`."

Điểm mấu chốt: `10.77.20.20` được phân giải **từ phía jump**, nên dù máy bạn không định tuyến tới mạng `10.77.20.0/24`, jump thì có — và nó nối hộ.

## Làm

### Trường hợp A — dịch vụ chạy trên chính loopback của jump

Trên lab, `jump` có một trang quản trị chỉ nghe ở `127.0.0.1:8080` của chính nó (không nghe ra ngoài). Từ máy khác không ai tới được `8080` đó. Nhưng qua `-L`, ta trỏ đích là loopback của jump:

```bash
# Trên container attacker:
ssh -f -N -L 8888:127.0.0.1:8080 dev@10.77.10.10
#   -f  : chạy nền sau khi xác thực
#   -N  : không mở shell, chỉ dựng đường hầm
curl http://127.0.0.1:8888/
```

Kết quả trả về **Flag 1**: `RTA{local_forward_toi_loopback}`.

Đây là tình huống rất hay gặp ngoài đời: nhiều dịch vụ (cơ sở dữ liệu, bảng quản trị) cố tình chỉ nghe `127.0.0.1` cho "an toàn" — nhưng khi bạn đã có chỗ đứng *trên* máy đó, loopback không còn là rào cản.

### Trường hợp B — dịch vụ trên một máy khác trong mạng trong

Nếu đích là máy khác mà chỉ jump thấy (vd web `10.77.20.20:80`):

```bash
ssh -f -N -L 8080:10.77.20.20:80 dev@10.77.10.10
curl http://127.0.0.1:8080/
```

### `-R`: khi bạn cần nhận kết nối ngược

`-R` mở cổng trên máy *bên kia*, hữu ích khi một máy trong không ra được internet nhưng cần gửi reverse shell về bạn qua jump:

```bash
# Mở cổng 4444 trên jump, chuyển ngược về 4444 trên máy bạn
ssh -R 4444:127.0.0.1:4444 dev@10.77.10.10
# Giờ máy nào tới được jump:4444 sẽ chạm tới listener 4444 của bạn
```

### Thêm forward vào phiên đang chạy

Trong một phiên SSH tương tác, gõ `~C` để mở dấu nhắc và thêm forward mới mà không cần ngắt kết nối:

```
ssh> -L 9090:10.77.30.30:9000
```

## Chứng minh

Lấy **Flag 1** `RTA{local_forward_toi_loopback}`.

**Câu hỏi vì sao:** Vì sao đích `127.0.0.1:8080` trong lệnh `-L` lại trỏ tới loopback của *jump* chứ không phải của máy bạn?

::: details Đáp án
Vì phần `host:port` đích trong `-L` được phân giải và kết nối *từ phía máy SSH server* (jump), không phải từ máy client. Đứng ở jump, `127.0.0.1` chính là bản thân jump. Đây là lý do `-L` tới được các dịch vụ chỉ nghe loopback trên máy đã chiếm.
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. <code>-L</code>, <code>-R</code>, <code>-D</code> khác nhau thế nào?</p>
<ul class="mcq-opts">
<li>Chúng giống hệt nhau, chỉ khác tên</li>
<li><code>-L</code> mã hóa, <code>-R</code> không, <code>-D</code> nén</li>
<li>Chỉ <code>-D</code> hoạt động, hai cái kia đã lỗi thời</li>
<li data-correct="true"><code>-L</code> mở cổng ở máy bạn (tới dịch vụ bên kia), <code>-R</code> mở cổng ở máy bên kia (ngược về bạn), <code>-D</code> mở SOCKS ở máy bạn</li>
</ul>
<div class="mcq-exp">

`-L` local forward, `-R` remote forward (nhận kết nối ngược), `-D` dynamic/SOCKS tới mọi đích.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Trong <code>ssh -L 8888:10.0.0.5:3306 user@jump</code>, cổng 8888 mở ở đâu và <code>10.0.0.5</code> phân giải từ đâu?</p>
<ul class="mcq-opts">
<li>8888 ở jump; 10.0.0.5 phân giải ở máy bạn</li>
<li data-correct="true">8888 ở máy bạn; 10.0.0.5 phân giải và kết nối từ phía jump</li>
<li>Cả hai ở jump</li>
<li>Cả hai ở máy bạn</li>
</ul>
<div class="mcq-exp">

Đích `host:port` được phân giải từ phía SSH server (jump), nên bạn tới MySQL dù máy bạn không định tuyến tới mạng đó.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Khi nào cần <code>-R</code> thay vì <code>-L</code>?</p>
<ul class="mcq-opts">
<li data-correct="true">Khi cần nhận kết nối ngược — vd một máy trong không ra internet gửi reverse shell về bạn qua pivot</li>
<li>Khi cần tốc độ cao hơn</li>
<li>Khi máy đích chạy Windows</li>
<li>Khi muốn mã hóa mạnh hơn</li>
</ul>
<div class="mcq-exp">

`-R` mở cổng trên máy bên kia, chuyển ngược về bạn — hữu ích để nhận reverse shell từ mạng trong.

</div>
</div>

→ Tiếp theo: [3. SOCKS proxy & proxychains](/pivoting/socks)
