
<p align="center">
  <img src="frontend/src/assets/logo.png" alt="Logo Vạn Tín Land" width="200" />
</p>

<h1 align="center">VẠN TÍN LAND</h1>
<h3 align="center">Nền tảng giới thiệu, tìm kiếm và quản lý bất động sản</h3>

<p align="center">
  <em>Đồng hành cùng khách hàng trong hành trình tìm kiếm, lựa chọn và kết nối bất động sản phù hợp.</em>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" />
  <img alt="Java" src="https://img.shields.io/badge/Java-17-E76F00" />
  <img alt="Spring Boot" src="https://img.shields.io/badge/Spring%20Boot-4-6DB33F?logo=springboot&logoColor=white" />
  <img alt="MariaDB" src="https://img.shields.io/badge/Database-MariaDB-003545?logo=mariadb&logoColor=white" />
</p>

<p align="center">
  <a href="#gioi-thieu">Giới thiệu</a> •
  <a href="#khach-hang">Khách hàng</a> •
  <a href="#agent">Agent Workspace</a> •
  <a href="#admin">Admin</a> •
  <a href="#cong-nghe">Công nghệ</a> •
  <a href="#kien-truc">Kiến trúc</a>
</p>

---

<a id="gioi-thieu"></a>

## 🏢 01. Giới thiệu

**Vạn Tín Land** là website bất động sản được xây dựng nhằm kết nối khách hàng có nhu cầu mua, bán, thuê, cho thuê và ký gửi bất động sản với đội ngũ chuyên viên tư vấn của doanh nghiệp.

Website cung cấp thông tin về dự án, sản phẩm, giá giao dịch, diện tích, hình ảnh, tiện ích và thông tin liên hệ. Khách hàng có thể chủ động tìm kiếm, so sánh thông tin, lưu sản phẩm quan tâm và kết nối với chuyên viên. Nhân viên môi giới có không gian làm việc tập trung để quản lý kho bất động sản, dự án và xử lý nhu cầu của khách hàng.

### Mục tiêu

- Xây dựng kênh giới thiệu thương hiệu và sản phẩm bất động sản trực tuyến.
- Giúp khách hàng tiếp cận thông tin và tìm kiếm sản phẩm phù hợp.
- Kết nối trực tiếp khách hàng với đội ngũ tư vấn qua Hotline và Zalo.
- Số hóa quy trình tiếp nhận, xác minh và xử lý hồ sơ ký gửi.
- Quản lý tập trung dự án, bất động sản, hình ảnh, yêu cầu tư vấn và tài khoản.

## 👥 02. Đối tượng sử dụng

| Đối tượng | Trải nghiệm và chức năng |
| :--- | :--- |
| **Khách truy cập** | Xem trang chủ, dự án, bất động sản, tin tức, đội ngũ và liên hệ chuyên viên trực tiếp. |
| **Khách hàng · USER** | Đăng nhập, xem hồ sơ tài khoản, lưu yêu thích, gửi yêu cầu tư vấn và ký gửi. |
| **Nhân viên môi giới · AGENT** | Quản lý dự án, bất động sản, hình ảnh, hồ sơ ký gửi và yêu cầu tư vấn. |
| **Quản trị viên · ADMIN** | Theo dõi số liệu tổng quan, quản lý tài khoản, vai trò và trạng thái hoạt động. |

<a id="khach-hang"></a>

## 🌐 03. Website dành cho khách hàng

### Trang chủ

- Giới thiệu thương hiệu, dịch vụ và đội ngũ Vạn Tín Land.
- Tìm kiếm bất động sản theo nhu cầu bán hoặc cho thuê.
- Khám phá bất động sản và dự án nổi bật.
- Điều hướng nhanh đến các dịch vụ ký gửi, tư vấn và danh sách sản phẩm.

### Tìm kiếm bất động sản

- Danh sách bất động sản bán và cho thuê.
- Tìm kiếm bằng từ khóa, lọc theo dự án, loại bất động sản, số phòng ngủ và khoảng giá.
- Sắp xếp kết quả và tự động áp dụng bộ lọc.
- Phân trang từ Backend, mặc định 12 sản phẩm mỗi trang.
- Hiển thị ảnh đại diện, giá, diện tích, thông tin cơ bản và liên kết xem chi tiết.

### Chi tiết bất động sản

| Nhóm thông tin | Nội dung |
| :--- | :--- |
| Nhận diện | Mã bất động sản, tiêu đề, loại sản phẩm và dự án liên quan. |
| Giao dịch | Bán hoặc cho thuê, giá, đơn vị tiền tệ, điều kiện thuê và thông tin sang nhượng khi có. |
| Thông số | Diện tích, số phòng ngủ, phòng vệ sinh, tầng và hướng. |
| Nội thất & pháp lý | Tình trạng, nội thất bàn giao, pháp lý và các thông tin bổ sung. |
| Tiện ích | Tiện ích nội khu và ngoại khu. |
| Hình ảnh | Ảnh đại diện, thư viện hình ảnh và thông tin mô tả. |
| Kết nối | Lưu yêu thích, gửi yêu cầu tư vấn, xem dự án và bất động sản tương tự. |

### Khám phá dự án

- Xem danh sách dự án, tìm kiếm theo từ khóa và lọc theo trạng thái.
- Xem thông tin tổng quan, quy mô, giá tham khảo và tiện ích dự án.
- Xem ảnh đại diện, ảnh tổng quan, mặt bằng và thư viện hình ảnh.
- Xem vị trí trên bản đồ khi dự án có dữ liệu tọa độ.
- Khám phá những bất động sản thuộc dự án.

### Ký gửi bất động sản

Khách hàng có thể gửi thông tin bất động sản cần bán hoặc cho thuê thông qua biểu mẫu đơn giản gồm:

| STT | Thông tin |
| :---: | :--- |
| 01 | Họ và tên |
| 02 | Số điện thoại |
| 03 | Loại bất động sản và nhu cầu giao dịch |
| 04 | Giá mong muốn |
| 05 | Địa chỉ bất động sản |
| 06 | Mô tả bổ sung (không bắt buộc) |

- Danh mục loại bất động sản được lấy từ Backend.
- Giá được định dạng theo đơn vị VNĐ để thuận tiện nhập liệu.
- Hồ sơ được chuyển đến khu vực quản lý của Agent để tiếp nhận và xử lý.
- Khách hàng có thể liên hệ chuyên viên trước hoặc sau khi ký gửi.

### Tư vấn và kết nối chuyên viên

- Xem danh sách, hình ảnh, chức vụ và thông tin chuyên viên.
- Chọn chuyên viên phù hợp với nhu cầu tư vấn đầu tư, thị trường hoặc dịch vụ khách hàng.
- Gọi điện trực tiếp qua Hotline hoặc mở Zalo để trò chuyện.
- Không yêu cầu đăng nhập khi xem thông tin liên hệ.
- Gửi biểu mẫu yêu cầu tư vấn từ trang chi tiết bất động sản khi đã đăng nhập.

### Tin tức, đội ngũ và liên hệ

- Theo dõi tin tức liên quan đến thị trường bất động sản từ NewsData.io.
- Tìm kiếm tin tức, lựa chọn bộ lọc và tải thêm bài viết.
- Truy cập bài viết tại nguồn cung cấp.
- Tìm hiểu đội ngũ và thông tin doanh nghiệp.
- Xem địa chỉ, thông tin liên hệ và bản đồ vị trí văn phòng.

### Tài khoản và yêu thích

- Đăng ký, đăng nhập bằng tài khoản hoặc đăng nhập Google.
- Xem thông tin hồ sơ, vai trò và trạng thái tài khoản.
- Lưu, xem và bỏ bất động sản khỏi danh sách yêu thích.
- Đăng xuất khỏi hệ thống.

<a id="agent"></a>

## 💼 04. Agent Workspace — Không gian làm việc của môi giới

### Tổng quan quản lý

- Theo dõi số lượng bất động sản, dự án, hồ sơ ký gửi và yêu cầu tư vấn.
- Xem các số liệu nghiệp vụ và truy cập nhanh khu vực quản lý.

### Quản lý bất động sản

- Tìm kiếm theo mã, tiêu đề hoặc dự án; lọc theo giao dịch và trạng thái.
- Thêm mới, chỉnh sửa thông tin, thiết lập trạng thái hiển thị và ẩn sản phẩm.
- Quản lý mã bất động sản, tiêu đề, slug và danh mục loại bất động sản.
- Liên kết với dự án hoặc tạo bất động sản riêng lẻ.
- Cấu hình giá bán, giá thuê, điều kiện thuê, thông tin sang nhượng và các thông số kỹ thuật.
- Quản lý nội thất, pháp lý, tiện ích, mô tả và đánh dấu sản phẩm nổi bật.
- Truy cập trang quản lý ảnh và xem sản phẩm trên website.

### Quản lý dự án

- Thêm mới, chỉnh sửa và quản lý thông tin, trạng thái dự án.
- Tìm kiếm, lọc danh sách dự án.
- Quản lý thông tin tổng quan, quy mô, giá, địa chỉ, vị trí và tiện ích.
- Quản lý ảnh dự án theo nhóm và xem trang dự án trên website.

### Quản lý hình ảnh

| Bất động sản | Dự án |
| :--- | :--- |
| Ảnh đại diện | Ảnh đại diện (Cover) |
| Thư viện ảnh | Ảnh tổng quan (Overview) |
| Tải nhiều ảnh, sửa thông tin ảnh | Ảnh mặt bằng (Floor Plan) |
| Chọn ảnh đại diện, sắp xếp và xóa ảnh | Thư viện ảnh (Gallery), điều chỉnh thông tin và xóa ảnh |

### Quản lý hồ sơ ký gửi

Agent tiếp nhận hồ sơ, bổ sung thông tin và xử lý theo quy trình nghiệp vụ:

```mermaid
flowchart LR
    A["Khách gửi ký gửi"] --> B["Chờ tiếp nhận"]
    B --> C["Đã liên hệ"]
    C --> D["Đã xác minh"]
    D --> E["Đăng thành BĐS"]
    B --> F["Không phù hợp"]
    C --> F
    D --> F
```

- Xem danh sách, chi tiết hồ sơ và lọc theo trạng thái.
- Tiếp nhận hồ sơ và liên hệ khách hàng.
- Xác minh, hoàn thiện thông tin bất động sản.
- Chuyển hồ sơ đủ điều kiện thành bất động sản trên hệ thống.
- Từ chối hồ sơ không phù hợp và theo dõi kết quả xử lý.

### Quản lý yêu cầu tư vấn

```mermaid
flowchart LR
    A["Khách gửi yêu cầu"] --> B["Agent tiếp nhận"]
    B --> C["Ghi nhận lịch hẹn"]
    C --> D["Hoàn thành"]
    B --> E["Hủy yêu cầu"]
    C --> E
```

- Tìm kiếm, lọc và xem thông tin yêu cầu tư vấn.
- Tiếp nhận khách hàng, ghi nhận lịch hẹn, hoàn thành hoặc hủy yêu cầu.
- Theo dõi trạng thái, thời gian tiếp nhận và bất động sản khách hàng quan tâm.
- Hệ thống có tích hợp gửi email thông báo nghiệp vụ.

### Hồ sơ nhân viên

- Xem thông tin tài khoản và vai trò nhân viên môi giới.

<a id="admin"></a>

## 📊 05. Khu vực quản trị viên

| Chức năng | Nội dung |
| :--- | :--- |
| Dashboard | Theo dõi số liệu tổng quan về bất động sản, dự án, tài khoản, Agent, yêu thích và yêu cầu tư vấn. |
| Quản lý người dùng | Xem danh sách, tìm kiếm và lọc theo vai trò, trạng thái. |
| Quản lý vai trò | Thay đổi vai trò tài khoản theo chức năng quản trị. |
| Quản lý trạng thái | Khóa hoặc mở khóa tài khoản. |

Mã nguồn cũng có giao diện quản lý hình ảnh dành cho Admin; các thao tác quản lý ảnh đang được tập trung tại Agent Workspace. Một số trang quản lý Admin còn ở dạng khung giao diện, chưa được xem là chức năng hoàn chỉnh.

## 🔄 06. Luồng nghiệp vụ tổng quát

```mermaid
flowchart TD
    A["Khách hàng"] --> B["Website Vạn Tín Land"]
    B --> C["Tìm kiếm và xem BĐS / dự án"]
    B --> D["Liên hệ Hotline / Zalo"]
    B --> E["Gửi tư vấn hoặc ký gửi"]
    E --> F["Agent Workspace"]
    F --> G["Tiếp nhận và xử lý hồ sơ"]
    F --> H["Quản lý BĐS, dự án và hình ảnh"]
    H --> B
    I["Admin"] --> J["Dashboard và quản lý tài khoản"]
```

<a id="cong-nghe"></a>

## 🛠️ 07. Công nghệ sử dụng

| Lớp hệ thống | Công nghệ |
| :--- | :--- |
| **Frontend** | React, Vite, JavaScript, CSS |
| Điều hướng | React Router DOM |
| Giao tiếp API | Axios, RESTful API |
| Biểu tượng | Lucide React |
| **Backend** | Java 17, Spring Boot |
| ORM & truy cập dữ liệu | Spring Data JPA, Hibernate |
| **Database** | MySQL/MariaDB, MariaDB JDBC Driver |
| Lưu trữ ảnh | Local storage trên máy chủ, Cloudinary |
| Bản đồ | Google Maps, Leaflet |
| Đăng nhập Google | Google Identity Services |
| Email | Spring Boot Mail |
| Nguồn tin tức | NewsData.io |
| Build & triển khai | Maven, npm, Docker |
| Quản lý mã nguồn | Git, GitHub |

<a id="kien-truc"></a>

## 🏗️ 08. Kiến trúc hệ thống

Hệ thống được tổ chức theo mô hình **Client–Server**, tách riêng giao diện và lớp xử lý nghiệp vụ.

```mermaid
flowchart LR
    A["Khách hàng / Agent / Admin"] --> B["React + Vite"]
    B <-->|REST API / JSON| C["Spring Boot"]
    C <-->|JPA / Hibernate| D[("MySQL / MariaDB")]
    C --> E["Lưu trữ hình ảnh"]
    C --> F["Dịch vụ email và tin tức"]
    B --> G["Bản đồ"]
```

Backend được phân chia thành các lớp Controller, Service, Repository, Entity và DTO. Frontend tổ chức theo các trang, layout, component và module gọi API.

## 📂 09. Cấu trúc mã nguồn

```text
web-gdbds/
├── frontend/
│   ├── src/
│   │   ├── api/          # Kết nối Backend
│   │   ├── assets/       # Logo, hình ảnh thương hiệu
│   │   ├── components/   # Thành phần giao diện dùng chung
│   │   ├── context/      # Trạng thái dùng chung
│   │   ├── layouts/      # Bố cục website và khu vực quản lý
│   │   ├── pages/        # Các trang khách hàng, Agent, Admin
│   │   ├── routes/       # Điều hướng theo đối tượng sử dụng
│   │   └── utils/        # Tiện ích xử lý dữ liệu
│   └── package.json
├── backend/
│   ├── src/main/java/com/gdbds/backend/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── repository/
│   │   └── service/
│   ├── src/main/resources/
│   ├── Dockerfile
│   └── pom.xml
└── README.md
```

### Dữ liệu nghiệp vụ

Hệ thống lưu trữ tập trung tài khoản, dự án, bất động sản, danh mục loại bất động sản, tiện ích, hình ảnh, yêu thích, hồ sơ ký gửi và yêu cầu tư vấn. Danh mục loại bất động sản được khởi tạo từ `property-types.sql` khi Backend chạy trên database đã có cấu trúc bảng.

## 💎 10. Giá trị mang lại

| Đối với khách hàng | Đối với doanh nghiệp |
| :--- | :--- |
| Tìm kiếm thông tin thuận tiện | Quản lý tập trung kho bất động sản và dự án |
| Tiếp cận hình ảnh và thông tin chi tiết | Chuẩn hóa quy trình tiếp nhận khách hàng |
| Kết nối trực tiếp với chuyên viên | Theo dõi hồ sơ và trạng thái xử lý |
| Gửi nhu cầu tư vấn, ký gửi trực tuyến | Hỗ trợ vận hành và quản lý nội dung website |

---

<p align="center">
  <img src="frontend/src/assets/logo.png" alt="Vạn Tín Land" width="90" />
</p>

<p align="center">
  <strong>VẠN TÍN LAND</strong><br />
  <em>Đồng hành cùng khách hàng trong hành trình tìm kiếm, lựa chọn và kết nối bất động sản phù hợp.</em>
</p>
