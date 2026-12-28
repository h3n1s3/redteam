# Command & Control (C2)

<div class="muc-tieu">

**Mục tiêu chủ đề:** Hiểu hạ tầng điều khiển (C2) mà red team dùng để quản lý các máy đã chiếm — kiến trúc, kênh liên lạc, các framework phổ biến — và **quan trọng nhất: cách blue team phát hiện C2**.

**Thời lượng gợi ý:** 3–4 buổi. **Mức độ:** <span class="the kho">Nâng cao</span>

</div>

::: danger Công cụ lưỡng dụng — chỉ dùng khi được ủy quyền
C2 framework là công cụ lưỡng dụng: hợp pháp trong red team engagement/CTF/nghiên cứu, nhưng cũng là công cụ của kẻ tấn công thật. Chương này tập trung **hiểu cơ chế và cách phát hiện** — *không* hướng dẫn chế tạo implant khó phát hiện hay vũ khí hóa. Chỉ triển khai C2 trong lab của bạn hoặc engagement *được ủy quyền bằng văn bản*. Phần [Phát hiện & phòng thủ](/c2/phong-thu) là trọng tâm.
:::

## C2 là gì và nằm ở đâu trong kill-chain

Sau khi có chỗ đứng ([initial access](/initial-access/)) và quyền ([privesc](/windows-privesc/)), red team cần *quản lý* nhiều máy đã chiếm một cách có tổ chức: chạy lệnh, chuyển file, pivot, giữ kết nối. **C2 (Command & Control)** là hạ tầng làm việc đó — như một "bảng điều khiển" cho chiến dịch.

C2 là **cross-cutting**: nó đi cùng bạn qua mọi giai đoạn (giống [né tránh](/evasion/)), không phải một bước riêng lẻ.

## Chuỗi bài

| Bài | Nội dung |
| --- | --- |
| [Kiến trúc C2](/c2/kien-truc) | Implant/beacon, listener, team server, redirector |
| [Kênh liên lạc](/c2/kenh-lien-lac) | HTTPS, DNS, domain fronting, malleable profile |
| [Các framework](/c2/frameworks) | Metasploit, Cobalt Strike, Mythic, Sliver |

## Vì sao red team cần hiểu C2 — và vì sao blue team cũng vậy

- **Red team**: C2 là công cụ làm việc hằng ngày; hiểu kiến trúc giúp dựng hạ tầng bền và kín (trong phạm vi được phép).
- **Blue team**: gần như mọi cuộc tấn công thật đều dùng C2; biết C2 *trông như thế nào* trên mạng/host là chìa khóa để phát hiện. Đây là lý do chương này nghiêng mạnh về phát hiện.

::: tip Lab C2 hợp pháp
Để học, dựng C2 trong lab cô lập của bạn: **[Sliver](https://github.com/BishopFox/sliver)** (mã nguồn mở, miễn phí) hoặc **[Mythic](https://github.com/its-a-feature/Mythic)** là lựa chọn tốt để vừa vận hành (red) vừa quan sát telemetry (blue).
:::

Bắt đầu với [bài 1: Kiến trúc C2](/c2/kien-truc).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [MITRE ATT&CK — Command and Control (TA0011)](https://attack.mitre.org/tactics/TA0011/) — kỹ thuật kênh C2 & cách phát hiện.
- [The C2 Matrix](https://www.thec2matrix.com/) — so sánh các framework C2.
- [Sliver (BishopFox)](https://github.com/BishopFox/sliver) — C2 mã nguồn mở phổ biến.
- [Mythic](https://github.com/its-a-feature/Mythic) — C2 modular, nhiều agent.
- [ired.team — C2 & evasion](https://www.ired.team/) — ghi chú triển khai thực tế.
