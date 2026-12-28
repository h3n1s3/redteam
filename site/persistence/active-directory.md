# 3. Persistence trong Active Directory

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu các kỹ thuật persistence ở cấp *domain* — mạnh và khó gỡ nhất — như Golden Ticket, DCSync, AdminSDHolder, và vì sao chúng đáng sợ.

</div>

::: danger Chỉ khi được ủy quyền
Persistence cấp domain ảnh hưởng toàn tổ chức. Ghi lại và dọn sạch mọi thứ. Trọng tâm là hiểu để phát hiện.
:::

## Vì sao persistence cấp domain đáng sợ nhất

Persistence trên một máy chỉ cho lại quyền trên máy đó. Persistence trong **Active Directory** cho lại quyền trên *cả domain*, và thường **sống sót qua việc reset mật khẩu, dựng lại máy, thậm chí vá lỗ hổng** — vì nó bám vào chính nền tảng danh tính. Đây là lý do một domain bị chiếm sâu rất khó "làm sạch" hoàn toàn.

Chương [AD cơ bản](/active-directory/) và [nâng cao](/ad-nangcao/) đã cho bạn cách *chiếm* domain; bài này là cách *ở lại*.

## Các kỹ thuật

### Golden Ticket (hash krbtgt)

Có hash của tài khoản `krbtgt` (lấy qua [DCSync](/active-directory/acl)), kẻ tấn công **tự rèn TGT** cho bất kỳ danh tính nào, với thời hạn tùy ý — một "vé vàng" vào mọi dịch vụ. Vì krbtgt hiếm khi đổi mật khẩu, vé vàng sống rất lâu.

```
hash krbtgt  →  rèn TGT giả cho "Administrator"  →  truy cập mọi thứ, bất cứ lúc nào
```

Khắc phục: **đổi mật khẩu krbtgt hai lần** (liên tiếp) nếu nghi bị lộ.

### Silver Ticket (hash tài khoản service/máy)

Có hash của một service account/máy, rèn *service ticket* giả thẳng tới dịch vụ đó — kín hơn Golden Ticket vì không chạm DC khi dùng.

### DCSync như "nguồn credential"

Giữ một tài khoản có [quyền replication](/active-directory/acl#hiểu-dcsync-đích-đến): bất cứ lúc nào cũng DCSync để lấy hash mới nhất của mọi tài khoản → không bao giờ "hết" credential.

### AdminSDHolder

Lạm dụng cơ chế `AdminSDHolder` (vốn dùng để *bảo vệ* ACL của nhóm nhạy cảm): ghi một ACE cho tài khoản của bạn vào đó → cứ mỗi ~60 phút, Windows tự "khôi phục" ACL đó lên các nhóm admin, *tái cấp* quyền cho bạn kể cả khi admin xóa đi. Một "cửa sau tự phục hồi".

### Các kỹ thuật khác (để nhận diện)

- **DSRM** (mật khẩu Directory Services Restore Mode trên DC).
- **Shadow Credentials** / chứng chỉ (xem [ADCS](/ad-nangcao/adcs-nen-tang)) — chứng chỉ sống lâu, độc lập mật khẩu.
- **SID history** nhồi quyền (xem [trust](/ad-nangcao/trust)).

## Ví dụ: vì sao reset mật khẩu không đủ

Giả sử phát hiện domain bị chiếm. Đổi mật khẩu tất cả user — nhưng nếu kẻ tấn công có **hash krbtgt** (Golden Ticket), họ vẫn rèn vé vào được; nếu có **chứng chỉ** (ADCS), nó vẫn hợp lệ; nếu có **AdminSDHolder** ACE, quyền tự khôi phục. Làm sạch thật sự đòi hỏi: đổi krbtgt *hai lần*, thu hồi chứng chỉ, dọn ACL AdminSDHolder, kiểm tra quyền replication. Đây là lý do persistence AD là phần nguy hiểm nhất để báo cáo cho khách hàng.

## Dấu vết & phát hiện (cho blue team)

- **Golden/Silver Ticket**: vé có thời hạn bất thường; TGT dùng mà không có 4768 tương ứng; Event 4769 lạ.
- **DCSync**: Event **4662** với quyền replication từ nguồn *không phải DC* (xem [AD phòng thủ](/active-directory/phong-thu)).
- **AdminSDHolder**: giám sát thay đổi ACL trên đối tượng AdminSDHolder và các nhóm admin (Event 5136).
- **krbtgt**: theo dõi tuổi mật khẩu krbtgt; đổi định kỳ.
- Dùng BloodHound (blue team cũng dùng) để rà quyền replication/ACL bất thường.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao persistence cấp domain đáng sợ hơn persistence trên một máy?</p>
<ul class="mcq-opts">
<li>Vì nó nhanh hơn</li>
<li data-correct="true">Nó cho lại quyền trên cả domain và thường sống sót qua reset mật khẩu/dựng lại máy</li>
<li>Vì nó dùng ít RAM</li>
<li>Vì nó không bị log</li>
</ul>
<div class="mcq-exp">

Persistence AD bám vào nền tảng danh tính (krbtgt, chứng chỉ, ACL) nên rất khó làm sạch hoàn toàn.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Golden Ticket dựa trên cái gì?</p>
<ul class="mcq-opts">
<li>Mật khẩu Administrator</li>
<li data-correct="true">Hash của tài khoản <code>krbtgt</code> — để tự rèn TGT cho bất kỳ danh tính nào</li>
<li>Chứng chỉ CA</li>
<li>Khóa BitLocker</li>
</ul>
<div class="mcq-exp">

Có hash krbtgt (qua DCSync), kẻ tấn công rèn vé vàng vào mọi dịch vụ. Khắc phục: đổi mật khẩu krbtgt *hai lần*.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. AdminSDHolder bị lạm dụng để làm gì?</p>
<ul class="mcq-opts">
<li>Xóa log</li>
<li>Tắt DC</li>
<li data-correct="true">Tạo cửa sau "tự phục hồi": ACE được khôi phục định kỳ lên nhóm admin dù bị xóa</li>
<li>Crack mật khẩu</li>
</ul>
<div class="mcq-exp">

Cơ chế vốn *bảo vệ* ACL nhóm nhạy cảm bị lạm dụng để tái cấp quyền cho kẻ tấn công mỗi ~60 phút. Giám sát ACL AdminSDHolder (Event 5136).

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/persistence/phong-thu)
