import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Navigate,
} from "react-router-dom";

import {
  BadgeCheck,
  BedDouble,
  Building2,
  CheckCircle2,
  Handshake,
  ImagePlus,
  LoaderCircle,
  MapPin,
  Send,
  UploadCloud,
  UserRound,
  X,
} from "lucide-react";

import http from "../api/http";

import {
  consignmentApi,
} from "../api/consignmentApi";

import {
  useAuth,
} from "../context/AuthContext";

import "./ConsignmentPage.css";


const MAX_IMAGES = 20;

const MAX_IMAGE_SIZE =
  10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];


const DIRECTION_OPTIONS = [
  {
    value: "NORTH",
    label: "Bắc",
  },
  {
    value: "NORTHEAST",
    label: "Đông Bắc",
  },
  {
    value: "EAST",
    label: "Đông",
  },
  {
    value: "SOUTHEAST",
    label: "Đông Nam",
  },
  {
    value: "SOUTH",
    label: "Nam",
  },
  {
    value: "SOUTHWEST",
    label: "Tây Nam",
  },
  {
    value: "WEST",
    label: "Tây",
  },
  {
    value: "NORTHWEST",
    label: "Tây Bắc",
  },
];


const FURNITURE_OPTIONS = [
  {
    value: "NONE",
    label: "Không nội thất",
  },
  {
    value: "BASIC",
    label: "Nội thất cơ bản",
  },
  {
    value: "FULL",
    label: "Full nội thất",
  },
];


const LEGAL_OPTIONS = [
  {
    value: "PINK_BOOK",
    label: "Sổ hồng",
  },
  {
    value: "SALE_CONTRACT",
    label: "Hợp đồng mua bán",
  },
  {
    value: "WAITING_BOOK",
    label: "Đang chờ sổ",
  },
  {
    value: "OTHER",
    label: "Khác",
  },
];


const PROPERTY_STATUS_OPTIONS = [
  {
    value: "AVAILABLE",
    label: "Đang có sẵn",
  },
  {
    value: "RESERVED",
    label: "Đã giữ chỗ",
  },
  {
    value: "SOLD",
    label: "Đã bán",
  },
  {
    value: "RENTED",
    label: "Đã cho thuê",
  },
  {
    value: "HIDDEN",
    label: "Tạm ẩn",
  },
];


const createInitialForm =
  () => ({

    fullName: "",

    phone: "",

    email: "",

    title: "",

    transactionType: "SALE",

    propertyTypeId: "",

    projectId: "",

    address: "",

    latitude: "",

    longitude: "",

    expectedPrice: "",

    priceNegotiable: "",

    area: "",

    bedrooms: "",

    bathrooms: "",

    floor: "",

    direction: "",

    balconyDirection: "",

    furnitureStatus: "",

    legalStatus: "",

    propertyStatus: "",

    propertyView: "",

    description: "",

    amenityIds: [],
  });


export default function ConsignmentPage() {

  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } =
    useAuth();


  const fileInputRef =
    useRef(null);

  const imagesRef =
    useRef([]);


  const [
    form,
    setForm,
  ] =
    useState(
      createInitialForm
    );


  const [
    images,
    setImages,
  ] =
    useState([]);


  const [
    propertyTypes,
    setPropertyTypes,
  ] =
    useState([]);


  const [
    projects,
    setProjects,
  ] =
    useState([]);


  const [
    amenities,
    setAmenities,
  ] =
    useState([]);


  const [
    loadingOptions,
    setLoadingOptions,
  ] =
    useState(true);


  const [
    dragActive,
    setDragActive,
  ] =
    useState(false);


  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    success,
    setSuccess,
  ] =
    useState(null);


  // =====================================================
  // GIỮ REF DANH SÁCH ẢNH
  // =====================================================

  useEffect(() => {

    imagesRef.current =
      images;

  }, [images]);


  // =====================================================
  // GIẢI PHÓNG PREVIEW URL KHI RỜI TRANG
  // =====================================================

  useEffect(() => {

    return () => {

      imagesRef.current
        .forEach(
          (item) => {

            URL.revokeObjectURL(
              item.preview
            );
          }
        );
    };

  }, []);


  // =====================================================
  // ĐIỀN THÔNG TIN USER
  // =====================================================

  useEffect(() => {

    if (!user) {

      return;
    }


    setForm(
      (current) => ({

        ...current,

        fullName:
          current.fullName
          ||
          user.fullName
          ||
          user.name
          ||
          "",

        phone:
          current.phone
          ||
          user.phone
          ||
          "",

        email:
          user.email
          ||
          current.email
          ||
          "",
      })
    );

  }, [user]);


  // =====================================================
  // LOAD LOẠI BĐS + DỰ ÁN + TIỆN ÍCH
  // =====================================================

  useEffect(() => {

    const loadOptions =
      async () => {

        try {

          setLoadingOptions(
            true
          );


          const [
            propertyTypeResponse,
            projectResponse,
            amenityResponse,
          ] =
            await Promise.all([

              http.get(
                "/property-types"
              ),

              http.get(
                "/projects"
              ),

              http.get(
                "/amenities"
              ),
            ]);


          setPropertyTypes(
            normalizeList(
              propertyTypeResponse.data
            )
          );


          setProjects(
            normalizeList(
              projectResponse.data
            )
          );


          setAmenities(
            normalizeList(
              amenityResponse.data
            )
              .filter(
                (item) =>
                  !item?.status
                  ||
                  item.status === "ACTIVE"
              )
          );


      } catch (loadError) {

          console.error(
            "Không tải được dữ liệu form ký gửi:",
            loadError
          );


          setError(
            "Không tải được loại bất động sản, dự án hoặc tiện ích. Vui lòng tải lại trang."
          );


        } finally {

          setLoadingOptions(
            false
          );
        }
      };


    loadOptions();

  }, []);


  // =====================================================
  // AUTH
  // =====================================================

  if (authLoading) {

    return (

      <div className="page-loader-inline">

        <div className="spinner" />

        <p>
          Đang kiểm tra tài khoản...
        </p>

      </div>
    );
  }


  if (!isAuthenticated) {

    return (

      <Navigate
        to="/login"
        replace
      />
    );
  }


  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange =
    (event) => {

      const {
        name,
        value,
      } =
        event.target;


      setForm(
        (current) => ({

          ...current,

          [name]: value,
        })
      );


      if (error) {

        setError("");
      }
    };


  // =====================================================
  // AMENITY CHANGE
  // =====================================================

  const handleAmenityChange =
    (amenityId) => {

      const id =
        String(
          amenityId
        );


      setForm(
        (current) => {

          const selected =
            current.amenityIds
              .includes(
                id
              );


          return {

            ...current,

            amenityIds:
              selected
                ? current.amenityIds
                    .filter(
                      (item) =>
                        item !== id
                    )
                : [
                    ...current.amenityIds,
                    id,
                  ],
          };
        }
      );


      if (error) {

        setError("");
      }
    };


  // =====================================================
  // ADD IMAGES
  // =====================================================

  const addImages =
    (fileList) => {

      const incoming =
        Array.from(
          fileList || []
        );


      if (
        incoming.length === 0
      ) {

        return;
      }


      const remaining =
        MAX_IMAGES
        -
        images.length;


      if (remaining <= 0) {

        setError(
          "Bạn chỉ được tải tối đa 20 ảnh."
        );

        return;
      }


      const accepted = [];

      const rejected = [];


      for (
        const file
        of incoming
      ) {

        if (
          !ALLOWED_TYPES
            .includes(
              file.type
            )
        ) {

          rejected.push(
            `${file.name}: chỉ hỗ trợ JPG, PNG hoặc WEBP`
          );

          continue;
        }


        if (
          file.size
          >
          MAX_IMAGE_SIZE
        ) {

          rejected.push(
            `${file.name}: ảnh vượt quá 10MB`
          );

          continue;
        }


        const duplicated =
          images.some(
            (item) =>
              item.file.name
                === file.name
              &&
              item.file.size
                === file.size
              &&
              item.file.lastModified
                === file.lastModified
          )
          ||
          accepted.some(
            (item) =>
              item.file.name
                === file.name
              &&
              item.file.size
                === file.size
              &&
              item.file.lastModified
                === file.lastModified
          );


        if (duplicated) {

          continue;
        }


        if (
          accepted.length
          >= remaining
        ) {

          rejected.push(
            "Đã đạt giới hạn tối đa 20 ảnh."
          );

          break;
        }


        accepted.push({

          id:
            `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,

          file,

          preview:
            URL.createObjectURL(
              file
            ),
        });
      }


      if (
        accepted.length > 0
      ) {

        setImages(
          (current) => [
            ...current,
            ...accepted,
          ]
        );

        setSuccess(null);
      }


      if (
        rejected.length > 0
      ) {

        setError(
          rejected.join(" • ")
        );

      } else {

        setError("");
      }


      if (
        fileInputRef.current
      ) {

        fileInputRef.current.value =
          "";
      }
    };


  // =====================================================
  // REMOVE IMAGE
  // =====================================================

  const removeImage =
    (id) => {

      setImages(
        (current) => {

          const target =
            current.find(
              (item) =>
                item.id === id
            );


          if (target) {

            URL.revokeObjectURL(
              target.preview
            );
          }


          return current.filter(
            (item) =>
              item.id !== id
          );
        }
      );
    };


  // =====================================================
  // DRAG / DROP
  // =====================================================

  const handleDragEnter =
    (event) => {

      event.preventDefault();

      event.stopPropagation();

      setDragActive(
        true
      );
    };


  const handleDragOver =
    (event) => {

      event.preventDefault();

      event.stopPropagation();

      setDragActive(
        true
      );
    };


  const handleDragLeave =
    (event) => {

      event.preventDefault();

      event.stopPropagation();

      setDragActive(
        false
      );
    };


  const handleDrop =
    (event) => {

      event.preventDefault();

      event.stopPropagation();

      setDragActive(
        false
      );


      addImages(
        event.dataTransfer.files
      );
    };


  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit =
    async (event) => {

      event.preventDefault();


      setError("");

      setSuccess(null);


      // ===============================================
      // THÔNG TIN NGƯỜI GỬI
      // ===============================================

      if (
        !form.fullName.trim()
      ) {

        setError(
          "Vui lòng nhập họ và tên."
        );

        return;
      }


      if (
        !form.phone.trim()
      ) {

        setError(
          "Vui lòng nhập số điện thoại."
        );

        return;
      }


      // ===============================================
      // TIÊU ĐỀ
      // ===============================================

      if (
        !form.title.trim()
      ) {

        setError(
          "Vui lòng nhập tiêu đề bất động sản."
        );

        return;
      }


      // ===============================================
      // LOẠI BĐS
      // ===============================================

      if (
        !form.propertyTypeId
      ) {

        setError(
          "Vui lòng chọn loại bất động sản."
        );

        return;
      }


      // ===============================================
      // ĐỊA CHỈ
      // ===============================================

      if (
        !form.address.trim()
      ) {

        setError(
          "Vui lòng nhập địa chỉ bất động sản."
        );

        return;
      }


      // ===============================================
      // TỌA ĐỘ
      // ===============================================

      if (
        form.latitude === ""
        ||
        form.longitude === ""
        ||
        form.latitude == null
        ||
        form.longitude == null
      ) {

        setError(
          "Vui lòng nhập vĩ độ và kinh độ của bất động sản."
        );

        return;
      }


      const latitude =
        Number(
          form.latitude
        );


      const longitude =
        Number(
          form.longitude
        );


      if (
        !Number.isFinite(
          latitude
        )
        ||
        latitude < -90
        ||
        latitude > 90
      ) {

        setError(
          "Vĩ độ không hợp lệ. Vĩ độ phải nằm trong khoảng từ -90 đến 90."
        );

        return;
      }


      if (
        !Number.isFinite(
          longitude
        )
        ||
        longitude < -180
        ||
        longitude > 180
      ) {

        setError(
          "Kinh độ không hợp lệ. Kinh độ phải nằm trong khoảng từ -180 đến 180."
        );

        return;
      }


      // ===============================================
      // GIÁ
      // ===============================================

      const expectedPrice =
        Number(
          form.expectedPrice
        );


      if (
        form.expectedPrice === ""
        ||
        !Number.isFinite(
          expectedPrice
        )
        ||
        expectedPrice <= 0
      ) {

        setError(
          "Vui lòng nhập giá bất động sản lớn hơn 0."
        );

        return;
      }


      // ===============================================
      // THƯƠNG LƯỢNG
      // ===============================================

      if (
        form.priceNegotiable === ""
      ) {

        setError(
          "Vui lòng chọn khả năng thương lượng giá."
        );

        return;
      }


      // ===============================================
      // DIỆN TÍCH
      // ===============================================

      const area =
        Number(
          form.area
        );


      if (
        form.area === ""
        ||
        !Number.isFinite(
          area
        )
        ||
        area <= 0
      ) {

        setError(
          "Vui lòng nhập diện tích lớn hơn 0."
        );

        return;
      }


      // ===============================================
      // PHÒNG NGỦ
      // ===============================================

      if (
        !isNonNegativeInteger(
          form.bedrooms
        )
      ) {

        setError(
          "Vui lòng nhập số phòng ngủ hợp lệ."
        );

        return;
      }


      // ===============================================
      // PHÒNG TẮM
      // ===============================================

      if (
        !isNonNegativeInteger(
          form.bathrooms
        )
      ) {

        setError(
          "Vui lòng nhập số phòng tắm hợp lệ."
        );

        return;
      }


      // ===============================================
      // TẦNG
      // ===============================================

      if (
        !isNonNegativeInteger(
          form.floor
        )
      ) {

        setError(
          "Vui lòng nhập tầng của bất động sản."
        );

        return;
      }


      // ===============================================
      // HƯỚNG
      // ===============================================

      if (
        !form.direction
      ) {

        setError(
          "Vui lòng chọn hướng bất động sản."
        );

        return;
      }


      // ===============================================
      // HƯỚNG BAN CÔNG
      // ===============================================

      if (
        !form.balconyDirection
      ) {

        setError(
          "Vui lòng chọn hướng ban công."
        );

        return;
      }


      // ===============================================
      // NỘI THẤT
      // ===============================================

      if (
        !form.furnitureStatus
      ) {

        setError(
          "Vui lòng chọn tình trạng nội thất."
        );

        return;
      }


      // ===============================================
      // PHÁP LÝ
      // ===============================================

      if (
        !form.legalStatus
      ) {

        setError(
          "Vui lòng chọn tình trạng pháp lý."
        );

        return;
      }


      // ===============================================
      // TRẠNG THÁI BĐS
      // ===============================================

      if (
        !form.propertyStatus
      ) {

        setError(
          "Vui lòng chọn trạng thái bất động sản."
        );

        return;
      }


      // ===============================================
      // VIEW
      // ===============================================

      if (
        !form.propertyView.trim()
      ) {

        setError(
          "Vui lòng nhập view của bất động sản."
        );

        return;
      }


      // ===============================================
      // MÔ TẢ
      // ===============================================

      if (
        !form.description.trim()
      ) {

        setError(
          "Vui lòng nhập mô tả bất động sản."
        );

        return;
      }


      // ===============================================
      // TIỆN ÍCH
      // ===============================================

      if (
        form.amenityIds.length === 0
      ) {

        setError(
          "Vui lòng chọn ít nhất 1 tiện ích."
        );

        return;
      }


      // ===============================================
      // ẢNH
      // ===============================================

      if (
        images.length === 0
      ) {

        setError(
          "Vui lòng thêm ít nhất 1 ảnh bất động sản."
        );

        return;
      }


      try {

        setSubmitting(
          true
        );


        // =============================================
        // JSON KHỚP ConsignmentCreateRequest
        // =============================================

        const payload = {

          fullName:
            form.fullName.trim(),

          phone:
            form.phone.trim(),

          email:
            emptyToNull(
              form.email
            ),

          title:
            form.title.trim(),

          transactionType:
            form.transactionType,

          propertyTypeId:
            Number(
              form.propertyTypeId
            ),

          projectId:
            numberOrNull(
              form.projectId
            ),

          address:
            form.address.trim(),

          latitude,

          longitude,

          expectedPrice,

          priceNegotiable:
            form.priceNegotiable
            === "true",

          area,

          bedrooms:
            Number(
              form.bedrooms
            ),

          bathrooms:
            Number(
              form.bathrooms
            ),

          floor:
            Number(
              form.floor
            ),

          direction:
            form.direction,

          balconyDirection:
            form.balconyDirection,

          furnitureStatus:
            form.furnitureStatus,

          legalStatus:
            form.legalStatus,

          propertyStatus:
            form.propertyStatus,

          propertyView:
            form.propertyView.trim(),

          description:
            form.description.trim(),

          amenityIds:
            form.amenityIds
              .map(
                (id) =>
                  Number(id)
              ),
        };


        const response =
          await consignmentApi
            .create(
              payload,
              images.map(
                (item) =>
                  item.file
              )
            );


        setSuccess(
          response.data
        );


        // =============================================
        // XÓA PREVIEW
        // =============================================

        images.forEach(
          (item) => {

            URL.revokeObjectURL(
              item.preview
            );
          }
        );


        setImages([]);


        // =============================================
        // RESET FORM
        // =================================================

        setForm({

          ...createInitialForm(),

          fullName:
            user?.fullName
            ||
            user?.name
            ||
            form.fullName,

          phone:
            user?.phone
            ||
            form.phone,

          email:
            user?.email
            ||
            form.email,

          transactionType:
            "SALE",
        });


        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });


      } catch (submitError) {

        console.error(
          "Lỗi gửi ký gửi:",
          submitError
        );


        setError(
          getErrorMessage(
            submitError
          )
        );


      } finally {

        setSubmitting(
          false
        );
      }
    };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <main className="consignment-page">

      {/* ===============================================
          HERO
      =============================================== */}

      <section className="consignment-hero">

        <div className="consignment-container">

          <span className="consignment-eyebrow">
            KÝ GỬI BẤT ĐỘNG SẢN
          </span>


          <h1>
            Ký gửi bất động sản
          </h1>


          <p>
            Gửi đầy đủ thông tin, vị trí và hình ảnh
            bất động sản để đội ngũ GDBDS tiếp nhận,
            xác minh và đăng tin chính xác.
          </p>

        </div>

      </section>


      <div className="consignment-container">

        {/* =============================================
            SUCCESS
        ============================================= */}

        {success && (

          <div
            className="consignment-success"
            style={{
              marginTop: "28px",
            }}
          >

            <CheckCircle2
              size={24}
            />


            <div>

              <strong>
                Gửi hồ sơ ký gửi thành công
              </strong>


              <div>

                Mã hồ sơ:
                {" "}

                <strong>
                  #{success.id}
                </strong>

                . Hồ sơ đã được chuyển tới
                đội ngũ Agent của GDBDS.

              </div>

            </div>

          </div>
        )}


        {/* =============================================
            PROCESS
        ============================================= */}

        <section className="consignment-process">

          <ProcessCard
            icon={
              <Send size={23} />
            }
            title="Đăng ký ký gửi"
            description="Cung cấp đầy đủ thông tin, vị trí và hình ảnh thực tế của bất động sản."
          />


          <ProcessCard
            icon={
              <BadgeCheck size={23} />
            }
            title="Xác minh thông tin"
            description="Agent GDBDS tiếp nhận, liên hệ và xác minh hồ sơ."
          />


          <ProcessCard
            icon={
              <Handshake size={23} />
            }
            title="Đăng bất động sản"
            description="Hồ sơ đạt yêu cầu được chuyển thành bất động sản đầy đủ trên website."
          />

        </section>


        {/* =============================================
            FORM
        ============================================= */}

        <section className="consignment-form-card">

          <div className="consignment-form-header">

            <h2>
              Form ký gửi
            </h2>


            <p>
              Các trường có dấu * là bắt buộc.
              Vui lòng cung cấp đầy đủ thông tin để
              bất động sản sau khi xác minh không bị
              thiếu dữ liệu.
            </p>

          </div>


          {error && (

            <div className="consignment-error">
              {error}
            </div>
          )}


          <form
            onSubmit={
              handleSubmit
            }
          >

            {/* =========================================
                USER
            ========================================= */}

            <FormSectionTitle
              icon={
                <UserRound size={21} />
              }
              title="Thông tin người ký gửi"
            />


            <div className="consignment-grid">

              <Field
                label="Họ và tên"
                required
              >

                <input
                  className="consignment-input"
                  type="text"
                  name="fullName"
                  maxLength={150}
                  value={
                    form.fullName
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Nguyễn Văn A"
                  required
                />

              </Field>


              <Field
                label="Số điện thoại"
                required
              >

                <input
                  className="consignment-input"
                  type="tel"
                  name="phone"
                  value={
                    form.phone
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="0901234567"
                  required
                />

              </Field>


              <Field
                label="Email tài khoản"
              >

                <input
                  className="consignment-input"
                  type="email"
                  name="email"
                  value={
                    form.email
                  }
                  onChange={
                    handleChange
                  }
                  readOnly={
                    Boolean(
                      user?.email
                    )
                  }
                  placeholder="email@gmail.com"
                />


                <small className="consignment-help">
                  Email được lấy từ tài khoản đang đăng nhập.
                </small>

              </Field>

            </div>


            {/* =========================================
                PROPERTY
            ========================================= */}

            <div className="consignment-form-section">

              <FormSectionTitle
                icon={
                  <Building2 size={21} />
                }
                title="Thông tin bất động sản"
              />


              <div className="consignment-grid">

                {/* =====================================
                    TITLE
                ====================================== */}

                <Field
                  label="Tiêu đề bất động sản"
                  required
                  full
                >

                  <input
                    className="consignment-input"
                    type="text"
                    name="title"
                    maxLength={255}
                    value={
                      form.title
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: Căn hộ 2PN full nội thất view biển"
                    required
                  />

                </Field>


                {/* =====================================
                    TRANSACTION
                ====================================== */}

                <Field
                  label="Nhu cầu"
                  required
                >

                  <select
                    className="consignment-select"
                    name="transactionType"
                    value={
                      form.transactionType
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="SALE">
                      Bán
                    </option>

                    <option value="RENT">
                      Cho thuê
                    </option>

                  </select>

                </Field>


                {/* =====================================
                    PROPERTY TYPE
                ====================================== */}

                <Field
                  label="Loại bất động sản"
                  required
                >

                  <select
                    className="consignment-select"
                    name="propertyTypeId"
                    value={
                      form.propertyTypeId
                    }
                    onChange={
                      handleChange
                    }
                    disabled={
                      loadingOptions
                    }
                    required
                  >

                    <option value="">
                      -- Chọn loại BĐS --
                    </option>


                    {propertyTypes.map(
                      (item) => (

                        <option
                          key={
                            item.id
                          }
                          value={
                            item.id
                          }
                        >

                          {item.name}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    PROJECT
                ====================================== */}

                <Field
                  label="Dự án (không bắt buộc)"
                >

                  <select
                    className="consignment-select"
                    name="projectId"
                    value={
                      form.projectId
                    }
                    onChange={
                      handleChange
                    }
                    disabled={
                      loadingOptions
                    }
                  >

                    <option value="">
                      -- Không thuộc dự án --
                    </option>


                    {projects.map(
                      (item) => (

                        <option
                          key={
                            item.id
                          }
                          value={
                            item.id
                          }
                        >

                          {item.name}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    ADDRESS
                ====================================== */}

                <Field
                  label="Địa chỉ bất động sản"
                  required
                  full
                >

                  <input
                    className="consignment-input"
                    type="text"
                    name="address"
                    maxLength={500}
                    value={
                      form.address
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: 76 Trần Hưng Đạo, Quy Nhơn"
                    required
                  />

                </Field>


                {/* =====================================
                    GOOGLE MAPS
                ====================================== */}

                <div
                  className="consignment-field full"
                  style={{
                    gridColumn: "1 / -1",
                  }}
                >

                  <span className="consignment-label">

                    Vị trí bất động sản

                    <span className="consignment-required">
                      {" "}*
                    </span>

                  </span>


                  <div
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      padding: "18px",
                      background: "#f8fafc",
                    }}
                  >

                    <a
                      href={
                        form.address.trim()
                          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              form.address.trim()
                            )}`
                          : "https://www.google.com/maps"
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        minHeight: "44px",
                        padding: "0 18px",
                        background: "#2563eb",
                        color: "#ffffff",
                        borderRadius: "10px",
                        fontSize: "14px",
                        fontWeight: "700",
                        textDecoration: "none",
                      }}
                    >

                      <MapPin size={18} />

                      Mở Google Maps

                    </a>


                    <div
                      style={{
                        marginTop: "14px",
                        marginBottom: "18px",
                        color: "#64748b",
                        fontSize: "14px",
                        lineHeight: "1.8",
                      }}
                    >

                      <strong>
                        Cách lấy tọa độ:
                      </strong>

                      <br />

                      1. Nhấn "Mở Google Maps".

                      <br />

                      2. Tìm đúng vị trí bất động sản.

                      <br />

                      3. Nhấp chuột phải vào vị trí chính xác.

                      <br />

                      4. Google Maps sẽ hiện tọa độ dạng
                      {" "}

                      <strong>
                        13.782345, 109.219456
                      </strong>

                      .

                      <br />

                      5. Số thứ nhất là Vĩ độ, số thứ hai là Kinh độ.

                    </div>


                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "14px",
                      }}
                    >

                      <div>

                        <div
                          className="consignment-label"
                          style={{
                            marginBottom: "7px",
                          }}
                        >

                          Vĩ độ (Latitude)

                          <span className="consignment-required">
                            {" "}*
                          </span>

                        </div>


                        <input
                          className="consignment-input"
                          type="number"
                          name="latitude"
                          min="-90"
                          max="90"
                          step="any"
                          value={
                            form.latitude
                          }
                          onChange={
                            handleChange
                          }
                          placeholder="Ví dụ: 13.782345"
                          required
                        />

                      </div>


                      <div>

                        <div
                          className="consignment-label"
                          style={{
                            marginBottom: "7px",
                          }}
                        >

                          Kinh độ (Longitude)

                          <span className="consignment-required">
                            {" "}*
                          </span>

                        </div>


                        <input
                          className="consignment-input"
                          type="number"
                          name="longitude"
                          min="-180"
                          max="180"
                          step="any"
                          value={
                            form.longitude
                          }
                          onChange={
                            handleChange
                          }
                          placeholder="Ví dụ: 109.219456"
                          required
                        />

                      </div>

                    </div>


                    {
                      form.latitude !== ""
                      &&
                      form.longitude !== ""
                      && (

                        <a
                          href={
                            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              `${form.latitude},${form.longitude}`
                            )}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                            marginTop: "16px",
                            color: "#2563eb",
                            fontSize: "14px",
                            fontWeight: "700",
                            textDecoration: "none",
                          }}
                        >

                          <MapPin size={17} />

                          Kiểm tra vị trí vừa nhập trên Google Maps

                        </a>
                      )
                    }

                  </div>

                </div>


                {/* =====================================
                    PRICE
                ====================================== */}

                <Field
                  label="Giá bất động sản (VND)"
                  required
                >

                  <input
                    className="consignment-input"
                    type="number"
                    name="expectedPrice"
                    min="0.01"
                    step="1000000"
                    value={
                      form.expectedPrice
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: 2500000000"
                    required
                  />

                </Field>


                {/* =====================================
                    NEGOTIABLE
                ====================================== */}

                <Field
                  label="Khả năng thương lượng"
                  required
                >

                  <select
                    className="consignment-select"
                    name="priceNegotiable"
                    value={
                      form.priceNegotiable
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn khả năng thương lượng --
                    </option>

                    <option value="true">
                      Có thương lượng
                    </option>

                    <option value="false">
                      Không thương lượng
                    </option>

                  </select>

                </Field>


                {/* =====================================
                    AREA
                ====================================== */}

                <Field
                  label="Diện tích (m²)"
                  required
                >

                  <input
                    className="consignment-input"
                    type="number"
                    name="area"
                    min="0.01"
                    step="0.01"
                    value={
                      form.area
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: 85"
                    required
                  />

                </Field>


                {/* =====================================
                    BEDROOMS
                ====================================== */}

                <Field
                  label="Số phòng ngủ"
                  required
                >

                  <div
                    style={{
                      position: "relative",
                    }}
                  >

                    <BedDouble
                      size={18}
                      style={{
                        position: "absolute",
                        top: "15px",
                        left: "13px",
                        color: "#94a3b8",
                      }}
                    />


                    <input
                      className="consignment-input"
                      style={{
                        paddingLeft: "42px",
                      }}
                      type="number"
                      name="bedrooms"
                      min="0"
                      step="1"
                      value={
                        form.bedrooms
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Ví dụ: 2"
                      required
                    />

                  </div>

                </Field>


                {/* =====================================
                    BATHROOMS
                ====================================== */}

                <Field
                  label="Số phòng tắm"
                  required
                >

                  <input
                    className="consignment-input"
                    type="number"
                    name="bathrooms"
                    min="0"
                    step="1"
                    value={
                      form.bathrooms
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: 2"
                    required
                  />

                </Field>


                {/* =====================================
                    FLOOR
                ====================================== */}

                <Field
                  label="Tầng"
                  required
                >

                  <input
                    className="consignment-input"
                    type="number"
                    name="floor"
                    min="0"
                    step="1"
                    value={
                      form.floor
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: 15"
                    required
                  />

                </Field>


                {/* =====================================
                    DIRECTION
                ====================================== */}

                <Field
                  label="Hướng"
                  required
                >

                  <select
                    className="consignment-select"
                    name="direction"
                    value={
                      form.direction
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn hướng --
                    </option>


                    {DIRECTION_OPTIONS.map(
                      (option) => (

                        <option
                          key={
                            option.value
                          }
                          value={
                            option.value
                          }
                        >

                          {option.label}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    BALCONY DIRECTION
                ====================================== */}

                <Field
                  label="Hướng ban công"
                  required
                >

                  <select
                    className="consignment-select"
                    name="balconyDirection"
                    value={
                      form.balconyDirection
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn hướng ban công --
                    </option>


                    {DIRECTION_OPTIONS.map(
                      (option) => (

                        <option
                          key={
                            option.value
                          }
                          value={
                            option.value
                          }
                        >

                          {option.label}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    FURNITURE
                ====================================== */}

                <Field
                  label="Nội thất"
                  required
                >

                  <select
                    className="consignment-select"
                    name="furnitureStatus"
                    value={
                      form.furnitureStatus
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn tình trạng nội thất --
                    </option>


                    {FURNITURE_OPTIONS.map(
                      (option) => (

                        <option
                          key={
                            option.value
                          }
                          value={
                            option.value
                          }
                        >

                          {option.label}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    LEGAL
                ====================================== */}

                <Field
                  label="Pháp lý"
                  required
                >

                  <select
                    className="consignment-select"
                    name="legalStatus"
                    value={
                      form.legalStatus
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn tình trạng pháp lý --
                    </option>


                    {LEGAL_OPTIONS.map(
                      (option) => (

                        <option
                          key={
                            option.value
                          }
                          value={
                            option.value
                          }
                        >

                          {option.label}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    PROPERTY STATUS
                ====================================== */}

                <Field
                  label="Trạng thái bất động sản"
                  required
                >

                  <select
                    className="consignment-select"
                    name="propertyStatus"
                    value={
                      form.propertyStatus
                    }
                    onChange={
                      handleChange
                    }
                    required
                  >

                    <option value="">
                      -- Chọn trạng thái --
                    </option>


                    {PROPERTY_STATUS_OPTIONS.map(
                      (option) => (

                        <option
                          key={
                            option.value
                          }
                          value={
                            option.value
                          }
                        >

                          {option.label}

                        </option>
                      )
                    )}

                  </select>

                </Field>


                {/* =====================================
                    PROPERTY VIEW
                ====================================== */}

                <Field
                  label="View"
                  required
                  full
                >

                  <input
                    className="consignment-input"
                    type="text"
                    name="propertyView"
                    maxLength={150}
                    value={
                      form.propertyView
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Ví dụ: Biển, thành phố, hồ bơi, công viên..."
                    required
                  />

                </Field>


                {/* =====================================
                    DESCRIPTION
                ====================================== */}

                <Field
                  label="Mô tả chi tiết"
                  required
                  full
                >

                  <textarea
                    className="consignment-textarea"
                    name="description"
                    maxLength={3000}
                    value={
                      form.description
                    }
                    onChange={
                      handleChange
                    }
                    placeholder="Mô tả tình trạng bất động sản, đường vào, vị trí, ưu điểm, nội thất, pháp lý và các thông tin quan trọng khác..."
                    required
                  />


                  <small className="consignment-help">
                    {form.description.length}/3000 ký tự
                  </small>

                </Field>


                {/* =====================================
                    AMENITIES
                ====================================== */}

                <div
                  className="consignment-field full"
                  style={{
                    gridColumn: "1 / -1",
                  }}
                >

                  <span className="consignment-label">

                    Tiện ích

                    <span className="consignment-required">
                      {" "}*
                    </span>

                  </span>


                  <div
                    style={{
                      marginTop: "8px",
                      padding: "18px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "14px",
                      background: "#f8fafc",
                    }}
                  >

                    {loadingOptions && (

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          color: "#64748b",
                        }}
                      >

                        <LoaderCircle
                          size={18}
                          className="consignment-spin"
                        />

                        Đang tải tiện ích...

                      </div>
                    )}


                    {
                      !loadingOptions
                      &&
                      amenities.length === 0
                      && (

                        <div
                          style={{
                            color: "#64748b",
                            fontSize: "14px",
                          }}
                        >

                          Hiện chưa có tiện ích nào trong hệ thống.

                        </div>
                      )
                    }


                    {
                      !loadingOptions
                      &&
                      amenities.length > 0
                      && (

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fit, minmax(190px, 1fr))",
                            gap: "10px",
                          }}
                        >

                          {amenities.map(
                            (amenity) => {

                              const amenityId =
                                String(
                                  amenity.id
                                );


                              const checked =
                                form.amenityIds
                                  .includes(
                                    amenityId
                                  );


                              return (

                                <label
                                  key={
                                    amenity.id
                                  }
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "10px",
                                    minHeight: "46px",
                                    padding: "10px 12px",
                                    border:
                                      checked
                                        ? "1px solid #2563eb"
                                        : "1px solid #e2e8f0",
                                    borderRadius: "10px",
                                    background:
                                      checked
                                        ? "#eff6ff"
                                        : "#ffffff",
                                    cursor: "pointer",
                                    color: "#334155",
                                    fontSize: "14px",
                                    fontWeight: checked
                                      ? "700"
                                      : "600",
                                  }}
                                >

                                  <input
                                    type="checkbox"
                                    checked={
                                      checked
                                    }
                                    onChange={
                                      () =>
                                        handleAmenityChange(
                                          amenity.id
                                        )
                                    }
                                  />


                                  <span>
                                    {amenity.name}
                                  </span>

                                </label>
                              );
                            }
                          )}

                        </div>
                      )
                    }


                    <small
                      className="consignment-help"
                      style={{
                        display: "block",
                        marginTop: "12px",
                      }}
                    >

                      Chọn ít nhất 1 tiện ích phù hợp với bất động sản.

                    </small>

                  </div>

                </div>

              </div>

            </div>


            {/* =========================================
                IMAGES
            ========================================= */}

            <div className="consignment-form-section">

              <FormSectionTitle
                icon={
                  <ImagePlus size={22} />
                }
                title="Hình ảnh bất động sản"
              />


              <div
                className={
                  `consignment-dropzone ${
                    dragActive
                      ? "drag-active"
                      : ""
                  }`
                }
                onClick={
                  () =>
                    fileInputRef
                      .current
                      ?.click()
                }
                onDragEnter={
                  handleDragEnter
                }
                onDragOver={
                  handleDragOver
                }
                onDragLeave={
                  handleDragLeave
                }
                onDrop={
                  handleDrop
                }
              >

                <input
                  ref={
                    fileInputRef
                  }
                  className="consignment-hidden-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={
                    (event) =>
                      addImages(
                        event.target.files
                      )
                  }
                />


                <div className="consignment-dropzone-icon">

                  <UploadCloud
                    size={30}
                  />

                </div>


                <strong>
                  Kéo và thả ảnh vào đây
                </strong>


                <p>
                  hoặc chọn nhiều ảnh từ máy tính
                </p>


                <button
                  className="consignment-select-image-button"
                  type="button"
                  onClick={
                    (event) => {

                      event.stopPropagation();

                      fileInputRef
                        .current
                        ?.click();
                    }
                  }
                >

                  Chọn ảnh từ máy

                </button>


                <small>

                  JPG, PNG hoặc WEBP • mỗi ảnh tối đa 10MB

                  <br />

                  Tối đa 20 ảnh cho một hồ sơ

                </small>

              </div>


              {/* =======================================
                  PREVIEW
              ======================================= */}

              {images.length > 0 && (

                <>

                  <div className="consignment-image-header">

                    <strong>
                      Ảnh đã chọn
                    </strong>


                    <span className="consignment-image-count">
                      {images.length}/{MAX_IMAGES} ảnh
                    </span>

                  </div>


                  <div className="consignment-image-grid">

                    {images.map(
                      (
                        item,
                        index
                      ) => (

                        <div
                          className="consignment-preview"
                          key={
                            item.id
                          }
                        >

                          <img
                            src={
                              item.preview
                            }
                            alt={
                              `Ảnh ký gửi ${index + 1}`
                            }
                          />


                          <span className="consignment-preview-index">
                            Ảnh {index + 1}
                          </span>


                          <button
                            className="consignment-remove-image"
                            type="button"
                            title="Xóa ảnh"
                            onClick={
                              () =>
                                removeImage(
                                  item.id
                                )
                            }
                          >

                            <X
                              size={17}
                            />

                          </button>

                        </div>
                      )
                    )}

                  </div>

                </>
              )}

            </div>


            {/* =========================================
                ACCOUNT
            ========================================= */}

            <div className="consignment-account-note">

              Hồ sơ đang được gửi bởi tài khoản:

              {" "}

              <strong>
                {user?.email || "Tài khoản hiện tại"}
              </strong>

              .

              {" "}

              Sau khi gửi thành công, hệ thống sẽ
              thông báo cho các Agent đang hoạt động.

            </div>


            {/* =========================================
                SUBMIT
            ========================================= */}

            <button
              className="consignment-submit"
              type="submit"
              disabled={
                submitting
                ||
                loadingOptions
              }
            >

              {submitting
                ? (
                  <>

                    <LoaderCircle
                      className="consignment-spin"
                      size={21}
                    />

                    Đang tải ảnh và gửi hồ sơ...

                  </>
                )
                : (
                  <>

                    <Send
                      size={20}
                    />

                    Gửi hồ sơ ký gửi

                  </>
                )
              }

            </button>

          </form>

        </section>

      </div>

    </main>
  );
}


/* =====================================================
   PROCESS CARD
===================================================== */

function ProcessCard({
  icon,
  title,
  description,
}) {

  return (

    <article className="consignment-process-card">

      <div className="consignment-process-icon">
        {icon}
      </div>


      <h3>
        {title}
      </h3>


      <p>
        {description}
      </p>

    </article>
  );
}


/* =====================================================
   SECTION TITLE
===================================================== */

function FormSectionTitle({
  icon,
  title,
}) {

  return (

    <div className="consignment-section-title">

      {icon}


      <h3>
        {title}
      </h3>

    </div>
  );
}


/* =====================================================
   FIELD
===================================================== */

function Field({
  label,
  required = false,
  full = false,
  children,
}) {

  return (

    <label
      className={
        `consignment-field ${
          full
            ? "full"
            : ""
        }`
      }
    >

      <span className="consignment-label">

        {label}


        {required && (

          <span className="consignment-required">
            {" "}*
          </span>
        )}

      </span>


      {children}

    </label>
  );
}


/* =====================================================
   HELPERS
===================================================== */

function normalizeList(data) {

  if (
    Array.isArray(data)
  ) {

    return data;
  }


  if (
    Array.isArray(
      data?.content
    )
  ) {

    return data.content;
  }


  if (
    Array.isArray(
      data?.items
    )
  ) {

    return data.items;
  }


  return [];
}


function emptyToNull(value) {

  if (
    value == null
    ||
    String(value)
      .trim()
      === ""
  ) {

    return null;
  }


  return String(value)
    .trim();
}


function numberOrNull(value) {

  if (
    value === ""
    ||
    value == null
  ) {

    return null;
  }


  const number =
    Number(
      value
    );


  return Number.isFinite(
    number
  )
    ? number
    : null;
}


function isNonNegativeInteger(value) {

  if (
    value === ""
    ||
    value == null
  ) {

    return false;
  }


  const number =
    Number(
      value
    );


  return (
    Number.isInteger(
      number
    )
    &&
    number >= 0
  );
}


function getErrorMessage(error) {

  const data =
    error?.response?.data;


  if (
    typeof data?.message
    === "string"
  ) {

    return data.message;
  }


  if (
    typeof data?.error
    === "string"
  ) {

    return data.error;
  }


  if (
    data?.errors
    &&
    typeof data.errors
      === "object"
  ) {

    const firstError =
      Object.values(
        data.errors
      )[0];


    if (firstError) {

      return String(
        firstError
      );
    }
  }


  if (
    error?.response?.status
    === 401
  ) {

    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }


  return (
    error?.message
    ||
    "Không thể gửi hồ sơ ký gửi."
  );
}