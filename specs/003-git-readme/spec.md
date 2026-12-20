# Feature Specification: Tài liệu README cho Kho lưu trữ Git của Dự án

**Feature Branch**: `003-git-readme`

**Created**: 2026-12-20

**Status**: Draft

**Input**: User description: "Tạo file Readme cho git của dự án"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Người dùng mới hiểu và cài đặt nhanh tiện ích từ trang chủ Git (Priority: P1)

Khi một người dùng hoặc lập trình viên truy cập kho lưu trữ Git của dự án lần đầu, họ cần đọc ngay được phần giới thiệu tổng quan về tiện ích **Web Action Recorder**, các tính năng chính (ghi thao tác, phát lại 1 lần hoặc vòng lặp, mở ở thanh bên, quản lý kịch bản) và hướng dẫn cài đặt nhanh vào trình duyệt để sử dụng được ngay.

**Why this priority**: Đây là mục đích cốt lõi của file README — giúp người mới hiểu dự án làm gì và cài đặt chạy thử thành công trong vài phút mà không cần đọc mã nguồn.

**Independent Test**: Có thể kiểm thử độc lập bằng cách đưa file README cho một người dùng mới làm theo hướng dẫn cài đặt và sử dụng cơ bản; người đó có thể nạp tiện ích vào trình duyệt và ghi/phát lại một kịch bản thành công mà không cần hỏi thêm.

**Acceptance Scenarios**:

1. **Given** người dùng mở trang chủ kho lưu trữ Git, **When** người dùng xem file README, **Then** họ thấy rõ tên dự án, mô tả ngắn gọn mục đích và danh sách đầy đủ các tính năng hiện có.
2. **Given** người dùng muốn cài đặt tiện ích để sử dụng hoặc thử nghiệm, **When** người dùng làm theo mục "Cài đặt" trong README, **Then** họ thực hiện được từng bước rõ ràng (tải mã nguồn, nạp tiện ích ở chế độ nhà phát triển trên trình duyệt nhân Chromium) và mở được tiện ích ở thanh bên.

---

### User Story 2 - Người dùng nắm rõ cách sử dụng các chế độ ghi, phát lại và quản lý kịch bản (Priority: P2)

Người dùng cần hướng dẫn sử dụng chi tiết theo từng tác vụ thực tế: cách bắt đầu/dừng ghi (cả trên thanh bên lẫn nút dừng nổi trên trang web), cách chạy phát lại **1 lần**, **lặp N lần** hoặc **lặp vô hạn**, và cách đổi tên, chỉnh sửa độ trễ hay xóa bước trong kịch bản.

**Why this priority**: Giúp người dùng khai thác hết các tính năng của tiện ích và tránh nhầm lẫn (như các trang hệ thống không hỗ trợ hay cách dừng vòng lặp tức thì).

**Independent Test**: Đọc phần hướng dẫn sử dụng trong README và thực hiện theo từng kịch bản: ghi 1 luồng, dừng bằng nút nổi trên trang, chạy lại chế độ vòng lặp và chỉnh sửa bước trong thanh bên.

**Acceptance Scenarios**:

1. **Given** người dùng đã cài đặt tiện ích, **When** người dùng đọc mục "Hướng dẫn sử dụng" trong README, **Then** họ biết cách ghi thao tác, dừng để tự động lưu, cấu hình chế độ phát lại (1 lần / lặp N lần / lặp vô hạn) và chỉnh sửa kịch bản.
2. **Given** người dùng gặp giới hạn trên trang nội bộ trình duyệt hoặc trang có bảo vệ đặc biệt, **When** người dùng xem mục "Lưu ý / Giới hạn", **Then** họ hiểu rõ phạm vi hỗ trợ của tiện ích.

---

### User Story 3 - Nhà phát triển hiểu cấu trúc dự án và cách kiểm thử (Priority: P3)

Nhà phát triển tham gia đóng góp hoặc tùy biến mã nguồn cần nắm được cấu trúc thư mục tổng quan, vai trò từng nhóm thành phần và cách sử dụng trang kiểm thử cục bộ đi kèm.

**Why this priority**: Giúp bảo trì và mở rộng dự án thuận lợi hơn trong tương lai.

**Independent Test**: Nhà phát triển đọc mục "Cấu trúc dự án" và "Kiểm thử", định vị đúng các thành phần chính và mở được trang kiểm thử mẫu.

**Acceptance Scenarios**:

1. **Given** nhà phát triển muốn chỉnh sửa hoặc kiểm thử dự án, **When** họ đọc mục cấu trúc và kiểm thử trong README, **Then** họ xác định được đúng thư mục chứa giao diện, xử lý nền, nội dung trang web và trang kiểm thử mẫu.

---

### Edge Cases

- **Trình duyệt không hỗ trợ thanh bên (Side Panel)**: Tài liệu cần nêu rõ yêu cầu phiên bản trình duyệt nhân Chromium hiện đại để sử dụng đầy đủ tính năng thanh bên.
- **Định dạng hiển thị trên Git**: Tài liệu phải hiển thị chuẩn xác trên giao diện web của các nền tảng Git phổ biến (GitHub, GitLab, Gitea) với tiêu đề, danh sách, bảng hoặc khối trích dẫn rõ ràng, không có liên kết hỏng.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tài liệu README MUST được đặt ở thư mục gốc của dự án (`README.md`) để tự động hiển thị trên trang chủ kho lưu trữ Git.
- **FR-002**: README MUST trình bày rõ tên dự án, mô tả tổng quan và đầy đủ các tính năng đã triển khai (ghi thao tác web, phát lại 1 lần, phát lại vòng lặp N lần hoặc vô hạn, thanh bên Side Panel, nút dừng nổi trên trang tự động lưu, quản lý và chỉnh sửa kịch bản).
- **FR-003**: README MUST cung cấp hướng dẫn cài đặt từng bước dễ hiểu cho trình duyệt nhân Chromium (chế độ nhà phát triển / tải tiện ích đã giải nén).
- **FR-004**: README MUST cung cấp hướng dẫn sử dụng chi tiết cho 3 luồng chính: Ghi thao tác, Phát lại (1 lần & vòng lặp) và Quản lý/Chỉnh sửa kịch bản.
- **FR-005**: README MUST mô tả cấu trúc thư mục tổng quan của dự án và cách kiểm thử nhanh với trang mẫu có sẵn.
- **FR-006**: README MUST nêu rõ các yêu cầu trình duyệt và giới hạn phạm vi hoạt động (trang HTTP/HTTPS thông thường, không hỗ trợ trang nội bộ trình duyệt hoặc vượt cơ chế chống tự động hóa).
- **FR-007**: Nội dung README MUST đồng nhất với trạng thái thực tế của dự án (chỉ mô tả những tính năng và đường dẫn thực sự tồn tại).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng mới có thể hoàn tất việc cài đặt tiện ích vào trình duyệt chỉ bằng hướng dẫn trong `README.md` trong vòng dưới 3 phút.
- **SC-002**: 100% đường dẫn tệp và thư mục được nhắc tới trong `README.md` khớp chính xác với cấu trúc thực tế của kho lưu trữ.
- **SC-003**: Toàn bộ các tính năng cốt lõi (ghi, dừng trên trang, phát 1 lần, phát vòng lặp, thanh bên, sửa kịch bản) đều được mô tả đầy đủ trong tài liệu.

## Assumptions

- Ngôn ngữ chính của README là tiếng Việt (đồng nhất với giao diện tiện ích và tài liệu đặc tả hiện tại của dự án).
- Dự án được lưu trữ trên nền tảng Git hỗ trợ chuẩn GitHub Flavored Markdown (GFM).
