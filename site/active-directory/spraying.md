# 3. Password spraying

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu vì sao spraying hiệu quả mà không khóa tài khoản, thực hiện spray an toàn, và biết nó để lại dấu vết gì.

**Lab:** `RTA.LAB`. Trong domain có một tài khoản dùng mật khẩu đoán được.

</div>

## Hiểu: spraying khác brute-force thế nào

- **Brute-force:** thử *nhiều mật khẩu* vào *một tài khoản*. Khóa tài khoản ngay vì vượt ngưỡng đăng nhập sai.
- **Password spraying:** thử *một mật khẩu* (khả năng cao) vào *nhiều tài khoản*. Mỗi tài khoản chỉ sai một lần mỗi vòng → không chạm ngưỡng khóa.

Spraying hiệu quả vì trong một tổ chức đủ lớn, gần như luôn có người đặt mật khẩu kiểu `Welcome1`, `Password123`, hay `MùaNăm` (`Summer2026!`). Bạn không cần đoán đúng của một người — chỉ cần một người trong số hàng trăm dùng mật khẩu yếu.

## Hiểu: cạm bẫy khóa tài khoản

AD có chính sách khóa tài khoản sau N lần sai (đọc bằng `nxc ... --pass-pol` hoặc xem thuộc tính `badPwdCount`). Spray ẩu sẽ khóa hàng loạt tài khoản — vừa lộ, vừa gây gián đoạn cho khách hàng (một sự cố nghiêm trọng khi đi pentest thật). Nguyên tắc:

- Biết ngưỡng khóa và khoảng thời gian reset trước khi spray.
- Chỉ thử **1 mật khẩu mỗi vòng**, rồi chờ qua cửa sổ reset mới thử mật khẩu tiếp theo.
- Tránh thử tài khoản đã gần ngưỡng khóa.

::: warning Tài khoản Administrator (RID 500)
Tài khoản administrator tích hợp (RID 500) **không bị khóa** dù sai bao nhiêu lần. Điều này nghe có vẻ tiện cho tấn công, nhưng cũng nghĩa là mọi lần thử đều bị ghi log mà không có "tác dụng phụ" cảnh báo qua việc khóa — con dao hai lưỡi.
:::

## Làm: spray trên lab

Lập danh sách user (từ bước [liệt kê](/active-directory/liet-ke)) rồi thử một mật khẩu ứng viên:

```bash
DC=10.77.40.10

# Thử một mật khẩu cho toàn danh sách user, qua SMB
nxc smb $DC -u users.txt -p 'Dongho2026' -d rta.lab --continue-on-success

# Hoặc qua LDAP (không "ồn" bằng SMB ở một số cấu hình)
nxc ldap $DC -u users.txt -p 'Dongho2026' -d rta.lab
```

Dấu `+` (hoặc `[+]`) cạnh một user nghĩa là mật khẩu đúng. Trên lab bạn sẽ thấy một tài khoản phòng kinh doanh dùng `Dongho2026`. Lấy được chỗ đứng mới này, bạn truy cập được share tương ứng (chứa một flag) và mở thêm đường trong đồ thị tấn công.

```bash
# Dùng credential vừa tìm được để đọc share
nxc smb $DC -u minh.pham -p 'Dongho2026' --shares
smbclient '//10.77.40.10/kinhdoanh' -U 'RTA\minh.pham' --password='Dongho2026' -c 'get flag.txt -'
```

### Dò mật khẩu qua Kerberos (kerbrute)

Một cách spray "sạch" hơn ở tầng mạng là qua Kerberos pre-auth, dùng [kerbrute](https://github.com/ropnop/kerbrute). Nó cũng dùng để *dò tên user hợp lệ* mà không cần tài khoản:

```bash
# Dò user tồn tại (không gây sai mật khẩu nào)
kerbrute userenum -d rta.lab --dc 10.77.40.10 users.txt

# Spray một mật khẩu
kerbrute passwordspray -d rta.lab --dc 10.77.40.10 users.txt 'Dongho2026'
```

## Chứng minh

Trên lab, tìm tài khoản dùng mật khẩu đoán được và lấy flag trong share của họ. Flag dạng `RTA{mot_mat_khau_thu_moi_nguoi}`.

**Câu hỏi vì sao:** Vì sao spraying tránh được khóa tài khoản trong khi brute-force thì không?

::: details Đáp án
Khóa tài khoản đếm số lần *sai liên tiếp trên một tài khoản* trong một cửa sổ thời gian. Spraying chỉ thử một mật khẩu cho mỗi tài khoản trong mỗi vòng, nên `badPwdCount` của từng tài khoản chỉ tăng 1 — không chạm ngưỡng. Brute-force dồn nhiều lần sai vào cùng một tài khoản nên khóa ngay. Mấu chốt: khóa tính *theo tài khoản*, còn spraying rải mỏng *theo chiều ngang*.
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao spraying khó bị khóa tài khoản hơn brute-force?</p>
<ul class="mcq-opts">
<li>Vì spraying dùng mật khẩu đúng ngay</li>
<li data-correct="true">Vì nó thử một mật khẩu cho nhiều tài khoản mỗi vòng, nên <code>badPwdCount</code> từng tài khoản chỉ tăng 1</li>
<li>Vì nó tắt được chính sách khóa</li>
<li>Vì nó dùng Kerberos nên không bị đếm</li>
</ul>
<div class="mcq-exp">

Khóa tính *theo tài khoản*; spraying rải mỏng theo chiều ngang để không chạm ngưỡng.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Trước khi spray thật, bạn phải biết hai thông số nào của chính sách khóa?</p>
<ul class="mcq-opts">
<li data-correct="true">Ngưỡng khóa và cửa sổ thời gian reset</li>
<li>Tên miền và IP của DC</li>
<li>Phiên bản Windows và số CPU</li>
<li>Mật khẩu admin và port SMB</li>
</ul>
<div class="mcq-exp">

Biết hai cái này để thử đúng số lần an toàn mỗi vòng, tránh khóa hàng loạt tài khoản khách hàng.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Điều gì đặc biệt ở tài khoản administrator tích hợp (RID 500) khi spray?</p>
<ul class="mcq-opts">
<li>Nó không thể đăng nhập từ xa</li>
<li>Nó luôn dùng mật khẩu mặc định</li>
<li data-correct="true">Nó không bị khóa dù sai bao nhiêu lần</li>
<li>Nó không bị ghi log</li>
</ul>
<div class="mcq-exp">

Dao hai lưỡi: thử thoải mái không sợ khóa, nhưng mọi lần thử vẫn bị log.

</div>
</div>

→ Tiếp theo: [4. AS-REP roasting](/active-directory/asrep)
