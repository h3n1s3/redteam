# 5. UAC bypass

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu UAC là gì, vì sao "là admin" chưa chắc là admin đầy đủ, và nguyên lý các kỹ thuật bypass UAC (ở mức khái niệm) cùng cách phát hiện.

</div>

## Hiểu: UAC và "token bị lọc"

**UAC (User Account Control)** khiến ngay cả tài khoản trong nhóm Administrators cũng chạy với **token bị lọc** (filtered token, quyền như user thường) cho các tác vụ thường ngày. Chỉ khi cần làm việc đặc quyền, Windows mới hiện hộp thoại "Yes/No" để *nâng* lên token admin đầy đủ.

Hệ quả cho kẻ tấn công: bạn có shell của một tài khoản admin, nhưng `whoami /groups` cho thấy ở mức **Medium Integrity** — chưa phải admin đầy đủ (High Integrity). Bạn cần *vượt* UAC để lên High Integrity rồi mới làm được việc đặc quyền (dump LSASS, cài service...).

```powershell
# Kiểm tra mức toàn vẹn (integrity level)
whoami /groups | findstr /i "Label"
# Mandatory Label\Medium  → bị lọc; Mandatory Label\High → đã nâng
```

::: warning UAC không phải "ranh giới bảo mật"
Microsoft nói rõ UAC *không* phải là ranh giới bảo mật mà là tiện ích. Vì thế có nhiều cách bypass, và chúng không được coi là "lỗ hổng" cần vá gấp. Bypass UAC chỉ áp dụng khi bạn *đã* là thành viên nhóm admin (bị lọc) — nó không biến user thường thành admin.
:::

## Hiểu: nguyên lý bypass (khái niệm)

Phần lớn bypass UAC lạm dụng các tiến trình Windows **tự nâng quyền mà không hỏi** (auto-elevate) và có thể bị "lừa" chạy lệnh của bạn. Các họ nguyên lý:

| Họ | Nguyên lý |
| --- | --- |
| **Lạm dụng registry của tiến trình auto-elevate** | Ghi khóa registry mà một binary auto-elevate đọc (vd `fodhelper`, `eventvwr`), khiến nó chạy lệnh của bạn với quyền cao |
| **DLL hijack vào tiến trình auto-elevate** | Đặt DLL độc nơi tiến trình auto-elevate nạp |
| **Lạm dụng tác vụ đã lên lịch** chạy ở High Integrity | |

Công cụ tổng hợp nhiều kỹ thuật: [UACME](https://github.com/hfiref0x/UACME). Nguyên lý quan trọng hơn kỹ thuật cụ thể — như AMSI/EDR, các bypass cụ thể hay bị vá theo thời gian.

::: danger Chỉ dùng khi được ủy quyền
Giống [chương né tránh](/evasion/), kỹ thuật vượt kiểm soát chỉ chính đáng trong kiểm thử được ủy quyền. Trọng tâm học ở đây là *hiểu cơ chế để phát hiện và cấu hình phòng thủ tốt hơn*.
:::

## Ví dụ: nhận ra mình đang bị UAC "lọc"

Bạn chiếm được tài khoản `admin.local` (trong nhóm Administrators) qua credential lộ. Nhưng khi thử dump LSASS, bị từ chối. `whoami /groups` cho thấy **Medium Integrity**. Kết luận: bạn cần vượt UAC lên High trước — hoặc đăng nhập qua một kênh *không bị UAC lọc* như **PsExec/WinRM** (đăng nhập mạng thường cho token đầy đủ với admin cục bộ, trừ khi bật `LocalAccountTokenFilterPolicy`). Thường cách sạch nhất là dùng WinRM/PsExec với credential admin thay vì bypass UAC cục bộ.

## Phát hiện & phòng thủ (xem thêm [phòng thủ](/windows-privesc/phong-thu))

- Bật UAC ở mức cao nhất; đặc biệt **không** để tài khoản dịch vụ/ứng dụng trong nhóm admin cục bộ.
- Giám sát các mẫu bypass đã biết (ghi khóa registry lạ của `fodhelper`/`eventvwr`, DLL lạ nạp vào tiến trình auto-elevate) qua Sysmon.
- Dùng **LAPS** để mật khẩu admin cục bộ ngẫu nhiên/khác nhau từng máy, hạn chế lan rộng.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao "là admin" trên Windows chưa chắc là admin đầy đủ?</p>
<ul class="mcq-opts">
<li>Vì admin cần mật khẩu BIOS</li>
<li data-correct="true">Vì UAC khiến tài khoản admin chạy với token bị lọc (Medium) cho tới khi được nâng lên High</li>
<li>Vì Windows luôn chặn admin</li>
<li>Vì admin chỉ hoạt động khi online</li>
</ul>
<div class="mcq-exp">

Cần vượt UAC (hoặc đăng nhập qua kênh không bị lọc như WinRM/PsExec) để có token High Integrity đầy đủ.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Bypass UAC áp dụng được khi nào?</p>
<ul class="mcq-opts">
<li>Với mọi user thường</li>
<li>Với tài khoản Guest</li>
<li data-correct="true">Chỉ khi bạn đã là thành viên nhóm Administrators (đang bị token lọc)</li>
<li>Chỉ khi máy offline</li>
</ul>
<div class="mcq-exp">

UAC bypass *không* biến user thường thành admin; nó chỉ nâng một admin bị lọc lên High Integrity.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Lệnh nào cho biết bạn đang ở Medium hay High Integrity?</p>
<ul class="mcq-opts">
<li>systeminfo</li>
<li data-correct="true"><code>whoami /groups</code> (xem dòng Mandatory Label)</li>
<li>ipconfig</li>
<li>netstat</li>
</ul>
<div class="mcq-exp">

`Mandatory Label\Medium Mandatory Level` = bị lọc; `High` = đã nâng quyền đầy đủ.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/windows-privesc/phong-thu)
