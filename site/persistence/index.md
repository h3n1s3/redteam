# Persistence (Duy trì quyền truy cập)

<div class="muc-tieu">

**Mục tiêu chủ đề:** Hiểu cách kẻ tấn công *giữ được quyền truy cập* sau khi đã vào — để không mất chỗ đứng khi máy khởi động lại, mật khẩu đổi, hay một đường vào bị phát hiện — và cách blue team **săn** các dấu persistence đó.

**Thời lượng gợi ý:** 3–4 buổi. **Mức độ:** <span class="the tb">Trung bình</span>

</div>

::: danger Chỉ trong engagement được ủy quyền
Cài persistence trên hệ thống thật là hành vi nghiêm trọng. Chỉ làm trong kiểm thử *được ủy quyền bằng văn bản*, và luôn **gỡ sạch** sau khi xong (ghi lại mọi cơ chế đã cài để dọn). Trọng tâm trang này là hiểu để **phát hiện và dọn dẹp** — xem [phòng thủ](/persistence/phong-thu).
:::

## Vì sao cần persistence

Chỗ đứng ban đầu rất mong manh: máy reboot làm mất shell trong bộ nhớ, phiên có thể rớt, một đường vào bị vá. **Persistence** là đặt sẵn các "cửa sau" để lấy lại quyền truy cập mà không phải tấn công lại từ đầu. Với red team, nó mô phỏng kẻ tấn công thật *ở lâu* trong mạng — và giúp khách hàng kiểm tra khả năng *săn* (threat hunting) của họ.

## Nguyên lý chung

Mọi kỹ thuật persistence đều là một biến thể của: **gắn việc thực thi mã của bạn vào một sự kiện sẽ lặp lại** — khởi động máy, đăng nhập, theo lịch, hay một hành động hệ thống. Ba cấp độ:

| Bài | Cấp độ | Ví dụ cơ chế |
| --- | --- | --- |
| [Linux](/persistence/linux) | Một máy Linux | cron, systemd, SSH key, `.bashrc`, service |
| [Windows](/persistence/windows) | Một máy Windows | Run key, scheduled task, service, WMI, utilman |
| [Active Directory](/persistence/active-directory) | Cả domain | Golden Ticket, DCSync, AdminSDHolder, krbtgt |

Càng lên cao (domain) persistence càng mạnh và càng khó gỡ.

## OPSEC & đạo đức

- **Ghi lại mọi thứ** bạn cài để dọn sạch — một cơ chế persistence bị bỏ quên là rủi ro thật cho khách hàng.
- Persistence "ồn" dễ bị threat hunting bắt; đây cũng là *mục tiêu kiểm thử*: xem blue team có phát hiện không.
- Không bao giờ để lại cửa sau sau khi engagement kết thúc.

Bắt đầu với [bài 1: Persistence trên Linux](/persistence/linux).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [MITRE ATT&CK — Persistence (TA0003)](https://attack.mitre.org/tactics/TA0003/) — bản đồ kỹ thuật duy trì truy cập.
- [The Hacker Recipes — AD persistence](https://www.thehacker.recipes/ad/persistence/) — persistence cấp domain.
- [adsecurity.org](https://adsecurity.org/) — Golden/Silver Ticket, DCSync, AdminSDHolder.
- [ired.team — Persistence](https://www.ired.team/) — ghi chú kỹ thuật kèm lệnh.
- [HackTricks — Persistence](https://book.hacktricks.wiki/) — tổng hợp kỹ thuật & cách phát hiện.
