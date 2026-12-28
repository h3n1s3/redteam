# Redteam Academy

Trang web tự học và thực hành **red team nội bộ** bằng tiếng Việt, gồm ba chủ đề:
leo thang đặc quyền Linux, pivoting, và Active Directory. Mỗi chủ đề có bài học
giải thích bản chất + lab Docker tự dựng + gợi ý luyện tập trên HackTheBox và các
nền tảng ngoài.

Phần tra cứu dựa trên [InternalAllTheThings](https://github.com/swisskyrepo/InternalAllTheThings)
(tác giả swisskyrepo), viết lại theo hướng giải thích — thực hành — phòng thủ.

> ⚠️ **Chỉ dùng cho học tập và kiểm thử được ủy quyền.** Mọi lab cố ý chứa lỗ hổng;
> chỉ chạy cục bộ. Áp dụng kỹ thuật lên hệ thống không được phép là phạm pháp.

## Cấu trúc

```
redteam-academy/
├── site/                  # nội dung website (VitePress)
│   ├── .vitepress/        # cấu hình + theme
│   ├── linux-privesc/     # chủ đề 1
│   ├── pivoting/          # chủ đề 2
│   ├── active-directory/  # chủ đề 3
│   ├── lab/               # hướng dẫn chạy lab
│   └── luyen-tap/         # luyện tập nền tảng ngoài
└── labs/                  # lab Docker tự dựng
    ├── linux/             # 4 container leo thang đặc quyền
    ├── pivot/             # 3 lớp mạng pivoting
    └── ad/                # domain controller Samba + máy tấn công
```

## Chạy website

Cần [Node.js](https://nodejs.org/) 18+.

```bash
npm install          # cài phụ thuộc (lần đầu)
npm run dev          # xem thử tại http://127.0.0.1:4173
npm run build        # dựng bản tĩnh vào site/.vitepress/dist
npm run start        # phục vụ bản đã build
```

## Chạy lab

Cần [Docker](https://www.docker.com/). Mỗi lab là một thư mục trong `labs/`:

```bash
cd labs/linux        # hoặc labs/pivot, labs/ad
docker compose up -d
docker compose ps
# ... thực hành ...
docker compose down
```

Hướng dẫn chi tiết từng lab nằm trong mục **Lab** của website
(`site/lab/`), gồm tài khoản, cổng, flag và chuỗi lệnh tham khảo.

Tình trạng kiểm chứng của lab:
- **Linux** — 4/4 đường leo quyền chạy đúng.
- **Pivoting** — 3/3 flag lấy được (SSH `-L`/`-D` và chisel reverse).
- **Active Directory** — 5 bước đầu (liệt kê, spray, AS-REP, Kerberoast, ACL) chạy
  đầu-cuối trên Samba; bước DCSync chạm giới hạn DRSUAPI của Samba (xem ghi chú
  trong `site/lab/active-directory.md`) nên nên chạy trên Windows AD thật.

## Nguồn & giấy phép

Nội dung tham khảo từ InternalAllTheThings. Kiểm tra giấy phép của dự án gốc trước
khi tái phân phối. Trang này tự dựng cho mục đích học tập cá nhân.
