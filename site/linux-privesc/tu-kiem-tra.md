# Tự kiểm tra — Leo thang đặc quyền Linux

<div class="muc-tieu">

**Cách dùng:** Tự trả lời trước khi bấm xem đáp án. Nếu một câu khiến bạn ngập ngừng, quay lại đúng bài đó. Cuối trang có thử thách tổng hợp.

</div>

## Phần 1 — Khái niệm

**1. Vì sao nói leo thang đặc quyền "90% là liệt kê"?**

::: details Đáp án
Vì khai thác một lỗi đã biết rất nhanh; cái khó và tốn công là *tìm ra lỗi nằm ở đâu* giữa hàng nghìn file và cấu hình. Thất bại gần như luôn do liệt kê sót, không phải do thiếu kỹ thuật khai thác. Xem [bài Liệt kê](/linux-privesc/liet-ke).
:::

**2. `sudo -l` cho biết điều gì, và vì sao nên chạy đầu tiên?**

::: details Đáp án
Nó liệt kê các lệnh bạn được chạy dưới quyền user khác (thường là root) theo `/etc/sudoers`, đôi khi không cần mật khẩu (`NOPASSWD`). Chạy đầu tiên vì nếu có một dòng khai thác được, đây thường là đường lên root nhanh và sạch nhất.
:::

**3. Phân biệt bit SUID và Linux capability.**

::: details Đáp án
SUID cho file chạy với **toàn bộ** quyền của chủ sở hữu (thường là root) — được ăn cả. Capability chia quyền root thành **nhiều mảnh nhỏ** gắn riêng lẻ, để một chương trình chỉ nhận đúng mảnh nó cần. Capability an toàn hơn *khi chọn đúng mảnh tối thiểu*, nhưng gắn nhầm mảnh mạnh (như `cap_setuid`) thì nguy hiểm ngang SUID-root. Xem [SUID](/linux-privesc/suid) và [Capabilities](/linux-privesc/capabilities).
:::

## Phần 2 — Tình huống

**4. `sudo -l` trả về `(root) NOPASSWD: /usr/bin/less /var/log/syslog`. Lấy shell root thế nào?**

::: details Đáp án
`less` có thể mở shell từ bên trong. Chạy `sudo less /var/log/syslog`, rồi trong giao diện less gõ `!/bin/sh` rồi Enter. Shell mở ra là root. (Tra GTFOBins mục **Sudo** của `less`.) Bài học: đừng bao giờ cấp sudo cho pager/editor.
:::

**5. Bạn tìm thấy `/usr/bin/python3` có output `cap_net_bind_service+ep` trong `getcap`. Có lên root được không?**

::: details Đáp án
Không, bằng chính capability đó. `cap_net_bind_service` chỉ cho phép bind vào cổng dưới 1024 — không liên quan đến đổi UID. Đây là ví dụ capability *được gắn đúng mục đích hẹp*. Phải là `cap_setuid` (hoặc `cap_dac_*`, `cap_sys_admin`...) mới dẫn tới root. Bài học quan trọng: không phải cứ có capability là leo quyền được — phải đọc đúng *mảnh* nào.
:::

**6. Một cron job của root chạy `/opt/clean.sh` mỗi 5 phút. File `clean.sh` thuộc root, quyền `755`, bạn không ghi được. Bên trong có dòng `tar -czf /backup/logs.tgz *` chạy trong `/var/log/app` mà bạn ghi được. Có đường khai thác không?**

::: details Đáp án
Có — wildcard injection qua `tar`. Trong `/var/log/app`, tạo các file có tên là tham số của tar:
```bash
echo 'mkfifo /tmp/p; sh -i < /tmp/p 2>&1 | ...' > shell.sh    # payload tùy chọn
touch -- '--checkpoint=1'
touch -- '--checkpoint-action=exec=sh shell.sh'
```
Khi cron chạy `tar ... *`, shell bung các tên file này thành tùy chọn dòng lệnh, và `tar` thực thi `shell.sh` bằng quyền root. Xem [bài Cron](/linux-privesc/cron) và GTFOBins mục `tar`. Dù không ghi được script, bạn vẫn kiểm soát *đầu vào* mà script đặc quyền xử lý.
:::

## Phần 3 — Phòng thủ

**7. Với lỗi "script cron quyền 777 do root chạy", bạn đề xuất khắc phục gì trong báo cáo?**

::: details Đáp án
Đổi chủ sở hữu script về root và quyền về `755` (hoặc `700`) để chỉ root ghi được; thêm giám sát toàn vẹn file (AIDE/Tripwire) trên các script cron; trong script dùng đường dẫn tuyệt đối và đặt `PATH` an toàn, tránh wildcard trần. Nguyên tắc: tiến trình đặc quyền không được thực thi nội dung mà người ít quyền kiểm soát được.
:::

## Thử thách tổng hợp

Trên [lab Linux](/lab/linux), giải **cả 4 container** nhưng tự đặt luật cho mình:

1. Với mỗi container, **liệt kê trước**, viết ra một câu "manh mối là gì" *trước khi* khai thác.
2. Không mở lại bài học trong lúc làm — chỉ được tra [GTFOBins](https://gtfobins.github.io/).
3. Với mỗi flag, viết một đoạn 2–3 câu: *lỗi cấu hình là gì, vì sao khai thác được, khắc phục thế nào.* Đây chính là tập viết báo cáo.

Làm được trơn tru cả 4 mà không mở lời giải, bạn đã sẵn sàng ra HackTheBox. Xem [máy gợi ý theo chủ đề](/luyen-tap/may-theo-chu-de#linux-privesc).

→ Sang chủ đề tiếp theo: [Pivoting](/pivoting/)
