# Pivoting

<div class="muc-tieu">

**Mục tiêu chủ đề:** Khi đã chiếm được một máy, biết dùng nó làm bàn đạp để tiếp cận các máy *khuất bên trong* — những máy bạn không nối tới trực tiếp từ bên ngoài.

**Thời lượng gợi ý:** 3–4 buổi. **Mức độ:** <span class="the tb">Trung bình</span>

</div>

## Vì sao cần pivoting

Mạng doanh nghiệp hiếm khi phẳng. Thứ lộ ra internet thường chỉ là một máy chủ web ở vùng đệm (DMZ). Những thứ giá trị — domain controller, cơ sở dữ liệu, máy quản trị — nằm ở các mạng trong, *không định tuyến* tới từ ngoài.

Khi bạn chiếm được máy ở DMZ, máy đó lại *có* đường tới mạng trong (nó có hai card mạng, hoặc firewall cho nó đi tiếp). **Pivoting** là kỹ thuật mượn máy đã chiếm làm cầu nối, để công cụ trên máy tấn công của bạn "vươn tay" vào vùng mà lẽ ra không với tới.

```
     Bạn                DMZ                 Mạng nội bộ            Mạng sâu
  ┌────────┐       ┌───────────┐         ┌───────────┐        ┌────────┐
  │attacker│──────▶│   jump    │────────▶│    web    │───────▶│   db   │
  └────────┘       │ 2 card    │         │ 2 card    │        │        │
   thấy DMZ        └───────────┘         └───────────┘        └────────┘
                   bạn chiếm được        chỉ jump thấy        chỉ web thấy
```

Người mới hay kẹt ở đây vì chưa hình dung được *đường đi của gói tin*. Cả chủ đề này xoay quanh một câu hỏi: **"Làm sao để traffic của công cụ trên máy tôi tới được máy mà chỉ máy trung gian mới thấy?"**

## Ba nhóm kỹ thuật

| Nhóm | Ý tưởng | Khi nào dùng |
| --- | --- | --- |
| **Port forwarding** | Mở một cổng cục bộ, mọi thứ gửi vào đó được chuyển tới một cặp IP:cổng bên kia | Cần tới đúng *một* dịch vụ cụ thể |
| **SOCKS proxy** | Dựng một proxy động, công cụ trỏ qua proxy để tới *bất kỳ* IP:cổng mạng trong | Cần quét/truy cập *nhiều* máy, nhiều cổng |
| **TUN interface** (Ligolo-ng) | Tạo một card mạng ảo, cả mạng trong hiện ra như mạng thật | Muốn dùng công cụ như đang ở trong mạng đó |

Thứ tự học:

1. [Mô hình mạng nhiều lớp](/pivoting/mo-hinh) — hiểu vì sao có máy "khuất" và cách đọc bảng định tuyến.
2. [Port forwarding với SSH](/pivoting/ssh) — nền tảng, dùng công cụ sẵn có khắp nơi.
3. [SOCKS proxy & proxychains](/pivoting/socks) — mở cả một mạng cho bộ công cụ của bạn.
4. [Chisel & Ligolo-ng](/pivoting/chisel-ligolo) — khi không có SSH, hoặc muốn trải nghiệm "như ở trong mạng".

## Lab đi kèm

[Lab pivoting](/lab/pivoting) dựng **3 mạng Docker tách biệt**: bạn đứng ở `attacker` và chỉ thấy DMZ. Phải đi qua `jump` để tới mạng nội bộ, rồi qua `web` để tới mạng sâu nơi có `db`. Mỗi tầng giấu một flag. Bạn sẽ dùng lần lượt SSH `-L`, SOCKS động, double pivot và chisel để lấy đủ ba flag.

Bắt đầu với [bài 1: Mô hình mạng nhiều lớp](/pivoting/mo-hinh).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [Ligolo-ng](https://github.com/nicocha30/ligolo-ng) — tunneling hiện đại qua interface TUN (repo + wiki).
- [Chisel](https://github.com/jpillora/chisel) — tunnel TCP/UDP nhanh qua HTTP.
- [HackTricks — Tunneling and Port Forwarding](https://book.hacktricks.wiki/) — tổng hợp kỹ thuật tunnel.
- [The Hacker Recipes — Pivoting](https://www.thehacker.recipes/) — khái niệm pivot & công cụ.
- [0xdf — ví dụ pivot thực tế](https://0xdf.gitlab.io/) — xem pivot áp dụng trong write-up.
