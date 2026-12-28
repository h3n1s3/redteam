# 2. Sudo cấu hình sai

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu `sudo` hoạt động thế nào, đọc được `sudo -l`, và biến quyền chạy một lệnh "vô hại" thành shell root bằng GTFOBins.

**Lab:** container `sudo`, cổng `2201`. **Flag:** `RTA{sudo_find_cho_ban_shell_root}`

</div>

## Hiểu: sudo là gì và sai ở đâu

`sudo` cho phép một user chạy lệnh *dưới danh nghĩa user khác* (mặc định là root), theo luật ghi trong `/etc/sudoers`. Mục đích tốt: cấp cho quản trị viên quyền làm vài việc cụ thể mà không phải trao hẳn mật khẩu root.

Vấn đề nằm ở chỗ: **rất nhiều lệnh tưởng vô hại lại có khả năng chạy một lệnh khác, hoặc ghi file tùy ý.** Khi root cho phép bạn chạy một lệnh như thế qua `sudo`, bạn không chỉ chạy được đúng lệnh đó — bạn chạy được *bất cứ gì*, dưới quyền root.

Ví dụ kinh điển là `find`. Nó có tùy chọn `-exec` để chạy lệnh trên mỗi file tìm thấy. Nếu bạn được `sudo find ...`, thì `find` (đang chạy bằng root) sẽ vui vẻ chạy `/bin/sh` cho bạn — và shell đó là shell root.

Đây chính là ý tưởng của [GTFOBins](https://gtfobins.github.io/): nó liệt kê, cho mỗi binary, cách "thoát" ra shell hoặc đọc/ghi file khi binary đó được chạy với đặc quyền.

## Làm

### Bước 1 — Xem mình được phép gì

```bash
sudo -l
```

Trên lab, kết quả sẽ giống:

```
User hocvien may run the following commands on lv1-sudo:
    (root) NOPASSWD: /usr/bin/find /var/log *
```

Đọc dòng này cho kỹ:
- `(root)` — lệnh sẽ chạy dưới quyền root.
- `NOPASSWD` — không hỏi mật khẩu, càng tiện cho bạn.
- `/usr/bin/find /var/log *` — bạn được chạy `find` bắt đầu bằng đường dẫn `/var/log`, rồi `*` nghĩa là **tham số phía sau tùy ý**. Chính dấu `*` mở toang cánh cửa: bạn thêm được `-exec`.

### Bước 2 — Tra GTFOBins

Lên [gtfobins.github.io](https://gtfobins.github.io/), gõ `find`, chọn mục **Sudo**. Nó chỉ:

```bash
sudo find . -exec /bin/sh \; -quit
```

### Bước 3 — Khai thác trên lab

Luật yêu cầu lệnh bắt đầu bằng `/usr/bin/find /var/log`, nên ta giữ đúng phần đầu rồi gắn `-exec`:

```bash
sudo /usr/bin/find /var/log -maxdepth 0 -exec /bin/sh \; 
```

Giải thích:
- `/var/log -maxdepth 0` — chỉ "duyệt" đúng một mục `/var/log`, cho `-exec` chạy đúng một lần.
- `-exec /bin/sh \;` — với mục tìm thấy, chạy `/bin/sh`. Vì `find` đang là root, shell này là root.
- `\;` kết thúc mệnh đề `-exec` (dấu `\` để shell không nuốt mất dấu `;`).

Bạn sẽ có dấu nhắc `#`. Kiểm tra và lấy flag:

```bash
id            # uid=0(root)
cat /root/flag.txt
```

## Các biến thể hay gặp ngoài đời

`sudo -l` có thể lộ nhiều kiểu cấu hình sai khác nhau:

| Thấy gì trong `sudo -l` | Hướng khai thác |
| --- | --- |
| Một binary trong [GTFOBins](https://gtfobins.github.io/) (`vim`, `less`, `awk`, `python`, `tar`, `nmap`...) | Tra mục **Sudo** của binary đó. |
| `env_keep+=LD_PRELOAD` hoặc `LD_LIBRARY_PATH` | Nạp thư viện độc của bạn vào tiến trình root. |
| Một **script** do admin tự viết | Đọc script: nó gọi lệnh gì không ghi đường dẫn tuyệt đối? (→ [PATH hijack](/linux-privesc/suid)) |
| `(ALL : ALL) ALL` | Bạn gần như là root rồi: `sudo su -`. |
| Phiên bản sudo cũ | Kiểm tra CVE như Baron Samedit (CVE-2021-3156). |

::: tip Mẹo: token sudo còn hiệu lực
Nếu người dùng vừa chạy `sudo` gần đây, token có thể còn hiệu lực vài phút và `sudo` sẽ không hỏi lại mật khẩu. Luôn thử `sudo -l` và `sudo -n true` trước.
:::

## Chứng minh

Lấy được `RTA{sudo_find_cho_ban_shell_root}` trong `/root/flag.txt` trên container `sudo`.

**Câu hỏi vì sao:** Nếu luật sudoers là `(root) NOPASSWD: /usr/bin/find /var/log` — *không có* dấu `*` ở cuối — thì cách khai thác trên còn chạy không? Vì sao?

::: details Đáp án
Không chạy trực tiếp như vậy, vì khi đó bạn chỉ được chạy đúng chuỗi `find /var/log` không thêm tham số. Không gắn được `-exec`. Đây là lý do dấu `*` (hay cho phép tham số tự do) trong sudoers rất nguy hiểm — nó phá vỡ ý định "chỉ cho chạy đúng một lệnh". Thực tế vẫn còn mẹo khác tùy phiên bản, nhưng điểm mấu chốt cần nhớ: *giới hạn tham số chặt là một lớp phòng thủ thật sự.*
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. <code>sudo -l</code> cho <code>(root) NOPASSWD: /usr/bin/vim</code>. Lấy shell root thế nào?</p>
<ul class="mcq-opts">
<li>Chạy <code>sudo passwd root</code> để đổi mật khẩu</li>
<li>Không thể — vim không chạy được lệnh ngoài</li>
<li data-correct="true">Chạy <code>sudo vim</code> rồi gõ <code>:!/bin/sh</code></li>
<li>Phải crack mật khẩu root trước</li>
</ul>
<div class="mcq-exp">

vim chạy được lệnh ngoài (`:!cmd`) và đang là root → shell root. Tra GTFOBins mục **Sudo** của vim.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Vì sao cấp <code>sudo find</code> nguy hiểm dù ý định chỉ là "cho xem log"?</p>
<ul class="mcq-opts">
<li data-correct="true"><code>find -exec</code> chạy lệnh tùy ý; chạy bằng root nghĩa là chạy mọi thứ bằng root</li>
<li>find sẽ xóa mất file log</li>
<li>find làm lộ mật khẩu nằm trong log</li>
<li>find hoàn toàn vô hại, không có rủi ro</li>
</ul>
<div class="mcq-exp">

Một lệnh "linh hoạt" được chạy bằng root sẽ vượt xa ý định ban đầu — bạn chỉ cần `-exec /bin/sh`.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. <code>NOPASSWD</code> giúp ích gì cho kẻ tấn công?</p>
<ul class="mcq-opts">
<li>Vô hiệu hóa AMSI</li>
<li>Mở sẵn một cổng mạng</li>
<li>Tăng ngưỡng khóa tài khoản</li>
<li data-correct="true">Dùng được dòng sudo mà không cần biết mật khẩu người dùng/root</li>
</ul>
<div class="mcq-exp">

Một shell quyền thấp (vd `www-data`, không biết mật khẩu ai) vẫn dùng ngay được dòng sudoers đó để lên root.

</div>
</div>

→ Tiếp theo: [3. SUID và PATH hijack](/linux-privesc/suid)
