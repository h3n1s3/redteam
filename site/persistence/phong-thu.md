# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết cách săn (threat hunting) và dọn persistence ở cả ba cấp, và vì sao đây là bài kiểm tra quan trọng cho blue team.

</div>

## Vì sao persistence là phép thử cho blue team

Chặn initial access là lý tưởng, nhưng kẻ tấn công giỏi sẽ *vào được đâu đó*. Khi đó, năng lực thật của phòng thủ nằm ở chỗ: **phát hiện và đuổi được kẻ đã ở trong**. Red team cài persistence (có phép) chính để kiểm tra điều này — và báo cáo nên đo *blue team mất bao lâu để tìm ra*.

## Săn persistence theo cấp

| Cấp | Công cụ/nguồn | Tìm gì |
| --- | --- | --- |
| Linux | AIDE/auditd, so baseline | thay đổi authorized_keys, cron, systemd, /etc/passwd |
| Windows | **Autoruns**, Sysmon (11/12/13/19/20/21), Event 7045/4698 | Run key, task, service, WMI subscription mới |
| AD | Event 4662/4769/5136, BloodHound, tuổi krbtgt | DCSync từ non-DC, vé bất thường, ACL AdminSDHolder |

## Nguyên tắc săn

1. **Baseline**: biết hệ thống *bình thường* có gì (autorun, cron, service, ACL). Cái mới xuất hiện là nghi can đầu tiên.
2. **Giám sát toàn vẹn** các điểm bám (file/registry/ACL nhạy cảm) để được cảnh báo *khi* có thay đổi.
3. **Giả định đã bị xâm nhập** (assume breach): chủ động săn thay vì chỉ chờ cảnh báo.

## Khắc phục & dọn dẹp

### Linux / Windows (một máy)
- Gỡ cơ chế tìm được; nhưng vì khó chắc đã sạch, với máy bị chiếm sâu thường **dựng lại từ ảnh sạch** là an toàn nhất.
- Xoay (rotate) mọi credential/khóa SSH có thể đã lộ.

### Active Directory (cả domain) — khó nhất
- **Đổi mật khẩu `krbtgt` hai lần** (vô hiệu Golden Ticket).
- **Thu hồi chứng chỉ** nghi bị lạm dụng (Golden/shadow cert không mất khi reset mật khẩu).
- **Dọn ACL AdminSDHolder** và rà quyền replication (DCSync).
- Reset mật khẩu *không đủ* nếu còn krbtgt/chứng chỉ/ACL — phải xử lý tận gốc.

## Góc nhìn báo cáo

Với persistence, báo cáo nên nêu: **(1)** các cơ chế đã cài (để khách hàng dọn — liệt kê đầy đủ!), **(2)** blue team có phát hiện không và mất bao lâu, **(3)** khuyến nghị nâng năng lực săn (triển khai Autoruns/Sysmon/AIDE, baseline, giám sát toàn vẹn), và **(4)** với persistence AD, cảnh báo rõ rằng *reset mật khẩu không đủ* — cần đổi krbtgt hai lần, thu hồi chứng chỉ, dọn ACL.

::: warning Luôn dọn sạch
Một cơ chế persistence do red team bỏ quên là một cửa sau thật cho kẻ tấn công khác. Ghi lại *mọi thứ* đã cài và xác nhận đã gỡ trước khi kết thúc engagement.
:::

→ Tiếp theo: [Tự kiểm tra](/persistence/tu-kiem-tra)
