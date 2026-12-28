# Né tránh phòng thủ (EDR/AMSI)

<div class="muc-tieu">

**Mục tiêu chủ đề:** Hiểu các lớp phòng thủ endpoint hiện đại (AMSI, EDR) *hoạt động ra sao*, vì sao kẻ tấn công né được chúng, và — quan trọng không kém — làm sao phát hiện các kỹ thuật né tránh đó. Đây là chủ đề "mèo vờn chuột" giữa red team và blue team.

**Thời lượng gợi ý:** 5–7 buổi. **Mức độ:** <span class="the kho">Nâng cao</span>

</div>

::: danger Đọc kỹ trước khi bắt đầu
Chủ đề này dạy *cơ chế* của phòng thủ endpoint và nguyên lý né tránh, **chỉ cho mục đích kiểm thử được ủy quyền và phòng thủ**. Không có mã độc "ăn liền" ở đây — kỹ thuật thực chiến thay đổi từng tuần và cố tình né để gây hại là phạm pháp. Hãy dùng kiến thức này để (a) đánh giá và cải thiện khả năng phát hiện của hệ thống bạn được phép kiểm thử, và (b) hiểu kẻ tấn công nghĩ gì để phòng thủ tốt hơn. Phần **[Phát hiện & phòng thủ](/evasion/phong-thu)** là trọng tâm thật sự của chương, không phải phần phụ.
:::

## Vì sao chủ đề này đặc biệt

Ba điểm khiến né tránh khác với mọi chủ đề trước:

1. **Nó là cuộc đua.** Một kỹ thuật né tránh nổi tiếng hôm nay thường bị vá/ký nhận diện (signatured) sau vài tuần. Vì vậy chương này nhấn mạnh **hiểu nguyên lý** hơn là thuộc lệnh — nguyên lý sống lâu, còn payload cụ thể thì chết nhanh.
2. **Nó nằm ở ranh giới đạo đức.** Né tránh phòng thủ chỉ chính đáng trong engagement được ủy quyền. Ngoài phạm vi đó, nó là hành vi của kẻ tấn công thật. Luôn có **văn bản cho phép** (rules of engagement) trước khi dùng.
3. **Hiểu tấn công = phòng thủ tốt hơn.** Blue team đọc chương này để biết né tránh *trông như thế nào* trong log, từ đó viết phát hiện. Đây là lý do mỗi bài đều có phần dấu vết để lại.

## Hai lớp phòng thủ chính

| Lớp | Là gì | Bài |
| --- | --- | --- |
| **AMSI** | Giao diện Windows cho phép phần mềm (PowerShell, script, macro) *gửi nội dung* tới antivirus quét trước khi chạy | [AMSI](/evasion/amsi) |
| **EDR** | Giải pháp giám sát hành vi toàn diện: hook API, thu telemetry (ETW, kernel callback), phân tích và cảnh báo | [Cơ chế EDR](/evasion/edr-co-che) |

Trên nền đó:
- [Kỹ thuật né tránh](/evasion/ne-tranh) — unhooking, syscall, vá ETW... ở mức khái niệm.
- [Living off the land](/evasion/lolbas) — dùng công cụ hợp lệ sẵn có để "ẩn trong tiếng ồn".

## Vì sao chương này nặng kiến thức, nhẹ lab

Giống [AD nâng cao](/ad-nangcao/), chủ đề này cần **Windows thật + một EDR/AV để thử nghiệm** — không tái hiện trên Docker Linux được. Lab phù hợp là một máy ảo Windows có Microsoft Defender bật, hoặc môi trường có EDR như [Elastic Security](https://www.elastic.co/security) (miễn phí, tự host được) để bạn *vừa tấn công vừa xem log phát hiện*. Xem gợi ý dựng ở [phần phòng thủ](/evasion/phong-thu#lab-thu-nghiem). Phần thực hành chuyên sâu nằm ở các khóa như OSEP/CRTO và lab [GOAD](/luyen-tap/ad-lab-lon) có máy Windows.

## Nền tảng cần có

Chương này giả định bạn đã quen [truy cập ban đầu & thực thi trên Windows](/active-directory/) và thoải mái với PowerShell. Nếu các khái niệm tiến trình/DLL/API còn mơ hồ, hãy củng cố trước.

Bắt đầu với [bài 1: AMSI](/evasion/amsi).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [MITRE ATT&CK — Defense Evasion (TA0005)](https://attack.mitre.org/tactics/TA0005/) — bản đồ kỹ thuật né tránh.
- [HackTricks — AV/AMSI Bypass](https://book.hacktricks.wiki/) — kỹ thuật vượt AMSI/AV.
- [ired.team — Defense Evasion](https://www.ired.team/offensive-security/defense-evasion) — ghi chú kèm code.
- [LOLBAS](https://lolbas-project.github.io/) — living off the land trên Windows.
- [Unprotect Project](https://unprotect.it/) — cơ sở dữ liệu kỹ thuật né tránh & cách phát hiện.
