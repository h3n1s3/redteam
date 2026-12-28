# Bắt đầu

## Trang này được tổ chức thế nào

Mỗi chủ đề là một chuỗi bài học, và **mỗi bài học đi theo 5 bước cố định**:

1. **Hiểu** — giải thích bản chất: kỹ thuật dựa trên cơ chế nào của hệ điều hành hay giao thức, vì sao nó hoạt động. Đây là phần quan trọng nhất; nếu chỉ nhớ lệnh, bạn sẽ bế tắc ngay khi môi trường khác đi một chút.
2. **Làm** — các lệnh cụ thể, kèm giải thích từng tham số, và cách chạy trên lab tự dựng.
3. **Chứng minh** — flag hoặc kết quả cho thấy bạn đã làm được, kèm câu hỏi "vì sao".
4. **Phát hiện & phòng thủ** — tấn công để lại dấu vết gì, log nào ghi lại, và cách khắc phục. Hiểu phía phòng thủ giúp bạn vừa đánh giá rủi ro đúng khi viết báo cáo, vừa né được giám sát khi cần.
5. **Tự kiểm tra** — vài câu hỏi ngắn để chắc rằng bạn thật sự hiểu, không phải chỉ đọc lướt.

## Ba chủ đề, một kịch bản liền mạch

Ba chủ đề không rời rạc mà nối thành một cuộc tấn công hoàn chỉnh:

```
Người dùng thường trên 1 máy Linux
        │  (Leo thang đặc quyền Linux)
        ▼
   root trên máy đó
        │  (Pivoting)
        ▼
Vào được mạng nội bộ khuất phía sau
        │  (Active Directory)
        ▼
Chiếm một tài khoản domain → tiến tới Domain Admin
```

| Thứ tự | Chủ đề | Vì sao học ở đây |
| --- | --- | --- |
| 1 | [Leo thang đặc quyền Linux](/linux-privesc/) | Dễ bắt đầu, rèn thói quen liệt kê kỹ trước khi khai thác. |
| 2 | [Pivoting](/pivoting/) | Mục tiêu giá trị thường không lộ ra ngoài; phải biết đi xuyên mạng. |
| 3 | [Active Directory](/active-directory/) | Chiếm phần lớn mạng doanh nghiệp; giá trị cao nhất. |

## Bạn cần chuẩn bị gì

- **Kiến thức nền:** dùng được dòng lệnh Linux, hiểu cơ bản về địa chỉ IP, cổng và TCP. Không cần biết lập trình.
- **Máy:** bất kỳ máy nào chạy được Docker. Phần [Lab](/lab/) hướng dẫn dựng môi trường thực hành ngay trên máy bạn.
- **Tài khoản nền tảng ngoài (khuyến khích):** HackTheBox và/hoặc TryHackMe để áp dụng sau mỗi chủ đề. Xem [Luyện tập ngoài](/luyen-tap/).

## Cách học hiệu quả

::: tip Gợi ý
- Đừng copy-paste lệnh mù. Mỗi lệnh, hãy đọc phần giải thích tham số rồi tự gõ lại.
- Làm lab tự dựng **trước**, khi đã quen thì ra HackTheBox để gặp môi trường không có gợi ý.
- Ghi lại mỗi buổi: lệnh nào chạy, kết quả ra sao, chỗ nào kẹt. Thói quen ghi chép này chính là kỹ năng viết báo cáo pentest sau này.
- Học luôn phần phòng thủ. Nó không phải phần phụ — nó giúp bạn hiểu vì sao kỹ thuật tồn tại và khi nào nó hết tác dụng.
:::

::: warning Ranh giới pháp lý
Chỉ thực hành trên: lab của chính bạn, máy ảo bạn tự dựng, hoặc hệ thống có **ủy quyền kiểm thử bằng văn bản**. Các nền tảng như HackTheBox cung cấp sẵn mục tiêu hợp pháp để bạn luyện. Quét hay tấn công hệ thống ngoài phạm vi được phép là vi phạm pháp luật.
:::

Sẵn sàng rồi thì bắt đầu với [bài đầu tiên: Leo thang đặc quyền Linux](/linux-privesc/), hoặc xem toàn bộ [lộ trình](/lo-trinh).
