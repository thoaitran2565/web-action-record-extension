# Web Action Recorder

Tiện ích mở rộng trình duyệt (**Chrome Extension — Manifest V3**) giúp ghi lại các thao tác tương tác trên trang web và tự động phát lại theo chế độ **1 lần** hoặc **vòng lặp** (số lần cố định hoặc lặp vô hạn đến khi dừng).

Dự án được viết hoàn toàn bằng **Vanilla JavaScript (ES6+), HTML5 và CSS3** (zero-build), có thể nạp trực tiếp vào trình duyệt mà không cần cài đặt Node.js hay công cụ đóng gói.

---

## Tính năng chính

- **Mở trên Thanh bên (Side Panel)**: Nhấp vào biểu tượng tiện ích để mở giao diện điều khiển cố định ở thanh bên của trình duyệt, không bị tự đóng khi thao tác trên trang web.
- **Ghi nhận thao tác chính xác**:
  - Hỗ trợ `click`, nhập liệu (`input`), chọn danh sách (`select`), checkbox/radio (`change`), phím đặc biệt (`Enter`, `Tab`, `Escape`) và cuộn trang (`scroll`).
  - Tự động chốt (flush) dữ liệu đang nhập trước khi nhấn nút, nhấn phím hoặc chuyển trang — không bị mất chữ khi thao tác nhanh.
  - Tự động nhận diện phần tử tương tác cha (`button`, `a`, `label`, `[role="button"]`, ...) khi bạn nhấp vào biểu tượng hoặc chữ lồng bên trong nút.
  - Giữ trạng thái ghi/phát lại liền mạch xuyên suốt khi chuyển trang hoặc tải lại trang nhờ đồng bộ qua Background Service Worker và `chrome.storage.session`.
- **Thanh trạng thái nổi trên trang (Floating HUD)**:
  - Hiển thị trực tiếp số bước đã ghi hoặc tiến độ phát lại (`Vòng X/N`, `Vòng X · ∞`, `Bước Y/Z`).
  - Nút **Dừng** ngay trên trang web: tự động chốt và **lưu kịch bản** khi đang ghi, hoặc **dừng ngay lập tức** khi đang phát lại.
- **Phát lại linh hoạt**:
  - **1 lần**: Chạy tuần tự từ đầu đến cuối kịch bản rồi tự dừng.
  - **Lặp N lần**: Cấu hình số lần lặp (`>= 1`) và thời gian nghỉ giữa các vòng (`ms`).
  - **Lặp vô hạn**: Chạy liên tục cho đến khi người dùng nhấn **Dừng** hoặc đóng tab.
- **Quản lý & tinh chỉnh kịch bản**:
  - Lưu nhiều kịch bản cục bộ trên trình duyệt (`chrome.storage.local`).
  - Xem danh sách bước, đổi tên kịch bản, chỉnh sửa độ trễ (`delayMs`) từng bước, xóa bước thừa hoặc xóa kịch bản.

---

## Yêu cầu hệ thống

- Trình duyệt nhân Chromium hỗ trợ **Manifest V3** và **Side Panel API**:
  - Google Chrome 114 trở lên
  - Microsoft Edge, Brave hoặc các trình duyệt Chromium tương đương

---

## Cài đặt (Load unpacked)

1. Tải mã nguồn về máy (hoặc clone kho lưu trữ Git):
   ```bash
   git clone <repository-url>
   cd record-reaction-extension
   ```
2. Mở trình duyệt và truy cập `chrome://extensions` (hoặc `edge://extensions`).
3. Bật **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên bên phải.
4. Nhấn **Load unpacked** (Tải tiện ích đã giải nén) và chọn thư mục gốc `record-reaction-extension`.
5. Ghim biểu tượng **Web Action Recorder** lên thanh công cụ để sử dụng nhanh.

---

## Hướng dẫn sử dụng

### 1. Ghi thao tác
1. Mở trang web cần tự động hóa (`http://` hoặc `https://`).
2. Nhấn biểu tượng **Web Action Recorder** trên thanh công cụ để mở **Thanh bên (Side Panel)**.
3. Nhấn **● Bắt đầu ghi**, sau đó thao tác bình thường trên trang web (nhập chữ, chọn dropdown, nhấn nút, cuộn trang...).
4. Khi hoàn tất, nhấn **Dừng**:
   - **Nhấn Dừng trên Thanh bên**: Dừng ghi và cho phép đặt tên rồi nhấn **Lưu**.
   - **Nhấn Dừng trên thanh nổi ngay dưới trang web**: Tự động chốt các thao tác đang chờ, lưu kịch bản với tên mặc định theo thời gian và cập nhật ngay lên danh sách ở Thanh bên.

### 2. Phát lại (1 lần hoặc Vòng lặp)
1. Chọn kịch bản muốn chạy trong mục **Chọn kịch bản**.
2. Chọn chế độ phát:
   - **1 lần**: Thực hiện 1 lượt duy nhất.
   - **Lặp N lần**: Nhập **Số lần lặp** (`>= 1`) và **Nghỉ giữa vòng (ms)**.
   - **Lặp vô hạn**: Nhập **Nghỉ giữa vòng (ms)** và chạy liên tục đến khi bạn nhấn **Dừng**.
3. Nhấn **▶ Phát lại**. Bạn có thể nhấn **■ Dừng phát** (trên Thanh bên hoặc trên thanh nổi dưới trang web) bất kỳ lúc nào để hủy ngay lập tức.

### 3. Quản lý & Chỉnh sửa kịch bản
- Trong mục **Kịch bản đã lưu**, nhấn biểu tượng **✎** để mở chi tiết kịch bản:
  - Đổi tên kịch bản.
  - Điều chỉnh thời gian chờ (`ms`) trước mỗi bước.
  - Nhấn **✕** để xóa bước không cần thiết, sau đó nhấn **Lưu thay đổi**.
- Nhấn biểu tượng **🗑** để xóa kịch bản khỏi bộ nhớ cục bộ.

---

## Cấu trúc dự án

```text
record-reaction-extension/
├── manifest.json              # Cấu hình Chrome Extension Manifest V3 & Side Panel
├── icons/                     # Biểu tượng tiện ích (16x16, 48x48, 128x128 PNG)
├── shared/
│   ├── constants.js           # Định nghĩa message types, action types, cấu hình mặc định
│   └── storage.js             # Tiện ích đọc/ghi chrome.storage.local và chrome.storage.session
├── background/
│   └── service-worker.js      # State machine trung tâm, điều phối vòng lặp, lưu kịch bản & Side Panel
├── content/
│   ├── selector.js            # Tạo & phân giải ElementLocator đa tầng (id, testId, aria, CSS, XPath)
│   ├── hud.js                 # Thanh trạng thái nổi Shadow DOM & nút Dừng nhanh trên trang
│   ├── recorder.js            # Ghi nhận thao tác DOM, flush input đồng bộ & nhận diện phần tử cha
│   ├── replayer.js            # Mô phỏng sự kiện DOM tương thích SPA (React/Vue/Angular) & HTML thuần
│   └── index.js               # Điểm vào content script, đồng bộ trạng thái khi tải/chuyển trang
├── popup/
│   ├── popup.html             # Giao diện dùng chung cho Side Panel và Popup
│   ├── popup.css              # Kiểu dáng responsive cho Thanh bên và Popup
│   └── popup.js               # Điều khiển giao diện & đồng bộ thời gian thực qua storage.onChanged
└── test-page/
    └── index.html             # Trang HTML mẫu để kiểm thử nhập liệu, select, nút có icon và cuộn trang
```

---

## Kiểm thử nhanh

Bạn có thể kiểm thử toàn bộ luồng ghi và phát lại bằng trang mẫu có sẵn trong `test-page/index.html` (phục vụ qua HTTP local server, ví dụ `python -m http.server` hoặc Live Server):

1. Mở `http://localhost:<port>/test-page/index.html`.
2. Bật ghi, nhập tên, chọn vai trò, nhấn **Nút có Icon** (chứa SVG + `<span>` lồng nhau), cuộn xuống cuối trang.
3. Nhấn **Dừng** ngay trên thanh nổi dưới trang để kiểm tra tính năng tự động lưu.
4. Đặt lại biểu mẫu và chạy lại kịch bản ở chế độ **1 lần** hoặc **Lặp N lần** để kiểm chứng kết quả.

---

## Lưu ý & Giới hạn

- Chỉ hoạt động trên các trang web thông thường (`http://` và `https://`). Các trang nội bộ của trình duyệt (`chrome://`, `edge://`, `about:`) hoặc Chrome Web Store bị trình duyệt chặn can thiệp và sẽ hiển thị thông báo không hỗ trợ.
- Dữ liệu kịch bản được lưu cục bộ trên trình duyệt (`chrome.storage.local`), chưa hỗ trợ đồng bộ đám mây giữa nhiều thiết bị.
- Các thao tác phức tạp như kéo-thả nâng cao, vẽ trên `<canvas>` hoặc vượt CAPTCHA nằm ngoài phạm vi của phiên bản hiện tại.
