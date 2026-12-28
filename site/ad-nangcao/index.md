# Active Directory nâng cao

<div class="muc-tieu">

**Mục tiêu chủ đề:** Bước từ AD cơ bản sang các kỹ thuật mà pentester gặp ở mạng doanh nghiệp thật: lạm dụng hạ tầng chứng chỉ (ADCS), NTLM relay + ép xác thực (coerce), Kerberos delegation, và tấn công qua quan hệ tin cậy (trust).

**Thời lượng gợi ý:** 6–8 buổi. **Mức độ:** <span class="the kho">Nâng cao</span>

</div>

## Trước khi bắt đầu

Chương này **giả định bạn đã nắm chắc** [AD cơ bản](/active-directory/): Kerberos (TGT/ST), liệt kê, roasting, và lạm dụng ACL/DCSync. Nếu chưa, hãy quay lại học trước — các kỹ thuật ở đây kết chuỗi *lên trên* nền đó.

::: warning Chương này cần Windows AD thật
Khác với ba chủ đề trước, các kỹ thuật ở đây (đặc biệt ADCS và relay) **không tái hiện được trên lab Samba** — chúng phụ thuộc vào thành phần chỉ có trên Windows (dịch vụ chứng chỉ, Web Enrollment IIS, cơ chế delegation của Windows). Vì vậy chương này **nặng về kiến thức**, và phần thực hành dẫn thẳng sang [HackTheBox và GOAD](/luyen-tap/ad-lab-lon). Hãy đọc để *hiểu*, rồi thực hành trên môi trường Windows thật.
:::

## Bức tranh: vì sao các kỹ thuật này mạnh

AD cơ bản xoay quanh *mật khẩu và quyền*. Chương nâng cao xoay quanh ba ý tưởng sâu hơn:

1. **Chứng chỉ cũng là danh tính.** ADCS cấp chứng chỉ để xác thực. Nếu lấy được chứng chỉ của một người, bạn *là* người đó — và chứng chỉ **vẫn dùng được kể cả khi họ đổi mật khẩu**. Đây là lý do ADCS cực kỳ giá trị với kẻ tấn công.
2. **Máy tính cũng có danh tính và có thể bị *ép* xác thực.** Bạn có thể buộc một máy (kể cả Domain Controller) tự gửi thông tin xác thực của nó tới bạn (coerce), rồi *chuyển tiếp* (relay) tới một dịch vụ khác để mạo danh nó.
3. **Quyền "hành động thay mặt" bị lạm dụng.** Delegation cho phép dịch vụ hành động thay người dùng; cấu hình sai biến nó thành đường chiếm quyền. Trust cho phép domain này tin domain kia; lạm dụng trust cho phép nhảy giữa các domain/forest.

## Chuỗi bài

| Bài | Kỹ thuật | Ý tưởng một câu |
| --- | --- | --- |
| [ADCS — nền tảng](/ad-nangcao/adcs-nen-tang) | Hiểu PKI, chứng chỉ, enumeration | Chứng chỉ = danh tính; tìm template cấu hình sai |
| [ADCS — ESC1](/ad-nangcao/adcs-esc1) | Template cho phép tự chọn danh tính | Xin chứng chỉ "là Administrator" |
| [ADCS — ESC8](/ad-nangcao/adcs-esc8) | Relay NTLM tới Web Enrollment | Ép DC xác thực → lấy chứng chỉ của DC |
| [Relay & coerce](/ad-nangcao/relay-coerce) | NTLM relay + ép xác thực | Nền tảng của ESC8 và nhiều tấn công khác |
| [Delegation](/ad-nangcao/delegation) | Unconstrained / constrained / RBCD | Lạm dụng quyền "hành động thay người khác" |
| [Trust](/ad-nangcao/trust) | Trust giữa domain/forest | Nhảy từ domain này sang domain/forest khác |

## Công cụ chủ lực của chương

- **[Certipy](https://github.com/ly4k/Certipy)** (phiên bản 5.x) — dao đa năng cho ADCS trên Linux: tìm, khai thác, giả mạo chứng chỉ.
- **[ntlmrelayx](https://github.com/fortra/impacket)** (impacket) — chuyển tiếp xác thực NTLM tới LDAP/ADCS/SMB.
- **[PetitPotam](https://github.com/topotam/PetitPotam) / [Coercer](https://github.com/p0dalirius/Coercer)** — ép máy tính xác thực.
- **[Rubeus](https://github.com/GhostPack/Rubeus)** (Windows) — thao tác vé Kerberos, delegation.
- **[BloodHound](https://github.com/SpecterOps/BloodHound)** — nhìn ra đường đi qua delegation, ACL, và các cạnh ADCS/trust.

Bắt đầu với [bài 1: ADCS — nền tảng](/ad-nangcao/adcs-nen-tang).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [Certified Pre-Owned (SpecterOps)](https://posts.specterops.io/certified-pre-owned-d95910965cd2) — whitepaper gốc về ADCS (ESC1–ESC8).
- [The Hacker Recipes — AD CS](https://www.thehacker.recipes/ad/movement/adcs/) — khai thác ADCS theo từng ESC.
- [Certipy](https://github.com/ly4k/Certipy) — công cụ liệt kê & khai thác ADCS.
- [The Hacker Recipes — Kerberos delegations](https://www.thehacker.recipes/ad/movement/kerberos/delegations/) — unconstrained/constrained/RBCD.
- [dirkjanm.io](https://dirkjanm.io/) — NTLM relay, coercion, trust, Azure AD chuyên sâu.
