# Mậu Binh Online — 4 người

Website chơi Mậu Binh 13 lá, điểm ảo, không tiền thật. Node.js thuần, không cần cài thư viện.

## Chạy trên Mac/Windows/Linux

1. Cài Node.js 18 trở lên tại https://nodejs.org/ nếu máy chưa có.
2. Giải nén ZIP. Mở Terminal/PowerShell trong thư mục chứa `server.js`.
3. Chạy `npm start` (hoặc `node server.js`). Giữ cửa sổ này mở.
4. Trên máy chủ, mở http://localhost:3000.

## Chơi 4 thiết bị cùng Wi-Fi

Tìm địa chỉ IPv4 nội bộ của máy chủ (Mac: System Settings > Wi-Fi > Details > TCP/IP; Windows: `ipconfig`). Trên các điện thoại/máy tính khác, mở `http://<IP-máy-chủ>:3000`, ví dụ `http://192.168.1.20:3000`. Cho phép Node.js qua firewall nếu hệ điều hành hỏi. Không dùng localhost trên thiết bị của bạn bè.

Một người tạo phòng, ba người còn lại nhập mã phòng hoặc mở link mời. Chủ phòng bấm Chia bài khi đủ bốn người. Chạm chọn lá, bấm Xếp vào từng chi, rồi Chốt bài. Khi cả bốn chốt, hệ thống lật bài và cộng điểm. Chủ phòng có thể bắt đầu ván tiếp.

## Chơi từ xa qua Internet

Triển khai thư mục này lên một dịch vụ hosting hỗ trợ Node.js (ví dụ Render hoặc Railway), dùng lệnh khởi động `npm start`, cổng do biến môi trường `PORT` cung cấp. Dùng một instance duy nhất vì phòng lưu trong RAM. Gửi URL HTTPS do hosting cấp cho cả nhóm. Website này chưa được triển khai lên Internet; không có URL công khai sẵn. Hosting có thể mất phí hoặc tự ngủ tùy gói.

## Luật mặc định

Chi đầu 3 lá, chi giữa 5 lá, chi cuối 5 lá; chi cuối ≥ chi giữa ≥ chi đầu. Chi 3 lá chỉ xét mậu thầu, đôi, sám. Thắng chi +1, thua −1, hòa 0. Thắng cả ba chi trước một đối thủ +6. Binh lủng −6 trước mỗi người hợp lệ; hai người lủng hòa. Không xét chất khi hòa. Chưa có binh tới trắng, thưởng hàng đặc biệt hoặc luật vùng miền. Binh tự động tìm cách xếp hợp lệ theo heuristic, không cam kết tối ưu điểm trước đối thủ.

## Lưu ý

- Không tiền thật, không thanh toán, không tài khoản.
- Phòng lưu RAM và hết hạn sau 12 giờ không hoạt động; mất khi server khởi động lại. Token phiên chơi lưu trên trình duyệt; cùng một trình duyệt dùng một phiên. Dùng 4 thiết bị hoặc 4 hồ sơ trình duyệt khác nhau.
- Không có bot, chat, hẹn giờ, thay người giữa ván hoặc xử lý tự động khi người chơi bỏ cuộc. Tải lại trang giữ phiên nếu token còn; bài chưa chốt cần xếp lại.
- Đây là bản MVP; chưa tối ưu chống abuse, giới hạn tốc độ hoặc mở rộng nhiều server.

## Kiểm thử

`npm test` kiểm tra xếp hạng, chia bài, bảo mật bài đối thủ, giới hạn phòng, chốt bài, điểm và ván tiếp theo.
