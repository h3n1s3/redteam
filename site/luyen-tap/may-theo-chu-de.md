# Máy HackTheBox theo chủ đề

<div class="muc-tieu">

**Cách dùng:** Mỗi máy dưới đây được chọn vì dạy đúng một kỹ thuật bạn vừa học. Làm theo thứ tự dễ → khó trong mỗi nhóm. Các máy đều đã **retired** (thường cần gói VIP của HackTheBox) và có nhiều write-up để đối chiếu khi bí.

</div>

::: warning Lưu ý về thông tin
Danh sách tổng hợp từ các write-up công khai (đặc biệt là blog của 0xdf) và trang HTB. Độ khó và ngày retired đúng tại thời điểm viết; kỹ thuật là tóm tắt, không phải lời giải. Chỉ xem write-up khi đã tự thử và thật sự bế tắc — tự vật lộn mới là lúc học nhiều nhất.
:::

## Linux privilege escalation {#linux-privesc}

Khớp chủ đề [Leo thang đặc quyền Linux](/linux-privesc/). Bắt đầu từ máy dạy đúng kỹ thuật bạn vừa đọc.

| Máy | Mức | Kỹ thuật privesc nổi bật | Khớp bài |
| --- | --- | --- | --- |
| **Cap** | Easy | Linux capability trên `python` (`cap_setuid`) | [capabilities](/linux-privesc/capabilities) |
| **Bashed** | Easy | cron chạy script + sudo | [cron](/linux-privesc/cron) |
| **Nibbles** | Easy | sudo trên file ghi được bởi mọi người | [sudo](/linux-privesc/sudo) |
| **Knife** | Easy | sudo `knife` (GTFOBins) | [sudo](/linux-privesc/sudo) |
| **Traverxec** | Easy | sudo `journalctl` (GTFOBins) | [sudo](/linux-privesc/sudo) |
| **OpenAdmin** | Easy | sudo `nano` (GTFOBins) | [sudo](/linux-privesc/sudo) |
| **Previse** | Easy | PATH hijack qua script chạy bằng sudo | [SUID/PATH](/linux-privesc/suid) |
| **Photobomb** | Easy | PATH hijack + lạm dụng `sudo` giữ env | [SUID/PATH](/linux-privesc/suid) |
| **Sau** | Easy | SSRF → sudo `systemctl` (pager escape) | [sudo](/linux-privesc/sudo) |
| **Planning** | Easy | Thoát container + cron (Crontab UI) | [cron](/linux-privesc/cron) |

**Gợi ý thứ tự:** Cap → Nibbles → Knife → Previse → Bashed → Photobomb.

## Pivoting {#pivoting}

Khớp chủ đề [Pivoting](/pivoting/). Pivoting cần *nhiều máy một lúc*, nên ngoài vài máy đơn, giá trị nhất là Starting Point và Pro Labs.

| Mục tiêu | Mức | Vì sao chọn | Khớp bài |
| --- | --- | --- | --- |
| **Funnel** (Starting Point) | Very Easy | Dạy đúng SSH local/dynamic port forwarding tới PostgreSQL chỉ nghe loopback | [SSH](/pivoting/ssh), [SOCKS](/pivoting/socks) |
| **Reddish** | Insane | Kinh điển về tunneling xuyên nhiều mạng Docker lồng nhau | [SOCKS](/pivoting/socks), [Chisel/Ligolo](/pivoting/chisel-ligolo) |
| **Dante** (Pro Lab) | Beginner | Mạng nhiều tầng, nhiều máy — sân tập pivoting lớn đầu tiên | cả chủ đề |

**Gợi ý thứ tự:** Funnel (nắm chắc `-L`/`-D`) → Dante (pivoting quy mô mạng) → Reddish (thử thách tunneling khó).

## Active Directory {#active-directory}

Khớp chủ đề [Active Directory](/active-directory/). Đây là nơi lab Samba của bạn nhường chỗ cho **Windows AD thật** — đặc biệt để chạy đầu-cuối DCSync, BloodHound và pass-the-hash.

| Máy | Mức | Kỹ thuật AD nổi bật | Khớp bài |
| --- | --- | --- | --- |
| **Forest** | Easy | AS-REP roast → BloodHound → ACL → DCSync | [AS-REP](/active-directory/asrep), [ACL](/active-directory/acl) |
| **Sauna** | Easy | Dò user → AS-REP roast → autologon creds → DCSync | [AS-REP](/active-directory/asrep), [liệt kê](/active-directory/liet-ke) |
| **Active** | Easy | GPP trong SMB share → Kerberoasting Administrator | [Kerberoasting](/active-directory/kerberoasting) |
| **Cicada** | Easy | RID cycle → password spray → mật khẩu trong `description` → Backup Operators | [spraying](/active-directory/spraying), [liệt kê](/active-directory/liet-ke) |
| **Support** | Easy | Lạm dụng quyền trên máy + machine account | [ACL](/active-directory/acl) |
| **Monteverde** | Medium | Password spray (username=password) → Azure AD Connect | [spraying](/active-directory/spraying) |
| **Resolute** | Medium | Dò user qua RPC → spray → nhóm DnsAdmins | [spraying](/active-directory/spraying) |
| **Administrator** | Medium | ACL chuỗi → targeted Kerberoast → DCSync | [Kerberoasting](/active-directory/kerberoasting), [ACL](/active-directory/acl) |
| **Blackfield** | Hard | AS-REP roast → reset mật khẩu qua RPC → dump LSASS | [AS-REP](/active-directory/asrep), [ACL](/active-directory/acl) |
| **EscapeTwo** | Easy | MSSQL → ADCS (ESC1/ESC4) — bước sang kỹ thuật nâng cao | [AD nâng cao: ADCS](/ad-nangcao/adcs-esc1) |

**Gợi ý thứ tự:** Forest → Sauna → Active → Cicada → Monteverde/Resolute → Administrator → Blackfield. Khi muốn sang ADCS, bắt đầu với EscapeTwo.

::: tip Forest và Sauna: cặp đôi hoàn hảo sau lab Samba
Hai máy này đi đúng chuỗi bạn đã tập trên lab (AS-REP roast → BloodHound → ACL → DCSync) nhưng trên Windows thật, nên **DCSync và pass-the-hash chạy đầu-cuối** — đúng phần mà Samba không làm trọn. Làm hai máy này ngay sau khi xong lab AD để khép kín vòng học.
:::

## TryHackMe — lựa chọn thay thế

Nếu bạn thích phòng có hướng dẫn hơn:

| Phòng | Chủ đề | Ghi chú |
| --- | --- | --- |
| **Linux PrivEsc** / **Linux Privilege Escalation** | Leo thang Linux | Có bài về sudo, SUID, PATH, NFS... |
| **Attacktive Directory** | AD | DC Windows; thực hành AS-REP roast + Kerberoast (mức Medium) |
| **VulnNet: Roasted** | AD | Xoay quanh AS-REP/Kerberoasting (mức Easy) |
| **Wreath** | Pivoting | Mạng 3 máy, dạy pivoting (SSH, socat, chisel) — phòng Premium |

→ Muốn mạng AD nhiều domain để tập toàn diện? Xem [Lab Active Directory lớn](/luyen-tap/ad-lab-lon).
