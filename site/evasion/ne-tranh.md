# 3. Kỹ thuật né tránh

<div class="muc-tieu">

**Sau bài này bạn sẽ:** hiểu *nguyên lý* các kỹ thuật né tránh EDR phổ biến (unhooking, direct/indirect syscalls, ETW patching, obfuscation) và — quan trọng — vì sao mỗi kỹ thuật vẫn để lại dấu vết riêng.

</div>

::: danger Chương này trình bày nguyên lý, không phải mã khai thác
Phần dưới mô tả *cách nghĩ* của từng kỹ thuật ở mức khái niệm, cùng dấu vết của nó. Không có loader "ăn liền" vì (a) code né tránh thực chiến thay đổi liên tục và chóng bị nhận diện, (b) mục tiêu học là hiểu để *phát hiện và phòng thủ*. Chỉ áp dụng trong engagement được ủy quyền.
:::

## Nhắc lại: né tránh nhắm vào các cảm biến của EDR

Từ [bài cơ chế EDR](/evasion/edr-co-che), EDR thấy được nhờ: hook userland, ETW, kernel callback, và phân tích hành vi. Mỗi kỹ thuật dưới đây tấn công đúng một cảm biến.

## Kỹ thuật 1 — Unhooking (gỡ hook userland)

**Nguyên lý:** EDR cài hook bằng cách sửa đầu các hàm trong `ntdll.dll` *đã nạp trong bộ nhớ*. Nhưng bản `ntdll.dll` *sạch* vẫn nằm trên đĩa (`C:\Windows\System32`). Kẻ tấn công nạp lại bản sạch (hoặc copy phần `.text`) đè lên bản bị hook trong bộ nhớ → hook biến mất, các hàm trở về nguyên bản.

**Dấu vết:** việc *đọc `ntdll.dll` từ đĩa rồi ghi đè vùng `.text`* của tiến trình là hành vi rất bất thường — EDR theo dõi toàn vẹn bộ nhớ module sẽ thấy. Một số EDR còn tự so lại hook định kỳ.

## Kỹ thuật 2 — Direct & indirect syscalls

**Nguyên lý:** Thay vì gọi `NtAllocateVirtualMemory` trong `ntdll` (nơi có hook), kẻ tấn công tự thực hiện lời gọi hệ thống (syscall) *trực tiếp* bằng cách nạp số hiệu syscall và lệnh `syscall` của riêng mình → bỏ qua hoàn toàn hook userland.

- **Direct syscall:** lệnh `syscall` nằm trong code của kẻ tấn công. Nhanh, nhưng *call stack* trỏ về vùng nhớ lạ → bị [call stack analysis](/evasion/edr-co-che) bắt.
- **Indirect syscall:** nhảy tới lệnh `syscall` *bên trong ntdll* (hợp lệ) để call stack trông "sạch" hơn. Tinh vi hơn, nhưng số hiệu syscall thay đổi theo phiên bản Windows nên dễ gãy.

**Dấu vết:** ETW-TI (kernel) vẫn thấy hành động dù hook userland bị bỏ qua; call stack bất thường; vùng bộ nhớ chứa lệnh `syscall` tự chế.

## Kỹ thuật 3 — ETW patching

**Nguyên lý:** Một số provider ETW phát từ userland qua hàm `EtwEventWrite` (trong `ntdll`). Vá hàm này trong tiến trình của mình (cho nó return ngay) sẽ "làm câm" các sự kiện ETW *từ tiến trình đó* — vd chặn log nạp assembly .NET.

**Giới hạn & dấu vết:** chỉ câm được ETW *userland*; **ETW-TI phát từ kernel vẫn hoạt động**. Việc vá `EtwEventWrite` cũng là sửa bộ nhớ ntdll → bị theo dõi toàn vẹn phát hiện, và việc một tiến trình *đột ngột ngừng* phát ETW là bất thường thống kê.

## Kỹ thuật 4 — Obfuscation & giảm signature tĩnh

**Nguyên lý:** đánh bại *static detection* (quét chuỗi/signature):
- **Mã hóa/làm rối chuỗi**, giải mã lúc chạy.
- **Giải chuỗi/import động**: không để tên API lộ trong Import Address Table; phân giải bằng `GetProcAddress`/API hashing.
- **Thay đổi cấu trúc** payload mỗi lần build (polymorphism).

**Giới hạn:** chỉ né *signature tĩnh*, **không** né *hành vi*. Một payload rối nhưng vẫn inject vào lsass vẫn bị EDR hành vi bắt. Đây là lý do obfuscation một mình không đủ.

## Kỹ thuật 5 — Giả call stack & thực thi "sạch"

**Nguyên lý:** đánh lừa [call stack analysis](/evasion/edr-co-che) bằng cách làm call stack trông như xuất phát từ module hợp lệ (call stack spoofing), hoặc đơn giản là *tránh* các hành vi dễ bị soi (ít inject, không dùng RWX, dùng bộ nhớ có backing hợp lệ).

**Xu hướng hiện đại:** vì các kỹ thuật "phá cảm biến" đều để lại dấu vết, hướng bền hơn là **giảm hành vi đáng ngờ ngay từ thiết kế** — ít đụng bộ nhớ, ít syscall nhạy cảm, và [sống nhờ công cụ hợp lệ](/evasion/lolbas).

## Bảng tổng kết: kỹ thuật ↔ cảm biến ↔ dấu vết

| Kỹ thuật | Né cảm biến nào | Vẫn để lại dấu vết gì |
| --- | --- | --- |
| Unhooking | Hook userland | Ghi đè `.text` của ntdll (bất thường) |
| Direct syscall | Hook userland | Call stack lạ; ETW-TI vẫn thấy |
| Indirect syscall | Hook userland + call stack | ETW-TI; dễ gãy theo phiên bản |
| ETW patching | ETW userland | Sửa ntdll; ETW-TI vẫn hoạt động |
| Obfuscation | Static signature | Hành vi không đổi → EDR hành vi bắt |
| Call stack spoofing | Call stack analysis | Phức tạp; các cảm biến khác vẫn chạy |

**Bài học lớn:** không kỹ thuật nào "tàng hình tuyệt đối". Né một cảm biến thường *lộ ra* ở cảm biến khác (nhất là kernel). Phòng thủ nhiều lớp (defense in depth) chính là dựa vào điều này.

## Tự kiểm tra

<div class="mcq">
<p class="mcq-q">1. Unhooking dựa trên sự thật nào về <code>ntdll.dll</code>?</p>
<ul class="mcq-opts">
<li>ntdll không thể sửa được</li>
<li data-correct="true">Bản ntdll *sạch* vẫn nằm trên đĩa; nạp lại đè lên bản đã bị hook trong bộ nhớ</li>
<li>ntdll không chứa syscall</li>
<li>ntdll chỉ có trên Linux</li>
</ul>
<div class="mcq-exp">

Khôi phục các hàm về nguyên bản, xóa hook mà EDR đã cài.

</div>
</div>

<div class="mcq">
<p class="mcq-q">2. Direct syscall né được hook userland, nhưng vẫn bị bắt bởi gì?</p>
<ul class="mcq-opts">
<li>Antivirus đời cũ</li>
<li>Firewall</li>
<li data-correct="true">ETW-TI (kernel) và call stack analysis</li>
<li>Không gì cả — nó tàng hình</li>
</ul>
<div class="mcq-exp">

ETW-TI vẫn ghi hành động; call stack thấy `syscall` xuất phát từ vùng nhớ lạ. Indirect syscall giảm dấu vết này.

</div>
</div>

<div class="mcq">
<p class="mcq-q">3. Vì sao obfuscation một mình không đủ để né EDR hiện đại?</p>
<ul class="mcq-opts">
<li data-correct="true">Nó chỉ đánh bại signature tĩnh; không thay đổi *hành vi* (inject, RWX...) mà EDR hành vi bắt</li>
<li>Vì nó làm chậm payload</li>
<li>Vì EDR không quét file</li>
<li>Vì obfuscation là bất hợp pháp</li>
</ul>
<div class="mcq-exp">

Payload rối nhưng vẫn inject lsass vẫn bị bắt bởi hành vi + ETW-TI.

</div>
</div>

<div class="mcq">
<p class="mcq-q">4. Vì sao xu hướng hiện đại nghiêng về "giảm hành vi đáng ngờ" hơn "phá cảm biến"?</p>
<ul class="mcq-opts">
<li>Vì phá cảm biến là bất hợp pháp</li>
<li>Vì cảm biến không tồn tại</li>
<li>Vì giảm hành vi nhanh hơn</li>
<li data-correct="true">Mọi kỹ thuật phá cảm biến đều để lại dấu vết riêng và tầng kernel khó vô hiệu an toàn; giảm hành vi tránh kích hoạt từ đầu</li>
</ul>
<div class="mcq-exp">

Ít inject, ít RWX, sống nhờ công cụ hợp lệ — bền hơn là cố làm mù từng cảm biến.

</div>
</div>

→ Tiếp theo: [4. Living off the land](/evasion/lolbas)
