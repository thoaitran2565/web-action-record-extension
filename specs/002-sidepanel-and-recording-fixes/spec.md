# Feature Specification: Mở trên Thanh bên (Side Panel), Sửa nút Dừng trên trang và Cải thiện Ghi thao tác

**Feature Branch**: `002-sidepanel-and-recording-fixes`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Cho extension có thể mở ở thanh bên thay vì chỉ popup. Nút dừng trên popup mới hoạt động còn dưới web thì hiện tại chưa lưu. Kiểm tra và cải thiện lại việc ghi thao tác vì nó vẫn chưa thực sự hoạt dộng tốt"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sửa nút Dừng trên trang web để lưu kịch bản đang ghi (Priority: P1)

Khi người dùng đang ghi thao tác và nhấn nút "Dừng" trực tiếp trên thanh trạng thái nổi ngay trên trang web (thay vì mở lại bảng điều khiển tiện ích), kịch bản vừa ghi phải được lưu lại đầy đủ vào danh sách kịch bản đã lưu giống hệt như khi nhấn "Dừng ghi" trên bảng điều khiển.

**Why this priority**: Đây là lỗi mất dữ liệu trực tiếp ảnh hưởng đến trải nghiệm cốt lõi: người dùng thường nhấn nút Dừng ngay trên trang web sau khi thao tác xong, và hiện tại toàn bộ thao tác vừa ghi bị mất.

**Independent Test**: Mở một trang web, bật chế độ ghi, thực hiện 2–3 thao tác, sau đó nhấn nút "Dừng" trên thanh nổi ngay trên trang web; mở lại giao diện tiện ích và xác nhận kịch bản vừa ghi đã xuất hiện trong danh sách với đầy đủ số bước.

**Acceptance Scenarios**:

1. **Given** người dùng đang ở trạng thái ghi và đã thực hiện ít nhất 1 thao tác trên trang web, **When** người dùng nhấn nút "Dừng" trên thanh nổi hiển thị trên trang web, **Then** quá trình ghi kết thúc, các thao tác đang chờ được chốt đầy đủ và kịch bản được tự động lưu vào danh sách kịch bản đã lưu.
2. **Given** người dùng đang ở trạng thái phát lại (1 lần hoặc vòng lặp), **When** người dùng nhấn nút "Dừng" trên thanh nổi trên trang web, **Then** quá trình phát lại dừng ngay lập tức và trạng thái tiện ích trở về sẵn sàng.
3. **Given** người dùng nhấn nút "Dừng" trên thanh nổi khi chưa ghi được thao tác nào, **When** quá trình ghi kết thúc, **Then** tiện ích trở về trạng thái sẵn sàng mà không tạo kịch bản rỗng.

---

### User Story 2 - Mở và sử dụng tiện ích ở Thanh bên (Side Panel) của trình duyệt (Priority: P1)

Người dùng muốn có thể mở giao diện điều khiển tiện ích ở thanh bên (Side Panel) cố định cạnh trang web thay vì chỉ dạng cửa sổ bật lên (popup) tự đóng khi nhấp ra ngoài, giúp vừa thao tác trên web vừa theo dõi trực tiếp từng bước được ghi, chỉnh sửa hoặc điều khiển phát lại liên tục.

**Why this priority**: Cửa sổ popup tự đóng mỗi khi người dùng nhấp vào trang web để ghi thao tác hoặc kiểm tra kết quả. Mở ở thanh bên giúp trải nghiệm ghi, theo dõi tiến độ vòng lặp và quản lý kịch bản liền mạch hơn nhiều.

**Independent Test**: Nhấp vào biểu tượng tiện ích (hoặc chọn mở ở thanh bên) để mở giao diện tiện ích tại thanh bên của trình duyệt, thực hiện ghi thao tác trên trang web bên cạnh và xác nhận thanh bên không bị đóng lại và cập nhật số bước theo thời gian thực.

**Acceptance Scenarios**:

1. **Given** người dùng đang duyệt web, **When** người dùng mở tiện ích (bằng cách nhấp biểu tượng tiện ích hoặc tùy chọn mở thanh bên), **Then** giao diện tiện ích hiển thị ở thanh bên của trình duyệt và giữ nguyên trạng thái mở khi người dùng nhấp hoặc nhập liệu trên trang web.
2. **Given** tiện ích đang mở ở thanh bên và người dùng bật "Bắt đầu ghi", **When** người dùng thao tác trên trang web, **Then** thanh bên hiển thị trực tiếp trạng thái đang ghi và số bước tăng lên theo thời gian thực.
3. **Given** người dùng muốn dùng giao diện bật lên nhỏ gọn hoặc chuyển đổi giữa thanh bên và cửa sổ bật lên, **When** người dùng thao tác mở từ menu ngữ cảnh hoặc nút chuyển đổi, **Then** cả hai giao diện đều hoạt động đồng bộ cùng một dữ liệu và trạng thái phiên.

---

### User Story 3 - Cải thiện độ chính xác và độ tin cậy khi ghi thao tác (Priority: P1)

Người dùng muốn mọi thao tác thực tế trên web — kể cả khi gõ nhanh rồi nhấn nút gửi/Enter ngay lập tức, nhấp vào biểu tượng/chữ nằm bên trong nút bấm, thay đổi nội dung ô nhập rồi chuyển trang, hoặc tương tác trên các thành phần động — đều được ghi nhận chính xác, đầy đủ thứ tự và không bị sót bước hay ghi trùng bước.

**Why this priority**: Việc ghi nhận thiếu bước (đặc biệt là thao tác nhập liệu trước khi bấm nút hoặc chuyển trang) hoặc ghi nhầm vào phần tử con không tương tác khiến kịch bản phát lại bị lỗi hoặc sai lệch.

**Independent Test**: Thực hiện chuỗi thao tác nhanh trên một trang web có nút chứa biểu tượng bên trong, ô nhập liệu gõ xong bấm gửi ngay không chờ, chọn danh sách và chuyển trang; phát lại kịch bản vừa ghi và xác nhận mọi thao tác đều tái hiện chính xác 100%.

**Acceptance Scenarios**:

1. **Given** người dùng đang ghi và gõ văn bản vào một ô nhập liệu rồi nhấp ngay vào nút gửi hoặc nhấn phím Enter (không dừng chờ), **When** thao tác gửi hoặc chuyển trang diễn ra, **Then** nội dung văn bản vừa nhập vẫn được ghi nhận đầy đủ theo đúng thứ tự trước bước nhấp nút/nhấn phím.
2. **Given** một nút bấm hoặc liên kết có chứa biểu tượng, hình ảnh hoặc chữ bọc bên trong, **When** người dùng nhấp vào phần tử bên trong đó lúc đang ghi, **Then** hệ thống nhận diện và ghi nhận phần tử tương tác chính (nút bấm/liên kết) thay vì phần tử trang trí bên trong nếu phần tử bên trong không có định danh ổn định.
3. **Given** người dùng nhập liệu liên tục vào một ô hoặc cuộn trang nhiều nhịp nhỏ, **When** người dùng dừng nhập hoặc chuyển sang thao tác khác, **Then** hệ thống gộp hợp lý thành một bước nhập liệu hoàn chỉnh với giá trị cuối cùng thay vì làm mất dữ liệu hoặc tạo hàng chục bước thừa.
4. **Given** người dùng thực hiện nhấp chuột dẫn đến chuyển trang hoặc tải lại trang, **When** trang mới tải xong, **Then** quá trình ghi vẫn tiếp tục ổn định trên trang mới và không bỏ sót thao tác trước khi rời trang.

---

### Edge Cases

- **Chuyển tab khi thanh bên đang mở**: Khi người dùng mở thanh bên trên một tab rồi chuyển sang tab khác, các thao tác điều khiển (Bắt đầu ghi, Phát lại) phải tác động đúng lên tab đang hiển thị hiện tại, hoặc thông báo rõ nếu tab đó là trang hệ thống không được hỗ trợ.
- **Đóng trang đột ngột khi đang nhập liệu lúc ghi**: Nếu người dùng đang gõ dở trong ô nhập và bấm liên kết rời trang ngay lập tức, giá trị đã nhập phải được chốt trước khi trang đóng.
- **Nhấn Dừng trên trang web khi thanh bên đang mở**: Thanh bên phải tự động cập nhật trạng thái về "Sẵn sàng" và hiển thị ngay kịch bản vừa được lưu mà không cần người dùng đóng/mở lại thanh bên.
- **Thao tác trên phần tử không có thuộc tính định danh rõ ràng**: Khi người dùng nhấp vào phần tử không có mã định danh cố định, hệ thống vẫn tạo được thông tin nhận diện đủ ổn định để phát lại trúng phần tử đó trên cùng cấu trúc trang.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cho phép mở giao diện điều khiển tiện ích ở **thanh bên (Side Panel)** của trình duyệt và giữ nguyên trạng thái mở trong suốt quá trình người dùng tương tác trên trang web.
- **FR-002**: Nhấp vào biểu tượng tiện ích trên thanh công cụ MUST mở được giao diện thanh bên (làm chế độ mặc định thuận tiện cho việc ghi và theo dõi), đồng thời vẫn đảm bảo giao diện đồng bộ nếu người dùng mở ở chế độ khác.
- **FR-003**: Khi người dùng nhấn nút **Dừng** trên thanh trạng thái nổi ngay trên trang web trong lúc đang ghi, hệ thống MUST chốt các thao tác đang chờ, lưu kịch bản vào danh sách đã lưu (tự động đặt tên mặc định theo thời gian nếu chưa đặt tên) và đồng bộ danh sách mới về giao diện thanh bên/popup.
- **FR-004**: Hệ thống MUST chốt ngay giá trị nhập liệu đang chờ (flush) trước khi ghi nhận bất kỳ thao tác nhấp chuột, nhấn phím đặc biệt, thay đổi lựa chọn hoặc chuyển/rời trang nào tiếp theo để không bao giờ mất nội dung vừa gõ.
- **FR-005**: Khi ghi nhận thao tác nhấp chuột, hệ thống MUST ưu tiên xác định phần tử tương tác cha gần nhất (như nút bấm, liên kết, nhãn của ô chọn) khi người dùng nhấp vào thành phần trang trí bên trong (như biểu tượng hoặc chữ nội tuyến).
- **FR-006**: Hệ thống MUST đảm bảo thứ tự thời gian giữa các bước (nhập liệu -> nhấp nút -> chuyển trang) luôn chính xác ngay cả khi người dùng thao tác với tốc độ cao.
- **FR-007**: Khi người dùng rời trang hoặc chuyển tab đang ghi sang trang mới hợp lệ, hệ thống MUST tiếp tục ghi nhận liền mạch trên trang mới mà không làm mất các bước đã ghi trước đó.
- **FR-008**: Giao diện thanh bên MUST tự động làm mới danh sách kịch bản và trạng thái khi có thay đổi từ thao tác trên trang web (ví dụ: nhấn Dừng trên thanh nổi).

### Key Entities *(include if feature involves data)*

- **Kịch bản (Action Flow)**: Không thay đổi cấu trúc cốt lõi; bổ sung yêu cầu đồng bộ tự động ngay khi được lưu từ nút Dừng trên trang web.
- **Phiên ghi nhận (Recording Session)**: Bổ sung cơ chế chốt dữ liệu nhập liệu đang chờ trước khi kết thúc phiên hoặc chuyển trang.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% kịch bản có ít nhất 1 bước được lưu thành công vào danh sách khi người dùng nhấn nút "Dừng" trên thanh nổi ngay trên trang web.
- **SC-002**: Người dùng có thể mở tiện ích ở thanh bên và thực hiện trọn vẹn quy trình ghi -> dừng -> phát lại mà không bị đóng giao diện điều khiển giữa chừng.
- **SC-003**: Trong kịch bản kiểm thử nhập liệu nhanh rồi bấm nút gửi ngay lập tức (dưới 200ms sau khi gõ phím cuối), 100% giá trị vừa nhập và bước nhấp nút đều được ghi nhận đầy đủ và đúng thứ tự.
- **SC-004**: Thao tác nhấp vào biểu tượng/chữ bên trong nút bấm hoặc liên kết được ghi nhận và phát lại thành công đạt tối thiểu 95% trên các trang web chuẩn.

## Assumptions

- Trình duyệt mục tiêu là các trình duyệt nhân Chromium hiện đại có hỗ trợ tính năng thanh bên (Side Panel) cho tiện ích mở rộng (Chrome 114+, Edge mới nhất).
- Khi dừng ghi bằng nút trên thanh nổi ngay trên trang web, kịch bản sẽ được lưu ngay với tên mặc định hợp lệ để không làm gián đoạn người dùng; người dùng có thể đổi tên hoặc chỉnh sửa trong danh sách kịch bản ở thanh bên sau đó.
