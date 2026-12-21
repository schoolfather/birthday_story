=== HƯỚNG DẪN THÊM ẢNH KỶ NIỆM, NHẠC & GHI ÂM ===

1. Cách nhanh nhất (ngay trên trình duyệt):
   - Mở trang http://localhost:8081
   - Bấm biểu tượng bút chì ✏️ ở góc trên bên phải
   - Chuyển sang tab "Ảnh Polaroid" để tải ảnh từ máy tính, sửa ngày chụp & dòng ghi chú mặt sau
   - Ở tab "Chung", bạn có thể đổi ngày kỷ niệm ("Đã bên nhau X ngày"), tên người nhận và chọn file ghi âm giọng nói (.mp3 / .m4a / .wav)

2. Cách thêm trực tiếp vào thư mục (khuyên dùng khi chia sẻ bản tĩnh):
   - Thả tối đa 6 ảnh vào thư mục này: assets/photos/photo1.jpg ... photo6.jpg
   - Mở file js/config.js và điền đường dẫn tương ứng vào trường `src`, ví dụ:
     src: './assets/photos/photo1.jpg'
   - Nhạc nền MP3 riêng: thay file assets/hbd.mp3 (giữ nguyên tên file)
   - Ghi âm giọng nói: thả file vào assets/voice.mp3 và điền vào `voiceDataUrl: './assets/voice.mp3'` trong js/config.js

Lưu ý: Khi dùng chế độ mặc định (src để trống), 6 khung Polaroid 3D sẽ tự động hiển thị 6 bức tranh minh hoạ màu nước lãng mạn rất đẹp và không gây lỗi 404.
