# 2. Persistence trên Windows

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết các cơ chế persistence phổ biến trên Windows và nơi blue team săn chúng.

</div>

::: danger Chỉ khi được ủy quyền, và luôn gỡ sạch
Ghi lại mọi cơ chế đã cài để dọn sau engagement.
:::

## Các cơ chế phổ biến

### Run key (khi đăng nhập)

Khóa registry `Run` chạy chương trình mỗi khi user đăng nhập — cơ chế kinh điển, dễ cài nhất.

```powershell
reg add HKCU\Software\Microsoft\Windows\CurrentVersion\Run /v Updater /d "C:\Users\Public\a.exe" /f
# HKLM\...\Run → chạy cho mọi user (cần quyền cao)
```

### Scheduled task (theo lịch / sự kiện)

```powershell
schtasks /create /tn "Updater" /tr "C:\Users\Public\a.exe" /sc onlogon /ru SYSTEM
# /sc daily|onstart|onlogon ; /ru SYSTEM nếu có quyền
```

### Service (khởi động cùng máy, chạy SYSTEM)

```powershell
sc.exe create Updater binPath= "C:\Users\Public\a.exe" start= auto
sc.exe start Updater
```

### WMI event subscription (kín, "fileless")

Đăng ký một "bộ lọc sự kiện" + "consumer" để WMI tự chạy mã khi một điều kiện xảy ra (vd mỗi khi khởi động). Kín vì không nằm ở các vị trí autorun thông thường → khó bị bắt hơn.

### RDP backdoor (utilman/sethc)

Thay/điều hướng `utilman.exe` hoặc `sethc.exe` (Sticky Keys) — các binary gọi được *từ màn hình đăng nhập* với quyền SYSTEM. Bấm tổ hợp phím ở màn hình login → cmd SYSTEM. Cổ điển, dễ bị phát hiện bằng giám sát toàn vẹn.

## Ví dụ: chọn cơ chế theo độ kín

- Cần nhanh, chấp nhận ồn → **Run key** (nhưng autorun tools bắt ngay).
- Cần chạy bằng SYSTEM → **service** hoặc **scheduled task /ru SYSTEM**.
- Cần kín, khó bị threat hunting → **WMI event subscription** (không ở vị trí autorun thường).

Red team chọn tùy mục tiêu: nếu *mục đích là test blue team*, đôi khi cố ý dùng cơ chế dễ bắt để xem họ có phát hiện không.

## Dấu vết & phát hiện (cho blue team)

- **Autoruns** (Sysinternals) liệt kê gần như mọi điểm autorun (Run key, task, service, WMI).
- **Sysmon**: Event 11 (tạo file), 12/13 (registry Run key), **19/20/21** (WMI event subscription), 7045 (service mới).
- **Scheduled task**: Event 4698 (task mới tạo).
- **Giám sát toàn vẹn** `utilman.exe`/`sethc.exe` và các binary ở màn hình login.
- So baseline autorun định kỳ.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Cơ chế persistence Windows nào kín nhất, khó threat hunting nhất?</p>
<ul class="mcq-opts">
<li>Run key</li>
<li>Scheduled task</li>
<li data-correct="true">WMI event subscription</li>
<li>Service</li>
</ul>
<div class="mcq-exp">

WMI event subscription không nằm ở vị trí autorun thông thường nên khó bị bắt hơn; cần Sysmon Event 19/20/21 để giám sát.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Backdoor utilman/sethc hoạt động thế nào?</p>
<ul class="mcq-opts">
<li>Nó crack mật khẩu</li>
<li data-correct="true">Thay/điều hướng binary gọi được từ màn hình đăng nhập → cmd SYSTEM ngay ở login</li>
<li>Nó tắt Windows Defender</li>
<li>Nó mã hóa ổ đĩa</li>
</ul>
<div class="mcq-exp">

`utilman.exe`/`sethc.exe` (Sticky Keys) chạy bằng SYSTEM từ màn hình login; giám sát toàn vẹn các file này phát hiện được.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Công cụ Sysinternals nào liệt kê gần như mọi điểm autorun?</p>
<ul class="mcq-opts">
<li>procexp</li>
<li data-correct="true">Autoruns</li>
<li>tcpview</li>
<li>notepad</li>
</ul>
<div class="mcq-exp">

Autoruns gom Run key, scheduled task, service, WMI... vào một chỗ — công cụ trụ cột để săn persistence Windows.

</div>
</div>

→ Tiếp theo: [3. Persistence trong Active Directory](/persistence/active-directory)
