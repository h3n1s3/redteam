# Lab trên máy bạn

<div class="muc-tieu">

**Mục tiêu:** Dựng nhanh môi trường thực hành ngay trên máy bạn bằng Docker, để làm nóng trước khi ra các nền tảng lớn. Lab cố ý nhẹ và an toàn.

</div>

## Triết lý: lab để "làm nóng", không thay thế nền tảng thật

Các lab ở đây nhỏ gọn, mỗi lab tập trung đúng vào kỹ thuật của một chủ đề, không có yếu tố gây nhiễu. Mục đích là để bạn *chạy tay* từng kỹ thuật vài lần cho ngấm, rồi mới ra HackTheBox/TryHackMe — nơi mục tiêu phức tạp hơn và không có gợi ý. Xem [Luyện tập ngoài](/luyen-tap/).

| Lab | Chủ đề | Thành phần | RAM xấp xỉ |
| --- | --- | --- | --- |
| [Linux privesc](/lab/linux) | [Leo thang Linux](/linux-privesc/) | 4 container nhỏ | ~300 MB |
| [Pivoting](/lab/pivoting) | [Pivoting](/pivoting/) | 4 container, 3 mạng | ~400 MB |
| [Active Directory](/lab/active-directory) | [AD](/active-directory/) | DC Samba + máy tấn công | ~2 GB |

## Chuẩn bị

Bạn cần **Docker** (Docker Desktop trên Windows/macOS, hoặc Docker Engine trên Linux). Kiểm tra:

```powershell
docker version
docker compose version
```

Các lab nằm trong thư mục `labs/` của dự án:

```
redteam-academy/
└── labs/
    ├── linux/            # lab leo thang đặc quyền Linux
    ├── pivot/            # lab pivoting
    └── ad/               # lab Active Directory
```

Mỗi lab khởi động bằng `docker compose up -d` trong thư mục của nó, và dừng bằng `docker compose down`. Chi tiết từng lab ở trang riêng.

## An toàn — đọc trước khi chạy

::: danger Nguyên tắc bắt buộc
Các lab này cố ý chứa **lỗ hổng và cấu hình sai**. Nếu để chúng tiếp xúc mạng thật, máy bạn có thể bị lợi dụng. Luôn tuân thủ:

- **Chỉ mở cổng trên `127.0.0.1`.** Tất cả lab đã cấu hình chỉ nghe loopback — không ai ngoài máy bạn truy cập được. Đừng sửa thành `0.0.0.0`.
- **Mạng lab tách biệt.** Các mạng Docker của lab đặt `internal: true` (pivoting, AD) nên không ra được internet và không chạm mạng nhà bạn.
- **Dừng lab khi học xong:** `docker compose down`. Đừng để chạy nền dài ngày.
- **Không bê kỹ thuật ra ngoài phạm vi được phép.** Lab là để học; áp dụng lên hệ thống không được ủy quyền là phạm pháp.
:::

::: tip Máy yếu RAM
Nếu máy ít RAM, chạy **từng lab một**, dừng lab cũ trước khi mở lab mới. Lab AD nặng nhất (~2 GB cho DC Samba) — đóng bớt ứng dụng khác trước khi chạy. Dữ liệu lab nên để trên ổ còn nhiều chỗ trống.
:::

## Flag

Mỗi lab giấu các *flag* dạng `RTA{...}`. Flag chỉ để xác nhận bạn đã đi đúng đường — điều thật sự quan trọng là bạn *hiểu vì sao* lấy được nó. Mỗi bài học có phần "Chứng minh" yêu cầu bạn giải thích, không chỉ dán flag.

Bắt đầu với [lab Linux privesc](/lab/linux).
