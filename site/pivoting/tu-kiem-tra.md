# Tự kiểm tra — Pivoting

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi xem đáp án. Câu nào ngập ngừng, quay lại đúng bài. Cuối trang có thử thách tổng hợp trên lab.

</div>

## Phần 1 — Khái niệm

**1. Vì sao máy tấn công của bạn không thấy mạng nội bộ, mà máy pivot thì thấy?**

::: details Đáp án
Vì mạng nội bộ không được định tuyến tới từ bên ngoài (và/hoặc bị firewall chặn), trong khi máy pivot có một card mạng nối trực tiếp vào mạng đó. Pivoting là mượn tầm nhìn mạng của máy pivot. Xem [Mô hình mạng](/pivoting/mo-hinh).
:::

**2. Khi nào dùng port forwarding `-L`, khi nào dùng SOCKS `-D`?**

::: details Đáp án
`-L` khi chỉ cần tới *một* dịch vụ cố định (một cặp IP:cổng). SOCKS `-D` khi cần tới *nhiều* máy/nhiều cổng — nó mở động cả mạng cho bộ công cụ của bạn qua proxychains.
:::

**3. Khác biệt căn bản giữa SOCKS proxy và card mạng TUN (Ligolo-ng)?**

::: details Đáp án
SOCKS làm việc ở tầng ứng dụng, chỉ chuyển TCP, và công cụ phải "biết" dùng proxy (hoặc bọc proxychains). TUN làm việc ở tầng mạng (layer 3), chuyển gói IP thô nên gánh được TCP/UDP/ICMP, và mạng trong hiện ra như nối trực tiếp — dùng công cụ bình thường không cần proxychains.
:::

## Phần 2 — Tình huống

**4. Trong `ssh -L 8888:10.0.0.5:3306 user@jump`, cổng 8888 mở ở đâu, và `10.0.0.5` được phân giải từ đâu?**

::: details Đáp án
`8888` mở trên **máy bạn** (client). `10.0.0.5:3306` được phân giải và kết nối *từ phía jump* (server). Nhờ đó bạn tới được MySQL `10.0.0.5` dù máy bạn không định tuyến tới mạng `10.0.0.0`.
:::

**5. Bạn quét `proxychains4 nmap -sS -p445 10.77.20.0/24` nhưng không ra kết quả. Sai ở đâu?**

::: details Đáp án
`-sS` (SYN scan) dùng gói thô mà SOCKS không chuyển được, và thiếu `-Pn` nên nmap ping trước (ICMP cũng không qua SOCKS) rồi coi host chết. Sửa thành `proxychains4 nmap -sT -Pn -n -p445 10.77.20.0/24`. Xem [bài SOCKS](/pivoting/socks).
:::

**6. Máy pivot là Windows, không có SSH server, bạn chỉ có một shell. Làm sao mở SOCKS về máy mình?**

::: details Đáp án
Mang `chisel.exe` lên máy pivot, chạy `chisel server -p 8000 --reverse` trên máy tấn công, rồi trên pivot chạy `chisel.exe client <IP_tấn_công>:8000 R:socks`. Chế độ reverse cho máy pivot chủ động nối ra, vượt firewall chỉ-cho-ra. Hoặc dùng Ligolo-ng để có card mạng ảo. Xem [bài Chisel/Ligolo](/pivoting/chisel-ligolo).
:::

**7. "Double pivot" là gì, và vì sao mạng sâu cần tới nó?**

::: details Đáp án
Double pivot là pivot hai lần liên tiếp: máy tấn công → pivot 1 → pivot 2 → mạng sâu. Cần nó khi mạng sâu chỉ được *pivot thứ hai* nhìn thấy (vd `db` chỉ `web` thấy, mà `web` lại chỉ tới được qua `jump`). Mỗi tầng mạng khuất thêm là một lần pivot nữa.
:::

## Phần 3 — Phòng thủ

**8. Dấu hiệu mạnh nhất để blue team nghi một máy đang bị dùng làm pivot là gì?**

::: details Đáp án
Một máy *server* (theo thiết kế chỉ nhận kết nối) bỗng **chủ động khởi tạo** kết nối ra ngoài — ra internet hoặc sang mạng khác. Giám sát theo chiều khởi tạo kết nối (ai bắt đầu) phát hiện pivoting tốt hơn là chỉ nhìn số cổng. Xem [phần phòng thủ](/pivoting/phong-thu).
:::

## Thử thách tổng hợp

Trên [lab pivoting](/lab/pivoting), lấy **cả 3 flag** với ràng buộc:

1. Flag 1 bằng `ssh -L` tới loopback của jump.
2. Flag 2 bằng SOCKS (`ssh -D` *hoặc* Chisel), quét web nội bộ bằng `nmap -sT -Pn` trước khi `curl`.
3. Flag 3 bằng double pivot tới mạng sâu.
4. Với mỗi flag, vẽ (bằng chữ cũng được) đường đi của gói tin từ `curl` của bạn tới đích.

Vẽ được đúng ba sơ đồ đường đi nghĩa là bạn đã *hiểu* chứ không chỉ chạy lệnh. Sau đó ra [HTB Funnel rồi Dante](/luyen-tap/may-theo-chu-de#pivoting).

→ Sang chủ đề tiếp theo: [Active Directory](/active-directory/)
