# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết pivoting để lại dấu vết gì trên mạng và máy chủ, blue team phát hiện ra sao, và kiến trúc mạng nào làm pivoting khó hơn.

</div>

## Vì sao pivoting lại "ồn"

Pivoting không khai thác lỗ hổng mới — nó *lạm dụng kết nối mạng hợp lệ*. Nhưng chính các kết nối đó lại bất thường theo cách blue team có thể thấy:

- Một máy web DMZ bỗng mở kết nối SSH ra ngoài internet (reverse tunnel).
- Một máy "bỗng dưng" quét hàng loạt cổng của nhiều máy trong mạng nội bộ.
- Lưu lượng dài, đều đặn, mã hóa, tới một IP lạ (đường hầm).

## Dấu vết và cách phát hiện

| Kỹ thuật | Dấu vết | Phát hiện bằng |
| --- | --- | --- |
| SSH `-L`/`-D` | Tiến trình `ssh` với cờ `-L/-R/-D`; kết nối outbound lạ | Giám sát tiến trình (EDR); log `auth.log` phía server |
| SOCKS + quét | Một nguồn nối tới *nhiều* IP:cổng trong thời gian ngắn | IDS/NetFlow: mẫu "fan-out" điển hình của quét |
| Chisel reverse | Kết nối HTTP/WebSocket outbound dài tới IP lạ | Proxy/IDS: WebSocket bền bỉ tới đích không nằm trong danh sách tin cậy |
| Ligolo-ng | Kết nối TLS outbound bền tới cổng lạ (vd 11601); card TUN mới trên máy tấn công (không thấy từ xa) | NetFlow/IDS phát hiện tunnel; phân tích JA3/JA4 của TLS |
| Chung | Máy "miệng" (chỉ phục vụ) bỗng *khởi tạo* kết nối | Baseline hành vi: máy server bình thường hiếm khi chủ động nối ra |

::: tip Dấu hiệu vàng cho blue team
Một máy chủ (như web server) theo thiết kế chỉ *nhận* kết nối. Khi nó bắt đầu *chủ động mở* kết nối ra ngoài — nhất là ra internet hay sang mạng khác — đó là tín hiệu rất mạnh của pivoting. Giám sát theo hướng kết nối (ai khởi tạo) hiệu quả hơn là chỉ nhìn cổng.
:::

## Công cụ phát hiện ở tầng mạng

- **NetFlow / IPFIX:** thống kê luồng cho thấy mẫu fan-out (một nguồn → nhiều đích) của quét, và các luồng dài bất thường của tunnel.
- **IDS (Suricata, Zeek):** Zeek ghi lại mọi kết nối; rule phát hiện SSH ra ngoài từ DMZ, WebSocket bền bỉ, TLS tới cổng lạ.
- **Phân tích TLS (JA3/JA4):** nhiều công cụ tunnel có "vân tay" TLS đặc trưng, lệch khỏi trình duyệt thật.

## Kiến trúc làm pivoting khó hơn

Phòng thủ tốt nhất là *thiết kế mạng* khiến một máy bị chiếm không mở được đường đi tiếp:

- **Phân vùng mạng (segmentation) + firewall nội bộ:** DMZ chỉ được nối tới đúng vài dịch vụ cần thiết ở mạng trong, theo cả IP *và* cổng. Mặc định chặn hết.
- **Chặn chiều khởi tạo:** cấm máy server chủ động mở kết nối ra ngoài (egress filtering). Reverse tunnel sẽ không ra được.
- **Firewall theo danh tính/ứng dụng:** chỉ cho đúng tiến trình hợp lệ nói chuyện, chặn kết nối do shell lạ khởi tạo.
- **Giám sát egress:** mọi kết nối ra internet đi qua proxy có kiểm soát, log đầy đủ; đích lạ bị chặn và cảnh báo.
- **Nguyên tắc zero-trust nội bộ:** không coi "đã ở trong mạng" là đáng tin; mỗi dịch vụ vẫn yêu cầu xác thực.

## Góc nhìn báo cáo

Khi báo cáo một đường pivot, đừng chỉ ghi "tôi pivot được tới DB". Hãy nêu:

1. **Đường đi cụ thể:** máy nào → máy nào → tới tài sản gì.
2. **Vì sao đi được:** firewall nội bộ cho phép DMZ nối tới DB cổng 9000 — lẽ ra không nên.
3. **Khắc phục:** siết rule firewall nội bộ theo IP+cổng tối thiểu; bật egress filtering để chặn reverse tunnel; thêm giám sát NetFlow trên biên giữa các vùng.

Chính các kết luận này mới là giá trị khách hàng mua, không phải bản thân việc pivot.

→ Tiếp theo: [Tự kiểm tra](/pivoting/tu-kiem-tra)
