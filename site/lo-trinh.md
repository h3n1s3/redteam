# Lộ trình

Lộ trình gợi ý để đi từ con số 0 tới chỗ đánh được một mạng Active Directory cơ bản. Không có mốc thời gian cố định — đi theo tốc độ của bạn, nhưng giữ đúng thứ tự vì mỗi chặng dựa trên chặng trước.

<div class="muc-tieu">

**Bạn đang ở đâu?** Nếu bạn vừa học xong **khai thác web / RCE** (lấy được shell qua lỗi web, nhưng chưa biết đi tiếp thế nào), thì bạn đang đứng *đúng* điểm khởi đầu của trang này: bạn mới có một *chỗ đứng quyền thấp*, và toàn bộ lộ trình dưới đây là "sau khi có shell thì làm gì".

</div>

## Đi từ "vừa xong RCE" — học gì trước, gì sau {#tu-rce}

Bạn đã biết *vào* được một máy. Giờ là lúc học cách *biến chỗ đứng đó thành kiểm soát cả mạng*. Thứ tự đề xuất, mỗi bước chỉ bắt đầu khi bước trước đã vững:

```
[Bạn: vừa RCE, có shell www-data]
        │
        ▼
① Leo thang đặc quyền Linux   →  www-data ⟶ root trên chính máy đó
        │   (vì sao trước: dễ nhất, rèn thói quen liệt kê — kỹ năng dùng mãi)
        ▼
② Pivoting                    →  dùng máy đã chiếm làm bàn đạp vào mạng trong
        │   (vì sao sau privesc: cần root/chỗ đứng ổn định trước khi đào mạng)
        ▼
③ Active Directory cơ bản     →  từ 1 tài khoản domain ⟶ chiếm tài khoản quyền cao
        │   (vì sao: phần lớn mạng doanh nghiệp là AD — giá trị cao nhất)
        ▼
④ Active Directory nâng cao   →  ADCS, relay, delegation, trust ⟶ chiếm cả forest
        │   (vì sao sau AD cơ bản: kết chuỗi lên trên nền Kerberos/ACL)
        ▼
⑤ Né tránh EDR/AMSI           →  làm tất cả những trên mà không bị phát hiện
            (vì sao cuối: chỉ có ý nghĩa khi đã thạo kỹ thuật "ồn" trước)
```

::: tip Quy tắc chống học lan man
- **Mỗi lúc chỉ học một chặng.** Đừng nhảy sang AD khi chưa tự lấy root Linux được không cần lời giải.
- **Mốc "khi nào chuyển chặng"** nằm ở dòng *"Xong khi…"* của mỗi chặng bên dưới — đạt mốc đó mới sang chặng sau.
- **Mỗi bài có [quiz trắc nghiệm](/linux-privesc/sudo#tự-kiểm-tra) ở cuối.** Trả lời đúng hết mà không đoán nghĩa là bạn thật sự hiểu, sẵn sàng đi tiếp.
- **Web/RCE của bạn vẫn hữu ích về sau:** ở chặng ③+, một lỗi web trên máy nội bộ thường là *cửa vào* AD. Bạn không bỏ phí kỹ năng cũ.
:::

Chi tiết từng chặng (kèm lab và máy luyện) ngay bên dưới.

## Chặng 1 — Leo thang đặc quyền Linux <span class="the de">Dễ</span>

Mục tiêu: nhìn một máy Linux lạ, biết cách liệt kê có hệ thống và tìm ra đường lên root.

- Học: [toàn bộ chủ đề Linux privesc](/linux-privesc/).
- Lab tự dựng: [4 container, mỗi cái một lỗi cấu hình](/lab/linux).
- Luyện ngoài: HTB **Cap**, **Bashed**, **Nibbles**, **Knife** (xem [máy theo chủ đề](/luyen-tap/may-theo-chu-de)).
- Xong khi: bạn tự lấy được root trên một máy HTB "Easy" Linux mà không cần xem lời giải.

## Chặng 2 — Pivoting <span class="the tb">Trung bình</span>

Mục tiêu: khi đã chiếm một máy, biết dùng nó làm bàn đạp để tới các máy khuất bên trong.

- Học: [toàn bộ chủ đề Pivoting](/pivoting/).
- Lab tự dựng: [3 lớp mạng tách biệt](/lab/pivoting).
- Luyện ngoài: HTB Starting Point **Funnel**, sau đó Pro Lab **Dante** (nhiều máy, nhiều lớp mạng).
- Xong khi: bạn dựng được chuỗi SOCKS proxy hai lớp và quét được mạng trong cùng.

## Chặng 3 — Active Directory cơ bản <span class="the tb">Trung bình</span>

Mục tiêu: từ một tài khoản domain thường, leo dần tới quyền cao qua các lỗi cấu hình kinh điển.

- Học: [toàn bộ chủ đề Active Directory](/active-directory/).
- Lab tự dựng: [domain controller Samba](/lab/active-directory).
- Luyện ngoài: HTB **Forest**, **Sauna**, **Active**, **Cicada** — đều là AD "Easy" (xem [danh sách](/luyen-tap/may-theo-chu-de)).
- Xong khi: bạn tự chạy được chuỗi liệt kê → spray → roast → crack → lạm dụng ACL.

## Chặng 4 — Ghép lại và đi xa hơn <span class="the kho">Nâng cao</span>

Mục tiêu: nối cả ba kỹ năng thành một cuộc tấn công thật, và chạm tới các kỹ thuật AD nâng cao.

- Bài tổng hợp: vào bằng một máy Linux → root → pivot vào mạng AD → chiếm tài khoản domain.
- Học tiếp: [**Active Directory nâng cao**](/ad-nangcao/) — ADCS (ESC1/ESC8), NTLM relay & coerce, Kerberos delegation, và tấn công trust giữa domain/forest.
- Và [**Né tránh phòng thủ (EDR/AMSI)**](/evasion/) — hiểu AMSI, EDR, kỹ thuật né tránh và cách phát hiện chúng (purple team).
- Lab lớn: [GOAD / GOAD-Light](/luyen-tap/ad-lab-lon) cho AD nhiều domain, hoặc HTB Pro Lab **Zephyr**.
- Hướng mở rộng xa hơn: các ESC còn lại (ESC9–16) và thêm kỹ thuật persistence. Bộ [InternalAllTheThings](https://github.com/swisskyrepo/InternalAllTheThings) có đủ phần tra cứu cho các mảng này.

## Bản đồ kỹ năng

| Kỹ năng | Chặng | Lab tự dựng | Nền tảng ngoài |
| --- | --- | --- | --- |
| Liệt kê hệ thống Linux | 1 | ✅ | HTB Easy Linux |
| sudo / SUID / cap / cron | 1 | ✅ | HTB Cap, Bashed, Knife |
| SSH port forwarding | 2 | ✅ | HTB Funnel |
| SOCKS + proxychains | 2 | ✅ | HTB Dante |
| Chisel / Ligolo-ng | 2 | ✅ | HTB Dante, Reddish |
| Liệt kê AD (BloodHound) | 3 | ✅ | HTB Forest, Sauna |
| Password spraying | 3 | ✅ | HTB Cicada |
| AS-REP roasting | 3 | ✅ | HTB Sauna, Forest |
| Kerberoasting | 3 | ✅ | HTB Active, Administrator |
| Lạm dụng ACL | 3 | ✅ | HTB Forest, Support |
| ADCS (ESC1/ESC8) | 4+ | ✖ (cần VM Windows) | [học](/ad-nangcao/adcs-nen-tang) · HTB EscapeTwo, GOAD |
| Relay / coerce / delegation / trust | 4+ | ✖ (cần VM Windows) | [học](/ad-nangcao/) · GOAD, HTB Pro Labs |
| Né tránh EDR/AMSI | 4+ | ✖ (cần VM Windows + EDR) | [học](/evasion/) · lab Defender/Sysmon, OSEP/CRTO |

::: info Vì sao lab tự dựng chỉ tới chặng 3
Lab Docker trên máy bạn đủ cho Linux, pivoting và AD cơ bản (dùng domain controller Samba). Các kỹ thuật nâng cao như ADCS hay NTLM relay cần một **máy Windows thật** mới tái hiện đúng — khi tới đó, GOAD hoặc HackTheBox là lựa chọn hợp lý. Xem giải thích ở [Lab Active Directory](/lab/active-directory#samba-khac-windows-cho-nao).
:::
