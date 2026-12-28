---
layout: home

hero:
  name: Redteam Academy
  text: Học và thực hành red team nội bộ
  tagline: Hiểu bản chất kỹ thuật, luyện trên lab của riêng bạn, rồi áp dụng trên HackTheBox và các nền tảng ngoài.
  actions:
    - theme: brand
      text: Bắt đầu học
      link: /gioi-thieu
    - theme: alt
      text: Xem lộ trình
      link: /lo-trinh
    - theme: alt
      text: Dựng lab
      link: /lab/

features:
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M8 2v20M16 2v20M8 7h8M8 12h8M8 17h8'/></svg>"
    title: Leo thang đặc quyền Linux
    details: Từ user thường lên root qua sudo, SUID, capabilities, cron. Nền tảng của mọi bài về sau.
    link: /linux-privesc/
    linkText: Vào học
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><circle cx='5' cy='6' r='2.3'/><circle cx='19' cy='6' r='2.3'/><circle cx='12' cy='18' r='2.3'/><path d='M6.7 7.7 10.3 15.9M17.3 7.7 13.7 15.9M7.3 6h9.4'/></svg>"
    title: Pivoting
    details: Đi xuyên nhiều lớp mạng bằng SSH, SOCKS proxy, Chisel và Ligolo-ng để tới được mục tiêu khuất bên trong.
    link: /pivoting/
    linkText: Vào học
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='3' width='6' height='5' rx='1'/><rect x='3' y='16' width='6' height='5' rx='1'/><rect x='15' y='16' width='6' height='5' rx='1'/><path d='M12 8v4M6 16v-2h12v2'/></svg>"
    title: Active Directory
    details: Liệt kê domain, password spraying, AS-REP roasting, Kerberoasting, lạm dụng ACL — phần giá trị nhất khi đánh mạng doanh nghiệp.
    link: /active-directory/
    linkText: Vào học
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M9 3h6M10 3v5.5L5.2 17a2 2 0 0 0 1.8 3h10a2 2 0 0 0 1.8-3L14 8.5V3'/><path d='M8 14h8'/></svg>"
    title: Lab chạy bằng Docker
    details: Mỗi chủ đề có lab tự dựng, nhẹ, chạy local trên máy bạn. Dùng để làm nóng trước khi ra nền tảng lớn.
    link: /lab/
    linkText: Hướng dẫn dựng
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='8'/><circle cx='12' cy='12' r='3'/><path d='M12 1.5v3.5M12 19v3.5M1.5 12h3.5M19 12h3.5'/></svg>"
    title: Luyện tập ngoài
    details: Danh sách máy HackTheBox, phòng TryHackMe và lab GOAD được chọn đúng theo từng kỹ thuật bạn vừa học.
    link: /luyen-tap/
    linkText: Xem danh sách
  - icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><path d='M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z'/><path d='M9 12l2 2 4-4'/></svg>"
    title: Luôn kèm phòng thủ
    details: Mỗi kỹ thuật đi kèm dấu vết để lại, log phát hiện và cách khắc phục. Hiểu cả hai phía mới là red team giỏi.
---

## Bản đồ kỹ năng

Gốc của cây là **RCE / chỗ đứng đầu tiên** bạn đã có. Mỗi nhánh là một mảng kiến thức; làm hết quiz trong từng bài sẽ tự cộng tiến độ, và nhánh đủ 100% sẽ **phát sáng**. Bấm vào một nhánh để vào học ngay.

<SkillTree />

<div class="muc-tieu">

**Trang này dành cho ai?** Người muốn học red team nội bộ một cách bài bản: không chỉ chép lệnh, mà hiểu *vì sao* kỹ thuật hoạt động, tự tay dựng lab, rồi kiểm chứng trên môi trường thật.

**Nguồn gốc:** Phần tra cứu dựa trên [InternalAllTheThings](https://github.com/swisskyrepo/InternalAllTheThings) của swisskyrepo. Trang này viết lại theo hướng giải thích và thực hành, bổ sung phần phát hiện — phòng thủ mà cheatsheet gốc thường thiếu.

</div>

::: warning Chỉ dùng hợp pháp
Mọi kỹ thuật ở đây chỉ được dùng trên hệ thống bạn sở hữu, trong lab, hoặc có **văn bản ủy quyền** kiểm thử. Tấn công hệ thống không được phép là phạm pháp. Xem [DISCLAIMER](https://github.com/swisskyrepo/InternalAllTheThings/blob/master/docs/DISCLAIMER.md).
:::
