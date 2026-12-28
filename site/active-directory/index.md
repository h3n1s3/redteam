# Active Directory

<div class="muc-tieu">

**Mục tiêu chủ đề:** Từ một tài khoản domain *thường* (hoặc thậm chí chưa có tài khoản), leo dần tới quyền điều khiển cả domain, qua các lỗi cấu hình kinh điển của Active Directory.

**Thời lượng gợi ý:** 5–7 buổi. **Mức độ:** <span class="the tb">Trung bình — giá trị cao nhất</span>

</div>

## Vì sao đây là chủ đề quan trọng nhất

Active Directory (AD) là "xương sống" quản lý danh tính của gần như mọi mạng doanh nghiệp Windows: nó quản lý người dùng, máy tính, nhóm, quyền, đăng nhập một lần. Chiếm được AD gần như đồng nghĩa với chiếm được cả tổ chức.

Với red team, AD giá trị nhất vì:
- **Phổ biến:** gặp ở hầu hết mục tiêu doanh nghiệp.
- **Giàu lỗi cấu hình:** AD rất phức tạp, và sự phức tạp sinh ra lỗi — phần lớn không phải lỗ hổng phần mềm mà là *cấu hình sai* do con người.
- **Có bản đồ:** công cụ như BloodHound biến hàng nghìn quan hệ quyền thành đồ thị, chỉ cho bạn đường ngắn nhất tới Domain Admin.

## Bức tranh tổng thể: tư duy "đồ thị tấn công"

Đừng nghĩ về AD như danh sách tài khoản rời rạc. Hãy nghĩ nó là một **đồ thị**: mỗi người dùng, nhóm, máy là một nút; mỗi quyền ("A được đổi mật khẩu B", "B thuộc nhóm C", "C có quyền trên domain") là một cạnh. Tấn công AD là *tìm đường đi* từ chỗ bạn đang đứng tới nút "Domain Admin".

```
hoc.vien ──spray──▶ minh.pham ──đọc mô tả──▶ svc_sql ──ACL──▶ quan.ly ──DCSync──▶ toàn domain
   (bạn)            (tài khoản         (service       (được đổi mk    (quyền sao chép
                     dùng lại mk)       account)       quan.ly)         mật khẩu)
```

Mỗi mũi tên là một kỹ thuật trong chủ đề này.

## Chuỗi kỹ thuật

| Bài | Kỹ thuật | Biến gì thành gì |
| --- | --- | --- |
| [Nền tảng](/active-directory/nen-tang) | Hiểu AD & Kerberos | Kiến thức để hiểu các bài sau |
| [Liệt kê](/active-directory/liet-ke) | BloodHound, LDAP, SMB | Một tài khoản thường → bản đồ cả domain |
| [Spraying](/active-directory/spraying) | Password spraying | Danh sách user → một vài mật khẩu đúng |
| [AS-REP roasting](/active-directory/asrep) | Lạm dụng tài khoản tắt pre-auth | Không cần mật khẩu → hash để crack offline |
| [Kerberoasting](/active-directory/kerberoasting) | Lạm dụng service account có SPN | Tài khoản thường → hash mật khẩu service account |
| [Lạm dụng ACL](/active-directory/acl) | Quyền thừa trên đối tượng | Quyền nhỏ → chiếm tài khoản khác → DCSync |

## Lab đi kèm

[Lab Active Directory](/lab/active-directory) dựng một **domain controller Samba** (`RTA.LAB`) với các lỗi cấu hình đúng theo từng bài. Bạn được cấp tài khoản `hoc.vien / Welcome2026` và tự đi theo đồ thị tấn công ở trên để lấy các flag ẩn trong các share.

::: warning Samba không phải Windows
Lab dùng Samba để chạy được nhẹ nhàng trên máy bạn, nhưng Samba chỉ *mô phỏng* AD và khác Windows ở vài điểm (nhất là ở các kỹ thuật nâng cao như DCSync qua đường mạng, và cách BloodHound thu thập). Những chỗ khác biệt được ghi rõ trong từng bài và ở [trang lab](/lab/active-directory#samba-khac-windows-cho-nao). Để trải nghiệm AD *thật*, hãy ra [HackTheBox hoặc GOAD](/luyen-tap/ad-lab-lon).
:::

Bắt đầu với [bài 1: Nền tảng AD & Kerberos](/active-directory/nen-tang).

## Đọc thêm

Phần trên viết gọn để bạn nắm bản chất; muốn đào sâu từng kỹ thuật, đọc thêm các nguồn uy tín:

- [The Hacker Recipes — Active Directory](https://www.thehacker.recipes/ad/) — tài liệu AD tấn công toàn diện, cập nhật.
- [HackTricks — Active Directory Methodology](https://book.hacktricks.wiki/) — quy trình đánh AD.
- [adsecurity.org (Sean Metcalf)](https://adsecurity.org/) — AD & Kerberos chuyên sâu.
- [ired.team — Kerberos abuse](https://www.ired.team/offensive-security-experiments/active-directory-kerberos-abuse) — ghi chú kèm lệnh.
- [GOAD — Game of Active Directory](https://github.com/Orange-Cyberdefense/GOAD) — lab AD nhiều lỗ hổng để luyện tập.
