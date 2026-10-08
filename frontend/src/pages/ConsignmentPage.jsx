
import { useEffect, useState } from "react";

import {
  Link,
  Navigate,
} from "react-router-dom";

import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Headphones,
  LoaderCircle,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";

import http from "../api/http";
import { consignmentApi } from "../api/consignmentApi";
import { useAuth } from "../context/AuthContext";

// =====================================================
// FORM MAC DINH
// =====================================================

const initialForm = {
  fullName: "",
  phone: "",
  propertySelection: "",
  expectedPrice: "",
  address: "",
  description: "",
};

// =====================================================
// DINH DANG GIA
// =====================================================

const formatPrice = (value) => {
  const digits = String(value || "").replace(/\D/g, "");

  return digits.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    "."
  );
};

// =====================================================
// LAY THONG BAO LOI API
// =====================================================

const getErrorMessage = (error) => {
  const data = error?.response?.data;

  if (
    typeof data === "string" &&
    data.trim()
  ) {
    return data;
  }

  if (
    typeof data?.message === "string" &&
    data.message.trim()
  ) {
    return data.message;
  }

  if (
    typeof data?.error === "string" &&
    data.error.trim()
  ) {
    return data.error;
  }

  return "Không thể gửi yêu cầu ký gửi. Vui lòng thử lại.";
};

// =====================================================
// COMPONENT
// =====================================================

export default function ConsignmentPage() {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [form, setForm] = useState(initialForm);

  const [propertyTypes, setPropertyTypes] =
    useState([]);

  const [loadingTypes, setLoadingTypes] =
    useState(true);

  const [typesError, setTypesError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(null);

  // ===================================================
  // DIEN SAN THONG TIN TAI KHOAN
  // ===================================================

  useEffect(() => {
    if (!user) {
      return;
    }

    setForm((prev) => ({
      ...prev,
      fullName:
        prev.fullName || user.fullName || "",
      phone:
        prev.phone || user.phone || "",
    }));
  }, [user]);

  // ===================================================
  // TAI LOAI BAT DONG SAN
  // ===================================================

  useEffect(() => {
    if (authLoading || !isAuthenticated) {
      setLoadingTypes(false);
      return;
    }

    let cancelled = false;

    const loadPropertyTypes = async () => {
      try {
        setLoadingTypes(true);
        setTypesError("");

        const response = await http.get(
          "/property-types"
        );

        const data = response.data;

        const items = Array.isArray(data)
          ? data
          : Array.isArray(data?.content)
            ? data.content
            : Array.isArray(data?.data)
              ? data.data
              : [];

        const activeTypes = items.filter(
          (item) =>
            item?.id != null &&
            (!item.status ||
              item.status === "ACTIVE")
        );

        if (!cancelled) {
          setPropertyTypes(activeTypes);

          if (activeTypes.length === 0) {
            setTypesError(
              "Chưa có loại bất động sản khả dụng."
            );
          }
        }
      } catch (err) {
        console.error(
          "Load property types failed:",
          err
        );

        if (!cancelled) {
          setTypesError(
            "Không tải được danh sách loại bất động sản. Vui lòng tải lại trang."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingTypes(false);
        }
      }
    };

    loadPropertyTypes();

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  // ===================================================
  // CAP NHAT FORM
  // ===================================================

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess(null);
    }
  };

  // ===================================================
  // GUI KY GUI
  // ===================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");
    setSuccess(null);

    const fullName = form.fullName.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const description = form.description.trim();

    const price = form.expectedPrice.replace(
      /\D/g,
      ""
    );

    // KIEM TRA HO TEN
    if (!fullName) {
      setError("Vui lòng nhập họ và tên.");
      return;
    }

    // KIEM TRA SO DIEN THOAI
    if (!/^[0-9+()\s-]{8,20}$/.test(phone)) {
      setError(
        "Số điện thoại không hợp lệ (từ 8 đến 20 ký tự)."
      );
      return;
    }

    // KIEM TRA LOAI BDS
    if (!form.propertySelection) {
      setError(
        "Vui lòng chọn loại bất động sản."
      );
      return;
    }

    // KIEM TRA GIA
    if (!/^[1-9][0-9]*$/.test(price)) {
      setError(
        "Vui lòng nhập giá mong muốn lớn hơn 0."
      );
      return;
    }

    if (price.length > 16) {
      setError(
        "Giá mong muốn vượt quá giới hạn cho phép."
      );
      return;
    }

    // KIEM TRA DIA CHI
    if (!address) {
      setError(
        "Vui lòng nhập địa chỉ bất động sản."
      );
      return;
    }

    const [
      transactionType,
      propertyTypeValue,
    ] = form.propertySelection.split(":");

    const propertyTypeId = Number(
      propertyTypeValue
    );

    if (
      !["SALE", "RENT"].includes(
        transactionType
      ) ||
      !Number.isInteger(propertyTypeId) ||
      propertyTypeId <= 0
    ) {
      setError(
        "Loại bất động sản không hợp lệ."
      );
      return;
    }

    // =================================================
    // PAYLOAD GIU NGUYEN BACKEND HIEN TAI
    // =================================================

    const payload = {
      fullName,
      phone,
      transactionType,
      propertyTypeId,
      expectedPrice: price,
      address,
      description: description || null,
    };

    try {
      setSubmitting(true);

      const response =
        await consignmentApi.create(
          payload,
          []
        );

      setSuccess({
        id: response.data?.id || null,
      });

      // GIU THONG TIN KHACH
      setForm({
        fullName,
        phone,
        propertySelection: "",
        expectedPrice: "",
        address: "",
        description: "",
      });

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } catch (err) {
      console.error(
        "Consignment submit failed:",
        err
      );

      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  // ===================================================
  // KIEM TRA AUTH
  // ===================================================

  if (authLoading) {
    return (
      <div className="cg-page">
        <style>{styles}</style>

        <div className="cg-loading">
          <LoaderCircle
            className="cg-spin"
            size={22}
          />

          Đang kiểm tra tài khoản...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: "/consignment",
          },
          message:
            "Vui lòng đăng nhập để sử dụng chức năng ký gửi.",
        }}
      />
    );
  }

  // ===================================================
  // GIAO DIEN
  // ===================================================

  return (
    <div className="cg-page">
      <style>{styles}</style>

      <div className="cg-container">

        {/* =========================================
            HERO
        ========================================= */}

        <section className="cg-hero">
          <div className="cg-hero-content">

            <div className="cg-eyebrow">
              <Building2 size={15} />

              DỊCH VỤ KÝ GỬI BẤT ĐỘNG SẢN
            </div>

            <h1>
              Ký gửi bất động sản
            </h1>

            <p>
              Bạn muốn bán hoặc cho thuê bất động sản?
              Chỉ cần cung cấp một vài thông tin cơ bản,
              đội ngũ tư vấn sẽ tiếp nhận và liên hệ hỗ trợ.
            </p>

            {/* NUT CHON NHAN VIEN TU VAN */}

            <Link
              to="/consultants"
              className="cg-hero-consult"
            >
              <Headphones size={19} />

              <span>
                Chọn nhân viên tư vấn
              </span>

              <ArrowRight size={18} />
            </Link>

          </div>
        </section>

        {/* =========================================
            NOI DUNG
        ========================================= */}

        <div className="cg-layout">

          {/* =======================================
              FORM KY GUI
          ======================================= */}

          <main className="cg-card cg-form-card">

            <div className="cg-section-title">
              <div className="cg-title-icon">
                <ClipboardCheck size={24} />
              </div>

              <div>
                <h2>
                  Thông tin ký gửi
                </h2>

                <p>
                  Điền thông tin bên dưới
                  để gửi yêu cầu.
                </p>
              </div>
            </div>

            {/* =====================================
                THONG BAO THANH CONG
            ===================================== */}

            {success && (
              <div
                className="cg-alert cg-alert-success"
                role="status"
              >
                <CheckCircle2 size={21} />

                <div>
                  <strong>
                    Gửi ký gửi thành công!
                  </strong>

                  Yêu cầu của bạn đã được ghi nhận.
                  Đội ngũ Agent có thể xem hồ sơ
                  trên hệ thống và sẽ liên hệ
                  để tư vấn.

                  {success.id && (
                    <div>
                      Mã yêu cầu:{" "}
                      <strong>
                        #{success.id}
                      </strong>
                    </div>
                  )}

                  <div className="cg-success-consult">
                    <Link to="/consultants">
                      <Headphones size={16} />
                      Liên hệ nhân viên tư vấn
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* =====================================
                THONG BAO LOI
            ===================================== */}

            {(error || typesError) && (
              <div
                className="cg-alert cg-alert-error"
                role="alert"
              >
                <span>
                  {error || typesError}
                </span>
              </div>
            )}

            {/* =====================================
                FORM
            ===================================== */}

            <form
              onSubmit={handleSubmit}
              noValidate
            >

              {/* 1 + 2 */}

              <div className="cg-grid">

                {/* HO VA TEN */}

                <div className="cg-field">
                  <label htmlFor="cg-fullname">
                    1. Họ và tên
                    <span className="cg-required">
                      *
                    </span>
                  </label>

                  <div className="cg-input-wrap">
                    <UserRound
                      size={18}
                      className="cg-input-icon"
                    />

                    <input
                      id="cg-fullname"
                      className="cg-input cg-with-icon"
                      type="text"
                      placeholder="Nhập họ và tên của bạn"
                      maxLength={150}
                      autoComplete="name"
                      required
                      value={form.fullName}
                      onChange={(e) =>
                        updateField(
                          "fullName",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>

                {/* PHONE */}

                <div className="cg-field">
                  <label htmlFor="cg-phone">
                    2. Số điện thoại
                    <span className="cg-required">
                      *
                    </span>
                  </label>

                  <div className="cg-input-wrap">
                    <Phone
                      size={18}
                      className="cg-input-icon"
                    />

                    <input
                      id="cg-phone"
                      className="cg-input cg-with-icon"
                      type="tel"
                      placeholder="Ví dụ: 0912345678"
                      maxLength={20}
                      autoComplete="tel"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        updateField(
                          "phone",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>

              </div>

              {/* 3 + 4 */}

              <div className="cg-grid">

                {/* LOAI BDS */}

                <div className="cg-field">
                  <label htmlFor="cg-property-type">
                    3. Loại bất động sản
                    <span className="cg-required">
                      *
                    </span>
                  </label>

                  <div className="cg-input-wrap">
                    <Building2
                      size={18}
                      className="cg-input-icon"
                    />

                    <select
                      id="cg-property-type"
                      className="cg-select cg-with-icon"
                      value={form.propertySelection}
                      required
                      disabled={
                        loadingTypes ||
                        !!typesError
                      }
                      onChange={(e) =>
                        updateField(
                          "propertySelection",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        {loadingTypes
                          ? "Đang tải danh sách..."
                          : "Chọn loại bất động sản"}
                      </option>

                      <optgroup label="Ký gửi bán">
                        {propertyTypes.map(
                          (item) => (
                            <option
                              key={`SALE-${item.id}`}
                              value={`SALE:${item.id}`}
                            >
                              Bán {item.name}
                            </option>
                          )
                        )}
                      </optgroup>

                      <optgroup label="Ký gửi cho thuê">
                        {propertyTypes.map(
                          (item) => (
                            <option
                              key={`RENT-${item.id}`}
                              value={`RENT:${item.id}`}
                            >
                              Cho thuê {item.name}
                            </option>
                          )
                        )}
                      </optgroup>
                    </select>
                  </div>

                  <small className="cg-hint">
                    Chọn loại BĐS và nhu cầu
                    bán hoặc cho thuê.
                  </small>
                </div>

                {/* GIA MONG MUON */}

                <div className="cg-field">
                  <label htmlFor="cg-price">
                    4. Giá mong muốn
                    <span className="cg-required">
                      *
                    </span>
                  </label>

                  <div className="cg-input-wrap">
                    <Wallet
                      size={18}
                      className="cg-input-icon"
                    />

                    <input
                      id="cg-price"
                      className="cg-input cg-with-icon"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ví dụ: 2.500.000.000"
                      required
                      value={formatPrice(
                        form.expectedPrice
                      )}
                      onChange={(e) =>
                        updateField(
                          "expectedPrice",
                          e.target.value.replace(
                            /\D/g,
                            ""
                          )
                        )
                      }
                    />
                  </div>

                  <small className="cg-hint">
                    Đơn vị: VNĐ. Giá sẽ tự động
                    phân cách hàng nghìn.
                  </small>
                </div>

              </div>

              {/* 5. DIA CHI */}

              <div className="cg-field">
                <label htmlFor="cg-address">
                  5. Địa chỉ bất động sản
                  <span className="cg-required">
                    *
                  </span>
                </label>

                <div className="cg-input-wrap">
                  <MapPin
                    size={18}
                    className="cg-input-icon"
                  />

                  <input
                    id="cg-address"
                    className="cg-input cg-with-icon"
                    type="text"
                    placeholder="Ví dụ: 123 Nguyễn Tất Thành, Quy Nhơn, Gia Lai"
                    maxLength={500}
                    required
                    value={form.address}
                    onChange={(e) =>
                      updateField(
                        "address",
                        e.target.value
                      )
                    }
                  />
                </div>

                <small className="cg-hint">
                  Chỉ cần nhập địa chỉ bằng văn bản,
                  không yêu cầu chọn vị trí trên bản đồ.
                </small>
              </div>

              {/* 6. MO TA THEM */}

              <div className="cg-field">
                <label htmlFor="cg-description">
                  6. Mô tả thêm (không bắt buộc)
                </label>

                <textarea
                  id="cg-description"
                  className="cg-textarea"
                  placeholder="Bạn có thể ghi thêm thông tin về bất động sản hoặc yêu cầu tư vấn..."
                  maxLength={3000}
                  value={form.description}
                  onChange={(e) =>
                    updateField(
                      "description",
                      e.target.value
                    )
                  }
                />

                <small className="cg-hint">
                  {form.description.length}/3000 ký tự
                </small>
              </div>

              {/* THONG BAO BAO MAT */}

              <div className="cg-note">
                <ShieldCheck size={19} />

                <span>
                  Thông tin liên hệ của bạn sẽ được
                  sử dụng để tiếp nhận và tư vấn ký
                  gửi bất động sản. Vui lòng kiểm tra
                  lại trước khi xác nhận.
                </span>
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="cg-submit"
                disabled={
                  submitting ||
                  loadingTypes ||
                  !!typesError
                }
              >
                {submitting ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="cg-spin"
                    />

                    Đang gửi yêu cầu...
                  </>
                ) : (
                  <>
                    <Send size={19} />

                    Xác nhận ký gửi

                    <ArrowRight size={18} />
                  </>
                )}
              </button>

            </form>

          </main>

          {/* =======================================
              SIDEBAR
          ======================================= */}

          <aside className="cg-side">

            {/* =====================================
                CHON NHAN VIEN TU VAN
                PHAN MOI
            ===================================== */}

            <div className="cg-card cg-consult-card">

              <div className="cg-consult-icon">
                <Headphones size={25} />
              </div>

              <span className="cg-consult-eyebrow">
                HỖ TRỢ KÝ GỬI
              </span>

              <h3>
                Bạn cần chuyên viên tư vấn?
              </h3>

              <p>
                Chọn nhân viên để được hỗ trợ trực tiếp
                qua Hotline hoặc Zalo trước và sau
                khi ký gửi bất động sản.
              </p>

              <Link
                to="/consultants"
                className="cg-consult-link"
              >
                <span>
                  Chọn nhân viên tư vấn
                </span>

                <ArrowRight size={18} />
              </Link>

              <div className="cg-consult-hotline">
                <Phone size={15} />

                <span>
                  Hotline: 0931 589 777
                </span>
              </div>

            </div>

            {/* =====================================
                QUY TRINH KY GUI
            ===================================== */}

            <div className="cg-card cg-side-card">
              <h3>
                Quy trình ký gửi
              </h3>

              <div className="cg-step">
                <div className="cg-step-number">
                  01
                </div>

                <div>
                  <strong>
                    Điền thông tin
                  </strong>

                  <p>
                    Cung cấp thông tin cơ bản
                    của bất động sản.
                  </p>
                </div>
              </div>

              <div className="cg-step">
                <div className="cg-step-number">
                  02
                </div>

                <div>
                  <strong>
                    Tiếp nhận hồ sơ
                  </strong>

                  <p>
                    Yêu cầu được ghi nhận trong
                    hệ thống quản lý của Agent.
                  </p>
                </div>
              </div>

              <div className="cg-step">
                <div className="cg-step-number">
                  03
                </div>

                <div>
                  <strong>
                    Liên hệ tư vấn
                  </strong>

                  <p>
                    Agent xem thông tin và
                    liên hệ với bạn để trao đổi
                    chi tiết.
                  </p>
                </div>
              </div>
            </div>

            {/* =====================================
                VI SAO NEN KY GUI
            ===================================== */}

            <div className="cg-card cg-side-card">
              <h3>
                Vì sao nên ký gửi?
              </h3>

              <div className="cg-benefit">
                <BadgeCheck size={20} />

                <div>
                  <strong>
                    Thủ tục đơn giản
                  </strong>

                  <p>
                    Chỉ cần cung cấp 6 thông tin
                    cơ bản, không cần tải ảnh
                    hay nhập tọa độ.
                  </p>
                </div>
              </div>

              <div className="cg-benefit">
                <Headphones size={20} />

                <div>
                  <strong>
                    Hỗ trợ tư vấn
                  </strong>

                  <p>
                    Đội ngũ Agent tiếp nhận thông tin
                    và hỗ trợ những bước tiếp theo.
                  </p>
                </div>
              </div>

              <div className="cg-benefit">
                <ShieldCheck size={20} />

                <div>
                  <strong>
                    Quản lý tập trung
                  </strong>

                  <p>
                    Hồ sơ được lưu trên hệ thống
                    để thuận tiện cho việc
                    theo dõi và xử lý.
                  </p>
                </div>
              </div>
            </div>

          </aside>
        </div>
      </div>
    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

const styles = `

.cg-page {
  --cg-red: #b91c32;
  --cg-dark: #181c2a;
  --cg-muted: #697386;

  min-height: 100vh;
  padding: 48px 20px 90px;

  background: #f8f9fc;
  color: var(--cg-dark);

  font-family: inherit;
}

.cg-page * {
  box-sizing: border-box;
}

/* =====================================================
   CONTAINER
===================================================== */

.cg-container {
  max-width: 1140px;
  margin: 0 auto;
}

/* =====================================================
   HERO
===================================================== */

.cg-hero {
  position: relative;
  overflow: hidden;

  padding: 48px 52px;

  border-radius: 26px;

  background:
    linear-gradient(
      120deg,
      #93152a,
      #cf2940
    );

  color: white;

  box-shadow:
    0 16px 36px rgba(145,21,42,.14);
}

.cg-hero::after {
  content: "";

  position: absolute;

  width: 340px;
  height: 340px;

  right: -90px;
  top: -155px;

  border-radius: 50%;

  border:
    55px solid rgba(255,255,255,.08);

  pointer-events: none;
}

.cg-hero-content {
  position: relative;
  z-index: 1;

  max-width: 690px;
}

.cg-eyebrow {
  display: inline-flex;
  align-items: center;

  gap: 8px;
  padding: 8px 13px;

  border:
    1px solid rgba(255,255,255,.28);

  border-radius: 30px;

  background: rgba(255,255,255,.10);

  font-size: 12px;
  font-weight: 700;
  letter-spacing: .6px;
}

.cg-hero h1 {
  margin: 22px 0 13px;

  color: white;

  font-size:
    clamp(30px,4vw,44px);

  font-weight: 800;
  line-height: 1.2;
  letter-spacing: -.8px;
}

.cg-hero p {
  margin: 0;

  max-width: 540px;

  color: rgba(255,255,255,.88);

  font-size: 15px;
  line-height: 1.8;
}

/* =====================================================
   HERO CONSULT BUTTON - NEW
===================================================== */

.cg-hero-consult {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;

  min-height: 50px;
  margin-top: 25px;
  padding: 12px 20px;

  border:
    1px solid rgba(255,255,255,.86);

  border-radius: 12px;

  background: #ffffff;
  color: #a71930;

  font-size: 14px;
  font-weight: 800;
  text-decoration: none;

  box-shadow:
    0 8px 24px rgba(73,3,18,.12);

  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease;
}

.cg-hero-consult:hover {
  transform: translateY(-2px);

  background: #fff5f7;
  color: #93152a;

  box-shadow:
    0 13px 28px rgba(73,3,18,.20);
}

/* =====================================================
   LAYOUT
===================================================== */

.cg-layout {
  display: grid;

  grid-template-columns:
    minmax(0,1fr) 310px;

  gap: 25px;
  align-items: start;

  margin-top: 28px;
}

/* =====================================================
   CARD
===================================================== */

.cg-card {
  background: #fff;

  border: 1px solid #edf0f4;
  border-radius: 22px;

  box-shadow:
    0 8px 35px rgba(17,24,39,.035);
}

.cg-form-card {
  padding: 34px 38px 38px;
}

/* =====================================================
   SECTION TITLE
===================================================== */

.cg-section-title {
  display: flex;
  align-items: center;

  gap: 13px;
  margin-bottom: 28px;
}

.cg-title-icon {
  width: 48px;
  height: 48px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 14px;

  background: #fff0f2;
  color: var(--cg-red);
}

.cg-section-title h2 {
  margin: 0 0 5px;

  font-size: 22px;
  font-weight: 800;

  color: var(--cg-dark);
}

.cg-section-title p {
  margin: 0;

  color: var(--cg-muted);

  font-size: 13px;
  line-height: 1.6;
}

/* =====================================================
   FORM GRID
===================================================== */

.cg-grid {
  display: grid;

  grid-template-columns:
    repeat(2,minmax(0,1fr));

  gap: 22px;
}

.cg-field {
  min-width: 0;
  margin-bottom: 22px;
}

.cg-field label {
  display: block;

  margin-bottom: 9px;

  color: #283044;

  font-size: 13px;
  font-weight: 700;
}

.cg-required {
  margin-left: 3px;
  color: #dc2626;
}

/* =====================================================
   INPUT
===================================================== */

.cg-input-wrap {
  position: relative;
}

.cg-input-icon {
  position: absolute;

  top: 15px;
  left: 15px;

  color: #98a2b3;
  pointer-events: none;
}

.cg-input,
.cg-select,
.cg-textarea {
  display: block;

  width: 100%;
  min-width: 0;
  min-height: 49px;

  padding: 12px 15px;

  border: 1px solid #dfe3ea;
  border-radius: 11px;

  background: #fff;
  color: #202638;

  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;

  outline: none;

  transition:
    border-color .2s ease,
    box-shadow .2s ease;
}

.cg-with-icon {
  padding-left: 43px;
}

.cg-input::placeholder,
.cg-textarea::placeholder {
  color: #a0a8b5;
}

.cg-input:focus,
.cg-select:focus,
.cg-textarea:focus {
  border-color: #cf344c;

  box-shadow:
    0 0 0 4px rgba(185,28,50,.08);
}

.cg-input:disabled,
.cg-select:disabled {
  background: #f6f7f9;
  cursor: not-allowed;
}

.cg-textarea {
  min-height: 124px;
  resize: vertical;
}

.cg-hint {
  display: block;
  margin-top: 7px;

  color: #8992a2;

  font-size: 12px;
  line-height: 1.5;
}

/* =====================================================
   NOTE
===================================================== */

.cg-note {
  display: flex;
  align-items: flex-start;

  gap: 11px;
  margin: 5px 0 23px;

  padding: 14px 15px;

  border: 1px solid #f5dee2;
  border-radius: 11px;

  background: #fff8f9;

  color: #81505a;

  font-size: 12px;
  line-height: 1.7;
}

.cg-note svg {
  flex-shrink: 0;
  margin-top: 2px;

  color: var(--cg-red);
}

/* =====================================================
   SUBMIT
===================================================== */

.cg-submit {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 10px;

  width: 100%;
  min-height: 54px;

  border: 0;
  border-radius: 12px;

  background: var(--cg-red);
  color: white;

  font: inherit;
  font-size: 15px;
  font-weight: 800;

  cursor: pointer;

  transition:
    background .2s ease,
    transform .2s ease;
}

.cg-submit:hover:not(:disabled) {
  background: #951327;
  transform: translateY(-1px);
}

.cg-submit:disabled {
  opacity: .65;
  cursor: not-allowed;
}

/* =====================================================
   ALERT
===================================================== */

.cg-alert {
  display: flex;
  align-items: flex-start;

  gap: 11px;

  padding: 15px;
  margin-bottom: 23px;

  border-radius: 11px;

  font-size: 13px;
  line-height: 1.7;
}

.cg-alert-error {
  background: #fff1f2;
  border: 1px solid #fecdd3;

  color: #9f1239;
}

.cg-alert-success {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;

  color: #065f46;
}

.cg-alert svg {
  flex-shrink: 0;
  margin-top: 2px;
}

.cg-alert strong {
  display: block;
  margin-bottom: 3px;
}

/* =====================================================
   SUCCESS CONSULT BUTTON - NEW
===================================================== */

.cg-success-consult {
  margin-top: 12px;
}

.cg-success-consult a {
  display: inline-flex;
  align-items: center;

  gap: 7px;
  padding: 8px 10px;

  border: 1px solid #b7dfc9;
  border-radius: 8px;

  background: #ffffff;
  color: #17683d;

  font-size: 12px;
  font-weight: 750;
  text-decoration: none;
}

.cg-success-consult a:hover {
  background: #dff8eb;
}

/* =====================================================
   SIDEBAR
===================================================== */

.cg-side {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cg-side-card {
  padding: 27px 24px;
}

.cg-side-card h3 {
  margin: 0 0 21px;

  font-size: 17px;
  font-weight: 800;
}

/* =====================================================
   CONSULT CARD - NEW
===================================================== */

.cg-consult-card {
  padding: 25px 22px;

  border-color: #f4d0d6;

  background:
    linear-gradient(
      155deg,
      #ffffff,
      #fff6f7
    );
}

.cg-consult-icon {
  width: 48px;
  height: 48px;

  display: grid;
  place-items: center;

  margin-bottom: 13px;

  border-radius: 13px;

  background: #ffe4e8;
  color: var(--cg-red);
}

.cg-consult-eyebrow {
  color: var(--cg-red);

  font-size: 10px;
  font-weight: 850;

  letter-spacing: .12em;
}

.cg-consult-card h3 {
  margin: 8px 0 9px;

  color: #292633;

  font-size: 18px;
  font-weight: 850;
  line-height: 1.35;
}

.cg-consult-card p {
  margin: 0;

  color: #697386;

  font-size: 12px;
  line-height: 1.7;
}

.cg-consult-link {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 8px;

  min-height: 46px;

  margin-top: 20px;
  padding: 10px;

  border-radius: 10px;

  background: var(--cg-red);
  color: #fff;

  font-size: 13px;
  font-weight: 800;

  text-align: center;
  text-decoration: none;

  transition:
    transform .2s ease,
    background .2s ease;
}

.cg-consult-link:hover {
  background: #951327;
  color: #fff;

  transform: translateY(-1px);
}

.cg-consult-hotline {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  margin-top: 14px;

  color: #96515d;

  font-size: 12px;
  font-weight: 750;
}

/* =====================================================
   QUY TRINH
===================================================== */

.cg-step {
  display: flex;
  align-items: flex-start;

  gap: 13px;
  padding-bottom: 23px;
}

.cg-step:last-child {
  padding-bottom: 0;
}

.cg-step-number {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: grid;
  place-items: center;

  border-radius: 10px;

  background: #fff0f2;
  color: var(--cg-red);

  font-size: 13px;
  font-weight: 800;
}

.cg-step strong {
  display: block;

  margin: 1px 0 5px;

  font-size: 13px;
}

.cg-step p {
  margin: 0;

  color: var(--cg-muted);

  font-size: 12px;
  line-height: 1.7;
}

/* =====================================================
   BENEFITS
===================================================== */

.cg-benefit {
  display: flex;
  align-items: flex-start;

  gap: 13px;
  padding: 17px 0;

  border-bottom: 1px solid #f0f1f4;
}

.cg-benefit:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.cg-benefit svg {
  flex-shrink: 0;
  color: var(--cg-red);
}

.cg-benefit strong {
  display: block;

  margin-bottom: 4px;

  font-size: 13px;
}

.cg-benefit p {
  margin: 0;

  color: var(--cg-muted);

  font-size: 12px;
  line-height: 1.7;
}

/* =====================================================
   LOADING
===================================================== */

.cg-loading {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 10px;
  min-height: 280px;

  color: #64748b;
  font-size: 14px;
}

.cg-spin {
  animation: cg-spin 1s linear infinite;
}

@keyframes cg-spin {
  to {
    transform: rotate(360deg);
  }
}

/* =====================================================
   RESPONSIVE
===================================================== */

@media (max-width: 900px) {
  .cg-layout {
    grid-template-columns: 1fr;
  }

  .cg-side {
    display: grid;

    grid-template-columns:
      repeat(2,minmax(0,1fr));
  }

  .cg-consult-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .cg-page {
    padding: 18px 12px 50px;
  }

  .cg-hero {
    padding: 32px 24px;
    border-radius: 18px;
  }

  .cg-hero-consult {
    width: 100%;
    padding: 12px;

    font-size: 13px;
  }

  .cg-form-card {
    padding: 26px 20px;
  }

  .cg-grid,
  .cg-side {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .cg-section-title h2 {
    font-size: 19px;
  }

  .cg-side {
    display: flex;
    gap: 16px;
  }

  .cg-consult-card {
    padding: 24px 20px;
  }
}

`;
