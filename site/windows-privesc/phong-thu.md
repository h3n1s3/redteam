# Phát hiện & phòng thủ

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết dấu vết và cách khắc phục từng đường leo quyền Windows — chất liệu cho khuyến nghị trong báo cáo.

</div>

## Dấu vết & phát hiện

| Kỹ thuật | Dấu vết | Phát hiện bằng |
| --- | --- | --- |
| Potato (`SeImpersonate`) | Named pipe lạ, tiến trình con của dịch vụ sinh ra cmd/shell | Sysmon Event 1 (parent-child bất thường: `w3wp.exe`→`cmd.exe`), 17/18 (pipe) |
| `SeBackup`/`SeDebug` lạm dụng | Đọc SAM/SYSTEM, truy cập LSASS | Sysmon Event 10 (truy cập lsass); 4688 cho `reg save` |
| Service abuse | Thay đổi cấu hình/binary service | Event **7045** (service mới), **4697**, giám sát toàn vẹn file binary |
| AlwaysInstallElevated | `msiexec` chạy MSI từ thư mục tạm bằng SYSTEM | 4688 + đường dẫn MSI bất thường |
| UAC bypass | Ghi khóa registry lạ (`fodhelper`...), DLL lạ nạp vào tiến trình auto-elevate | Sysmon Event 13 (registry), 7 (image load) |

::: tip Sysmon là trụ cột
Như chương [né tránh](/evasion/phong-thu#lab-thu-nghiem), **Sysmon** (cấu hình tốt) là công cụ miễn phí mạnh nhất để bắt leo quyền Windows: tạo tiến trình (1), nạp image (7), truy cập lsass (10), registry (13), named pipe (17/18). Chuyển về SIEM để săn.
:::

## Khắc phục từng đường

### Token đặc quyền
- **Không cấp `SeImpersonate`/`SeAssignPrimaryToken`** cho tài khoản không cần. Nếu một app web không cần, gỡ.
- Hạn chế quyền `SeBackup`/`SeRestore`/`SeDebug`/`SeTakeOwnership` chỉ cho vai trò quản trị thật sự.
- Bật **Credential Guard** để bảo vệ LSASS (chặn `SeDebug` → dump).

### Dịch vụ
- Siết ACL service (không để user thường có `SERVICE_CHANGE_CONFIG`) và ACL file binary (không ghi được bởi user thường).
- **Luôn đặt đường dẫn service trong ngoặc kép** để tránh unquoted path.
- Giám sát Event 7045 (service mới cài).

### Registry & MSI
- **Không bao giờ bật `AlwaysInstallElevated`** qua GPO.
- Siết quyền ghi trên các khóa autorun và file chúng trỏ tới.
- Không lưu mật khẩu plaintext (AutoLogon, unattend.xml) — dọn `unattend.xml`/`sysprep.xml` sau cài đặt.

### UAC
- Đặt UAC ở mức cao nhất; **không để tài khoản ứng dụng/dịch vụ trong nhóm admin cục bộ**.
- Dùng **LAPS**: mật khẩu admin cục bộ ngẫu nhiên, khác nhau mỗi máy → chặn lan rộng khi một máy bị chiếm.
- Giám sát các mẫu bypass đã biết qua Sysmon.

## Nguyên tắc chung

Gần như mọi đường leo quyền Windows (và [Linux](/linux-privesc/phong-thu)) quy về:

1. **Đặc quyền rộng hơn mức cần** — `SeImpersonate` cho app không cần, admin cục bộ cho tài khoản dịch vụ.
2. **Ranh giới tin cậy lẫn lộn** — tiến trình SYSTEM thực thi thứ user thường kiểm soát (service binary, MSI, khóa registry, đường dẫn).

Trong báo cáo, chỉ rõ cái nào trong hai, rồi khuyến nghị theo **đặc quyền tối thiểu** + giám sát (Event ID cụ thể).

→ Tiếp theo: [Tự kiểm tra](/windows-privesc/tu-kiem-tra)
