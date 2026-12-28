# Leo thang đặc quyền Linux

<div class="muc-tieu">

**Mục tiêu chủ đề:** Từ một shell quyền thấp (một user thường), tìm ra và khai thác một cấu hình sai để trở thành **root**. Quan trọng hơn: xây được thói quen *liệt kê có hệ thống* trước khi khai thác.

**Thời lượng gợi ý:** 3–5 buổi. **Mức độ:** <span class="the de">Dễ — nền tảng</span>

</div>

## Vì sao đây là bài đầu tiên

Trong gần như mọi cuộc tấn công, bạn hiếm khi vào thẳng được với quyền cao nhất. Bạn có một chỗ đứng nhỏ — một shell chạy dưới quyền `www-data`, hay một user bình thường — và phải tự nâng mình lên. Leo thang đặc quyền (*privilege escalation*) là bước biến chỗ đứng đó thành quyền kiểm soát hoàn toàn máy.

Học nó đầu tiên vì hai lý do:

1. **Không cần hạ tầng phức tạp.** Một container Linux là đủ. Bạn tập trung vào tư duy, không bị phân tâm bởi mạng hay domain.
2. **Nó rèn một kỹ năng dùng suốt đời: liệt kê.** 90% việc leo thang đặc quyền là *tìm đúng chỗ sai*, chỉ 10% là khai thác. Người mới hay vội chạy exploit; người giỏi liệt kê kỹ rồi mới ra tay.

## Bức tranh tổng thể

Trên Linux, một tiến trình chạy dưới một *user* và *nhóm*, định danh bằng UID/GID. `root` là UID 0 — toàn quyền. Leo thang đặc quyền là tìm một cơ chế cho phép bạn **chạy mã dưới UID 0** (hoặc đọc/ghi file mà chỉ root được phép).

Các con đường kinh điển, theo đúng thứ tự bạn sẽ học:

| Bài | Cơ chế bị lạm dụng | Ý tưởng một câu |
| --- | --- | --- |
| [Liệt kê](/linux-privesc/liet-ke) | — | Thu thập mọi manh mối trước khi khai thác. |
| [sudo](/linux-privesc/sudo) | Quyền chạy lệnh dưới danh nghĩa root | Một lệnh "vô hại" được phép chạy bằng sudo lại cho bạn shell root. |
| [SUID / PATH](/linux-privesc/suid) | File chạy với quyền chủ sở hữu | Chương trình của root gọi lệnh khác không an toàn, bạn chiếm lệnh đó. |
| [Capabilities](/linux-privesc/capabilities) | Đặc quyền lẻ gắn trên file | Một mảnh quyền của root (vd `cap_setuid`) gắn nhầm vào chương trình. |
| [Cron](/linux-privesc/cron) | Tác vụ định kỳ chạy bằng root | Root chạy định kỳ một script mà bạn sửa được. |

## Quy trình chuẩn

Mỗi khi có shell mới trên một máy Linux, hãy đi theo vòng lặp này:

```
1. Tôi là ai?          → id, whoami, sudo -l
2. Máy gì, nhân nào?   → uname -a, cat /etc/os-release
3. Có gì bất thường?   → SUID, capabilities, cron, file ghi được, mật khẩu lộ
4. Đối chiếu GTFOBins  → cơ chế này có bị lạm dụng được không?
5. Khai thác + dọn dẹp
```

Bạn sẽ gặp lại vòng lặp này ở [bài Liệt kê](/linux-privesc/liet-ke), nơi có cả checklist lệnh đầy đủ và cách dùng công cụ tự động như LinPEAS.

::: tip GTFOBins — người bạn thân nhất
[GTFOBins](https://gtfobins.github.io/) là từ điển tra cứu: với mỗi binary Linux phổ biến, nó liệt kê cách lạm dụng khi binary đó có SUID, chạy qua sudo, hoặc có capability. Gần như mọi bài trong chủ đề này đều kết thúc bằng một lượt tra GTFOBins. Hãy ghi nhớ tên trang này.
:::

## Lab đi kèm

Chủ đề này có [lab 4 container](/lab/linux), mỗi container cố ý cài đúng một lỗi: `sudo`, `suid`, `cap`, `cron`. Bạn đăng nhập bằng `hocvien / hocvien` và tự tìm đường lên root. Mỗi bài học bên dưới chỉ rõ container tương ứng và flag cần lấy.

Bắt đầu với [bài 1: Liệt kê hệ thống](/linux-privesc/liet-ke).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [GTFOBins](https://gtfobins.github.io/) — tra cứu binary Unix có thể lạm dụng để leo quyền.
- [HackTricks — Linux Privilege Escalation](https://book.hacktricks.wiki/) — checklist leo quyền Linux chi tiết.
- [PEASS-ng (linPEAS)](https://github.com/peass-ng/PEASS-ng) — script tự động liệt kê điểm yếu.
- [g0tmi1k — Basic Linux Privilege Escalation](https://blog.g0tmi1k.com/2011/08/basic-linux-privilege-escalation/) — bài kinh điển, vẫn còn giá trị.
- [0xdf — write-up máy Linux (HTB)](https://0xdf.gitlab.io/) — xem leo quyền áp dụng thực tế.
