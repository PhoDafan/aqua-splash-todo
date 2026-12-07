# Aqua Todo

**[Xem bản demo trực tuyến](https://phodafan.github.io/aqua-splash-todo/)**

Aqua Todo là ứng dụng quản lý công việc cá nhân chạy trực tiếp trên trình duyệt, được thiết kế theo phong cách Aqua Splash với giao diện gọn gàng, màu sắc dịu mắt và hỗ trợ cả máy tính lẫn điện thoại. Ứng dụng giúp bạn ghi lại việc cần làm, đặt hạn hoàn thành và theo dõi tiến độ mà không cần tạo tài khoản hay kết nối máy chủ.

![Ảnh chụp giao diện Aqua Todo](assets/aqua-todo-preview.png)

## Chức năng

- **Tạo công việc:** nhập tên công việc (bắt buộc), mô tả ngắn (không bắt buộc) và ngày, giờ hạn hoàn thành (không bắt buộc).
- **Quản lý công việc:** chỉnh sửa tên, mô tả và deadline; xóa công việc; đánh dấu hoàn thành hoặc mở lại công việc.
- **Theo dõi deadline:** hiển thị ngày giờ đến hạn; công việc chưa hoàn thành sau thời điểm này được đánh dấu **Đã quá hạn**.
- **Lọc danh sách:** xem tất cả công việc, chỉ công việc đang làm hoặc chỉ công việc đã hoàn thành; số lượng ở mỗi nhóm được cập nhật tự động.
- **Theo dõi tiến độ:** vòng tiến độ hiển thị tỷ lệ hoàn thành cùng số công việc đã xong trên tổng số công việc.
- **Lưu dữ liệu trên trình duyệt:** danh sách công việc và tùy chọn giao diện được lưu bằng `localStorage`, sẵn sàng khi mở lại ứng dụng trên cùng trình duyệt và thiết bị.
- **Tùy chỉnh giao diện:** chuyển đổi giữa chế độ sáng và tối; bố cục tự điều chỉnh theo kích thước màn hình.
- **Trải nghiệm tương tác:** có thông báo sau thao tác và hiệu ứng chuyển động nhẹ; tôn trọng cài đặt giảm chuyển động của hệ điều hành.

## Công nghệ và công cụ

- **HTML5:** cấu trúc trang và các biểu mẫu nhập công việc.
- **CSS3:** giao diện Aqua Splash, bố cục responsive, chế độ sáng/tối và animation.
- **JavaScript thuần (Vanilla JavaScript):** xử lý tạo, sửa, xóa, lọc và hoàn thành công việc.
- **Web APIs:** `localStorage` để lưu dữ liệu, `Intl.DateTimeFormat` để định dạng ngày giờ và `crypto.randomUUID()` để tạo mã công việc (có phương án dự phòng).
- **Google Fonts:** sử dụng DM Sans và Manrope cho kiểu chữ.
- **Framework:** không sử dụng framework hay thư viện JavaScript như React, Vue hoặc Angular; không cần bước build.
- **Công cụ chạy tùy chọn:** `npx serve` để mở ứng dụng qua web server tĩnh. Đây không phải dependency của ứng dụng.

## Cấu trúc dự án

| Tệp | Vai trò |
| --- | --- |
| `index.html` | Khung trang, biểu mẫu và các khu vực hiển thị |
| `styles.css` | Giao diện, responsive và hiệu ứng |
| `app.js` | Tương tác, xử lý công việc và lưu dữ liệu |

## Chạy ứng dụng

Không cần cài đặt framework hay thư viện. Mở `index.html` bằng trình duyệt để sử dụng.

Hoặc nếu đã cài Node.js/npm, chạy server tĩnh trong thư mục dự án:

```bash
npx serve .
```

Mở địa chỉ mà terminal hiển thị. Dữ liệu được lưu cục bộ trên trình duyệt đang dùng; xóa dữ liệu trang web của trình duyệt có thể làm mất danh sách đã lưu.
