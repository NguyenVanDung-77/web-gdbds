
import { useEffect, useRef, useState } from "react";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Building2,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  UserRoundCheck,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import phoGiamDoc1Image from "../assets/phoGiamDoc1.png";
import phoGiamDoc2Image from "../assets/phoGiamDoc2.png";

// =====================================================
// THONG TIN LIEN HE MAC DINH
//
// Hai nhan vien dung chung Hotline va Zalo.
// =====================================================

const HOTLINE = "0931589777";

const ZALO_URL = `https://zalo.me/${HOTLINE}`;

// =====================================================
// DANH SACH NHAN VIEN TU VAN
// =====================================================

const CONSULTANTS = [
  {
    id: 1,

    name: "TRẦN QUỐC TÀU",

    role: "PHÓ GIÁM ĐỐC",

    position: "Phó Giám đốc Vạn Tín Land",

    specialty: "Tư vấn đầu tư & thị trường",

    description:
      "Đồng hành cùng khách hàng trong quá trình tìm hiểu dự án, lựa chọn sản phẩm và phân tích nhu cầu bất động sản phù hợp.",

    image: phoGiamDoc1Image,

    icon: Target,

    phone: HOTLINE,

    zaloUrl: ZALO_URL,
  },

  {
    id: 2,

    name: "MINH HẰNG",

    role: "PHÓ GIÁM ĐỐC",

    position: "Phó Giám đốc Vạn Tín Land",

    specialty: "Tư vấn khách hàng & dịch vụ",

    description:
      "Hỗ trợ khách hàng tìm hiểu thông tin dự án, sản phẩm và những nội dung cần thiết trong quá trình lựa chọn bất động sản.",

    image: phoGiamDoc2Image,

    icon: ShieldCheck,

    phone: HOTLINE,

    zaloUrl: ZALO_URL,
  },
];

// =====================================================
// CONSULTANTS PAGE
// =====================================================

export default function ConsultantsPage() {
  const [
    selectedConsultant,
    setSelectedConsultant,
  ] = useState(null);

  const {
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const navigate = useNavigate();

  const location = useLocation();

  // ===================================================
  // CHON NHAN VIEN TU VAN
  //
  // Chua dang nhap -> Chuyen trang Login.
  // Da dang nhap -> Hien thong tin lien he.
  // ===================================================

  const handleSelect = (consultant) => {
    if (authLoading) {
      return;
    }

    if (!isAuthenticated) {
      navigate("/login", {
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },

          message:
            "Vui lòng đăng nhập để xem thông tin và liên hệ chuyên viên tư vấn.",
        },
      });

      return;
    }

    setSelectedConsultant(consultant);
  };

  // ===================================================
  // DONG MODAL NEU KHONG CON DANG NHAP
  // ===================================================

  useEffect(() => {
    if (!isAuthenticated) {
      setSelectedConsultant(null);
    }
  }, [isAuthenticated]);

  // ===================================================
  // GIAO DIEN
  // ===================================================

  return (
    <>
      <style>{PAGE_STYLES}</style>

      <main className="vt-consult-page">

        {/* ===========================================
            HERO
        =========================================== */}

        <section className="vt-consult-hero">

          <div
            className="vt-consult-hero-pattern"
            aria-hidden="true"
          />

          <div
            className="vt-consult-hero-glow one"
            aria-hidden="true"
          />

          <div
            className="vt-consult-hero-glow two"
            aria-hidden="true"
          />

          <div className="vt-consult-container vt-consult-hero-inner">

            {/* HERO CONTENT */}

            <div className="vt-consult-hero-content">

              <div className="vt-consult-eyebrow">
                <Building2 size={16} />
                VẠN TÍN LAND
              </div>

              <h1>
                Chọn chuyên viên{" "}

                <span>
                  tư vấn cho bạn
                </span>
              </h1>

              <p>
                Mỗi khách hàng có một nhu cầu khác nhau.
                Hãy lựa chọn chuyên viên bạn muốn liên hệ
                để được hỗ trợ trực tiếp về dự án, sản phẩm
                và thông tin bất động sản.
              </p>

              <div className="vt-consult-benefits">

                <div>
                  <CheckCircle2 size={17} />
                  Tư vấn trực tiếp
                </div>

                <div>
                  <CheckCircle2 size={17} />
                  Hỗ trợ nhanh chóng
                </div>

                <div>
                  <CheckCircle2 size={17} />
                  Hoàn toàn miễn phí
                </div>

              </div>
            </div>

            {/* HERO PEOPLE */}

            <div className="vt-consult-hero-people">

              <div className="vt-consult-hero-circle" />

              <div className="vt-consult-person person-one">
                <img
                  src={phoGiamDoc1Image}
                  alt="Trần Quốc Tàu"
                />
              </div>

              <div className="vt-consult-person person-two">
                <img
                  src={phoGiamDoc2Image}
                  alt="Minh Hằng"
                />
              </div>

              <div className="vt-consult-hero-float">

                <div className="vt-consult-hero-float-icon">
                  <UserRoundCheck size={21} />
                </div>

                <div>
                  <strong>02</strong>

                  <span>
                    Chuyên viên tư vấn
                  </span>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* ===========================================
            DANH SACH NHAN VIEN
        =========================================== */}

        <section className="vt-consult-main">

          <div className="vt-consult-container">

            {/* HEADING */}

            <div className="vt-consult-heading">

              <span>
                CHUYÊN VIÊN TƯ VẤN
              </span>

              <h2>
                Bạn muốn được{" "}

                <strong>
                  ai hỗ trợ?
                </strong>
              </h2>

              <p>
                Chọn chuyên viên để xem thông tin,
                gọi Hotline hoặc mở Zalo trò chuyện.
                Bạn cần đăng nhập trước khi liên hệ.
              </p>

            </div>

            {/* CARDS */}

            <div className="vt-consult-grid">

              {CONSULTANTS.map((consultant) => (
                <ConsultantCard
                  key={consultant.id}
                  consultant={consultant}
                  selected={
                    selectedConsultant?.id === consultant.id
                  }
                  onSelect={handleSelect}
                />
              ))}

            </div>

            {/* BOTTOM NOTE */}

            <div className="vt-consult-bottom-note">

              <div className="vt-consult-bottom-note-icon">
                <Sparkles size={20} />
              </div>

              <div>

                <strong>
                  Bạn chưa biết nên chọn ai?
                </strong>

                <p>
                  Cả hai chuyên viên đều có thể hỗ trợ
                  thông tin về dự án, sản phẩm và ký gửi
                  bất động sản tại Vạn Tín Land.
                  Bạn có thể chọn bất kỳ chuyên viên nào
                  để được hỗ trợ.
                </p>

              </div>
            </div>

          </div>
        </section>

      </main>

      {/* ===========================================
          MODAL THONG TIN TU VAN
          CHI HIEN THI KHI DA DANG NHAP
      =========================================== */}

      {selectedConsultant && isAuthenticated && (
        <ContactModal
          consultant={selectedConsultant}
          onClose={() =>
            setSelectedConsultant(null)
          }
        />
      )}

    </>
  );
}

// =====================================================
// CONSULTANT CARD
// =====================================================

function ConsultantCard({
  consultant,
  selected,
  onSelect,
}) {
  const Icon = consultant.icon;

  const open = () => {
    onSelect(consultant);
  };

  return (
    <article
      className={`vt-consult-card ${
        selected ? "selected" : ""
      }`}
    >

      {/* PHOTO */}

      <div className="vt-consult-card-photo">

        <div className="vt-consult-photo-circle" />

        <div className="vt-consult-photo-line" />

        <img
          src={consultant.image}
          alt={consultant.name}
        />

        <div className="vt-consult-role">
          <Icon size={14} />
          {consultant.role}
        </div>

        {selected && (
          <div className="vt-consult-selected-badge">
            <CheckCircle2 size={14} />
            Đã chọn
          </div>
        )}

      </div>

      {/* CONTENT */}

      <div className="vt-consult-card-content">

        <span className="vt-consult-company">
          VẠN TÍN LAND
        </span>

        <h3>
          {consultant.name}
        </h3>

        <strong className="vt-consult-position">
          {consultant.position}
        </strong>

        <div className="vt-consult-specialty">
          <CheckCircle2 size={15} />
          {consultant.specialty}
        </div>

        <p>
          {consultant.description}
        </p>

        <button
          type="button"
          onClick={open}
        >
          <span>
            Xem thông tin tư vấn
          </span>

          <ChevronRight size={18} />
        </button>

      </div>

    </article>
  );
}

// =====================================================
// CONTACT MODAL
// =====================================================

function ContactModal({
  consultant,
  onClose,
}) {
  const Icon = consultant.icon;

  const closeButtonRef = useRef(null);

  // ===================================================
  // DONG MODAL BANG PHIM ESC
  // ===================================================

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      onKeyDown
    );

    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener(
        "keydown",
        onKeyDown
      );
    };
  }, [onClose]);

  return (
    <div
      className="vt-consult-modal-backdrop"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget
        ) {
          onClose();
        }
      }}
    >

      <div
        className="vt-consult-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Thông tin tư vấn của ${consultant.name}`}
      >

        {/* CLOSE */}

        <button
          ref={closeButtonRef}
          type="button"
          className="vt-consult-modal-close"
          onClick={onClose}
          aria-label="Đóng thông tin tư vấn"
        >
          <X size={22} />
        </button>

        <div className="vt-consult-modal-layout">

          {/* =====================================
              LARGE PROFILE
          ===================================== */}

          <aside className="vt-consult-modal-profile">

            <div className="vt-consult-modal-photo">

              <div className="vt-consult-modal-photo-circle" />

              <img
                src={consultant.image}
                alt={consultant.name}
              />

              <div className="vt-consult-modal-role">
                <Icon size={15} />
                {consultant.role}
              </div>

            </div>

            <div className="vt-consult-modal-profile-info">

              <span>
                CHUYÊN VIÊN ĐÃ CHỌN
              </span>

              <h2>
                {consultant.name}
              </h2>

              <strong>
                {consultant.position}
              </strong>

              <div className="vt-consult-modal-specialty">
                <CheckCircle2 size={16} />
                {consultant.specialty}
              </div>

              <p>
                {consultant.description}
              </p>

            </div>

          </aside>

          {/* =====================================
              CONTACT AREA
          ===================================== */}

          <section className="vt-consult-modal-content">

            {/* HEADER */}

            <div className="vt-consult-modal-content-head">

              <span>
                THÔNG TIN TƯ VẤN
              </span>

              <h3>
                Liên hệ trực tiếp với chuyên viên
              </h3>

              <p>
                Bạn đã chọn{" "}

                <strong>
                  {consultant.name}
                </strong>

                . Hãy gọi Hotline hoặc nhắn Zalo
                theo thông tin bên dưới.
              </p>

            </div>

            {/* INTRO */}

            <div className="vt-consult-modal-intro">

              <MessageCircle size={21} />

              <div>
                <strong>
                  Kết nối cùng Vạn Tín Land
                </strong>

                <p>
                  Hotline và Zalo đang dùng chung
                  số 0931 589 777. Nhấn vào hình thức
                  liên hệ bạn muốn sử dụng.
                </p>
              </div>

            </div>

            {/* =====================================
                HOTLINE / ZALO
            ===================================== */}

            <div className="vt-consult-contact-options">

              {/* HOTLINE */}

              <a
                href={`tel:${consultant.phone}`}
                className="vt-consult-contact-option hotline"
                aria-label={`Gọi ${consultant.name} qua số ${consultant.phone}`}
              >

                <div className="vt-consult-contact-icon">
                  <Phone size={27} />
                </div>

                <div className="vt-consult-contact-data">

                  <span>
                    HOTLINE
                  </span>

                  <strong>
                    {consultant.phone}
                  </strong>

                  <small>
                    Nhấn để gọi điện trực tiếp
                  </small>

                </div>

                <ChevronRight size={23} />

              </a>

              {/* ZALO */}

              <a
                href={consultant.zaloUrl}
                className="vt-consult-contact-option zalo"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Mở Zalo liên hệ ${consultant.name}`}
              >

                <div className="vt-consult-contact-icon">
                  <MessageCircle size={27} />
                </div>

                <div className="vt-consult-contact-data">

                  <span>
                    ZALO · {consultant.phone}
                  </span>

                  <strong>
                    Nhắn tin qua Zalo
                  </strong>

                  <small>
                    Mở Zalo để trò chuyện
                  </small>

                </div>

                <ExternalLink size={21} />

              </a>

            </div>

            {/* SUPPORT GRID */}

            <div className="vt-consult-support-grid">

              <div>
                <UserRoundCheck size={20} />

                <span>
                  <strong>
                    Tư vấn riêng
                  </strong>

                  Trao đổi trực tiếp với chuyên viên.
                </span>
              </div>

              <div>
                <ShieldCheck size={20} />

                <span>
                  <strong>
                    Minh bạch
                  </strong>

                  Thông tin liên hệ rõ ràng,
                  dễ sử dụng.
                </span>
              </div>

            </div>

            {/* FOOTER */}

            <div className="vt-consult-modal-footer">
              <CheckCircle2 size={16} />

              Kết nối với Vạn Tín Land.
            </div>

          </section>

        </div>
      </div>
    </div>
  );
}

// =====================================================
// STYLES
// =====================================================

const PAGE_STYLES = `

.vt-consult-page {
  --primary: #d71920;
  --primary-dark: #b10e15;
  --primary-soft: #fff1f2;
  --primary-softer: #fff8f8;
  --dark: #242424;
  --muted: #777;
  --line: #e9e9e9;

  min-height: 100vh;
  background: #fff;
  color: var(--dark);
}

.vt-consult-page * {
  box-sizing: border-box;
}

.vt-consult-container {
  width: min(1180px, calc(100% - 48px));
  margin: 0 auto;
}

/* =====================================================
   HERO
===================================================== */

.vt-consult-hero {
  position: relative;
  min-height: 535px;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-bottom: 1px solid #f1dddd;
  background: linear-gradient(
    120deg,
    #fff 0%,
    #fff 50%,
    #fff6f6 100%
  );
}

.vt-consult-hero-pattern {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(
      rgba(215,25,32,.024) 1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      rgba(215,25,32,.024) 1px,
      transparent 1px
    );
  background-size: 54px 54px;
  pointer-events: none;
}

.vt-consult-hero-glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.vt-consult-hero-glow.one {
  width: 540px;
  height: 540px;
  right: -170px;
  top: -290px;
  background: rgba(215,25,32,.065);
}

.vt-consult-hero-glow.two {
  width: 340px;
  height: 340px;
  left: 34%;
  bottom: -270px;
  border: 1px solid rgba(215,25,32,.08);
  background: rgba(215,25,32,.02);
}

.vt-consult-hero-inner {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns:
    minmax(0,.95fr)
    minmax(470px,1.05fr);
  align-items: center;
  gap: 45px;
  padding: 58px 0 25px;
}

.vt-consult-eyebrow {
  width: fit-content;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 19px;
  padding: 8px 13px;
  border: 1px solid #efc9cb;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .14em;
}

.vt-consult-hero-content h1 {
  max-width: 640px;
  margin: 0 0 20px;
  font-size: clamp(41px,5vw,64px);
  font-weight: 850;
  line-height: 1.02;
  letter-spacing: -.05em;
}

.vt-consult-hero-content h1 span {
  position: relative;
  display: block;
  margin-top: 6px;
  color: var(--primary);
}

.vt-consult-hero-content h1 span::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 2px;
  width: 77px;
  height: 4px;
  background:
    linear-gradient(
      90deg,
      var(--primary),
      transparent
    );
  border-radius: 999px;
}

.vt-consult-hero-content > p {
  max-width: 610px;
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.85;
}

.vt-consult-benefits {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
}

.vt-consult-benefits > div {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid #eed4d6;
  border-radius: 9px;
  background: #fff;
  color: #4d4d4d;
  font-size: 11px;
  font-weight: 700;
  box-shadow:
    0 5px 14px rgba(81,29,32,.035);
}

.vt-consult-benefits svg {
  color: var(--primary);
}

/* =====================================================
   HERO PEOPLE
===================================================== */

.vt-consult-hero-people {
  position: relative;
  height: 440px;
}

.vt-consult-hero-circle {
  position: absolute;
  width: 390px;
  height: 390px;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  border: 1px solid rgba(215,25,32,.1);
  border-radius: 50%;
  background:
    radial-gradient(
      circle at 50% 45%,
      rgba(215,25,32,.15),
      rgba(215,25,32,.035) 57%,
      transparent 58%
    );
  box-shadow:
    0 0 0 48px rgba(215,25,32,.02);
}

.vt-consult-person {
  position: absolute;
  z-index: 2;
  width: 285px;
  height: 430px;
  bottom: 0;
}

.vt-consult-person.person-one {
  left: 1%;
}

.vt-consult-person.person-two {
  right: 1%;
}

.vt-consult-person img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  object-position: center bottom;
  filter:
    drop-shadow(
      0 22px 18px rgba(70,28,31,.17)
    );
}

.vt-consult-hero-float {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: 18px;
  transform: translateX(-50%);
  min-width: 175px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 14px;
  border: 1px solid #edcdcf;
  border-radius: 13px;
  background: rgba(255,255,255,.94);
  backdrop-filter: blur(12px);
  box-shadow:
    0 14px 34px rgba(72,26,29,.1);
}

.vt-consult-hero-float-icon {
  width: 39px;
  height: 39px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--primary);
  color: #fff;
}

.vt-consult-hero-float > div:last-child {
  display: flex;
  flex-direction: column;
}

.vt-consult-hero-float strong {
  font-size: 17px;
}

.vt-consult-hero-float span {
  margin-top: 2px;
  color: var(--muted);
  font-size: 9px;
}

/* =====================================================
   MAIN
===================================================== */

.vt-consult-main {
  padding: 88px 0 100px;
  background:
    linear-gradient(
      180deg,
      #fff,
      #fffafa
    );
}

.vt-consult-heading {
  max-width: 730px;
  margin: 0 auto 43px;
  text-align: center;
}

.vt-consult-heading > span {
  display: block;
  margin-bottom: 9px;
  color: var(--primary);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .16em;
}

.vt-consult-heading h2 {
  margin: 0;
  font-size: clamp(32px,4vw,46px);
  font-weight: 850;
  line-height: 1.12;
  letter-spacing: -.04em;
}

.vt-consult-heading h2 strong {
  color: var(--primary);
  font-weight: inherit;
}

.vt-consult-heading p {
  max-width: 640px;
  margin: 14px auto 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
}

.vt-consult-grid {
  max-width: 1080px;
  display: grid;
  grid-template-columns:
    repeat(2,minmax(0,1fr));
  gap: 24px;
  margin: 0 auto;
}

/* =====================================================
   CONSULTANT CARDS
===================================================== */

.vt-consult-card {
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns:
    235px minmax(0,1fr);
  min-height: 375px;
  border: 1px solid var(--line);
  border-radius: 23px;
  background: #fff;
  box-shadow:
    0 14px 40px rgba(67,28,30,.06);
  transition:
    transform .22s ease,
    box-shadow .22s ease,
    border-color .22s ease;
}

.vt-consult-card:hover {
  transform: translateY(-6px);
  border-color: #edbfc1;
  box-shadow:
    0 24px 55px rgba(87,28,32,.1);
}

.vt-consult-card.selected {
  border: 2px solid var(--primary);
  box-shadow:
    0 20px 55px rgba(215,25,32,.14);
}

.vt-consult-card-photo {
  position: relative;
  min-height: 375px;
  overflow: hidden;
  background:
    linear-gradient(
      150deg,
      #fff7f7,
      #ffe7e8
    );
}

.vt-consult-photo-circle {
  position: absolute;
  width: 215px;
  height: 215px;
  left: 50%;
  bottom: 30px;
  transform: translateX(-50%);
  border-radius: 50%;
  background:
    linear-gradient(
      145deg,
      #ffd5d7,
      #ec8b8f
    );
  opacity: .56;
}

.vt-consult-photo-line {
  position: absolute;
  width: 130px;
  height: 130px;
  right: -60px;
  top: -55px;
  border: 1px solid rgba(215,25,32,.15);
  border-radius: 50%;
}

.vt-consult-card-photo img {
  position: absolute;
  z-index: 2;
  width: 98%;
  height: 96%;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  object-fit: contain;
  object-position: center bottom;
  filter:
    drop-shadow(
      0 17px 14px rgba(69,28,31,.13)
    );
}

.vt-consult-role,
.vt-consult-modal-role {
  position: absolute;
  z-index: 3;
  left: 14px;
  bottom: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(171,13,20,.92);
  color: white;
  font-size: 9px;
  font-weight: 850;
  letter-spacing: .06em;
}

.vt-consult-selected-badge {
  position: absolute;
  z-index: 4;
  top: 14px;
  left: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 9px;
  border-radius: 8px;
  background: var(--primary);
  color: #fff;
  font-size: 9px;
  font-weight: 850;
}

.vt-consult-card-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 28px 25px;
}

.vt-consult-company {
  color: var(--primary);
  font-size: 9px;
  font-weight: 900;
  letter-spacing: .14em;
}

.vt-consult-card-content h3 {
  margin: 8px 0 5px;
  font-size: 22px;
  font-weight: 850;
  line-height: 1.25;
}

.vt-consult-position {
  color: #555;
  font-size: 12px;
}

.vt-consult-specialty,
.vt-consult-modal-specialty {
  width: fit-content;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  padding: 7px 9px;
  border: 1px solid #efcdcf;
  border-radius: 8px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 10px;
  font-weight: 750;
}

.vt-consult-card-content > p {
  margin: 14px 0 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}

.vt-consult-card-content > button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 44px;
  margin-top: 20px;
  padding: 0 13px;
  border: 1px solid #ebc2c4;
  border-radius: 10px;
  background: var(--primary-softer);
  color: var(--primary);
  font: inherit;
  font-size: 11px;
  font-weight: 850;
  cursor: pointer;
  transition:
    background .18s,
    border-color .18s,
    color .18s;
}

.vt-consult-card-content > button:hover {
  border-color: var(--primary);
  background: var(--primary);
  color: #fff;
}

.vt-consult-card-content > button:focus-visible {
  outline: 3px solid #ef9da7;
  outline-offset: 2px;
}

/* =====================================================
   BOTTOM NOTE
===================================================== */

.vt-consult-bottom-note {
  max-width: 1080px;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin: 24px auto 0;
  padding: 17px 18px;
  border: 1px solid #efd2d4;
  border-radius: 13px;
  background: #fff8f8;
}

.vt-consult-bottom-note-icon {
  width: 37px;
  height: 37px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: var(--primary-soft);
  color: var(--primary);
}

.vt-consult-bottom-note strong {
  color: var(--dark);
  font-size: 12px;
}

.vt-consult-bottom-note p {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.65;
}

/* =====================================================
   MODAL
===================================================== */

.vt-consult-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1500;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  padding: 28px;
  background: rgba(25,20,20,.78);
  backdrop-filter: blur(9px);
}

.vt-consult-modal {
  position: relative;
  width: min(1100px,100%);
  max-height: calc(100vh - 56px);
  overflow-y: auto;
  border: 1px solid rgba(255,255,255,.4);
  border-radius: 26px;
  background: #fff;
  box-shadow:
    0 35px 100px rgba(0,0,0,.34);
}

.vt-consult-modal::before {
  content: "";
  position: absolute;
  z-index: 10;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background:
    linear-gradient(
      90deg,
      var(--primary-dark),
      var(--primary),
      #ed4d53,
      var(--primary-dark)
    );
}

.vt-consult-modal-close {
  position: absolute;
  z-index: 30;
  right: 18px;
  top: 18px;
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid #eadada;
  border-radius: 11px;
  background: rgba(255,255,255,.94);
  color: #666;
  cursor: pointer;
  box-shadow:
    0 6px 17px rgba(74,27,30,.07);
}

.vt-consult-modal-close:hover {
  background: var(--primary);
  color: #fff;
}

.vt-consult-modal-layout {
  display: grid;
  grid-template-columns:
    minmax(360px,.82fr)
    minmax(0,1.18fr);
  min-height: 610px;
}

/* PROFILE */

.vt-consult-modal-profile {
  display: flex;
  flex-direction: column;
  padding: 32px;
  border-right: 1px solid #f0dfe0;
  background:
    linear-gradient(
      155deg,
      #fffafa,
      #fff1f2
    );
}

.vt-consult-modal-photo {
  position: relative;
  height: 355px;
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid #efcfd1;
  border-radius: 20px;
  background:
    linear-gradient(
      145deg,
      #fff6f6,
      #ffe3e5
    );
}

.vt-consult-modal-photo-circle {
  position: absolute;
  width: 290px;
  height: 290px;
  left: 50%;
  bottom: 25px;
  transform: translateX(-50%);
  border-radius: 50%;
  background:
    linear-gradient(
      145deg,
      #ffd0d2,
      #e9797e
    );
  opacity: .6;
}

.vt-consult-modal-photo img {
  position: absolute;
  z-index: 2;
  left: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center bottom;
  filter:
    drop-shadow(
      0 18px 18px rgba(74,25,29,.16)
    );
}

.vt-consult-modal-profile-info {
  padding: 24px 5px 0;
}

.vt-consult-modal-profile-info > span {
  color: var(--primary);
  font-size: 9px;
  font-weight: 900;
  letter-spacing: .14em;
}

.vt-consult-modal-profile-info h2 {
  margin: 7px 0 5px;
  font-size: clamp(27px,3vw,35px);
  font-weight: 900;
  letter-spacing: -.035em;
}

.vt-consult-modal-profile-info > strong {
  color: #555;
  font-size: 12px;
}

.vt-consult-modal-profile-info > p {
  margin: 15px 0 0;
  color: var(--muted);
  font-size: 11.5px;
  line-height: 1.75;
}

/* MODAL CONTENT */

.vt-consult-modal-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  padding: 58px 48px 42px;
}

.vt-consult-modal-content-head > span {
  display: block;
  margin-bottom: 8px;
  color: var(--primary);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .15em;
}

.vt-consult-modal-content-head h3 {
  max-width: 540px;
  margin: 0;
  font-size: clamp(27px,3vw,38px);
  font-weight: 880;
  line-height: 1.14;
  letter-spacing: -.035em;
}

.vt-consult-modal-content-head > p {
  margin: 13px 0 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.75;
}

.vt-consult-modal-content-head > p strong {
  color: var(--primary);
}

.vt-consult-modal-intro {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 24px;
  padding: 16px 17px;
  border: 1px solid #efd0d2;
  border-radius: 12px;
  background: var(--primary-softer);
}

.vt-consult-modal-intro > svg {
  flex-shrink: 0;
  margin-top: 2px;
  color: var(--primary);
}

.vt-consult-modal-intro strong {
  font-size: 12px;
  color: #422e33;
}

.vt-consult-modal-intro p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.6;
}

/* =====================================================
   HOTLINE AND ZALO
===================================================== */

.vt-consult-contact-options {
  display: grid;
  gap: 14px;
  margin-top: 20px;
}

.vt-consult-contact-option {
  display: grid;
  grid-template-columns:
    62px minmax(0,1fr) auto;
  align-items: center;
  gap: 16px;
  min-height: 106px;
  padding: 16px 18px;
  border: 1px solid #e9dedf;
  border-radius: 15px;
  background: #fff;
  color: var(--dark);
  text-decoration: none;
  transition:
    transform .18s,
    border-color .18s,
    box-shadow .18s;
}

.vt-consult-contact-option:hover {
  transform: translateY(-2px);
  border-color: #e5aeb5;
  box-shadow:
    0 12px 27px rgba(80,25,30,.09);
}

.vt-consult-contact-icon {
  width: 62px;
  height: 62px;
  display: grid;
  place-items: center;
  border-radius: 15px;
  background: var(--primary-soft);
  color: var(--primary);
}

.vt-consult-contact-option.zalo
.vt-consult-contact-icon {
  background: #edf7ff;
  color: #0879df;
}

.vt-consult-contact-data {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.vt-consult-contact-data span {
  color: var(--primary);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: .13em;
}

.vt-consult-contact-option.zalo
.vt-consult-contact-data span {
  color: #0879df;
}

.vt-consult-contact-data strong {
  margin-top: 5px;
  font-size: 20px;
  font-weight: 850;
}

.vt-consult-contact-data small {
  margin-top: 4px;
  color: var(--muted);
  font-size: 11px;
}

.vt-consult-contact-option > svg {
  color: #b4a1a3;
}

/* =====================================================
   SUPPORT GRID
===================================================== */

.vt-consult-support-grid {
  display: grid;
  grid-template-columns:
    repeat(2,minmax(0,1fr));
  gap: 12px;
  margin-top: 24px;
}

.vt-consult-support-grid > div {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px;
  border: 1px solid #f0e1e3;
  border-radius: 11px;
  background: #fffafa;
}

.vt-consult-support-grid svg {
  flex-shrink: 0;
  color: var(--primary);
}

.vt-consult-support-grid span {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--muted);
  font-size: 10px;
  line-height: 1.5;
}

.vt-consult-support-grid strong {
  color: #393536;
  font-size: 11px;
}

.vt-consult-modal-footer {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 20px;
  color: #8b7e80;
  font-size: 11px;
}

.vt-consult-modal-footer svg {
  color: var(--primary);
}

/* =====================================================
   LAPTOP
===================================================== */

@media (max-width: 1150px) {
  .vt-consult-hero-inner {
    grid-template-columns:
      minmax(0,1fr)
      minmax(360px,1fr);
    gap: 12px;
  }

  .vt-consult-grid {
    grid-template-columns: 1fr 1fr;
    gap: 15px;
  }

  .vt-consult-card {
    grid-template-columns:
      42% minmax(0,1fr);
  }

  .vt-consult-card-content {
    padding: 20px 17px;
  }
}

/* =====================================================
   TABLET
===================================================== */

@media (max-width: 930px) {
  .vt-consult-hero-inner {
    grid-template-columns: 1fr;
    padding: 70px 0 0;
  }

  .vt-consult-hero-content {
    text-align: center;
  }

  .vt-consult-eyebrow {
    margin-left: auto;
    margin-right: auto;
  }

  .vt-consult-hero-content h1 span::after {
    left: 50%;
    transform: translateX(-50%);
  }

  .vt-consult-hero-content > p {
    margin: auto;
  }

  .vt-consult-benefits {
    justify-content: center;
  }

  .vt-consult-hero-people {
    width: min(560px,100%);
    margin: auto;
  }

  .vt-consult-grid {
    grid-template-columns: 1fr;
    max-width: 610px;
  }

  .vt-consult-card {
    grid-template-columns:
      235px minmax(0,1fr);
  }

  .vt-consult-modal-layout {
    grid-template-columns: 1fr;
  }

  .vt-consult-modal-profile {
    border-right: 0;
    border-bottom: 1px solid #f0dfe0;
  }

  .vt-consult-modal-photo {
    max-width: 460px;
    width: 100%;
    margin: auto;
  }

  .vt-consult-modal-profile-info {
    text-align: center;
  }

  .vt-consult-modal-specialty {
    margin-left: auto;
    margin-right: auto;
  }

  .vt-consult-modal-content {
    padding: 35px 32px;
  }
}

/* =====================================================
   MOBILE
===================================================== */

@media (max-width: 650px) {
  .vt-consult-container {
    width: calc(100% - 28px);
  }

  .vt-consult-hero-inner {
    padding-top: 45px;
  }

  .vt-consult-hero-content h1 {
    font-size: 38px;
  }

  .vt-consult-benefits {
    gap: 6px;
  }

  .vt-consult-benefits > div {
    font-size: 10px;
    padding: 0 7px;
  }

  .vt-consult-hero-people {
    height: 310px;
  }

  .vt-consult-person {
    width: 200px;
    height: 305px;
  }

  .vt-consult-person.person-one {
    left: -2%;
  }

  .vt-consult-person.person-two {
    right: -2%;
  }

  .vt-consult-hero-circle {
    width: 270px;
    height: 270px;
  }

  .vt-consult-main {
    padding: 54px 0 65px;
  }

  .vt-consult-card {
    grid-template-columns: 1fr;
  }

  .vt-consult-card-photo {
    min-height: 270px;
  }

  .vt-consult-card-content {
    padding: 20px;
  }

  .vt-consult-modal-backdrop {
    padding: 10px;
  }

  .vt-consult-modal {
    border-radius: 17px;
    max-height: calc(100vh - 20px);
  }

  .vt-consult-modal-profile {
    padding: 18px;
  }

  .vt-consult-modal-photo {
    height: 270px;
  }

  .vt-consult-modal-content {
    padding: 26px 18px;
  }

  .vt-consult-modal-content-head h3 {
    font-size: 25px;
  }

  .vt-consult-contact-option {
    grid-template-columns:
      50px minmax(0,1fr) 16px;
    gap: 10px;
    min-height: 94px;
    padding: 12px;
  }

  .vt-consult-contact-icon {
    width: 50px;
    height: 50px;
  }

  .vt-consult-contact-data strong {
    font-size: 16px;
  }

  .vt-consult-support-grid {
    grid-template-columns: 1fr;
  }
}

`;
