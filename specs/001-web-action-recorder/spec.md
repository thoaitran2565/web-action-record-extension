# Feature Specification: Tiện ích Ghi và Phát lại Hành động trên Web (Web Action Recorder)

**Feature Branch**: `001-web-action-recorder`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Xây dựng extension ghi lại hành động đã thao tác trên web và thực hiện lại, có thể thực hiện lại 1 lần hoặc vòng lặp"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ghi lại và phát lại chuỗi hành động 1 lần (Priority: P1)

Người dùng muốn ghi lại các thao tác mình thực hiện trên một trang web (như nhấp chuột, nhập chữ, chọn giá trị, cuộn trang, chuyển trang) và phát lại toàn bộ chuỗi thao tác đó đúng 1 lần để tự động hóa công việc lặp đi lặp lại.

**Why this priority**: Đây là giá trị cốt lõi (MVP) của tiện ích mở rộng. Nếu chưa ghi nhận và phát lại được 1 lần chính xác thì các tính năng lặp hay quản lý nâng cao đều chưa có ý nghĩa.

**Independent Test**: Có thể kiểm thử độc lập bằng cách mở một trang web có biểu mẫu hoặc nút bấm, bật chế độ ghi, thực hiện 3–5 thao tác (nhập tên, chọn tùy chọn, nhấn nút), dừng ghi, đặt lại trạng thái trang và nhấn phát lại 1 lần để xác nhận toàn bộ thao tác được thực hiện đúng như lúc ghi.

**Acceptance Scenarios**:

1. **Given** người dùng đang mở một trang web và tiện ích ở trạng thái sẵn sàng, **When** người dùng nhấn "Bắt đầu ghi" và thực hiện các thao tác (nhấp chuột, nhập văn bản, chọn mục, cuộn trang), rồi nhấn "Dừng ghi", **Then** tiện ích ghi nhận đầy đủ các bước thao tác theo đúng thứ tự kèm thông tin nhận diện mục tiêu và thời gian chờ giữa các bước.
2. **Given** người dùng đã có một kịch bản vừa ghi (hoặc đã lưu), **When** người dùng chọn chế độ phát lại "1 lần" và nhấn "Phát", **Then** tiện ích tự động thực hiện tuần tự từng bước trên trang web đang hoạt động và tự động dừng sau khi hoàn tất bước cuối cùng.
3. **Given** người dùng đang trong quá trình ghi hoặc phát lại, **When** người dùng nhấn nút "Dừng", **Then** quá trình ghi hoặc phát lại dừng ngay lập tức và trạng thái giao diện trở về sẵn sàng.

---

### User Story 2 - Phát lại theo vòng lặp (Priority: P2)

Người dùng muốn chạy lại chuỗi hành động đã ghi nhiều lần liên tiếp (theo số lần định sẵn hoặc lặp liên tục cho đến khi tự dừng) để phục vụ các tác vụ cần lặp lại như kiểm thử, thu thập hoặc nhập liệu hàng loạt.

**Why this priority**: Yêu cầu trực tiếp từ người dùng ("có thể thực hiện lại 1 lần hoặc vòng lặp"), giúp mở rộng từ tự động hóa đơn lẻ sang tự động hóa hàng loạt.

**Independent Test**: Có thể kiểm thử độc lập bằng cách chọn một kịch bản đã ghi, cấu hình lặp 3 lần với khoảng nghỉ 1 giây giữa các vòng, nhấn "Phát" và xác nhận kịch bản chạy đủ 3 vòng rồi dừng, đồng thời kiểm thử nút "Dừng" giữa vòng thứ 2 để xác nhận dừng ngay lập tức.

**Acceptance Scenarios**:

1. **Given** người dùng đã chọn một kịch bản, **When** người dùng chọn chế độ "Vòng lặp", nhập số lần lặp cụ thể (ví dụ: 5 lần) và thời gian nghỉ giữa các vòng, rồi nhấn "Phát", **Then** tiện ích thực hiện đầy đủ kịch bản đúng 5 lần liên tiếp với khoảng nghỉ đã cấu hình và tự dừng sau vòng cuối cùng.
2. **Given** người dùng chọn chế độ "Lặp vô hạn" (lặp cho đến khi dừng), **When** người dùng nhấn "Phát", **Then** tiện ích tiếp tục lặp lại kịch bản hết vòng này đến vòng khác cho đến khi người dùng chủ động nhấn "Dừng" hoặc đóng tab đang chạy.
3. **Given** kịch bản đang chạy ở chế độ vòng lặp, **When** người dùng xem giao diện tiện ích, **Then** người dùng thấy rõ trạng thái đang chạy, số vòng lặp hiện tại (ví dụ: "Vòng 2/5" hoặc "Vòng 4") và bước đang thực thi.

---

### User Story 3 - Quản lý và tinh chỉnh kịch bản đã ghi (Priority: P3)

Người dùng muốn lưu trữ nhiều kịch bản khác nhau, đặt tên gợi nhớ, xem danh sách các bước bên trong, xóa bớt bước thừa hoặc điều chỉnh thời gian chờ để kịch bản chạy ổn định hơn khi dùng lại về sau.

**Why this priority**: Giúp người dùng tái sử dụng công việc đã ghi qua nhiều phiên làm việc thay vì phải ghi lại từ đầu mỗi lần sử dụng.

**Independent Test**: Có thể kiểm thử độc lập bằng cách ghi 2 kịch bản, đổi tên cho chúng, đóng và mở lại trình duyệt để xác nhận dữ liệu vẫn còn, xóa 1 bước trong danh sách bước và phát lại để thấy bước đó không còn được thực hiện.

**Acceptance Scenarios**:

1. **Given** người dùng vừa dừng ghi một chuỗi hành động, **When** người dùng đặt tên và lưu kịch bản, **Then** kịch bản xuất hiện trong danh sách đã lưu và được giữ lại ngay cả khi đóng/mở lại trình duyệt.
2. **Given** người dùng mở chi tiết một kịch bản đã lưu, **When** người dùng xóa một bước bất kỳ hoặc chỉnh sửa thời gian chờ của bước đó, **Then** thay đổi được lưu lại và áp dụng cho các lần phát lại tiếp theo.
3. **Given** người dùng có các kịch bản không còn dùng nữa, **When** người dùng nhấn xóa kịch bản và xác nhận, **Then** kịch bản bị xóa khỏi danh sách lưu trữ.

---

### Edge Cases

- **Không tìm thấy thành phần trên trang khi phát lại**: Khi trang web thay đổi cấu trúc hoặc tải chậm khiến thành phần cần thao tác chưa xuất hiện, hệ thống chờ trong một khoảng thời gian hợp lý trước khi báo lỗi rõ ràng (tên bước bị lỗi) và dừng quá trình phát lại (hoặc cho phép người dùng biết bước nào thất bại) thay vì treo vô hạn.
- **Trang web chuyển hướng hoặc tải lại giữa các bước**: Khi một thao tác nhấp chuột dẫn đến chuyển sang trang mới, quá trình ghi vẫn tiếp tục ghi nhận thao tác trên trang kế tiếp và quá trình phát lại chờ trang mới tải xong trước khi thực hiện bước tiếp theo.
- **Người dùng đóng hoặc chuyển tab trong lúc ghi/phát**: Nếu tab đang phát lại bị đóng, hệ thống tự động dừng phát lại an toàn và cập nhật trạng thái về sẵn sàng.
- **Thao tác nhạy cảm hoặc trang hệ thống trình duyệt**: Trên các trang nội bộ của trình duyệt không cho phép can thiệp, tiện ích thông báo rõ cho người dùng rằng trang hiện tại không hỗ trợ ghi/phát lại.
- **Số lần lặp không hợp lệ**: Nếu người dùng nhập số lần lặp nhỏ hơn 1 hoặc không phải số nguyên dương ở chế độ lặp hữu hạn, hệ thống ngăn không cho chạy và hiển thị nhắc nhở nhập giá trị hợp lệ.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cho phép người dùng bật, tạm dừng (nếu cần) hoặc dừng quá trình ghi nhận thao tác trên tab trình duyệt đang mở.
- **FR-002**: Trong khi ghi, hệ thống MUST ghi lại tối thiểu các loại thao tác phổ biến trên web: nhấp chuột (click), nhập/thay đổi văn bản (input/change), chọn tùy chọn trong danh sách (select), nhấn phím đặc biệt (như Enter), cuộn trang (scroll) và điều hướng URL.
- **FR-003**: Hệ thống MUST lưu giữ thứ tự thực hiện và khoảng thời gian chờ giữa các thao tác để đảm bảo nhịp độ phát lại tự nhiên hoặc có thể điều chỉnh.
- **FR-004**: Hệ thống MUST hỗ trợ phát lại kịch bản theo chế độ **1 lần** (chạy từ đầu đến cuối kịch bản rồi tự dừng).
- **FR-005**: Hệ thống MUST hỗ trợ phát lại kịch bản theo chế độ **vòng lặp**, bao gồm:
  - Lặp theo số lần xác định (N lần, với N >= 1).
  - Lặp liên tục (vô hạn) cho đến khi người dùng nhấn dừng.
  - Cấu hình khoảng thời gian nghỉ giữa các vòng lặp.
- **FR-006**: Hệ thống MUST hiển thị trực quan trạng thái hoạt động hiện tại (Đang chờ, Đang ghi, Đang phát lại, Đã dừng, Lỗi) cùng tiến độ bước và số vòng lặp đang chạy.
- **FR-007**: Người dùng MUST có thể dừng quá trình phát lại (cả chế độ 1 lần và vòng lặp) ngay lập tức tại bất kỳ thời điểm nào.
- **FR-008**: Hệ thống MUST lưu trữ các kịch bản đã ghi cục bộ trên trình duyệt để người dùng xem lại, đổi tên, chỉnh sửa cơ bản (xóa bước, sửa thời gian chờ) hoặc xóa kịch bản.
- **FR-009**: Khi phát lại gặp lỗi (ví dụ: hết thời gian chờ mà không tìm thấy phần tử mục tiêu), hệ thống MUST thông báo rõ bước nào gặp sự cố và dừng an toàn.

### Key Entities *(include if feature involves data)*

- **Kịch bản (Action Flow / Macro)**: Tập hợp có thứ tự các hành động đã ghi, bao gồm tên kịch bản, ngày tạo/cập nhật, URL bắt đầu và danh sách các bước thao tác.
- **Bước thao tác (Recorded Action)**: Một hành động đơn lẻ trong kịch bản, gồm loại hành động (click, nhập liệu, cuộn, điều hướng...), thông tin nhận diện thành phần trên trang, dữ liệu đi kèm (nếu có, như nội dung văn bản hoặc vị trí cuộn) và thời gian chờ trước khi thực hiện.
- **Cấu hình phát lại (Replay Configuration)**: Thiết lập cho một lần chạy, gồm chế độ chạy (1 lần, lặp N lần, hoặc lặp vô hạn), số lần lặp mục tiêu, thời gian nghỉ giữa các vòng và tốc độ/độ trễ phát lại.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng mới có thể ghi lại một quy trình 5 bước trên trang web và phát lại thành công trong vòng dưới 2 phút mà không cần hướng dẫn kỹ thuật.
- **SC-002**: Tỷ lệ phát lại thành công đạt tối thiểu 95% đối với các thao tác chuẩn (nhấp nút, điền biểu mẫu, chọn mục, chuyển trang) trên các trang web có cấu trúc ổn định.
- **SC-003**: Thời gian phản hồi khi người dùng nhấn nút "Bắt đầu ghi" hoặc "Dừng" diễn ra gần như tức thì (dưới 0,5 giây).
- **SC-004**: Chế độ phát lại vòng lặp thực hiện chính xác 100% số vòng đã cấu hình (khi không có lỗi trang web) và dừng ngay lập tức khi người dùng yêu cầu dừng.

## Assumptions

- Tiện ích hoạt động trên các trình duyệt nhân Chromium phổ biến và lưu trữ dữ liệu cục bộ trên thiết bị của người dùng (không yêu cầu đăng nhập tài khoản hay đồng bộ đám mây ở phiên bản đầu tiên).
- Người dùng sử dụng tiện ích trên các trang web thông thường (HTTP/HTTPS); các trang nội bộ của trình duyệt hoặc trang có cơ chế bảo vệ chống tự động hóa đặc biệt nằm ngoài phạm vi đảm bảo.
- Các thao tác phức tạp như kéo-thả nâng cao, vẽ trên canvas hoặc vượt mã xác thực người dùng (CAPTCHA) nằm ngoài phạm vi của phiên bản đầu tiên.
