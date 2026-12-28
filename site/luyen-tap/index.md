# Luyện tập nền tảng ngoài

<div class="muc-tieu">

**Mục tiêu:** Sau khi hiểu kỹ thuật và làm nóng trên [lab tự dựng](/lab/), áp dụng lên mục tiêu thật — phức tạp hơn, không có gợi ý. Đây là nơi kiến thức biến thành kỹ năng.

</div>

## Vì sao phải ra nền tảng ngoài

Lab tự dựng cố ý đơn giản để bạn *hiểu* từng kỹ thuật. Nhưng mục tiêu thật thì:
- Trộn nhiều bước, nhiều hướng sai để bạn tự loại trừ.
- Không nói trước "đây là lỗi SUID" — bạn phải tự liệt kê và nhận ra.
- Buộc bạn ghép các kỹ thuật lại (web → privesc → pivot → AD).

Các nền tảng dưới đây cung cấp **mục tiêu hợp pháp** để luyện. Đừng bao giờ mang kỹ thuật ra ngoài phạm vi chúng cho phép.

## Chọn nền tảng nào

| Nền tảng | Phù hợp | Miễn phí? |
| --- | --- | --- |
| **[HackTheBox](https://www.hackthebox.com/)** — Machines | Máy đơn lẻ, sát thực tế; kho máy AD xuất sắc | Máy "active" miễn phí; **máy retired cần VIP** |
| **[HTB Academy](https://academy.hackthebox.com/)** | Học theo module có lý thuyết + bài tập chấm điểm | Vài phần miễn phí; đa số cần mua |
| **[HTB Starting Point / Pro Labs](https://www.hackthebox.com/)** | Starting Point cho người mới; Pro Labs cho mạng nhiều máy (pivoting, AD) | Cần tài khoản/subscription |
| **[TryHackMe](https://tryhackme.com/)** | Nhiều phòng có hướng dẫn từng bước, dịu cho người mới | Nhiều phòng free; một số Premium |
| **[OverTheWire](https://overthewire.org/wargames/bandit/)** — Bandit | Làm quen dòng lệnh Linux từ số 0 | Miễn phí hoàn toàn |
| **[GOAD](https://github.com/Orange-Cyberdefense/GOAD)** | Lab AD nhiều domain tự host, rất thực tế | Miễn phí (VM Windows eval 180 ngày) |

::: tip Gợi ý lộ trình nền tảng
1. **Mới hoàn toàn với Linux dòng lệnh?** Bắt đầu [OverTheWire Bandit](https://overthewire.org/wargames/bandit/) (miễn phí).
2. **Muốn vừa học lý thuyết vừa làm?** HTB Academy module tương ứng (xem dưới).
3. **Muốn thử sức máy thật?** HackTheBox Machines theo [danh sách chọn sẵn](/luyen-tap/may-theo-chu-de).
4. **Muốn mạng AD nhiều máy?** [GOAD hoặc HTB Pro Lab](/luyen-tap/ad-lab-lon).
:::

## HTB Academy — module khớp từng chủ đề

Nếu bạn thích học có cấu trúc kèm bài tập chấm điểm, ba module này khớp đúng ba chủ đề của trang:

| Module HTB Academy | Mức | Khớp chủ đề |
| --- | --- | --- |
| **Linux Privilege Escalation** (28 phần) | Easy | [Leo thang Linux](/linux-privesc/) — có đủ sudo, SUID, capabilities, cron, Docker, LXD... |
| **Pivoting, Tunneling, and Port Forwarding** (18 phần) | Medium | [Pivoting](/pivoting/) — proxychains, SSH tunnel, chisel, dnscat2, SocksOverRDP... |
| **Active Directory Enumeration & Attacks** (36 phần) | Medium | [AD](/active-directory/) — BloodHound, spraying, AS-REP/Kerberoast, ACL, DCSync, trust... |

::: warning Thông tin nền tảng thay đổi theo thời gian
Mức độ, số phần, giá, và tình trạng free/premium của các phòng/máy/module có thể thay đổi. Các chi tiết ở đây được tổng hợp tại thời điểm viết; hãy kiểm tra trực tiếp trên trang của nền tảng trước khi bắt đầu. Với HackTheBox, **máy retired thường yêu cầu gói VIP**.
:::

Xem danh sách máy chọn sẵn theo chủ đề ở [trang tiếp theo](/luyen-tap/may-theo-chu-de).
