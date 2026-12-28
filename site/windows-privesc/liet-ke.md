# 1. Liệt kê hệ thống

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết chạy một lượt liệt kê có hệ thống trên Windows, đọc ra quyền của mình, và nhận diện manh mối leo thang.

</div>

## Hiểu: liệt kê Windows tìm gì

Giống [Linux](/linux-privesc/liet-ke), 90% là tìm đúng chỗ sai. Trên Windows, bốn thứ quan trọng nhất cần trả lời:

1. **Tôi có quyền đặc biệt (privileges) gì?** → `SeImpersonate`, `SeBackup`... là đường lên SYSTEM.
2. **Dịch vụ nào cấu hình sai?** → service chạy bằng SYSTEM mà tôi sửa được.
3. **Có mật khẩu/credential lộ không?** → file cấu hình, registry, lịch sử.
4. **Phiên bản OS & bản vá?** → cho kernel exploit (phương án cuối).

## Làm: liệt kê thủ công

### Tôi là ai, có quyền gì

```powershell
whoami
whoami /priv          # QUAN TRỌNG: liệt kê các quyền đặc biệt
whoami /groups        # nhóm đang thuộc
```

`whoami /priv` là lệnh quan trọng nhất của chương. Để ý các dòng `Enabled`:

```
SeImpersonatePrivilege        Enabled   ← đường lên SYSTEM (Potato)!
SeBackupPrivilege             Enabled   ← đọc được mọi file (SAM/SYSTEM)
SeDebugPrivilege              Enabled   ← chèn vào tiến trình khác
```

### Hệ thống & mạng

```powershell
systeminfo                                  # phiên bản, bản vá (hotfix)
ipconfig /all; route print                  # mạng (quan trọng khi pivoting)
netstat -ano                                # dịch vụ đang nghe nội bộ
```

### Săn mật khẩu

```powershell
# Lục file cấu hình tìm "password"
findstr /si password *.xml *.ini *.config *.txt 2>nul
# unattend/sysprep (hay chứa mật khẩu cài đặt)
type C:\Windows\Panther\Unattend.xml 2>nul
# Lịch sử PowerShell
type %APPDATA%\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt
# AlwaysInstallElevated (xem bài registry-msi)
reg query HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer /v AlwaysInstallElevated
```

## Làm: công cụ tự động

```powershell
# winPEAS — quét toàn diện, tô màu đỏ/vàng = đáng chú ý
.\winPEASx64.exe

# Seatbelt — thu thập "an toàn kiểm tra" theo nhóm
.\Seatbelt.exe -group=all

# PowerUp — tự tìm cấu hình sai service/registry và gợi ý khai thác
powershell -ep bypass
Import-Module .\PowerUp.ps1 ; Invoke-AllChecks
```

::: tip Ví dụ: đọc kết quả `whoami /priv` sau RCE web
Rất hay gặp: RCE qua web cho bạn shell dưới `iis apppool\defaultapppool` hoặc `nt authority\local service`. Chạy `whoami /priv`, nếu thấy **`SeImpersonatePrivilege  Enabled`** → gần như chắc chắn lên được SYSTEM bằng [PrintSpoofer/Potato](/windows-privesc/token-dac-quyen). Đây là lý do `whoami /priv` là việc đầu tiên nên làm.
:::

## Chứng minh

Trên một máy Windows (VM hoặc HTB), chạy `whoami /priv`, `systeminfo`, và winPEAS. Trả lời:

1. Tài khoản của bạn có quyền đặc biệt nào đang `Enabled`? Cái nào dẫn tới SYSTEM?
2. Có dịch vụ nào winPEAS tô đỏ không?
3. Có file nào chứa mật khẩu không?

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Lệnh nào quan trọng nhất để biết đường lên SYSTEM trên Windows?</p>
<ul class="mcq-opts">
<li>whoami</li>
<li data-correct="true"><code>whoami /priv</code></li>
<li>ipconfig /all</li>
<li>dir C:\</li>
</ul>
<div class="mcq-exp">

Nó liệt kê các *quyền đặc biệt* (`SeImpersonate`, `SeBackup`...) — mỗi cái `Enabled` là một đường leo quyền tiềm năng.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Sau RCE web, shell chạy dưới <code>iis apppool\defaultapppool</code> và có <code>SeImpersonatePrivilege Enabled</code>. Dấu hiệu gì?</p>
<ul class="mcq-opts">
<li>Không làm được gì, tài khoản quá yếu</li>
<li>Phải crack mật khẩu Administrator trước</li>
<li data-correct="true">Gần như chắc chắn lên được SYSTEM bằng Potato/PrintSpoofer</li>
<li>Cần kernel exploit</li>
</ul>
<div class="mcq-exp">

`SeImpersonate` cho phép mạo danh token của client kết nối tới — nền của các tấn công "Potato". Xem [token đặc quyền](/windows-privesc/token-dac-quyen).

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. <code>SYSTEM</code> trong Windows tương đương gì trên Linux?</p>
<ul class="mcq-opts">
<li data-correct="true"><code>root</code> — tài khoản quyền cao nhất</li>
<li>Một user thường</li>
<li>Tài khoản Guest</li>
<li>Nhóm sudo</li>
</ul>
<div class="mcq-exp">

SYSTEM là đích của leo thang đặc quyền Windows, thậm chí cao hơn Administrator thường về mặt tiến trình.

</div>
</div>

→ Tiếp theo: [2. Token đặc quyền](/windows-privesc/token-dac-quyen)
