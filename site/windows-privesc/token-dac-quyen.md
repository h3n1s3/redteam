# 2. Token đặc quyền

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu token đặc quyền của Windows, vì sao `SeImpersonate` dẫn thẳng tới SYSTEM (tấn công "Potato"), và các quyền nguy hiểm khác như `SeBackup`/`SeDebug`.

</div>

## Hiểu: token và đặc quyền

Mỗi tiến trình Windows mang một **access token** mô tả danh tính và các *quyền đặc biệt* (privileges). Một số quyền tưởng vô hại lại cho phép leo thẳng lên SYSTEM.

Danh tính dịch vụ (`LOCAL SERVICE`, `NETWORK SERVICE`, `IIS APPPOOL\...`) — thứ bạn hay có sau RCE web — thường được cấp **`SeImpersonatePrivilege`**: quyền *mạo danh* token của một client kết nối tới nó. Đây là chìa khóa.

## Hiểu: vì sao `SeImpersonate` = SYSTEM (họ "Potato")

Ý tưởng chung của các tấn công **Potato**:

1. Bạn ép một tiến trình **đặc quyền (SYSTEM)** kết nối/authenticate tới bạn (qua một cơ chế Windows như named pipe, RPC, hoặc spooler).
2. Vì bạn có `SeImpersonate`, bạn *mạo danh* token SYSTEM của kết nối đó.
3. Dùng token SYSTEM để tạo tiến trình mới → shell SYSTEM.

Bạn không khai thác lỗ hổng phần mềm — bạn lạm dụng đúng cơ chế mạo danh mà `SeImpersonate` cho phép, cộng với một cách "dụ" SYSTEM kết nối tới mình.

### Ví dụ: PrintSpoofer

[PrintSpoofer](https://github.com/itm4n/PrintSpoofer) lạm dụng dịch vụ Print Spooler để khiến SYSTEM kết nối tới một named pipe của bạn:

```powershell
# Từ shell có SeImpersonate:
.\PrintSpoofer64.exe -i -c cmd      # mở cmd tương tác dưới quyền SYSTEM
# hoặc chạy một lệnh:
.\PrintSpoofer64.exe -c "C:\Windows\Temp\rev.exe"
```

Kiểm tra:

```powershell
whoami        # nt authority\system
```

### Khi PrintSpoofer không chạy

Spooler có thể bị tắt. Khi đó dùng biến thể khác dựa trên cùng nguyên lý (`SeImpersonate` + một cơ chế dụ SYSTEM):

```powershell
# GodPotato — chạy trên nhiều phiên bản Windows hiện đại
.\GodPotato-NET4.exe -cmd "cmd /c whoami"
# RoguePotato / JuicyPotatoNG — các biến thể khác tùy môi trường
```

Chọn công cụ nào tùy phiên bản Windows và dịch vụ còn bật — nguyên lý giống nhau.

## Các quyền đặc biệt nguy hiểm khác

| Quyền | Cho phép | Khai thác |
| --- | --- | --- |
| `SeImpersonate` / `SeAssignPrimaryToken` | Mạo danh token | Potato → SYSTEM |
| `SeBackup` | Đọc *mọi* file (bỏ qua ACL) | Đọc `SAM`+`SYSTEM` hive → dump hash offline |
| `SeRestore` | Ghi *mọi* file | Ghi đè file hệ thống, chiếm dịch vụ |
| `SeDebug` | Gắn vào mọi tiến trình | Dump LSASS, chèn code vào tiến trình SYSTEM |
| `SeTakeOwnership` | Chiếm sở hữu đối tượng | Chiếm file/khóa registry nhạy cảm |

### Ví dụ: SeBackup → dump hash

```powershell
# SeBackup cho đọc file bị khóa; sao chép hive ra rồi dump offline
reg save HKLM\SAM C:\Temp\SAM
reg save HKLM\SYSTEM C:\Temp\SYSTEM
# chuyển về máy tấn công rồi:
#   secretsdump.py -sam SAM -system SYSTEM LOCAL
```

Có hash Administrator → pass-the-hash (xem [AD](/active-directory/acl)).

## Chứng minh

Trên máy Windows có `SeImpersonate` (vd sau RCE web trên HTB), chạy PrintSpoofer hoặc GodPotato để lấy shell SYSTEM.

**Câu hỏi vì sao:** Vì sao tấn công Potato không bị coi là "khai thác lỗ hổng" mà là "lạm dụng tính năng"?

::: details Đáp án
Vì `SeImpersonate` *theo thiết kế* cho phép dịch vụ mạo danh client — cần thiết để các dịch vụ như IIS/SQL hoạt động thay mặt người dùng. Potato chỉ kết hợp quyền hợp lệ đó với một cách hợp lệ để dụ SYSTEM kết nối tới mình (spooler, RPC...). Không có bug phần mềm nào bị khai thác; đó là lý do nó khó "vá" — chỉ giảm thiểu bằng cách không cấp `SeImpersonate` cho tài khoản không cần, và giám sát.
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao <code>SeImpersonatePrivilege</code> dẫn tới SYSTEM?</p>
<ul class="mcq-opts">
<li>Nó cho đọc mọi file</li>
<li data-correct="true">Nó cho mạo danh token của một tiến trình SYSTEM bị "dụ" kết nối tới bạn</li>
<li>Nó tắt được UAC</li>
<li>Nó là mật khẩu của Administrator</li>
</ul>
<div class="mcq-exp">

Họ tấn công "Potato": ép SYSTEM authenticate tới bạn, rồi mạo danh token đó để tạo tiến trình SYSTEM.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Spooler bị tắt nên PrintSpoofer không chạy. Lựa chọn hợp lý?</p>
<ul class="mcq-opts">
<li>Bỏ cuộc, không còn cách nào</li>
<li>Phải cài lại Windows</li>
<li data-correct="true">Dùng biến thể khác cùng nguyên lý (GodPotato, RoguePotato) dựa trên RPC/cơ chế khác</li>
<li>Crack mật khẩu SYSTEM</li>
</ul>
<div class="mcq-exp">

Các "Potato" khác nhau ở *cách dụ SYSTEM kết nối*, nhưng cùng lạm dụng `SeImpersonate`. Chọn theo phiên bản Windows và dịch vụ còn bật.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Bạn có <code>SeBackupPrivilege</code>. Cách dùng hợp lý nhất?</p>
<ul class="mcq-opts">
<li data-correct="true">Sao chép hive <code>SAM</code> + <code>SYSTEM</code> rồi dump hash offline</li>
<li>Khởi động lại máy</li>
<li>Đổi hình nền</li>
<li>Tắt Windows Defender</li>
</ul>
<div class="mcq-exp">

`SeBackup` bỏ qua ACL khi *đọc* → đọc được file bị khóa như SAM/SYSTEM → `secretsdump` lấy hash → pass-the-hash.

</div>
</div>

→ Tiếp theo: [3. Dịch vụ cấu hình sai](/windows-privesc/dich-vu)
