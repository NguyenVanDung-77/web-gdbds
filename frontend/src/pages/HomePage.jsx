import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Heart,
  Home,
  KeyRound,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import {
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import vanTinLandLogo
  from "../assets/logo.png";


/* =====================================================
   HOME PAGE
===================================================== */

export default function HomePage() {

  const navigate =
    useNavigate();


  const [
    keyword,
    setKeyword,
  ] =
    useState("");


  const [
    transactionType,
    setTransactionType,
  ] =
    useState("SALE");


  /* ===================================================
     SEARCH
  =================================================== */

  const handleSearch =
    () => {

      const params =
        new URLSearchParams();


      if (
        keyword.trim()
      ) {

        params.set(
          "keyword",
          keyword.trim()
        );
      }


      params.set(
        "transactionType",
        transactionType
      );


      params.set(
        "page",
        "0"
      );


      navigate(
        `/properties?${params.toString()}`
      );
    };


  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <main className="vt-home-page">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="vt-home-hero">

          <div className="vt-home-container">

            {/* =============================================
                SEARCH TOP
            ============================================= */}

            <div className="vt-home-search">

              <div className="vt-home-search-top">

                <div>

                  <span>
                    TÌM KIẾM BẤT ĐỘNG SẢN
                  </span>


                  <strong>
                    Bạn đang tìm gì?
                  </strong>

                </div>


                <div className="vt-home-search-tabs">

                  <button
                    type="button"
                    className={
                      transactionType
                      ===
                      "SALE"
                        ? "active"
                        : ""
                    }
                    onClick={
                      () =>
                        setTransactionType(
                          "SALE"
                        )
                    }
                  >

                    <Home
                      size={16}
                    />

                    Mua

                  </button>


                  <button
                    type="button"
                    className={
                      transactionType
                      ===
                      "RENT"
                        ? "active"
                        : ""
                    }
                    onClick={
                      () =>
                        setTransactionType(
                          "RENT"
                        )
                    }
                  >

                    <KeyRound
                      size={16}
                    />

                    Thuê

                  </button>

                </div>

              </div>


              <div className="vt-home-search-row">

                <div className="vt-home-search-field">

                  <Search
                    size={21}
                  />


                  <input
                    type="text"
                    value={
                      keyword
                    }
                    placeholder="Tên dự án, mã BĐS, khu vực..."
                    onChange={
                      (event) =>
                        setKeyword(
                          event.target.value
                        )
                    }
                    onKeyDown={
                      (event) => {

                        if (
                          event.key
                          ===
                          "Enter"
                        ) {

                          handleSearch();
                        }
                      }
                    }
                  />

                </div>


                <button
                  type="button"
                  className="vt-home-search-button"
                  onClick={
                    handleSearch
                  }
                >

                  <Search
                    size={18}
                  />

                  Tìm kiếm

                  <ArrowRight
                    size={17}
                  />

                </button>

              </div>


              <div className="vt-home-search-bottom">

                <div>

                  <Sparkles
                    size={14}
                  />

                  Gợi ý: căn hộ, nhà phố,
                  đất nền, tên dự án...

                </div>


                <Link
                  to="/properties"
                >

                  Xem tất cả BĐS

                  <ArrowRight
                    size={14}
                  />

                </Link>

              </div>

            </div>


            {/* =============================================
                HERO CONTENT
            ============================================= */}

            <div className="vt-home-hero-layout">

              <div className="vt-home-hero-copy">

                <div className="vt-home-eyebrow">

                  <span />

                  VẠN TÍN LAND

                </div>


                <h1>

                  Tìm đúng
                  {" "}

                  <span>
                    bất động sản
                  </span>

                  {" "}cho bạn.

                </h1>


                <p>

                  Khám phá bất động sản mua,
                  thuê và các dự án nổi bật
                  với thông tin rõ ràng,
                  dễ tìm kiếm và dễ lựa chọn.

                </p>


                <div className="vt-home-hero-actions">

                  <Link
                    to="/properties"
                    className="vt-home-primary-button"
                  >

                    Xem bất động sản

                    <ArrowRight
                      size={17}
                    />

                  </Link>


                  <Link
                    to="/projects"
                    className="vt-home-secondary-button"
                  >

                    Xem dự án

                  </Link>

                </div>


                <div className="vt-home-trust">

                  <div>

                    <CheckCircle2
                      size={16}
                    />

                    Thông tin rõ ràng

                  </div>


                  <div>

                    <CheckCircle2
                      size={16}
                    />

                    Tìm kiếm nhanh

                  </div>


                  <div>

                    <CheckCircle2
                      size={16}
                    />

                    Tư vấn trực tiếp

                  </div>

                </div>

              </div>


              {/* ===========================================
                  HERO VISUAL
              =========================================== */}

              <div className="vt-home-hero-visual">

                <div className="vt-home-red-shape one" />

                <div className="vt-home-red-shape two" />


                <div className="vt-home-visual-card">

                  <div className="vt-home-visual-logo">

                    <img
                      src={
                        vanTinLandLogo
                      }
                      alt="Vạn Tín Land"
                    />

                  </div>


                  <span>
                    VẠN TÍN LAND
                  </span>


                  <h2>

                    Real Estate

                  </h2>


                  <p>

                    Đồng hành cùng khách hàng
                    trong hành trình tìm kiếm
                    bất động sản phù hợp.

                  </p>


                  <div className="vt-home-visual-line" />


                  <div className="vt-home-visual-location">

                    <MapPin
                      size={17}
                    />

                    42 Ỷ Lan

                  </div>

                </div>


                <div className="vt-home-floating-card first">

                  <Building2
                    size={21}
                  />


                  <div>

                    <strong>
                      Bất động sản
                    </strong>

                    <span>
                      Mua & Cho thuê
                    </span>

                  </div>

                </div>


                <div className="vt-home-floating-card second">

                  <ShieldCheck
                    size={21}
                  />


                  <div>

                    <strong>
                      Minh bạch
                    </strong>

                    <span>
                      Thông tin rõ ràng
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            BENEFIT BAR
        ================================================= */}

        <section className="vt-home-benefits">

          <div className="vt-home-container">

            <div className="vt-home-benefit-grid">

              <BenefitItem
                icon={
                  <Search
                    size={24}
                  />
                }
                title="Tìm kiếm dễ dàng"
                text="Nhanh chóng theo nhu cầu"
              />


              <BenefitItem
                icon={
                  <ShieldCheck
                    size={24}
                  />
                }
                title="Thông tin rõ ràng"
                text="Dễ xem và dễ lựa chọn"
              />


              <BenefitItem
                icon={
                  <Building2
                    size={24}
                  />
                }
                title="Dự án đa dạng"
                text="Khám phá nhiều lựa chọn"
              />


              <BenefitItem
                icon={
                  <MessageCircle
                    size={24}
                  />
                }
                title="Tư vấn trực tiếp"
                text="Chọn chuyên viên phù hợp"
              />

            </div>

          </div>

        </section>


        {/* =================================================
            QUICK ACCESS
        ================================================= */}

        <section className="vt-home-explore">

          <div className="vt-home-container">

            <SectionHeading
              kicker="KHÁM PHÁ"
              title="Bắt đầu từ nhu cầu của bạn"
              description="Các lựa chọn chính được bố trí đơn giản để bạn tìm đúng thông tin nhanh hơn."
            />


            <div className="vt-home-explore-grid">

              <ExploreCard
                icon={
                  <Home
                    size={30}
                  />
                }
                label="MUA & THUÊ"
                title="Bất động sản"
                description="Tìm nhà, căn hộ, đất và các sản phẩm đang được giao dịch."
                link="/properties"
                button="Xem bất động sản"
              />


              <ExploreCard
                icon={
                  <Building2
                    size={30}
                  />
                }
                label="DỰ ÁN"
                title="Dự án nổi bật"
                description="Xem tổng quan, mặt bằng, quy mô, giá và các sản phẩm thuộc dự án."
                link="/projects"
                button="Xem dự án"
                featured
              />


              <ExploreCard
                icon={
                  <Users
                    size={30}
                  />
                }
                label="TƯ VẤN"
                title="Chuyên viên hỗ trợ"
                description="Chọn chuyên viên để liên hệ trực tiếp qua Hotline hoặc Zalo."
                link="/consultants"
                button="Chọn chuyên viên"
              />

            </div>

          </div>

        </section>


        {/* =================================================
            WHY
        ================================================= */}

        <section className="vt-home-why">

          <div className="vt-home-container">

            <div className="vt-home-why-layout">

              <div className="vt-home-why-copy">

                <span>
                  VẠN TÍN LAND
                </span>


                <h2>

                  Tìm bất động sản
                  {" "}

                  <strong>
                    đơn giản hơn.
                  </strong>

                </h2>


                <p>

                  Tập trung vào những thông tin
                  khách hàng thật sự cần:
                  sản phẩm, dự án và chuyên viên
                  hỗ trợ trực tiếp.

                </p>


                <Link
                  to="/properties"
                >

                  Khám phá ngay

                  <ArrowRight
                    size={16}
                  />

                </Link>

              </div>


              <div className="vt-home-why-list">

                <WhyItem
                  number="01"
                  icon={
                    <Search
                      size={22}
                    />
                  }
                  title="Tìm nhanh"
                  text="Tìm theo từ khóa và nhu cầu mua hoặc thuê."
                />


                <WhyItem
                  number="02"
                  icon={
                    <Heart
                      size={22}
                    />
                  }
                  title="Lưu sản phẩm"
                  text="Giữ lại những bất động sản bạn đang quan tâm."
                />


                <WhyItem
                  number="03"
                  icon={
                    <ShieldCheck
                      size={22}
                    />
                  }
                  title="Thông tin rõ ràng"
                  text="Các thông tin được trình bày trực quan và dễ kiểm tra."
                />


                <WhyItem
                  number="04"
                  icon={
                    <MessageCircle
                      size={22}
                    />
                  }
                  title="Kết nối trực tiếp"
                  text="Chọn chuyên viên phù hợp để nhận tư vấn."
                />

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            CTA
        ================================================= */}

        <section className="vt-home-cta">

          <div className="vt-home-container">

            <div className="vt-home-cta-card">

              <div className="vt-home-cta-decoration one" />

              <div className="vt-home-cta-decoration two" />


              <div className="vt-home-cta-content">

                <span>
                  VẠN TÍN LAND
                </span>


                <h2>

                  Bạn đã sẵn sàng tìm
                  {" "}

                  <strong>
                    bất động sản phù hợp?
                  </strong>

                </h2>


                <p>

                  Bắt đầu tìm kiếm ngay
                  hoặc liên hệ chuyên viên
                  để được hỗ trợ trực tiếp.

                </p>

              </div>


              <div className="vt-home-cta-actions">

                <Link
                  to="/properties"
                  className="primary"
                >

                  Xem bất động sản

                  <ArrowRight
                    size={17}
                  />

                </Link>


                <Link
                  to="/consultants"
                  className="secondary"
                >

                  Liên hệ tư vấn

                </Link>

              </div>

            </div>

          </div>

        </section>

      </main>

    </>
  );
}


/* =====================================================
   BENEFIT ITEM
===================================================== */

function BenefitItem({
  icon,
  title,
  text,
}) {

  return (

    <article className="vt-home-benefit-item">

      <div className="vt-home-benefit-icon">

        {icon}

      </div>


      <div>

        <strong>
          {title}
        </strong>


        <span>
          {text}
        </span>

      </div>

    </article>
  );
}


/* =====================================================
   SECTION HEADING
===================================================== */

function SectionHeading({
  kicker,
  title,
  description,
}) {

  return (

    <div className="vt-home-section-heading">

      <span>
        {kicker}
      </span>


      <h2>
        {title}
      </h2>


      <p>
        {description}
      </p>

    </div>
  );
}


/* =====================================================
   EXPLORE CARD
===================================================== */

function ExploreCard({
  icon,
  label,
  title,
  description,
  link,
  button,
  featured = false,
}) {

  return (

    <article
      className={
        featured
          ? "vt-home-explore-card featured"
          : "vt-home-explore-card"
      }
    >

      {featured && (

        <div className="vt-home-explore-badge">

          NỔI BẬT

        </div>
      )}


      <div className="vt-home-explore-icon">

        {icon}

      </div>


      <span className="vt-home-explore-label">

        {label}

      </span>


      <h3>
        {title}
      </h3>


      <p>
        {description}
      </p>


      <Link
        to={
          link
        }
      >

        {button}

        <ArrowRight
          size={16}
        />

      </Link>

    </article>
  );
}


/* =====================================================
   WHY ITEM
===================================================== */

function WhyItem({
  number,
  icon,
  title,
  text,
}) {

  return (

    <article className="vt-home-why-item">

      <div className="vt-home-why-icon">

        {icon}

      </div>


      <div className="vt-home-why-item-content">

        <div>

          <span>
            {number}
          </span>


          <strong>
            {title}
          </strong>

        </div>


        <p>
          {text}
        </p>

      </div>

    </article>
  );
}


/* =====================================================
   STYLES
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.vt-home-page {
  --vt-red: #d71920;
  --vt-red-dark: #af1016;
  --vt-red-deep: #8f0c12;
  --vt-red-soft: #fff0f1;
  --vt-red-soft-2: #fff7f7;

  --vt-white: #ffffff;

  --vt-dark: #202020;
  --vt-text: #3f3f46;
  --vt-muted: #737373;

  --vt-border: #e8e8e8;
  --vt-bg-soft: #fafafa;

  min-height: 100vh;

  overflow: hidden;

  background: var(--vt-white);

  color: var(--vt-dark);
}


.vt-home-container {
  width:
    min(
      1180px,
      calc(
        100% - 48px
      )
    );

  margin: 0 auto;
}


/* =====================================================
   HERO
===================================================== */

.vt-home-hero {
  position: relative;

  overflow: hidden;

  padding:
    28px
    0
    70px;

  background:
    linear-gradient(
      180deg,
      #ffffff 0%,
      #ffffff 68%,
      #fff8f8 100%
    );
}


.vt-home-hero::before {
  content: "";

  position: absolute;

  width: 520px;
  height: 520px;

  right: -230px;
  top: 100px;

  border-radius: 50%;

  background:
    rgba(
      215,
      25,
      32,
      .045
    );

  pointer-events: none;
}


/* =====================================================
   SEARCH TOP
===================================================== */

.vt-home-search {
  position: relative;

  z-index: 5;

  width: 100%;

  margin-bottom: 55px;

  padding: 16px;

  border:
    1px solid
    #ededed;

  border-radius: 16px;

  background: #ffffff;

  box-shadow:
    0 14px 40px
    rgba(
      31,
      31,
      31,
      .07
    );
}


.vt-home-search-top {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 20px;

  margin-bottom: 12px;
}


.vt-home-search-top > div:first-child {
  display: flex;

  flex-direction: column;
}


.vt-home-search-top > div:first-child > span {
  color: var(--vt-red);

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .13em;
}


.vt-home-search-top > div:first-child > strong {
  margin-top: 3px;

  color: #242424;

  font-size: 15px;
}


.vt-home-search-tabs {
  display: flex;

  gap: 4px;

  padding: 4px;

  border-radius: 10px;

  background: #f3f3f3;
}


.vt-home-search-tabs button {
  min-width: 88px;

  min-height: 35px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 6px;

  padding:
    0
    13px;

  border: 0;

  border-radius: 8px;

  background: transparent;

  color: #6b6b6b;

  font-family: inherit;

  font-size: 11px;

  font-weight: 750;

  cursor: pointer;

  transition:
    background .2s ease,
    color .2s ease,
    box-shadow .2s ease;
}


.vt-home-search-tabs button.active {
  background: #ffffff;

  color: var(--vt-red);

  box-shadow:
    0 3px 10px
    rgba(
      0,
      0,
      0,
      .08
    );
}


.vt-home-search-row {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    170px;

  gap: 10px;
}


.vt-home-search-field {
  min-height: 61px;

  display: flex;

  align-items: center;

  gap: 12px;

  padding:
    0
    17px;

  border:
    1px solid
    #e3e3e3;

  border-radius: 11px;

  background: #fafafa;

  color: var(--vt-red);

  transition:
    border-color .2s ease,
    box-shadow .2s ease,
    background .2s ease;
}


.vt-home-search-field:focus-within {
  border-color:
    rgba(
      215,
      25,
      32,
      .42
    );

  background: white;

  box-shadow:
    0 0 0 4px
    rgba(
      215,
      25,
      32,
      .06
    );
}


.vt-home-search-field input {
  width: 100%;

  min-width: 0;

  border: 0;

  outline: none;

  background: transparent;

  color: #252525;

  font-family: inherit;

  font-size: 13px;
}


.vt-home-search-field input::placeholder {
  color: #a0a0a0;
}


.vt-home-search-button {
  min-height: 61px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

  padding:
    0
    18px;

  border: 0;

  border-radius: 11px;

  background:
    linear-gradient(
      135deg,
      var(--vt-red),
      var(--vt-red-dark)
    );

  color: white;

  font-family: inherit;

  font-size: 12px;

  font-weight: 800;

  cursor: pointer;

  box-shadow:
    0 12px 25px
    rgba(
      215,
      25,
      32,
      .22
    );

  transition:
    transform .2s ease,
    box-shadow .2s ease;
}


.vt-home-search-button:hover {
  transform:
    translateY(-2px);

  box-shadow:
    0 16px 32px
    rgba(
      215,
      25,
      32,
      .28
    );
}


.vt-home-search-bottom {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  margin-top: 10px;
}


.vt-home-search-bottom > div {
  display: flex;

  align-items: center;

  gap: 6px;

  color: #969696;

  font-size: 9px;
}


.vt-home-search-bottom > div svg {
  color: var(--vt-red);
}


.vt-home-search-bottom a {
  display: inline-flex;

  align-items: center;

  gap: 5px;

  color: var(--vt-red);

  font-size: 9px;

  font-weight: 800;

  text-decoration: none;
}


/* =====================================================
   HERO LAYOUT
===================================================== */

.vt-home-hero-layout {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    minmax(
      420px,
      .85fr
    );

  align-items: center;

  gap: 75px;
}


/* =====================================================
   HERO COPY
===================================================== */

.vt-home-eyebrow {
  display: flex;

  align-items: center;

  gap: 10px;

  margin-bottom: 14px;

  color: var(--vt-red);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .14em;
}


.vt-home-eyebrow > span {
  width: 31px;

  height: 2px;

  border-radius: 999px;

  background: var(--vt-red);
}


.vt-home-hero-copy h1 {
  max-width: 700px;

  margin:
    0
    0
    20px;

  color: #222222;

  font-size:
    clamp(
      44px,
      5.5vw,
      72px
    );

  line-height: 1;

  letter-spacing: -.055em;
}


.vt-home-hero-copy h1 span {
  color: var(--vt-red);
}


.vt-home-hero-copy > p {
  max-width: 570px;

  margin: 0;

  color: #696969;

  font-size: 15px;

  line-height: 1.8;
}


.vt-home-hero-actions {
  display: flex;

  flex-wrap: wrap;

  gap: 11px;

  margin-top: 28px;
}


.vt-home-primary-button,
.vt-home-secondary-button {
  min-height: 49px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 10px;

  padding:
    0
    19px;

  border-radius: 9px;

  font-size: 12px;

  font-weight: 800;

  text-decoration: none;

  transition:
    transform .2s ease,
    box-shadow .2s ease,
    background .2s ease;
}


.vt-home-primary-button {
  background:
    linear-gradient(
      135deg,
      var(--vt-red),
      var(--vt-red-dark)
    );

  color: white;

  box-shadow:
    0 12px 28px
    rgba(
      215,
      25,
      32,
      .2
    );
}


.vt-home-primary-button:hover {
  transform:
    translateY(-2px);

  box-shadow:
    0 16px 32px
    rgba(
      215,
      25,
      32,
      .27
    );
}


.vt-home-secondary-button {
  border:
    1px solid
    #e1b1b3;

  background: white;

  color: var(--vt-red);
}


.vt-home-secondary-button:hover {
  background: var(--vt-red-soft);
}


.vt-home-trust {
  display: flex;

  flex-wrap: wrap;

  gap: 19px;

  margin-top: 25px;
}


.vt-home-trust > div {
  display: flex;

  align-items: center;

  gap: 6px;

  color: #707070;

  font-size: 10px;

  font-weight: 650;
}


.vt-home-trust svg {
  color: var(--vt-red);
}


/* =====================================================
   HERO VISUAL
===================================================== */

.vt-home-hero-visual {
  position: relative;

  min-height: 470px;

  display: flex;

  align-items: center;

  justify-content: center;
}


.vt-home-red-shape {
  position: absolute;

  border-radius: 50%;

  background: var(--vt-red-soft);
}


.vt-home-red-shape.one {
  width: 390px;

  height: 390px;

  right: 20px;

  bottom: 20px;
}


.vt-home-red-shape.two {
  width: 130px;

  height: 130px;

  left: 15px;

  top: 20px;

  opacity: .72;
}


.vt-home-visual-card {
  position: relative;

  z-index: 2;

  width: 315px;

  min-height: 350px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  padding:
    32px
    30px;

  border-radius: 28px;

  background:
    linear-gradient(
      145deg,
      #d71920,
      #a80f15
    );

  color: white;

  text-align: center;

  box-shadow:
    0 28px 60px
    rgba(
      156,
      16,
      21,
      .27
    );
}


.vt-home-visual-card::before {
  content: "";

  position: absolute;

  width: 220px;

  height: 220px;

  right: -90px;

  top: -90px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .14
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 45px
    rgba(
      255,
      255,
      255,
      .025
    );
}


.vt-home-visual-logo {
  position: relative;

  z-index: 2;

  width: 92px;

  height: 92px;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 8px;

  overflow: hidden;

  border-radius: 20px;

  background: white;

  box-shadow:
    0 13px 30px
    rgba(
      0,
      0,
      0,
      .17
    );
}


.vt-home-visual-logo img {
  width: 100%;

  height: 100%;

  object-fit: contain;
}


.vt-home-visual-card > span {
  position: relative;

  z-index: 2;

  margin-top: 20px;

  font-size: 11px;

  font-weight: 850;

  letter-spacing: .17em;
}


.vt-home-visual-card h2 {
  position: relative;

  z-index: 2;

  margin:
    5px
    0
    12px;

  color: white;

  font-size: 31px;
}


.vt-home-visual-card p {
  position: relative;

  z-index: 2;

  max-width: 235px;

  margin: 0;

  color:
    rgba(
      255,
      255,
      255,
      .75
    );

  font-size: 11px;

  line-height: 1.7;
}


.vt-home-visual-line {
  position: relative;

  z-index: 2;

  width: 55px;

  height: 2px;

  margin:
    21px
    0;

  border-radius: 999px;

  background:
    rgba(
      255,
      255,
      255,
      .5
    );
}


.vt-home-visual-location {
  position: relative;

  z-index: 2;

  display: flex;

  align-items: center;

  gap: 7px;

  color: white;

  font-size: 11px;

  font-weight: 700;
}


.vt-home-floating-card {
  position: absolute;

  z-index: 4;

  min-width: 175px;

  display: flex;

  align-items: center;

  gap: 10px;

  padding:
    12px
    13px;

  border:
    1px solid
    #ededed;

  border-radius: 13px;

  background:
    rgba(
      255,
      255,
      255,
      .97
    );

  color: var(--vt-red);

  box-shadow:
    0 15px 35px
    rgba(
      30,
      30,
      30,
      .12
    );
}


.vt-home-floating-card.first {
  left: 0;

  top: 100px;
}


.vt-home-floating-card.second {
  right: -10px;

  bottom: 80px;
}


.vt-home-floating-card > div {
  display: flex;

  flex-direction: column;
}


.vt-home-floating-card strong {
  color: #303030;

  font-size: 11px;
}


.vt-home-floating-card span {
  margin-top: 2px;

  color: #8a8a8a;

  font-size: 8px;
}


/* =====================================================
   BENEFIT BAR
===================================================== */

.vt-home-benefits {
  position: relative;

  z-index: 5;

  margin-top: -28px;
}


.vt-home-benefit-grid {
  display: grid;

  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  overflow: hidden;

  border-radius: 15px;

  background:
    linear-gradient(
      135deg,
      #dc191f,
      #b90f16
    );

  box-shadow:
    0 15px 38px
    rgba(
      166,
      17,
      23,
      .23
    );
}


.vt-home-benefit-item {
  display: flex;

  align-items: center;

  gap: 13px;

  min-height: 105px;

  padding:
    20px
    22px;

  border-right:
    1px solid
    rgba(
      255,
      255,
      255,
      .14
    );

  color: white;
}


.vt-home-benefit-item:last-child {
  border-right: 0;
}


.vt-home-benefit-icon {
  width: 45px;

  height: 45px;

  flex-shrink: 0;

  display: grid;

  place-items: center;

  border-radius: 11px;

  background:
    rgba(
      255,
      255,
      255,
      .12
    );

  color: white;
}


.vt-home-benefit-item > div:last-child {
  display: flex;

  flex-direction: column;
}


.vt-home-benefit-item strong {
  font-size: 12px;
}


.vt-home-benefit-item span {
  margin-top: 4px;

  color:
    rgba(
      255,
      255,
      255,
      .7
    );

  font-size: 9px;
}


/* =====================================================
   EXPLORE
===================================================== */

.vt-home-explore {
  padding:
    100px
    0
    90px;
}


.vt-home-section-heading {
  max-width: 700px;

  margin:
    0
    auto
    42px;

  text-align: center;
}


.vt-home-section-heading > span {
  display: block;

  margin-bottom: 8px;

  color: var(--vt-red);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .15em;
}


.vt-home-section-heading h2 {
  margin: 0;

  color: #242424;

  font-size:
    clamp(
      31px,
      4vw,
      45px
    );

  line-height: 1.15;

  letter-spacing: -.035em;
}


.vt-home-section-heading p {
  max-width: 620px;

  margin:
    13px
    auto
    0;

  color: #747474;

  font-size: 13px;

  line-height: 1.75;
}


.vt-home-explore-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 20px;
}


.vt-home-explore-card {
  position: relative;

  min-height: 320px;

  display: flex;

  flex-direction: column;

  padding:
    28px;

  border:
    1px solid
    #e7e7e7;

  border-radius: 18px;

  background: white;

  box-shadow:
    0 10px 30px
    rgba(
      24,
      24,
      24,
      .04
    );

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}


.vt-home-explore-card:hover {
  transform:
    translateY(-5px);

  border-color: #dfb4b6;

  box-shadow:
    0 20px 45px
    rgba(
      24,
      24,
      24,
      .08
    );
}


.vt-home-explore-card.featured {
  border-color:
    rgba(
      215,
      25,
      32,
      .45
    );
}


.vt-home-explore-badge {
  position: absolute;

  top: -11px;

  left: 50%;

  transform:
    translateX(-50%);

  padding:
    6px
    15px;

  border-radius:
    999px;

  background: var(--vt-red);

  color: white;

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .08em;
}


.vt-home-explore-icon {
  width: 57px;

  height: 57px;

  display: grid;

  place-items: center;

  margin-bottom: 22px;

  border-radius: 50%;

  background: var(--vt-red);

  color: white;

  box-shadow:
    0 9px 22px
    rgba(
      215,
      25,
      32,
      .18
    );
}


.vt-home-explore-label {
  color: var(--vt-red);

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .13em;
}


.vt-home-explore-card h3 {
  margin:
    7px
    0
    10px;

  color: #292929;

  font-size: 21px;
}


.vt-home-explore-card p {
  margin: 0;

  color: #757575;

  font-size: 12px;

  line-height: 1.7;
}


.vt-home-explore-card > a {
  width: 100%;

  min-height: 43px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 10px;

  margin-top: auto;

  padding:
    0
    13px;

  border:
    1px solid
    #e2babc;

  border-radius: 9px;

  background: white;

  color: var(--vt-red);

  font-size: 11px;

  font-weight: 800;

  text-decoration: none;
}


.vt-home-explore-card.featured > a {
  border-color: var(--vt-red);

  background: var(--vt-red);

  color: white;
}


/* =====================================================
   WHY
===================================================== */

.vt-home-why {
  padding:
    90px
    0;

  background: #fafafa;
}


.vt-home-why-layout {
  display: grid;

  grid-template-columns:
    minmax(
      300px,
      .8fr
    )
    minmax(
      0,
      1.2fr
    );

  align-items: center;

  gap: 80px;
}


.vt-home-why-copy > span {
  color: var(--vt-red);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .15em;
}


.vt-home-why-copy h2 {
  margin:
    9px
    0
    16px;

  color: #242424;

  font-size:
    clamp(
      34px,
      4vw,
      50px
    );

  line-height: 1.1;

  letter-spacing: -.04em;
}


.vt-home-why-copy h2 strong {
  color: var(--vt-red);

  font-weight: inherit;
}


.vt-home-why-copy p {
  max-width: 470px;

  margin: 0;

  color: #747474;

  font-size: 13px;

  line-height: 1.8;
}


.vt-home-why-copy > a {
  width: fit-content;

  min-height: 45px;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  margin-top: 23px;

  padding:
    0
    16px;

  border-radius: 9px;

  background: var(--vt-red);

  color: white;

  font-size: 11px;

  font-weight: 800;

  text-decoration: none;
}


.vt-home-why-list {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 13px;
}


.vt-home-why-item {
  display: flex;

  align-items: flex-start;

  gap: 13px;

  min-height: 145px;

  padding:
    20px;

  border:
    1px solid
    #e8e8e8;

  border-radius: 14px;

  background: white;
}


.vt-home-why-icon {
  width: 44px;

  height: 44px;

  flex-shrink: 0;

  display: grid;

  place-items: center;

  border-radius: 50%;

  background: var(--vt-red);

  color: white;
}


.vt-home-why-item-content {
  min-width: 0;
}


.vt-home-why-item-content > div {
  display: flex;

  align-items: center;

  gap: 8px;
}


.vt-home-why-item-content span {
  color: #c4c4c4;

  font-size: 9px;

  font-weight: 850;
}


.vt-home-why-item-content strong {
  color: #333333;

  font-size: 13px;
}


.vt-home-why-item p {
  margin:
    8px
    0
    0;

  color: #7b7b7b;

  font-size: 11px;

  line-height: 1.65;
}


/* =====================================================
   CTA
===================================================== */

.vt-home-cta {
  padding:
    85px
    0
    95px;

  background: white;
}


.vt-home-cta-card {
  position: relative;

  min-height: 250px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 50px;

  overflow: hidden;

  padding:
    44px
    48px;

  border-radius: 22px;

  background:
    linear-gradient(
      125deg,
      #ca151c,
      #e31c23 62%,
      #b00e14
    );

  color: white;

  box-shadow:
    0 20px 45px
    rgba(
      176,
      14,
      20,
      .18
    );
}


.vt-home-cta-decoration {
  position: absolute;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .13
    );

  border-radius: 50%;
}


.vt-home-cta-decoration.one {
  width: 310px;

  height: 310px;

  right: -100px;

  top: -155px;

  box-shadow:
    0 0 0 55px
    rgba(
      255,
      255,
      255,
      .025
    );
}


.vt-home-cta-decoration.two {
  width: 170px;

  height: 170px;

  left: 43%;

  bottom: -130px;
}


.vt-home-cta-content {
  position: relative;

  z-index: 2;

  max-width: 690px;
}


.vt-home-cta-content > span {
  display: block;

  margin-bottom: 8px;

  color:
    rgba(
      255,
      255,
      255,
      .74
    );

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .16em;
}


.vt-home-cta-content h2 {
  margin: 0;

  color: white;

  font-size:
    clamp(
      28px,
      3.5vw,
      41px
    );

  line-height: 1.15;

  letter-spacing: -.03em;
}


.vt-home-cta-content h2 strong {
  display: block;

  color: white;

  font-weight: inherit;
}


.vt-home-cta-content p {
  max-width: 540px;

  margin:
    12px
    0
    0;

  color:
    rgba(
      255,
      255,
      255,
      .74
    );

  font-size: 12px;

  line-height: 1.7;
}


.vt-home-cta-actions {
  position: relative;

  z-index: 2;

  flex-shrink: 0;

  display: flex;

  gap: 10px;
}


.vt-home-cta-actions a {
  min-height: 46px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 8px;

  padding:
    0
    17px;

  border-radius: 9px;

  font-size: 11px;

  font-weight: 800;

  text-decoration: none;
}


.vt-home-cta-actions a.primary {
  background: white;

  color: var(--vt-red);
}


.vt-home-cta-actions a.secondary {
  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .45
    );

  color: white;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1050px
) {

  .vt-home-hero-layout {
    grid-template-columns:
      minmax(
        0,
        1fr
      )
      380px;

    gap: 45px;
  }


  .vt-home-benefit-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .vt-home-benefit-item:nth-child(2) {
    border-right: 0;
  }


  .vt-home-benefit-item:nth-child(-n + 2) {
    border-bottom:
      1px solid
      rgba(
        255,
        255,
        255,
        .14
      );
  }
}


@media (
  max-width: 900px
) {

  .vt-home-search {
    margin-bottom: 45px;
  }


  .vt-home-hero-layout {
    grid-template-columns: 1fr;

    gap: 40px;
  }


  .vt-home-hero-copy {
    text-align: center;
  }


  .vt-home-eyebrow {
    justify-content: center;
  }


  .vt-home-hero-copy > p {
    margin-left: auto;

    margin-right: auto;
  }


  .vt-home-hero-actions,
  .vt-home-trust {
    justify-content: center;
  }


  .vt-home-hero-visual {
    width: 100%;

    max-width: 620px;

    margin:
      0
      auto;
  }


  .vt-home-explore-grid {
    grid-template-columns: 1fr;

    max-width: 650px;

    margin:
      0
      auto;
  }


  .vt-home-explore-card {
    min-height: 280px;
  }


  .vt-home-why-layout {
    grid-template-columns: 1fr;

    gap: 40px;
  }


  .vt-home-why-copy {
    max-width: 650px;
  }


  .vt-home-cta-card {
    align-items: flex-start;

    flex-direction: column;

    gap: 28px;
  }


  .vt-home-cta-actions {
    flex-wrap: wrap;
  }
}


@media (
  max-width: 680px
) {

  .vt-home-container {
    width:
      calc(
        100% - 28px
      );
  }


  .vt-home-hero {
    padding-top: 18px;
  }


  .vt-home-search-top {
    align-items: stretch;

    flex-direction: column;
  }


  .vt-home-search-tabs {
    width: 100%;
  }


  .vt-home-search-tabs button {
    flex: 1;
  }


  .vt-home-search-row {
    grid-template-columns: 1fr;
  }


  .vt-home-search-button {
    min-height: 52px;
  }


  .vt-home-search-bottom {
    align-items: flex-start;

    flex-direction: column;

    gap: 7px;
  }


  .vt-home-hero-copy h1 {
    font-size: 43px;
  }


  .vt-home-hero-visual {
    min-height: 430px;
  }


  .vt-home-floating-card.first {
    left: 0;
  }


  .vt-home-floating-card.second {
    right: 0;
  }


  .vt-home-benefit-grid {
    grid-template-columns: 1fr;
  }


  .vt-home-benefit-item {
    border-right: 0;

    border-bottom:
      1px solid
      rgba(
        255,
        255,
        255,
        .14
      );
  }


  .vt-home-benefit-item:last-child {
    border-bottom: 0;
  }


  .vt-home-why-list {
    grid-template-columns: 1fr;
  }


  .vt-home-cta-card {
    padding:
      32px
      25px;
  }
}


@media (
  max-width: 480px
) {

  .vt-home-search {
    padding: 13px;
  }


  .vt-home-hero-copy h1 {
    font-size: 37px;
  }


  .vt-home-hero-actions {
    flex-direction: column;
  }


  .vt-home-primary-button,
  .vt-home-secondary-button {
    width: 100%;
  }


  .vt-home-trust {
    align-items: center;

    flex-direction: column;

    gap: 9px;
  }


  .vt-home-hero-visual {
    min-height: 390px;
  }


  .vt-home-visual-card {
    width: 275px;

    min-height: 325px;
  }


  .vt-home-floating-card {
    min-width: 150px;

    padding:
      10px;
  }


  .vt-home-floating-card.first {
    top: 60px;

    left: -5px;
  }


  .vt-home-floating-card.second {
    right: -5px;

    bottom: 45px;
  }


  .vt-home-explore,
  .vt-home-why {
    padding:
      70px
      0;
  }


  .vt-home-cta {
    padding:
      65px
      0
      75px;
  }


  .vt-home-cta-actions {
    width: 100%;

    flex-direction: column;
  }


  .vt-home-cta-actions a {
    width: 100%;
  }
}

`;