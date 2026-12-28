# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết blue team phát hiện C2 bằng những tín hiệu nào (mạng + host), và vì sao đây là trọng tâm của chương. Kèm cách dựng lab purple team.

</div>

## Vì sao phát hiện C2 là trọng tâm

Gần như *mọi* cuộc tấn công có chủ đích đều dùng C2 để điều khiển. Nếu blue team phát hiện được C2, họ cắt được "dây điều khiển" của kẻ tấn công — dù đã bị xâm nhập. Vì thế hiểu C2 (các bài trước) chỉ trọn vẹn khi biết *săn* nó.

## Phát hiện ở tầng mạng

| Tín hiệu | Cách bắt |
| --- | --- |
| **Beaconing** | Phân tích luồng (NetFlow/Zeek): một host nối tới cùng đích *đều đặn* theo chu kỳ (kể cả có jitter) — công cụ như RITA, hoặc rule trong SIEM |
| **Vân tay TLS (JA3/JA4)** | Beacon có JA3 lệch khỏi trình duyệt thật; khớp JA3 đã biết của framework |
| **Domain reputation** | Đích là domain mới đăng ký, ít uy tín, hoặc nằm trong IOC công khai |
| **DNS bất thường** | Nhiều truy vấn subdomain dài/ngẫu nhiên (DNS tunneling) |
| **Kích thước/nhịp gói** | Mẫu request-response đều, kích thước giống nhau |

::: tip Beaconing là tín hiệu vàng
Dù mã hóa hay jitter, một implant *phải* gọi về C2 định kỳ. Phân tích beaconing (tần suất, độ đều của kết nối tới một đích) là một trong những cách phát hiện C2 mạnh nhất — không cần giải mã nội dung. Triển khai **Zeek** + công cụ như **RITA** để tự động hoá.
:::

## Phát hiện ở tầng host

| Tín hiệu | Cách bắt |
| --- | --- |
| **Named pipe lạ** | Nhiều framework (Cobalt Strike...) dùng named pipe đặc trưng — Sysmon Event 17/18 |
| **Process injection** | Beacon hay inject vào tiến trình hợp lệ — Sysmon Event 8 (CreateRemoteThread), 10 (truy cập tiến trình); ETW-TI |
| **Parent-child bất thường** | Tiến trình văn phòng/`rundll32` sinh kết nối mạng ra ngoài |
| **Chuỗi/IOC đặc trưng** | Chữ ký của beacon mặc định (nhiều dự án chia sẻ) |

(Nối với [chương né tránh EDR](/evasion/edr-co-che): đây đúng là các cảm biến EDR dùng.)

## Khắc phục & làm khó C2

- **Egress filtering**: chỉ cho ra internet qua proxy có kiểm soát; chặn DNS/HTTP trực tiếp từ endpoint → triệt nhiều kênh C2.
- **Giám sát egress**: log mọi kết nối ra, soi domain reputation, JA3, beaconing.
- **EDR** tốt bắt injection, named pipe, hành vi beacon ở host.
- **Chặn domain fronting** ở proxy; chặn/giám sát DNS ra ngoài (chỉ cho DNS nội bộ).
- **Threat intel**: nạp IOC C2 công khai (Cobalt Strike, Sliver...) vào IDS/SIEM.

## Lab purple team {#lab}

Cách học tốt nhất: dựng C2 trong lab cô lập rồi *tự săn nó*.

1. Dựng **Sliver** hoặc **Mythic** (mã mở) trên một VM, một implant trên VM Windows (có Sysmon + Defender).
2. Chạy beacon, rồi đóng vai blue: dùng **Zeek/RITA** (mạng) + **Sysmon** (host) để tìm lại beaconing, named pipe, injection.
3. Chỉnh sleep/jitter/kênh và xem phát hiện thay đổi thế nào.
4. Viết rule phát hiện cho mỗi tín hiệu.

Đây là vòng "vận hành → quan sát → viết phát hiện" — đúng tinh thần purple team như [chương né tránh](/evasion/phong-thu#lab-thu-nghiem).

## Góc nhìn báo cáo

Với C2, báo cáo nên: **(1)** mô tả hạ tầng/kênh đã dùng (để khách hàng kiểm tra họ có thấy không), **(2)** blue team phát hiện được tới đâu, mất bao lâu, **(3)** khuyến nghị egress filtering + giám sát beaconing/JA3 + EDR + threat intel. Nhấn mạnh: *mã hóa không giấu được hành vi kết nối* — đầu tư vào phân tích metadata.

→ Tiếp theo: [Tự kiểm tra](/c2/tu-kiem-tra)
