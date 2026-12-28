# 2. HTML smuggling

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu HTML smuggling "lắp ráp" file độc ngay trong trình duyệt để vượt bộ lọc perimeter, và cách phát hiện.

</div>

## Hiểu: cơ chế

Bộ lọc perimeter (gateway email, proxy web) thường quét *file đính kèm* và *file tải về* để chặn loại nguy hiểm (`.exe`, `.js`...). **HTML smuggling** né điều đó bằng cách: không gửi file nguy hiểm qua mạng, mà gửi một trang **HTML vô hại** chứa dữ liệu đã mã hóa (base64) + một đoạn JavaScript. Khi nạn nhân *mở trang trong trình duyệt*, JS mới **dựng lại file độc ngay trên máy nạn nhân** và mời tải xuống.

```
Qua mạng: chỉ có 1 file .html + chuỗi base64  → gateway thấy "vô hại"
Trên máy nạn nhân: JS giải mã base64 → tạo Blob → file .iso/.zip/.exe xuất hiện
```

Mấu chốt: file độc **không bao giờ đi qua mạng dưới dạng file** — nó được *sinh ra phía client*, nên quét perimeter không thấy.

## Hiểu: vì sao hiệu quả

- **Né quét nội dung mạng**: gateway chỉ thấy HTML + base64, không thấy payload thật.
- **Dùng tính năng hợp lệ của trình duyệt**: Blob + thuộc tính `download` là API web chuẩn, không phải lỗ hổng.
- Thường kết hợp với **container** (`.iso`, `.img`, `.zip` có mật khẩu) để né thêm "Mark of the Web" (MOTW) — dấu Windows gắn cho file tải từ internet.

## Ví dụ: luồng điển hình

```
1. Email phishing có link tới trang HTML (hoặc đính kèm .html)
2. Nạn nhân mở → JS trong trang giải mã base64 thành một .iso
3. .iso chứa một .lnk + payload ẩn
4. Nạn nhân mount .iso, bấm .lnk → chạy payload → shell
```

Chuỗi này né nhiều lớp: gateway (chỉ thấy HTML), MOTW (file trong .iso không kế thừa MOTW ở một số cấu hình cũ), và quét file tải (file sinh phía client).

## Dấu vết & phát hiện (cho blue team)

- **Nội dung HTML**: trang có khối base64 lớn + JS tạo Blob/`download` là mẫu đáng ngờ; nhiều gateway hiện đại đã dò mẫu này.
- **Hành vi tải**: trình duyệt tạo file `.iso`/`.img`/`.zip` từ một trang HTML.
- **MOTW**: bật và *buộc kế thừa* Mark of the Web cho file trong container; chặn mount `.iso` tự động.
- **ASR rules** của Defender chặn `.lnk`/script chạy từ file tải, và chặn thực thi từ file có MOTW.
- **Giám sát** việc một trình duyệt sinh file thực thi rồi file đó được chạy ngay.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. HTML smuggling né quét perimeter bằng cách nào?</p>
<ul class="mcq-opts">
<li>Mã hóa toàn bộ email</li>
<li data-correct="true">File độc không đi qua mạng dưới dạng file — JS dựng lại nó <em>phía client</em> từ base64</li>
<li>Gửi file qua Tor</li>
<li>Tắt antivirus của gateway</li>
</ul>
<div class="mcq-exp">

Gateway chỉ thấy một trang HTML + chuỗi base64 "vô hại"; payload thật chỉ xuất hiện khi trình duyệt nạn nhân chạy JS.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. HTML smuggling lạm dụng cái gì của trình duyệt?</p>
<ul class="mcq-opts">
<li>Một lỗ hổng 0-day của Chrome</li>
<li data-correct="true">API web hợp lệ: Blob + thuộc tính <code>download</code></li>
<li>Quyền admin của trình duyệt</li>
<li>Extension độc bắt buộc</li>
</ul>
<div class="mcq-exp">

Đây là tính năng web chuẩn, không phải bug — nên khó "vá", chỉ chặn bằng phát hiện mẫu + MOTW + ASR.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Vì sao kẻ tấn công hay bọc payload trong <code>.iso</code>/<code>.img</code>?</p>
<ul class="mcq-opts">
<li>Để file nhỏ hơn</li>
<li>Để chạy nhanh hơn</li>
<li data-correct="true">Để né "Mark of the Web" (file bên trong không kế thừa MOTW ở một số cấu hình)</li>
<li>Để tương thích Linux</li>
</ul>
<div class="mcq-exp">

MOTW là dấu Windows gắn file tải từ internet (kích hoạt cảnh báo/ASR). Container cũ có thể không truyền MOTW cho file bên trong → né cảnh báo. Phòng thủ: buộc kế thừa MOTW, chặn mount .iso.

</div>
</div>

→ Tiếp theo: [3. Office macro](/initial-access/office-macro)
