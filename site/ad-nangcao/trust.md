# 6. Trust giữa domain

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu quan hệ tin cậy (trust) giữa domain/forest, vì sao nó cho phép nhảy giữa các domain, và các kỹ thuật như trust ticket và SID history.

</div>

## Hiểu: trust là gì

Một tổ chức lớn thường có nhiều domain (vd `hr.corp.local`, `it.corp.local`) gộp trong một **forest**, hoặc nhiều forest của các đơn vị khác nhau. **Trust** là quan hệ cho phép người dùng ở domain này truy cập tài nguyên ở domain kia mà không cần tài khoản riêng.

Các khái niệm cần nhớ:

- **Trust một chiều / hai chiều:** A tin B nghĩa là người dùng của B truy cập được tài nguyên của A (chiều tin ngược với chiều truy cập). Hai chiều thì cả hai.
- **Trong forest (intra-forest):** giữa các domain cùng forest. Mặc định có "cạnh" tin cậy, và tồn tại **Enterprise Admins** — nhóm quyền trên *toàn forest*.
- **Giữa forest (inter-forest):** giữa hai forest khác nhau. Có rào chắn bảo mật (SID filtering) nhưng vẫn khai thác được trong một số cấu hình.
- **Trust key:** khóa chia sẻ giữa hai domain, dùng để ký các vé liên-domain (inter-realm TGT).

::: info Ranh giới bảo mật thật sự là forest, không phải domain
Một quan niệm quan trọng: trong AD, **ranh giới bảo mật là forest**, không phải domain. Nếu bạn chiếm một domain con, bạn thường có đường leo lên **domain gốc của forest** (và Enterprise Admins) — vì chúng cùng forest, SID filtering không chặn. Giữa hai *forest* khác nhau mới là ranh giới thực sự.
:::

## Hiểu: liệt kê trust

```powershell
# Windows (PowerView)
Get-DomainTrust
Get-DomainTrustMapping           # vẽ toàn bộ bản đồ trust
```

```bash
# Linux
nxc ldap dc01.corp.local -u user -p pass -M enum_trusts
# hoặc ldapsearch truy vấn trustedDomain objects
```

BloodHound cũng hiển thị trust như các cạnh, giúp nhìn ra đường nhảy domain.

## Kỹ thuật 1 — Trust ticket (nhảy qua inter-realm TGT)

Khi bạn đã chiếm một domain (có hash `krbtgt` của nó), bạn có thể rèn vé để đi qua trust.

**Cơ chế:** giữa hai domain tin nhau có một **trust key**. Bạn dùng nó (hoặc hash krbtgt) để tạo một **inter-realm TGT** — vé "liên domain" — rồi xin service ticket ở domain đích.

```powershell
# 1. Lấy trust key (trust password) giữa domain con và domain cha
mimikatz> lsadump::trust /patch
mimikatz> lsadump::dcsync /user:child\krbtgt   # hoặc hash krbtgt domain con

# 2. Rèn inter-realm TGT đi từ child → parent, kèm SID của Enterprise Admins
mimikatz> kerberos::golden /user:Administrator /domain:child.corp.local \
    /sid:<child-SID> /sids:<EnterpriseAdmins-SID> /rc4:<trust-key> \
    /service:krbtgt /target:corp.local /ticket:trust.kirbi

# 3. Dùng vé xin ST tới dịch vụ ở domain cha
```

Phần `/sids:` nhồi SID của **Enterprise Admins** vào vé — chính là kỹ thuật SID history.

## Kỹ thuật 2 — SID history abuse

**Cơ chế:** thuộc tính `sIDHistory` tồn tại để khi *di trú* tài khoản giữa domain, người dùng giữ được quyền cũ (SID cũ được thêm vào token). Nếu bạn nhồi được SID của một nhóm quyền cao (vd Enterprise Admins, Domain Admins của domain cha) vào SID history của một vé/tài khoản, token sẽ *mang theo* quyền đó khi qua trust.

Đây là lý do vé rèn ở trên gắn `/sids:<EnterpriseAdmins-SID>`: nó khiến vé — khi được domain cha chấp nhận qua trust — mang quyền Enterprise Admin.

::: warning SID filtering
Giữa các *forest* khác nhau, **SID filtering** mặc định loại bỏ các SID "lạ" trong SID history → chặn kỹ thuật này. Trong *cùng forest* thì SID filtering thường không áp cho các SID nội bộ forest, nên child → parent khai thác được. Một số trust inter-forest cấu hình sai (bật SID history, tắt filtering) vẫn khai thác được — luôn kiểm tra thuộc tính trust khi liệt kê.
:::

## Chuỗi điển hình: child domain → forest root

```
1. Chiếm child.corp.local (tới Domain Admin của nó) — bằng các kỹ thuật đã học
2. DCSync lấy hash krbtgt của child
3. Rèn inter-realm TGT, nhồi SID Enterprise Admins vào /sids
4. Dùng vé truy cập corp.local (forest root) với quyền Enterprise Admin
5. Kiểm soát toàn forest
```

## Chứng minh (Windows thật)

Trust cần *nhiều domain*, nên đây là lúc lab [GOAD](/luyen-tap/ad-lab-lon) (2 forest, 3 domain) hoặc HTB Pro Lab tỏa sáng — không máy HTB đơn lẻ nào dạy trust tốt. Trên GOAD, liệt kê trust bằng `Get-DomainTrustMapping`, rồi thực hiện chuỗi child → parent.

**Câu hỏi vì sao:** Vì sao nói "ranh giới bảo mật của AD là forest, không phải domain"?

::: details Đáp án
Vì trong cùng một forest, các domain chia sẻ schema và cấu hình, và SID filtering *không* lọc các SID nội bộ forest. Chiếm một domain con cho bạn hash krbtgt của nó, đủ để rèn vé liên-domain nhồi SID Enterprise Admins và leo lên domain gốc — tức kiểm soát cả forest. Do đó tách domain *không* tạo ranh giới cô lập thật sự; chỉ tách **forest** (với SID filtering bật) mới là ranh giới bảo mật đáng tin. Khi thiết kế phòng thủ, tài sản cần cô lập phải ở forest riêng, không phải chỉ domain riêng.
:::

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Vì sao chiếm một domain con thường dẫn tới chiếm cả forest?</p>
<ul class="mcq-opts">
<li data-correct="true">Trong cùng forest, SID filtering không lọc SID nội bộ; có hash krbtgt domain con là rèn vé nhồi SID Enterprise Admins</li>
<li>Vì domain con chứa mật khẩu Enterprise Admin</li>
<li>Vì các domain dùng chung một mật khẩu</li>
<li>Vì forest không có bảo mật</li>
</ul>
<div class="mcq-exp">

Ranh giới bảo mật thật của AD là *forest*, không phải domain.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. <code>sIDHistory</code> sinh ra để làm gì, và bị lạm dụng thế nào?</p>
<ul class="mcq-opts">
<li>Để lưu lịch sử đăng nhập; lạm dụng để xem log</li>
<li data-correct="true">Để giữ quyền cũ khi di trú tài khoản; lạm dụng bằng cách nhồi SID nhóm quyền cao vào vé/token</li>
<li>Để lưu mật khẩu cũ</li>
<li>Để đồng bộ thời gian</li>
</ul>
<div class="mcq-exp">

Vé rèn gắn `/sids:<EnterpriseAdmins-SID>` khiến token mang quyền Enterprise Admin khi qua trust.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. SID filtering chặn tấn công ở đâu, và KHÔNG chặn ở đâu?</p>
<ul class="mcq-opts">
<li>Chặn trong cùng forest, không chặn giữa forest</li>
<li>Chặn mọi nơi như nhau</li>
<li data-correct="true">Chặn giữa các forest (mặc định), thường không áp cho SID nội bộ trong cùng forest</li>
<li>Không chặn ở đâu cả</li>
</ul>
<div class="mcq-exp">

Vì thế child → parent trong cùng forest khai thác được; muốn cô lập thật phải tách *forest*.

</div>
</div>

→ Tiếp theo: [Phát hiện & phòng thủ](/ad-nangcao/phong-thu)
