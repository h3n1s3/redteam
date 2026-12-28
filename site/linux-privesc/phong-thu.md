# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết mỗi kỹ thuật leo thang để lại dấu vết gì, phía phòng thủ phát hiện ra sao, và cách khắc phục từng lỗi cấu hình. Đây là phần giúp bạn viết báo cáo pentest có giá trị, chứ không chỉ "lấy được root".

</div>

## Vì sao red team phải hiểu phòng thủ

Hai lý do rất thực tế:

1. **Viết báo cáo.** Khách hàng không trả tiền để nghe "tôi lên được root". Họ trả tiền để biết *vì sao* lên được, *khắc phục thế nào*, và *làm sao phát hiện lần sau*. Phần này chính là nội dung giá trị nhất của một báo cáo.
2. **Tránh bị bắt khi cần.** Trong một đợt đánh giá có đội phòng thủ (blue team), biết kỹ thuật nào ồn ào giúp bạn chọn đường kín hơn.

## Dấu vết và cách phát hiện

| Kỹ thuật | Dấu vết để lại | Phát hiện bằng |
| --- | --- | --- |
| Liệt kê (LinPEAS) | Đọc hàng nghìn file, nhiều lệnh dồn dập | `auditd` ghi nhận truy cập file bất thường; EDR thấy một tiến trình đọc ồ ạt |
| sudo abuse | Bản ghi trong log sudo | `/var/log/auth.log` (Debian) ghi `sudo: ... COMMAND=/usr/bin/find ...` |
| SUID / PATH hijack | File lạ trong `/tmp`, thực thi bất thường | `auditd` theo dõi `execve`; giám sát file mới trong thư mục ghi được |
| Capabilities | Tiến trình gọi `setuid()` bất ngờ | EDR/`auditd` bắt syscall; kiểm kê định kỳ `getcap -r /` |
| Cron abuse | Script bị sửa, file mới xuất hiện theo chu kỳ | Giám sát toàn vẹn file (AIDE, Tripwire) trên script cron |

::: tip auditd là bạn của blue team
`auditd` là hệ thống kiểm toán của Linux. Nó ghi lại được lời gọi `execve`, truy cập file nhạy cảm, thay đổi quyền... Một quy tắc đơn giản để bắt leo thang đặc quyền:

```
# Ghi mọi lần chạy chương trình dưới quyền root sau khi đổi UID
-a always,exit -F arch=b64 -S execve -C uid!=euid -F euid=0 -k privesc
```
:::

## Khắc phục từng lỗi

### sudo

- **Không** cấp quyền sudo cho binary có thể thoát ra shell (`find`, `vim`, `less`, `awk`, `python`, `tar`, `nmap`...). Đối chiếu danh sách GTFOBins trước khi thêm bất kỳ dòng nào.
- Chỉ định **đường dẫn tuyệt đối** và **tham số cố định**, tránh dấu `*`:
  ```
  # Tệ: cho chạy tham số tùy ý
  hocvien ALL=(root) NOPASSWD: /usr/bin/find /var/log *
  # Tốt hơn: cố định hẳn lệnh
  hocvien ALL=(root) NOPASSWD: /usr/bin/systemctl restart nginx
  ```
- Cập nhật `sudo` thường xuyên (các CVE như Baron Samedit rất nghiêm trọng).

### SUID / PATH

- Kiểm kê định kỳ file SUID và loại bỏ cái không cần:
  ```bash
  find / -perm -4000 -type f 2>/dev/null
  ```
- Chương trình đặc quyền phải gọi lệnh ngoài bằng **đường dẫn tuyệt đối** và tự đặt lại `PATH` an toàn — hoặc tốt nhất là **không gọi shell ngoài** (dùng API thay cho `system()`).
- Cân nhắc gắn phân vùng dữ liệu với tùy chọn `nosuid`.

### Capabilities

- Đưa `getcap -r /` vào quy trình kiểm kê bảo mật — đây là chỗ hay bị quên nhất.
- Gắn **mảnh quyền tối thiểu**, không bao giờ gắn `cap_setuid`, `cap_sys_admin`, `cap_dac_*` trừ khi thật sự bắt buộc và đã rà kỹ.

### Cron

- Script do root chạy phải thuộc sở hữu root và **chỉ root ghi được** (`644` hoặc `755`, tuyệt đối không `777`).
- Trong script, dùng đường dẫn tuyệt đối cho mọi lệnh, đặt `PATH` ở đầu script, tránh wildcard trần (`tar czf ... *`).
- Dùng giám sát toàn vẹn file (AIDE/Tripwire) trên các script cron quan trọng.

## Nguyên tắc chung

Gần như mọi lỗi ở chủ đề này quy về một trong hai điều:

1. **Đặc quyền rộng hơn mức cần** — sudo cho quá nhiều, capability quá mạnh, SUID không cần thiết.
2. **Ranh giới tin cậy bị lẫn lộn** — tiến trình đặc quyền dùng thứ mà người ít quyền kiểm soát được (PATH, nội dung script, tên file).

Khi viết báo cáo, hãy chỉ ra đúng cái nào trong hai cái đó, rồi đề xuất khắc phục theo nguyên tắc **đặc quyền tối thiểu**.

→ Tiếp theo: [Tự kiểm tra toàn chủ đề](/linux-privesc/tu-kiem-tra)
