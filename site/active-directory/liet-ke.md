# 2. Liệt kê domain

<div class="muc-tieu">

**Sau bài này bạn sẽ:** biết liệt kê người dùng, nhóm, máy và quyền trong domain qua LDAP/SMB, và dùng BloodHound để biến mớ dữ liệu đó thành đồ thị tấn công.

**Lab:** `RTA.LAB`, DC `10.77.40.10`, tài khoản `hoc.vien / Welcome2026`.

</div>

## Hiểu: liệt kê AD là vẽ bản đồ

Giống [leo thang đặc quyền Linux](/linux-privesc/liet-ke), tấn công AD bắt đầu bằng liệt kê — nhưng ở quy mô lớn hơn nhiều. Bạn không nhìn một máy, bạn nhìn cả một tổ chức: ai là ai, ai thuộc nhóm nào, ai có quyền gì trên ai. Mục tiêu là tìm *đường đi* tới quyền cao.

Hầu hết thông tin này nằm trong **LDAP** (dịch vụ thư mục của DC) và các **SMB share**. Một tài khoản domain thường — dù quyền thấp — vẫn *đọc được* phần lớn thư mục. Đó là theo thiết kế của AD, và cũng là điểm yếu.

## Làm: liệt kê cơ bản qua LDAP và SMB

Từ container attacker của lab (đã có sẵn công cụ):

```bash
DC=10.77.40.10

# Liệt kê người dùng và phần mô tả (description) — mật khẩu hay bị nhét ở đây!
ldapsearch -x -LLL -H ldap://$DC -D hoc.vien@rta.lab -w Welcome2026 \
  -b DC=rta,DC=lab '(&(objectCategory=person)(objectClass=user))' \
  sAMAccountName description
```

Chú ý trường `description`: quản trị viên lười hay ghi mật khẩu tạm vào đó. Trên lab, bạn sẽ thấy vài tài khoản và phòng ban — và một gợi ý dẫn tới bài sau.

```bash
# Liệt kê SMB share bằng NetExec (công cụ chủ lực khi đánh AD)
nxc smb $DC -u hoc.vien -p Welcome2026 --shares

# Liệt kê user qua SMB, kèm RID
nxc smb $DC -u hoc.vien -p Welcome2026 --users

# RID cycling: dò user kể cả khi liệt kê thường bị hạn chế
nxc smb $DC -u hoc.vien -p Welcome2026 --rid-brute
```

::: tip NetExec (nxc) — dao đa năng của AD
[NetExec](https://github.com/Pennyw0rth/NetExec) (hậu duệ của CrackMapExec) chạy được trên SMB, LDAP, WinRM, MSSQL, RDP... với cùng một cú pháp. Nó là công cụ bạn sẽ gõ nhiều nhất trong cả chủ đề này: liệt kê, spray, roast, kiểm tra quyền.
:::

## Làm: BloodHound — biến dữ liệu thành đồ thị

Liệt kê thủ công cho bạn danh sách. BloodHound cho bạn **đồ thị quan hệ quyền** và tự tìm đường ngắn nhất tới Domain Admin. Đây là bước ngoặt về tư duy: thay vì đoán, bạn *nhìn thấy* đường tấn công.

Quy trình hai phần: **collector** thu dữ liệu từ DC, rồi **giao diện** hiển thị đồ thị.

```bash
# Thu dữ liệu bằng collector Python (BloodHound CE)
bloodhound-ce-python -d rta.lab -u hoc.vien -p Welcome2026 \
  -ns 10.77.40.10 -dc dc01.rta.lab -c All --zip
```

Nạp file `.zip` thu được vào giao diện BloodHound CE (chạy bằng Docker trên máy bạn), rồi dùng các truy vấn dựng sẵn như:
- *Shortest paths to Domain Admins*
- *Find principals with DCSync rights*
- *Users with SPN set* (ứng viên Kerberoasting)
- *AS-REP roastable users*

Mỗi node bạn chiếm được, nạp lại dữ liệu để đồ thị cập nhật đường đi mới.

::: warning Lưu ý Samba ở lab
Collector BloodHound CE xác thực qua LDAP kiểu NTLM, mà DC Samba của lab hay **từ chối bind NTLM** (ngắt kết nối). Trên lab, cách chắc ăn là liệt kê thủ công bằng `ldapsearch`/`nxc` như trên — vốn đủ để bạn tự dựng được "đồ thị" trong đầu cho một domain nhỏ. BloodHound chạy mượt trên **Windows AD thật** (HTB, GOAD), nơi bạn nên luyện bước này. Xem [khác biệt Samba/Windows](/lab/active-directory#samba-khac-windows-cho-nao).
:::

## Chứng minh

Trên lab, chạy `ldapsearch` liệt kê user + description. Trả lời:

1. Domain có những tài khoản nào? Tài khoản nào trông giống *service account*?
2. Có mô tả (`description`) nào lộ thông tin nhạy cảm không?
3. Tài khoản nào có `servicePrincipalName` (gợi ý: lọc `(servicePrincipalName=*)`)? Đó là ứng viên cho bài nào?

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao một tài khoản domain quyền thấp vẫn đọc được phần lớn thư mục LDAP?</p>
<ul class="mcq-opts">
<li>Vì AD có lỗ hổng chưa vá</li>
<li data-correct="true">Vì theo thiết kế, thông tin thư mục phải đọc được rộng rãi để domain hoạt động</li>
<li>Vì mọi user đều là admin</li>
<li>Vì LDAP không có xác thực</li>
</ul>
<div class="mcq-exp">

Đây vừa là tính năng vừa là điểm yếu: một tài khoản thường liệt kê được gần như cả tổ chức.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Trường <code>description</code> của user đáng chú ý vì điều gì?</p>
<ul class="mcq-opts">
<li>Nó chứa hash mật khẩu</li>
<li>Nó quyết định quyền của user</li>
<li data-correct="true">Admin lười hay ghi mật khẩu tạm/ghi chú nhạy cảm vào đó, mà ai cũng đọc được</li>
<li>Nó không bao giờ có ích</li>
</ul>
<div class="mcq-exp">

Luôn kiểm tra `description` khi liệt kê — một nguồn credential dễ bị bỏ qua.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. BloodHound thay đổi cách tư duy tấn công AD thế nào?</p>
<ul class="mcq-opts">
<li data-correct="true">Biến quan hệ quyền thành đồ thị và tự tìm đường ngắn nhất tới Domain Admin</li>
<li>Tự động khai thác mọi lỗ hổng</li>
<li>Crack mật khẩu nhanh hơn</li>
<li>Thay thế hoàn toàn việc liệt kê thủ công</li>
</ul>
<div class="mcq-exp">

Bạn *nhìn thấy* đường tấn công thay vì phải đoán giữa hàng nghìn quan hệ.

</div>
</div>

→ Tiếp theo: [3. Password spraying](/active-directory/spraying)
