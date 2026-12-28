# Lab — Leo thang đặc quyền Linux

<div class="muc-tieu">

**Lab này gồm:** 4 container, mỗi cái cố ý cài **đúng một** lỗi cấu hình, ứng với 4 bài học. Bạn đăng nhập bằng SSH với tài khoản thường và tự tìm đường lên root.

**Đi kèm chủ đề:** [Leo thang đặc quyền Linux](/linux-privesc/)

</div>

## Khởi động

```powershell
cd labs/linux
docker compose up -d
docker compose ps
```

Bốn container sẽ chạy, mỗi cái mở một cổng SSH trên `127.0.0.1`:

| Container | Cổng SSH | Lỗi cấu hình | Bài học | Flag |
| --- | --- | --- | --- | --- |
| `sudo` | 2201 | sudo cho `find` | [sudo](/linux-privesc/sudo) | `RTA{sudo_find_cho_ban_shell_root}` |
| `suid` | 2202 | SUID gọi `df` không tuyệt đối | [SUID](/linux-privesc/suid) | `RTA{path_hijack_qua_file_suid}` |
| `cap` | 2203 | `cap_setuid` trên python | [capabilities](/linux-privesc/capabilities) | `RTA{cap_setuid_nguy_hiem_nhu_suid}` |
| `cron` | 2204 | cron root chạy script 777 | [cron](/linux-privesc/cron) | `RTA{cron_chay_file_ai_cung_sua_duoc}` |

## Đăng nhập

Tài khoản thường: **`hocvien` / `hocvien`**.

```powershell
ssh hocvien@127.0.0.1 -p 2201
# mật khẩu: hocvien
```

::: tip Mẹo SSH tới lab
Các container dùng host key mới mỗi lần dựng lại, dễ gây cảnh báo "host key changed". Khi đang vọc lab, có thể bỏ qua kiểm tra đó:
```powershell
ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=NUL hocvien@127.0.0.1 -p 2201
```
(Trên Linux/macOS dùng `/dev/null` thay cho `NUL`.)
:::

## Cách chơi

Với mỗi container, **đừng** mở ngay bài học. Hãy tự chạy vòng liệt kê ở [bài Liệt kê](/linux-privesc/liet-ke):

```bash
id; sudo -l
find / -perm -4000 -type f 2>/dev/null
/usr/sbin/getcap -r / 2>/dev/null
cat /etc/crontab; ls -la /etc/cron.d/
```

rồi tra [GTFOBins](https://gtfobins.github.io/) và tự khai thác. Chỉ mở bài học khi bế tắc thật sự. Mỗi khi lên được root, lấy flag:

```bash
id            # kiểm tra uid=0(root)
cat /root/flag.txt
```

## Gợi ý theo từng container

::: details Container `sudo` (2201)
`sudo -l` cho thấy bạn chạy được `find` bằng root với tham số tự do. `find` có `-exec`. Tra GTFOBins mục Sudo của `find`.
:::

::: details Container `suid` (2202)
Có một binary SUID lạ ngoài danh sách mặc định. Chạy thử xem nó gọi lệnh gì. Nếu nó gọi một lệnh phổ biến không kèm đường dẫn tuyệt đối, bạn chiếm lệnh đó qua `PATH`.
:::

::: details Container `cap` (2203)
`find -perm -4000` sẽ *không* ra manh mối — phải dùng `getcap -r /`. Tìm binary có `cap_setuid`, rồi dùng khả năng `setuid(0)` của nó.
:::

::: details Container `cron` (2204)
Xem `/etc/cron.d/`. Có script chạy mỗi phút bằng root. Kiểm tra quyền file script đó — nếu mọi người ghi được, bạn sửa nội dung và chờ ~60 giây.
:::

## Dọn dẹp

```powershell
docker compose down
```

## Kiểm chứng (dành cho người dựng lab)

Cả 4 đường leo quyền đã được kiểm tra chạy đúng từ tài khoản `hocvien`. Nếu một container không lên được root như mô tả, dựng lại sạch:

```powershell
docker compose down
docker compose up -d --build --force-recreate
```

→ Làm xong, ra [máy Linux trên HackTheBox](/luyen-tap/may-theo-chu-de#linux-privesc).
