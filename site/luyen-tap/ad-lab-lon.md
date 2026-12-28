# Lab Active Directory lớn

<div class="muc-tieu">

**Mục tiêu:** Khi lab Samba và máy HTB đơn lẻ đã quen tay, bước lên mạng AD **nhiều máy, nhiều domain** để tập toàn diện: lateral movement, trust, delegation, ADCS...

</div>

## Vì sao cần một lab AD lớn

Máy HTB đơn lẻ dạy *một chuỗi* tấn công. Nhưng mạng doanh nghiệp thật có nhiều máy, nhiều domain, quan hệ tin cậy (trust) giữa chúng, và bạn phải *di chuyển ngang* (lateral movement) liên tục. Lab Samba của trang này cố tình nhỏ. Để tập quy mô thật mà vẫn hợp pháp, có hai hướng: tự host GOAD, hoặc dùng Pro Lab của HackTheBox.

## GOAD — Game of Active Directory

[**GOAD**](https://github.com/Orange-Cyberdefense/GOAD) (Orange Cyberdefense) là lab AD dễ bị tấn công, tự host, rất phổ biến để luyện "các kỹ thuật AD thường gặp". Nó dựng sẵn nhiều VM Windows với đủ loại cấu hình sai và quan hệ tin cậy.

::: info Giấy phép Windows
GOAD dùng **VM Windows eval miễn phí (180 ngày)**. Hết hạn thì nhập license trên từng server hoặc dựng lại lab.
:::

Các biến thể (theo README của GOAD), chọn theo sức máy:

| Biến thể | Số VM | Cấu trúc | Dành cho |
| --- | --- | --- | --- |
| **GOAD** | 5 | 2 forest, 3 domain | Lab đầy đủ, máy mạnh |
| **GOAD-Light** | 3 | 1 forest, 2 domain | Máy yếu hơn — điểm khởi đầu hợp lý |
| **MINILAB** | 2 | 1 forest, 1 domain (1 DC + 1 workstation) | Nhỏ nhất, tập cơ bản |
| **SCCM** | 4 | 1 forest, 1 domain + Microsoft Configuration Manager | Tập tấn công SCCM |
| **NHA** / **DRACARYS** | 5 / 3 | thử thách không có sơ đồ | Tự tìm đường như thi |

::: warning Yêu cầu tài nguyên
GOAD chạy **nhiều VM Windows cùng lúc**, nên đòi hỏi RAM và ổ đĩa đáng kể — thường vượt xa một lab Docker. README không nêu con số cố định; hãy xem tài liệu chính thức ([orange-cyberdefense.github.io/GOAD](https://orange-cyberdefense.github.io/GOAD/)) và bắt đầu với **GOAD-Light** hoặc **MINILAB** nếu máy không dư dả. Có thể dựng trên máy ảo cục bộ hoặc trên cloud (Azure/Proxmox...) tùy hướng dẫn.
:::

::: tip Máy của bạn và GOAD
Nếu RAM máy bạn eo hẹp (lab Samba đã ngốn ~2 GB), GOAD đầy đủ nhiều khả năng *không* chạy nổi cục bộ. Hai lựa chọn: dựng **MINILAB** (2 VM) cho vừa sức, hoặc thuê một máy cloud theo giờ để dựng GOAD khi cần — rẻ hơn nâng cấp phần cứng chỉ để học.
:::

## HTB Pro Labs — hướng "trả tiền, khỏi tự dựng"

Nếu không muốn tự host, [HackTheBox Pro Labs](https://www.hackthebox.com/) cung cấp mạng nhiều máy dựng sẵn, mô phỏng tấn công thật:

| Pro Lab | Mức | Trọng tâm |
| --- | --- | --- |
| **Dante** | Beginner | Mạng nhiều tầng, nặng về pivoting (xem thêm ở [pivoting](/luyen-tap/may-theo-chu-de#pivoting)) |
| **Zephyr** | Intermediate | Tập trung **Active Directory**: lateral movement, cracking, privesc, pivoting |

Theo trang HTB, Zephyr nhắm "nâng kỹ năng về khái niệm và kỹ thuật Active Directory", gồm khoảng 17 máy. Cần subscription phù hợp.

## Lộ trình đề xuất cho chặng này

1. Xong [lab Samba](/lab/active-directory) + HTB **Forest/Sauna** → đã nắm chuỗi cơ bản.
2. Dựng **GOAD-Light** (hoặc MINILAB) → lần đầu gặp nhiều domain + trust.
3. HTB **Zephyr** (hoặc GOAD đầy đủ) → mạng AD quy mô lớn, nhiều hướng.
4. Khi gặp ADCS/relay/delegation/trust, học lý thuyết ở chương [**Active Directory nâng cao**](/ad-nangcao/) rồi thực hành ngay trên GOAD. Dùng thêm bộ [InternalAllTheThings](https://github.com/swisskyrepo/InternalAllTheThings) làm sổ tay tra cứu các ESC còn lại.

::: info GOAD là sân thực hành của chương AD nâng cao
Chương [Active Directory nâng cao](/ad-nangcao/) (ADCS, relay/coerce, delegation, trust) cố ý nặng về kiến thức vì các kỹ thuật này cần Windows thật. GOAD chính là nơi thực hành chúng: nhiều domain để tập **trust**, có ADCS để tập **ESC1/ESC8**, và vô số cạnh ACL để tập **RBCD**. Hướng mở rộng xa hơn (ngoài trang hiện tại): né tránh EDR/AMSI và các ESC còn lại (ESC9–16).
:::
