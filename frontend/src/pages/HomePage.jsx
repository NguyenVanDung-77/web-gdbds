import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Heart,
  Home,
  KeyRound,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import vanTinLandLogo
  from "../assets/logo.png";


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


  /* =====================================================
     SEARCH
  ===================================================== */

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


  /* =====================================================
     SCROLL REVEAL
  ===================================================== */

  useEffect(
    () => {

      const elements =
        document.querySelectorAll(
          ".vt-reveal"
        );


      if (
        !(
          "IntersectionObserver"
          in window
        )
      ) {

        elements.forEach(
          (
            element
          ) => {

            element
              .classList
              .add(
                "is-visible"
              );
          }
        );

        return;
      }


      const observer =
        new IntersectionObserver(
          (
            entries
          ) => {

            entries.forEach(
              (
                entry
              ) => {

                if (
                  entry.isIntersecting
                ) {

                  entry
                    .target
                    .classList
                    .add(
                      "is-visible"
                    );


                  observer
                    .unobserve(
                      entry.target
                    );
                }
              }
            );
          },
          {
            threshold:
              0.12,
          }
        );


      elements.forEach(
        (
          element
        ) => {

          observer.observe(
            element
          );
        }
      );


      return () => {

        observer.disconnect();
      };

    },
    []
  );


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

          {/* BACKGROUND */}

          <div className="vt-home-grid" />

          <div className="vt-home-noise" />

          <div className="vt-home-light light-one" />

          <div className="vt-home-light light-two" />

          <div className="vt-home-light light-three" />


          <div className="vt-home-container">

            <div className="vt-home-hero-layout">

              {/* =============================================
                  HERO LEFT
              ============================================= */}

              <div className="vt-home-copy">

                <div className="vt-home-brand-pill">

                  <div className="vt-home-brand-mini-logo">

                    <img
                      src={
                        vanTinLandLogo
                      }
                      alt="Vạn Tín Land"
                    />

                  </div>


                  <div>

                    <strong>
                      VẠN TÍN LAND
                    </strong>

                    <span>
                      REAL ESTATE
                    </span>

                  </div>


                  <div className="vt-home-brand-status">

                    <span />

                    Đang hoạt động

                  </div>

                </div>


                <div className="vt-home-kicker">

                  <span className="vt-home-kicker-line" />

                  BẤT ĐỘNG SẢN MINH BẠCH

                </div>


                <h1>

                  Không chỉ tìm nhà.

                  <span>
                    Tìm đúng nơi
                  </span>

                  <em>
                    dành cho bạn.
                  </em>

                </h1>


                <p className="vt-home-description">

                  Khám phá bất động sản bán
                  và cho thuê với thông tin
                  rõ ràng, thao tác nhanh
                  và trải nghiệm tìm kiếm
                  trực quan hơn cùng
                  Vạn Tín Land.

                </p>


                <div className="vt-home-trust-list">

                  <span>

                    <CheckCircle2 size={15} />

                    Thông tin rõ ràng

                  </span>


                  <span>

                    <CheckCircle2 size={15} />

                    Tìm kiếm nhanh

                  </span>


                  <span>

                    <CheckCircle2 size={15} />

                    Hỗ trợ tận tâm

                  </span>

                </div>


                {/* ===========================================
                    SEARCH - NORMAL FLOW
                =========================================== */}

                <div className="vt-home-search">

                  <div className="vt-home-search-head">

                    <div>

                      <span>
                        TÌM BẤT ĐỘNG SẢN
                      </span>

                      <strong>
                        Bạn đang tìm gì?
                      </strong>

                    </div>


                    <div className="vt-home-tabs">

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

                        <Home size={15} />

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

                        <KeyRound size={15} />

                        Thuê

                      </button>

                    </div>

                  </div>


                  <div className="vt-home-search-main">

                    <div className="vt-home-search-field">

                      <div className="vt-home-search-icon">

                        <Search size={20} />

                      </div>


                      <div className="vt-home-search-input-wrap">

                        <span>
                          TỪ KHÓA
                        </span>


                        <input
                          type="text"
                          value={
                            keyword
                          }
                          placeholder="Tên dự án, mã BĐS, khu vực..."
                          onChange={
                            (
                              event
                            ) =>
                              setKeyword(
                                event.target.value
                              )
                          }
                          onKeyDown={
                            (
                              event
                            ) => {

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

                    </div>


                    <button
                      type="button"
                      className="vt-home-search-submit"
                      onClick={
                        handleSearch
                      }
                    >

                      <span className="vt-home-button-shine" />

                      <Search size={18} />

                      Tìm kiếm

                      <ArrowRight size={17} />

                    </button>

                  </div>


                  <div className="vt-home-search-footer">

                    <div>

                      <Sparkles size={13} />

                      Gợi ý:
                      căn hộ, nhà phố,
                      đất nền, mã BĐS...

                    </div>


                    <Link
                      to="/properties"
                    >

                      Xem tất cả BĐS

                      <ArrowRight size={14} />

                    </Link>

                  </div>

                </div>

              </div>


              {/* =============================================
                  HERO RIGHT VISUAL
              ============================================= */}

              <div className="vt-home-scene">

                <div className="vt-scene-glow" />


                <div className="vt-scene-orbit orbit-a" />

                <div className="vt-scene-orbit orbit-b" />


                {/* BLUEPRINT BUILDINGS */}

                <div className="vt-building-world">

                  <div className="vt-building building-left">

                    <div className="vt-building-roof" />

                    <BuildingWindows
                      count={
                        12
                      }
                    />

                  </div>


                  <div className="vt-building building-center">

                    <div className="vt-building-crown">

                      <span />

                      <span />

                      <span />

                    </div>


                    <BuildingWindows
                      count={
                        20
                      }
                    />

                  </div>


                  <div className="vt-building building-right">

                    <BuildingWindows
                      count={
                        12
                      }
                    />

                  </div>

                </div>


                {/* LOGO */}

                <div className="vt-scene-brand">

                  <div className="vt-scene-logo-ring">

                    <div className="vt-scene-logo">

                      <img
                        src={
                          vanTinLandLogo
                        }
                        alt="Vạn Tín Land"
                      />

                    </div>

                  </div>


                  <span>
                    VẠN TÍN LAND
                  </span>


                  <strong>
                    REAL ESTATE
                  </strong>

                </div>


                {/* FLOATING CARDS */}

                <div className="vt-scene-card vt-scene-card-one">

                  <div className="vt-scene-card-icon">

                    <Building2 size={17} />

                  </div>


                  <div>

                    <strong>
                      100+
                    </strong>

                    <span>
                      Bất động sản
                    </span>

                  </div>

                </div>


                <div className="vt-scene-card vt-scene-card-two">

                  <div className="vt-scene-card-icon gold">

                    <ShieldCheck size={17} />

                  </div>


                  <div>

                    <strong>
                      Tin cậy
                    </strong>

                    <span>
                      Thông tin rõ ràng
                    </span>

                  </div>

                </div>


                <div className="vt-scene-badge">

                  <span />

                  PROPERTY EXPERIENCE

                </div>

              </div>

            </div>

          </div>


          <div className="vt-home-scroll-hint">

            <span />

            CUỘN ĐỂ KHÁM PHÁ

          </div>

        </section>


        {/* =================================================
            NUMBERS
        ================================================= */}

        <section className="vt-home-numbers">

          <div className="vt-home-container">

            <div className="vt-home-number-grid vt-reveal">

              <Stat
                value="100+"
                label="Bất động sản"
                description="Danh sách đang được cập nhật"
              />


              <Stat
                value="20+"
                label="Dự án"
                description="Thông tin đa dạng"
              />


              <Stat
                value="24/7"
                label="Hỗ trợ"
                description="Sẵn sàng đồng hành"
              />


              <Stat
                value="01"
                label="Nền tảng"
                description="Trải nghiệm thống nhất"
              />

            </div>

          </div>

        </section>


        {/* =================================================
            WHY
        ================================================= */}

        <section className="vt-home-why">

          <div className="vt-home-container">

            <div className="vt-home-section-heading vt-reveal">

              <div>

                <div className="vt-home-section-tag">

                  <span />

                  VẠN TÍN LAND

                </div>


                <h2>

                  Một cách tìm BĐS

                  <span>
                    rõ ràng hơn.
                  </span>

                </h2>

              </div>


              <div className="vt-home-heading-description">

                <p>

                  Từ tìm kiếm đến lưu sản phẩm
                  và kết nối tư vấn,
                  mọi thao tác được thiết kế
                  để bạn dễ dàng đưa ra lựa chọn.

                </p>


                <Link
                  to="/properties"
                >

                  Khám phá ngay

                  <ArrowRight size={16} />

                </Link>

              </div>

            </div>


            <div className="vt-home-feature-grid">

              <Feature
                delay="0s"
                number="01"
                icon={
                  <Search size={26} />
                }
                title="Tìm kiếm thông minh"
                description="Tìm, lọc và sắp xếp bất động sản theo nhu cầu mà không cần thao tác phức tạp."
              />


              <Feature
                delay=".10s"
                number="02"
                icon={
                  <ShieldCheck size={26} />
                }
                title="Thông tin minh bạch"
                description="Dễ dàng nhận biết thông tin bất động sản và trạng thái xác minh trên hệ thống."
              />


              <Feature
                delay=".20s"
                number="03"
                icon={
                  <Heart size={26} />
                }
                title="Lưu điều bạn thích"
                description="Lưu bất động sản quan tâm để quay lại xem và cân nhắc bất cứ lúc nào."
              />

            </div>

          </div>

        </section>


        {/* =================================================
            EXPERIENCE
        ================================================= */}

        <section className="vt-home-experience">

          <div className="vt-home-container">

            <div className="vt-home-experience-card vt-reveal">

              <div className="vt-home-experience-copy">

                <div className="vt-home-section-tag light">

                  <span />

                  TRẢI NGHIỆM ĐƠN GIẢN

                </div>


                <h2>

                  Từ nhu cầu

                  <span>
                    đến lựa chọn.
                  </span>

                </h2>


                <p>

                  Ba bước đơn giản để bắt đầu
                  hành trình tìm kiếm bất động sản
                  phù hợp trên Vạn Tín Land.

                </p>


                <Link
                  to="/properties"
                  className="vt-home-experience-link"
                >

                  Bắt đầu tìm kiếm

                  <ArrowRight size={17} />

                </Link>

              </div>


              <div className="vt-home-steps">

                <Step
                  number="01"
                  icon={
                    <Search size={21} />
                  }
                  title="Tìm kiếm"
                  text="Nhập nhu cầu và lựa chọn Mua hoặc Thuê."
                />


                <div className="vt-step-connector">

                  <span />

                </div>


                <Step
                  number="02"
                  icon={
                    <Heart size={21} />
                  }
                  title="Lựa chọn"
                  text="Xem chi tiết và lưu sản phẩm bạn quan tâm."
                />


                <div className="vt-step-connector">

                  <span />

                </div>


                <Step
                  number="03"
                  icon={
                    <MessageCircle size={21} />
                  }
                  title="Kết nối"
                  text="Gửi yêu cầu để nhận hỗ trợ và tư vấn."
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

            <div className="vt-home-cta-card vt-reveal">

              <div className="vt-home-cta-grid" />

              <div className="vt-home-cta-light" />


              <div className="vt-home-cta-logo">

                <img
                  src={
                    vanTinLandLogo
                  }
                  alt="Vạn Tín Land"
                />

              </div>


              <div className="vt-home-cta-copy">

                <span>
                  VẠN TÍN LAND · REAL ESTATE
                </span>


                <h2>

                  Bất động sản phù hợp

                  <strong>
                    bắt đầu từ đây.
                  </strong>

                </h2>


                <p>

                  Khám phá danh sách bất động sản
                  hoặc gửi nhu cầu ký gửi để
                  đội ngũ Vạn Tín Land hỗ trợ.

                </p>

              </div>


              <div className="vt-home-cta-actions">

                <Link
                  to="/properties"
                  className="vt-home-cta-primary"
                >

                  Xem bất động sản

                  <ArrowRight size={17} />

                </Link>


                <Link
                  to="/consignment"
                  className="vt-home-cta-secondary"
                >

                  Ký gửi BĐS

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
   BUILDING WINDOWS
===================================================== */

function BuildingWindows({
  count,
}) {

  return (

    <div className="vt-building-windows">

      {Array.from(
        {
          length:
            count,
        }
      ).map(
        (
          _,
          index
        ) => (

          <span
            key={
              index
            }
          />

        )
      )}

    </div>
  );
}


/* =====================================================
   STAT
===================================================== */

function Stat({
  value,
  label,
  description,
}) {

  return (

    <article className="vt-home-stat">

      <strong>
        {value}
      </strong>


      <div>

        <h3>
          {label}
        </h3>

        <span>
          {description}
        </span>

      </div>

    </article>
  );
}


/* =====================================================
   FEATURE
===================================================== */

function Feature({
  number,
  icon,
  title,
  description,
  delay,
}) {

  return (

    <article
      className="vt-home-feature vt-reveal"
      style={{
        transitionDelay:
          delay,
      }}
    >

      <div className="vt-feature-top">

        <div className="vt-feature-icon">

          {icon}

        </div>


        <span>
          {number}
        </span>

      </div>


      <h3>
        {title}
      </h3>


      <p>
        {description}
      </p>


      <div className="vt-feature-bottom">

        <span />

        <ArrowRight size={17} />

      </div>

    </article>
  );
}


/* =====================================================
   STEP
===================================================== */

function Step({
  number,
  icon,
  title,
  text,
}) {

  return (

    <article className="vt-step">

      <div className="vt-step-number">
        {number}
      </div>


      <div className="vt-step-icon">
        {icon}
      </div>


      <h3>
        {title}
      </h3>


      <p>
        {text}
      </p>

    </article>
  );
}


/* =====================================================
   PAGE STYLES
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.vt-home-page {
  --vt-blue: #2468f2;
  --vt-blue-2: #4d8cff;
  --vt-navy: #06142e;
  --vt-navy-2: #0b2c63;

  --vt-gold: #d8b86b;
  --vt-gold-light: #f0d99a;

  --vt-text: #101828;
  --vt-muted: #667085;

  --vt-border: #e4eaf1;

  min-height: 100vh;

  overflow: hidden;

  background:
    #ffffff;

  color:
    var(--vt-text);
}


.vt-home-container {
  width:
    min(
      1240px,
      calc(
        100%
        -
        48px
      )
    );

  margin:
    0 auto;
}


/* =====================================================
   HERO
===================================================== */

.vt-home-hero {
  position: relative;

  min-height: 760px;

  overflow: hidden;

  padding:
    72px 0 55px;

  background:
    radial-gradient(
      circle at 82% 28%,
      rgba(
        65,
        128,
        255,
        .22
      ),
      transparent
      27%
    ),
    linear-gradient(
      122deg,
      #020916 0%,
      #07162f 47%,
      #0b367c 100%
    );

  color:
    #ffffff;
}


/* =====================================================
   HERO BACKGROUND
===================================================== */

.vt-home-grid {
  position: absolute;

  inset: 0;

  background-image:
    linear-gradient(
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent
      1px
    ),
    linear-gradient(
      90deg,
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent
      1px
    );

  background-size:
    58px 58px;

  mask-image:
    linear-gradient(
      90deg,
      transparent,
      black 28%,
      black
    );

  pointer-events: none;
}


.vt-home-noise {
  position: absolute;

  inset: 0;

  opacity: .24;

  pointer-events: none;

  background:
    radial-gradient(
      circle at 12% 15%,
      rgba(
        255,
        255,
        255,
        .08
      )
      0 1px,
      transparent 2px
    );

  background-size:
    36px 36px;
}


.vt-home-light {
  position: absolute;

  border-radius:
    50%;

  pointer-events:
    none;

  filter:
    blur(4px);
}


.light-one {
  width: 620px;
  height: 620px;

  right: -290px;
  top: -330px;

  background:
    rgba(
      59,
      130,
      246,
      .15
    );

  animation:
    vtLightOne
    12s ease-in-out
    infinite alternate;
}


.light-two {
  width: 430px;
  height: 430px;

  left: 34%;
  bottom: -350px;

  background:
    rgba(
      67,
      125,
      255,
      .10
    );

  animation:
    vtLightTwo
    14s ease-in-out
    infinite alternate;
}


.light-three {
  width: 230px;
  height: 230px;

  right: 34%;
  top: 23%;

  background:
    rgba(
      216,
      184,
      107,
      .055
    );

  animation:
    vtLightThree
    9s ease-in-out
    infinite alternate;
}


@keyframes vtLightOne {

  to {
    transform:
      translate(
        -80px,
        70px
      )
      scale(1.12);
  }

}


@keyframes vtLightTwo {

  to {
    transform:
      translateX(
        130px
      )
      scale(1.15);
  }

}


@keyframes vtLightThree {

  to {
    transform:
      translateY(
        -70px
      );
  }

}


/* =====================================================
   HERO LAYOUT
===================================================== */

.vt-home-hero-layout {
  position: relative;

  z-index: 3;

  display: grid;

  grid-template-columns:
    minmax(
      0,
      1.12fr
    )
    minmax(
      420px,
      .88fr
    );

  align-items:
    center;

  gap:
    70px;
}


/* =====================================================
   BRAND PILL
===================================================== */

.vt-home-brand-pill {
  width:
    fit-content;

  display:
    flex;

  align-items:
    center;

  gap:
    10px;

  margin-bottom:
    27px;

  padding:
    7px 10px 7px 7px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .11
    );

  border-radius:
    14px;

  background:
    rgba(
      255,
      255,
      255,
      .055
    );

  box-shadow:
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .06
    );

  backdrop-filter:
    blur(12px);

  animation:
    vtEnterDown
    .65s ease both;
}


.vt-home-brand-mini-logo {
  width: 39px;
  height: 39px;

  display: flex;

  align-items:
    center;

  justify-content:
    center;

  overflow:
    hidden;

  padding:
    4px;

  border-radius:
    10px;

  background:
    #ffffff;
}


.vt-home-brand-mini-logo img {
  width: 100%;
  height: 100%;

  object-fit:
    contain;
}


.vt-home-brand-pill > div:nth-child(2) {
  display:
    flex;

  flex-direction:
    column;

  padding-right:
    5px;
}


.vt-home-brand-pill strong {
  color:
    #ffffff;

  font-size:
    10px;

  letter-spacing:
    .10em;
}


.vt-home-brand-pill
> div:nth-child(2)
> span {
  margin-top:
    2px;

  color:
    rgba(
      191,
      219,
      254,
      .62
    );

  font-size:
    7px;

  font-weight:
    700;

  letter-spacing:
    .18em;
}


.vt-home-brand-status {
  display:
    flex;

  align-items:
    center;

  gap:
    5px;

  padding-left:
    10px;

  border-left:
    1px solid
    rgba(
      255,
      255,
      255,
      .09
    );

  color:
    rgba(
      226,
      232,
      240,
      .56
    );

  font-size:
    8px;
}


.vt-home-brand-status > span {
  width: 6px;
  height: 6px;

  border-radius:
    50%;

  background:
    #42d38b;

  box-shadow:
    0 0 0 4px
    rgba(
      66,
      211,
      139,
      .10
    );

  animation:
    vtStatusPulse
    2.2s ease-in-out
    infinite;
}


@keyframes vtStatusPulse {

  50% {
    box-shadow:
      0 0 0 8px
      rgba(
        66,
        211,
        139,
        0
      );
  }

}


/* =====================================================
   HERO COPY
===================================================== */

.vt-home-kicker {
  display:
    flex;

  align-items:
    center;

  gap:
    9px;

  margin-bottom:
    11px;

  color:
    #a9c6f8;

  font-size:
    9px;

  font-weight:
    800;

  letter-spacing:
    .16em;

  animation:
    vtEnterUp
    .7s .06s ease both;
}


.vt-home-kicker-line {
  width: 27px;
  height: 2px;

  border-radius:
    99px;

  background:
    linear-gradient(
      90deg,
      #5a95ff,
      var(--vt-gold)
    );
}


.vt-home-copy h1 {
  max-width:
    720px;

  margin:
    0 0 22px;

  color:
    #ffffff;

  font-size:
    clamp(
      50px,
      5.4vw,
      76px
    );

  line-height:
    .96;

  letter-spacing:
    -.058em;

  animation:
    vtEnterUp
    .8s .10s ease both;
}


.vt-home-copy h1 span,
.vt-home-copy h1 em {
  display:
    block;

  font-style:
    normal;
}


.vt-home-copy h1 span {
  margin-top:
    7px;

  color:
    #79a9ff;
}


.vt-home-copy h1 em {
  margin-top:
    6px;

  color:
    transparent;

  background:
    linear-gradient(
      90deg,
      #ffffff 0%,
      #cbdcff 60%,
      #f0d99a 100%
    );

  background-clip:
    text;

  -webkit-background-clip:
    text;

  -webkit-text-fill-color:
    transparent;
}


.vt-home-description {
  max-width:
    610px;

  margin:
    0;

  color:
    rgba(
      226,
      232,
      240,
      .70
    );

  font-size:
    14px;

  line-height:
    1.82;

  animation:
    vtEnterUp
    .8s .17s ease both;
}


.vt-home-trust-list {
  display:
    flex;

  flex-wrap:
    wrap;

  gap:
    18px;

  margin-top:
    22px;

  animation:
    vtEnterUp
    .8s .23s ease both;
}


.vt-home-trust-list > span {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  color:
    rgba(
      226,
      232,
      240,
      .78
    );

  font-size:
    9.5px;

  font-weight:
    650;
}


.vt-home-trust-list svg {
  color:
    var(--vt-gold-light);
}


/* =====================================================
   SEARCH
   QUAN TRỌNG:
   KHÔNG ABSOLUTE
   KHÔNG ĐÈ SECTION
===================================================== */

.vt-home-search {
  position:
    relative;

  width:
    100%;

  max-width:
    720px;

  margin-top:
    30px;

  padding:
    16px;

  overflow:
    hidden;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .16
    );

  border-radius:
    20px;

  background:
    rgba(
      255,
      255,
      255,
      .975
    );

  color:
    var(--vt-text);

  box-shadow:
    0 27px 70px
    rgba(
      0,
      0,
      0,
      .26
    );

  animation:
    vtSearchEnter
    .85s .28s
    ease both;
}


.vt-home-search::before {
  content: "";

  position:
    absolute;

  width:
    220px;

  height:
    220px;

  right:
    -130px;

  top:
    -150px;

  border-radius:
    50%;

  background:
    rgba(
      36,
      104,
      242,
      .055
    );

  pointer-events:
    none;
}


.vt-home-search-head {
  position:
    relative;

  z-index:
    2;

  display:
    flex;

  align-items:
    flex-end;

  justify-content:
    space-between;

  gap:
    20px;

  margin-bottom:
    12px;
}


.vt-home-search-head
> div:first-child {
  display:
    flex;

  flex-direction:
    column;
}


.vt-home-search-head
> div:first-child
> span {
  color:
    #98a2b3;

  font-size:
    7.5px;

  font-weight:
    800;

  letter-spacing:
    .15em;
}


.vt-home-search-head
> div:first-child
> strong {
  margin-top:
    3px;

  color:
    #172033;

  font-size:
    14px;
}


/* =====================================================
   SEARCH TABS
===================================================== */

.vt-home-tabs {
  display:
    flex;

  gap:
    3px;

  padding:
    3px;

  border-radius:
    10px;

  background:
    #eef2f7;
}


.vt-home-tabs button {
  min-height:
    34px;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    6px;

  padding:
    0 13px;

  border:
    0;

  border-radius:
    8px;

  background:
    transparent;

  color:
    #667085;

  font-family:
    inherit;

  font-size:
    10px;

  font-weight:
    750;

  cursor:
    pointer;

  transition:
    background .2s ease,
    color .2s ease,
    box-shadow .2s ease;
}


.vt-home-tabs button.active {
  background:
    #ffffff;

  color:
    var(--vt-blue);

  box-shadow:
    0 3px 10px
    rgba(
      15,
      23,
      42,
      .09
    );
}


/* =====================================================
   SEARCH MAIN
===================================================== */

.vt-home-search-main {
  position:
    relative;

  z-index:
    2;

  display:
    grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    155px;

  gap:
    9px;
}


.vt-home-search-field {
  min-height:
    60px;

  display:
    flex;

  align-items:
    center;

  gap:
    12px;

  padding:
    0 15px;

  border:
    1px solid
    #dfe5ec;

  border-radius:
    12px;

  background:
    #f8fafc;

  transition:
    background .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.vt-home-search-field:focus-within {
  border-color:
    rgba(
      36,
      104,
      242,
      .45
    );

  background:
    #ffffff;

  box-shadow:
    0 0 0 4px
    rgba(
      36,
      104,
      242,
      .06
    );
}


.vt-home-search-icon {
  width:
    38px;

  height:
    38px;

  flex-shrink:
    0;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  border-radius:
    10px;

  background:
    #eaf2ff;

  color:
    var(--vt-blue);
}


.vt-home-search-input-wrap {
  min-width:
    0;

  flex:
    1;

  display:
    flex;

  flex-direction:
    column;
}


.vt-home-search-input-wrap
> span {
  margin-bottom:
    2px;

  color:
    #98a2b3;

  font-size:
    7px;

  font-weight:
    800;

  letter-spacing:
    .13em;
}


.vt-home-search-input-wrap
input {
  width:
    100%;

  min-width:
    0;

  padding:
    0;

  border:
    0;

  outline:
    0;

  background:
    transparent;

  color:
    #101828;

  font-family:
    inherit;

  font-size:
    12.5px;
}


.vt-home-search-input-wrap
input::placeholder {
  color:
    #a3abba;
}


/* =====================================================
   SEARCH BUTTON
===================================================== */

.vt-home-search-submit {
  position:
    relative;

  min-height:
    60px;

  overflow:
    hidden;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    7px;

  padding:
    0 15px;

  border:
    0;

  border-radius:
    12px;

  background:
    linear-gradient(
      135deg,
      #2a6cf3,
      #1046b7
    );

  color:
    #ffffff;

  font-family:
    inherit;

  font-size:
    10.5px;

  font-weight:
    800;

  cursor:
    pointer;

  box-shadow:
    0 12px 28px
    rgba(
      36,
      104,
      242,
      .27
    );

  transition:
    transform .2s ease,
    box-shadow .2s ease;
}


.vt-home-search-submit:hover {
  transform:
    translateY(-2px);

  box-shadow:
    0 17px 37px
    rgba(
      36,
      104,
      242,
      .34
    );
}


.vt-home-button-shine {
  position:
    absolute;

  width:
    42px;

  height:
    180%;

  left:
    -80px;

  top:
    -40%;

  transform:
    rotate(20deg);

  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(
        255,
        255,
        255,
        .24
      ),
      transparent
    );

  animation:
    vtButtonShine
    4.5s ease-in-out
    infinite;
}


@keyframes vtButtonShine {

  0%,
  65% {
    left:
      -80px;
  }

  90%,
  100% {
    left:
      130%;
  }

}


/* =====================================================
   SEARCH FOOTER
===================================================== */

.vt-home-search-footer {
  position:
    relative;

  z-index:
    2;

  display:
    flex;

  align-items:
    center;

  justify-content:
    space-between;

  gap:
    20px;

  margin-top:
    9px;
}


.vt-home-search-footer
> div {
  display:
    flex;

  align-items:
    center;

  gap:
    5px;

  color:
    #98a2b3;

  font-size:
    8.5px;
}


.vt-home-search-footer
> div svg {
  color:
    #b78d3c;
}


.vt-home-search-footer a {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;

  color:
    var(--vt-blue);

  font-size:
    8.5px;

  font-weight:
    750;

  text-decoration:
    none;
}


/* =====================================================
   SCENE
===================================================== */

.vt-home-scene {
  position:
    relative;

  min-height:
    610px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  isolation:
    isolate;

  animation:
    vtSceneEnter
    .9s .12s ease both;
}


.vt-scene-glow {
  position:
    absolute;

  z-index:
    -3;

  width:
    460px;

  height:
    460px;

  border-radius:
    50%;

  background:
    radial-gradient(
      circle,
      rgba(
        70,
        140,
        255,
        .27
      ),
      rgba(
        70,
        140,
        255,
        .06
      ) 48%,
      transparent 70%
    );
}


.vt-scene-orbit {
  position:
    absolute;

  z-index:
    -2;

  border-radius:
    50%;

  pointer-events:
    none;
}


.orbit-a {
  width:
    470px;

  height:
    470px;

  border:
    1px dashed
    rgba(
      216,
      184,
      107,
      .14
    );

  animation:
    vtRotate
    35s linear
    infinite;
}


.orbit-b {
  width:
    390px;

  height:
    390px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .075
    );

  animation:
    vtRotateReverse
    28s linear
    infinite;
}


@keyframes vtRotate {

  to {
    transform:
      rotate(
        360deg
      );
  }

}


@keyframes vtRotateReverse {

  to {
    transform:
      rotate(
        -360deg
      );
  }

}


/* =====================================================
   BLUEPRINT BUILDINGS
===================================================== */

.vt-building-world {
  position:
    absolute;

  z-index:
    -1;

  left:
    50%;

  bottom:
    38px;

  width:
    440px;

  height:
    370px;

  transform:
    translateX(
      -50%
    );

  display:
    flex;

  align-items:
    flex-end;

  justify-content:
    center;

  gap:
    11px;

  opacity:
    .38;
}


.vt-building {
  position:
    relative;

  overflow:
    hidden;

  border:
    1px solid
    rgba(
      159,
      195,
      255,
      .27
    );

  background:
    linear-gradient(
      180deg,
      rgba(
        103,
        158,
        255,
        .08
      ),
      rgba(
        103,
        158,
        255,
        .015
      )
    );

  box-shadow:
    inset
    0 0 25px
    rgba(
      97,
      155,
      255,
      .035
    );
}


.building-left {
  width:
    92px;

  height:
    210px;

  animation:
    vtBuildingFloatOne
    7s ease-in-out
    infinite;
}


.building-center {
  width:
    125px;

  height:
    330px;

  animation:
    vtBuildingFloatTwo
    8s ease-in-out
    infinite;
}


.building-right {
  width:
    100px;

  height:
    250px;

  animation:
    vtBuildingFloatThree
    7.5s ease-in-out
    infinite;
}


.vt-building-roof {
  position:
    absolute;

  width:
    55px;

  height:
    22px;

  left:
    50%;

  top:
    -1px;

  transform:
    translateX(
      -50%
    );

  border:
    1px solid
    rgba(
      159,
      195,
      255,
      .27
    );
}


.vt-building-crown {
  position:
    absolute;

  top:
    12px;

  left:
    50%;

  transform:
    translateX(
      -50%
    );

  display:
    flex;

  gap:
    6px;
}


.vt-building-crown span {
  width:
    3px;

  height:
    28px;

  background:
    rgba(
      184,
      210,
      255,
      .27
    );
}


.vt-building-windows {
  position:
    absolute;

  inset:
    47px 12px 15px;

  display:
    grid;

  grid-template-columns:
    repeat(
      4,
      1fr
    );

  align-content:
    start;

  gap:
    10px 8px;
}


.vt-building-windows span {
  height:
    6px;

  border:
    1px solid
    rgba(
      170,
      203,
      255,
      .27
    );

  background:
    rgba(
      116,
      171,
      255,
      .05
    );

  animation:
    vtWindowGlow
    4s ease-in-out
    infinite;
}


.vt-building-windows
span:nth-child(3n) {
  animation-delay:
    .8s;
}


.vt-building-windows
span:nth-child(4n) {
  animation-delay:
    1.5s;
}


@keyframes vtWindowGlow {

  50% {
    background:
      rgba(
        216,
        184,
        107,
        .19
      );

    border-color:
      rgba(
        240,
        217,
        154,
        .32
      );
  }

}


@keyframes vtBuildingFloatOne {

  50% {
    transform:
      translateY(
        -8px
      );
  }

}


@keyframes vtBuildingFloatTwo {

  50% {
    transform:
      translateY(
        -11px
      );
  }

}


@keyframes vtBuildingFloatThree {

  50% {
    transform:
      translateY(
        -6px
      );
  }

}


/* =====================================================
   SCENE LOGO
===================================================== */

.vt-scene-brand {
  position:
    relative;

  z-index:
    4;

  display:
    flex;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;

  text-align:
    center;

  animation:
    vtLogoFloat
    5s ease-in-out
    infinite;
}


.vt-scene-logo-ring {
  width:
    165px;

  height:
    165px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  margin-bottom:
    18px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .10
    );

  border-radius:
    50%;

  background:
    rgba(
      255,
      255,
      255,
      .025
    );

  box-shadow:
    0 0 0 18px
    rgba(
      255,
      255,
      255,
      .018
    ),
    0 25px 60px
    rgba(
      0,
      0,
      0,
      .20
    );

  backdrop-filter:
    blur(10px);
}


.vt-scene-logo {
  width:
    118px;

  height:
    118px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  padding:
    11px;

  overflow:
    hidden;

  border-radius:
    26px;

  background:
    #ffffff;

  box-shadow:
    0 20px 45px
    rgba(
      0,
      0,
      0,
      .23
    );
}


.vt-scene-logo img {
  width:
    100%;

  height:
    100%;

  object-fit:
    contain;
}


.vt-scene-brand > span {
  color:
    #ffffff;

  font-size:
    15px;

  font-weight:
    850;

  letter-spacing:
    .12em;

  text-shadow:
    0 6px 20px
    rgba(
      0,
      0,
      0,
      .35
    );
}


.vt-scene-brand > strong {
  margin-top:
    4px;

  color:
    var(--vt-gold-light);

  font-size:
    7.5px;

  letter-spacing:
    .23em;
}


@keyframes vtLogoFloat {

  50% {
    transform:
      translateY(
        -10px
      );
  }

}


/* =====================================================
   SCENE FLOATING CARDS
===================================================== */

.vt-scene-card {
  position:
    absolute;

  z-index:
    6;

  min-width:
    165px;

  display:
    flex;

  align-items:
    center;

  gap:
    9px;

  padding:
    9px 11px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .10
    );

  border-radius:
    12px;

  background:
    rgba(
      3,
      15,
      35,
      .80
    );

  box-shadow:
    0 18px 40px
    rgba(
      0,
      0,
      0,
      .20
    );

  backdrop-filter:
    blur(13px);
}


.vt-scene-card-one {
  left:
    4px;

  top:
    160px;

  animation:
    vtCardFloatOne
    5.5s ease-in-out
    infinite;
}


.vt-scene-card-two {
  right:
    0;

  bottom:
    137px;

  animation:
    vtCardFloatTwo
    6s ease-in-out
    infinite;
}


.vt-scene-card-icon {
  width:
    36px;

  height:
    36px;

  flex-shrink:
    0;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  border-radius:
    9px;

  background:
    linear-gradient(
      145deg,
      #2f73f5,
      #1249bc
    );

  color:
    #ffffff;
}


.vt-scene-card-icon.gold {
  background:
    linear-gradient(
      145deg,
      #dfc574,
      #a57b29
    );
}


.vt-scene-card
> div:last-child {
  display:
    flex;

  flex-direction:
    column;
}


.vt-scene-card strong {
  color:
    #ffffff;

  font-size:
    10px;
}


.vt-scene-card span {
  margin-top:
    2px;

  color:
    rgba(
      203,
      213,
      225,
      .59
    );

  font-size:
    7.5px;
}


@keyframes vtCardFloatOne {

  50% {
    transform:
      translateY(
        -9px
      );
  }

}


@keyframes vtCardFloatTwo {

  50% {
    transform:
      translateY(
        9px
      );
  }

}


.vt-scene-badge {
  position:
    absolute;

  right:
    40px;

  top:
    82px;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    7px;

  color:
    rgba(
      219,
      234,
      254,
      .48
    );

  font-size:
    7px;

  font-weight:
    750;

  letter-spacing:
    .18em;

  transform:
    rotate(
      90deg
    );

  transform-origin:
    right center;
}


.vt-scene-badge > span {
  width:
    24px;

  height:
    1px;

  background:
    rgba(
      216,
      184,
      107,
      .55
    );
}


/* =====================================================
   SCROLL
===================================================== */

.vt-home-scroll-hint {
  position:
    absolute;

  z-index:
    4;

  right:
    28px;

  bottom:
    30px;

  display:
    flex;

  align-items:
    center;

  gap:
    8px;

  color:
    rgba(
      226,
      232,
      240,
      .35
    );

  font-size:
    6.5px;

  font-weight:
    750;

  letter-spacing:
    .18em;

  transform:
    rotate(
      90deg
    );

  transform-origin:
    right bottom;
}


.vt-home-scroll-hint span {
  width:
    30px;

  height:
    1px;

  background:
    rgba(
      216,
      184,
      107,
      .45
    );
}


/* =====================================================
   NUMBERS
===================================================== */

.vt-home-numbers {
  padding:
    42px 0
    68px;

  background:
    #ffffff;
}


.vt-home-number-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      4,
      1fr
    );

  overflow:
    hidden;

  border:
    1px solid
    #e5eaf0;

  border-radius:
    18px;

  background:
    #ffffff;

  box-shadow:
    0 16px 50px
    rgba(
      15,
      23,
      42,
      .055
    );
}


.vt-home-stat {
  min-height:
    105px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    14px;

  padding:
    20px;

  border-right:
    1px solid
    #edf0f4;
}


.vt-home-stat:last-child {
  border-right:
    0;
}


.vt-home-stat > strong {
  color:
    var(--vt-blue);

  font-size:
    29px;

  letter-spacing:
    -.04em;
}


.vt-home-stat > div {
  display:
    flex;

  flex-direction:
    column;
}


.vt-home-stat h3 {
  margin:
    0;

  color:
    #1d2939;

  font-size:
    10.5px;
}


.vt-home-stat span {
  margin-top:
    3px;

  color:
    #98a2b3;

  font-size:
    7.5px;
}


/* =====================================================
   WHY
===================================================== */

.vt-home-why {
  position:
    relative;

  padding:
    65px 0
    105px;

  background:
    radial-gradient(
      circle at 90% 5%,
      rgba(
        36,
        104,
        242,
        .045
      ),
      transparent 27%
    ),
    #ffffff;
}


.vt-home-section-heading {
  display:
    grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    420px;

  align-items:
    end;

  gap:
    70px;

  margin-bottom:
    42px;
}


.vt-home-section-tag {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    8px;

  margin-bottom:
    10px;

  color:
    var(--vt-blue);

  font-size:
    8.5px;

  font-weight:
    850;

  letter-spacing:
    .15em;
}


.vt-home-section-tag > span {
  width:
    22px;

  height:
    2px;

  background:
    linear-gradient(
      90deg,
      var(--vt-blue),
      var(--vt-gold)
    );
}


.vt-home-section-heading h2 {
  max-width:
    650px;

  margin:
    0;

  color:
    #101828;

  font-size:
    clamp(
      36px,
      4vw,
      49px
    );

  line-height:
    1.07;

  letter-spacing:
    -.045em;
}


.vt-home-section-heading h2
span {
  display:
    block;

  color:
    var(--vt-blue);
}


.vt-home-heading-description
p {
  margin:
    0 0 14px;

  color:
    #667085;

  font-size:
    11.5px;

  line-height:
    1.8;
}


.vt-home-heading-description
a {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;

  color:
    var(--vt-blue);

  font-size:
    9.5px;

  font-weight:
    750;

  text-decoration:
    none;
}


/* =====================================================
   FEATURES
===================================================== */

.vt-home-feature-grid {
  display:
    grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap:
    19px;
}


.vt-home-feature {
  position:
    relative;

  min-height:
    255px;

  overflow:
    hidden;

  padding:
    27px;

  border:
    1px solid
    #e5eaf0;

  border-radius:
    20px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #fbfdff
    );

  box-shadow:
    0 10px 32px
    rgba(
      15,
      23,
      42,
      .04
    );

  transition:
    opacity .65s ease,
    transform .65s ease,
    border-color .25s ease,
    box-shadow .25s ease;
}


.vt-home-feature::before {
  content: "";

  position:
    absolute;

  width:
    160px;

  height:
    160px;

  right:
    -100px;

  top:
    -100px;

  border-radius:
    50%;

  background:
    rgba(
      36,
      104,
      242,
      .045
    );

  transition:
    transform .4s ease;
}


.vt-home-feature:hover {
  transform:
    translateY(
      -7px
    );

  border-color:
    rgba(
      36,
      104,
      242,
      .14
    );

  box-shadow:
    0 27px 65px
    rgba(
      15,
      23,
      42,
      .095
    );
}


.vt-home-feature:hover::before {
  transform:
    scale(
      1.55
    );
}


.vt-feature-top {
  position:
    relative;

  z-index:
    2;

  display:
    flex;

  align-items:
    flex-start;

  justify-content:
    space-between;
}


.vt-feature-icon {
  width:
    54px;

  height:
    54px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  border-radius:
    14px;

  background:
    linear-gradient(
      145deg,
      #eaf2ff,
      #fff9ed
    );

  color:
    var(--vt-blue);

  box-shadow:
    0 10px 25px
    rgba(
      36,
      104,
      242,
      .08
    );

  transition:
    transform .25s ease;
}


.vt-home-feature:hover
.vt-feature-icon {
  transform:
    translateY(
      -4px
    )
    rotate(
      -4deg
    );
}


.vt-feature-top > span {
  color:
    #e7ebf1;

  font-size:
    31px;

  font-weight:
    850;
}


.vt-home-feature h3 {
  position:
    relative;

  z-index:
    2;

  margin:
    24px 0 9px;

  color:
    #101828;

  font-size:
    17px;

  letter-spacing:
    -.02em;
}


.vt-home-feature p {
  position:
    relative;

  z-index:
    2;

  max-width:
    310px;

  margin:
    0;

  color:
    #667085;

  font-size:
    10.5px;

  line-height:
    1.72;
}


.vt-feature-bottom {
  position:
    absolute;

  left:
    27px;

  right:
    27px;

  bottom:
    23px;

  display:
    flex;

  align-items:
    center;

  gap:
    9px;

  color:
    #98a2b3;
}


.vt-feature-bottom > span {
  flex:
    1;

  height:
    1px;

  background:
    #edf0f4;
}


.vt-home-feature:hover
.vt-feature-bottom {
  color:
    var(--vt-blue);
}


/* =====================================================
   EXPERIENCE
===================================================== */

.vt-home-experience {
  padding:
    0 0 105px;

  background:
    #ffffff;
}


.vt-home-experience-card {
  position:
    relative;

  display:
    grid;

  grid-template-columns:
    340px
    minmax(
      0,
      1fr
    );

  align-items:
    center;

  gap:
    55px;

  overflow:
    hidden;

  padding:
    42px;

  border-radius:
    24px;

  background:
    linear-gradient(
      125deg,
      #06142e,
      #0b2b60
    );

  color:
    #ffffff;

  box-shadow:
    0 25px 70px
    rgba(
      7,
      21,
      47,
      .16
    );
}


.vt-home-experience-card::before {
  content: "";

  position:
    absolute;

  width:
    350px;

  height:
    350px;

  left:
    -220px;

  top:
    -220px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .08
    );

  border-radius:
    50%;

  box-shadow:
    0 0 0 65px
    rgba(
      255,
      255,
      255,
      .015
    );
}


.vt-home-section-tag.light {
  color:
    var(--vt-gold-light);
}


.vt-home-experience-copy {
  position:
    relative;

  z-index:
    2;
}


.vt-home-experience-copy
h2 {
  margin:
    0;

  font-size:
    34px;

  line-height:
    1.1;

  letter-spacing:
    -.035em;
}


.vt-home-experience-copy
h2 span {
  display:
    block;

  color:
    #83b1ff;
}


.vt-home-experience-copy
p {
  margin:
    12px 0 0;

  color:
    rgba(
      226,
      232,
      240,
      .62
    );

  font-size:
    10.5px;

  line-height:
    1.72;
}


.vt-home-experience-link {
  min-height:
    44px;

  width:
    fit-content;

  display:
    inline-flex;

  align-items:
    center;

  gap:
    7px;

  margin-top:
    22px;

  padding:
    0 14px;

  border-radius:
    9px;

  background:
    #ffffff;

  color:
    #07152f;

  font-size:
    9px;

  font-weight:
    800;

  text-decoration:
    none;
}


/* =====================================================
   STEPS
===================================================== */

.vt-home-steps {
  position:
    relative;

  z-index:
    2;

  display:
    grid;

  grid-template-columns:
    1fr
    42px
    1fr
    42px
    1fr;

  align-items:
    center;
}


.vt-step {
  min-height:
    205px;

  padding:
    20px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .10
    );

  border-radius:
    15px;

  background:
    rgba(
      255,
      255,
      255,
      .045
    );

  backdrop-filter:
    blur(10px);

  transition:
    transform .25s ease,
    background .25s ease;
}


.vt-step:hover {
  transform:
    translateY(
      -5px
    );

  background:
    rgba(
      255,
      255,
      255,
      .075
    );
}


.vt-step-number {
  margin-bottom:
    17px;

  color:
    rgba(
      255,
      255,
      255,
      .22
    );

  font-size:
    25px;

  font-weight:
    850;
}


.vt-step-icon {
  width:
    40px;

  height:
    40px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  margin-bottom:
    16px;

  border-radius:
    10px;

  background:
    rgba(
      85,
      146,
      255,
      .16
    );

  color:
    #8db8ff;
}


.vt-step h3 {
  margin:
    0 0 6px;

  color:
    #ffffff;

  font-size:
    13px;
}


.vt-step p {
  margin:
    0;

  color:
    rgba(
      203,
      213,
      225,
      .58
    );

  font-size:
    9px;

  line-height:
    1.6;
}


.vt-step-connector {
  display:
    flex;

  align-items:
    center;

  justify-content:
    center;
}


.vt-step-connector span {
  position:
    relative;

  width:
    30px;

  height:
    1px;

  background:
    rgba(
      216,
      184,
      107,
      .32
    );
}


.vt-step-connector
span::after {
  content: "";

  position:
    absolute;

  right:
    -1px;

  top:
    50%;

  width:
    5px;

  height:
    5px;

  transform:
    translateY(
      -50%
    )
    rotate(
      45deg
    );

  border-top:
    1px solid
    rgba(
      216,
      184,
      107,
      .55
    );

  border-right:
    1px solid
    rgba(
      216,
      184,
      107,
      .55
    );
}


/* =====================================================
   CTA
===================================================== */

.vt-home-cta {
  padding:
    0 0 95px;

  background:
    #ffffff;
}


.vt-home-cta-card {
  position:
    relative;

  min-height:
    250px;

  display:
    grid;

  grid-template-columns:
    120px
    minmax(
      0,
      1fr
    )
    auto;

  align-items:
    center;

  gap:
    32px;

  overflow:
    hidden;

  padding:
    37px 42px;

  border-radius:
    24px;

  background:
    linear-gradient(
      125deg,
      #07152f,
      #0c326e 68%,
      #175bea
    );

  color:
    #ffffff;

  box-shadow:
    0 27px 70px
    rgba(
      7,
      21,
      47,
      .17
    );
}


.vt-home-cta-grid {
  position:
    absolute;

  inset:
    0;

  opacity:
    .4;

  background-image:
    linear-gradient(
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent
      1px
    ),
    linear-gradient(
      90deg,
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent
      1px
    );

  background-size:
    43px 43px;
}


.vt-home-cta-light {
  position:
    absolute;

  width:
    320px;

  height:
    320px;

  right:
    -90px;

  top:
    -180px;

  border-radius:
    50%;

  background:
    rgba(
      96,
      165,
      250,
      .22
    );

  animation:
    vtCtaLight
    6s ease-in-out
    infinite alternate;
}


@keyframes vtCtaLight {

  to {
    transform:
      translateX(
        -45px
      )
      scale(
        1.18
      );
  }

}


.vt-home-cta-logo {
  position:
    relative;

  z-index:
    2;

  width:
    105px;

  height:
    105px;

  display:
    flex;

  align-items:
    center;

  justify-content:
    center;

  padding:
    10px;

  border-radius:
    22px;

  background:
    #ffffff;

  box-shadow:
    0 18px 40px
    rgba(
      0,
      0,
      0,
      .18
    );
}


.vt-home-cta-logo img {
  width:
    100%;

  height:
    100%;

  object-fit:
    contain;
}


.vt-home-cta-copy {
  position:
    relative;

  z-index:
    2;
}


.vt-home-cta-copy
> span {
  display:
    block;

  margin-bottom:
    7px;

  color:
    var(--vt-gold-light);

  font-size:
    7.5px;

  font-weight:
    850;

  letter-spacing:
    .18em;
}


.vt-home-cta-copy
h2 {
  margin:
    0;

  font-size:
    clamp(
      27px,
      3vw,
      37px
    );

  line-height:
    1.14;

  letter-spacing:
    -.035em;
}


.vt-home-cta-copy
h2 strong {
  display:
    block;

  color:
    #8eb9ff;

  font-weight:
    inherit;
}


.vt-home-cta-copy p {
  max-width:
    550px;

  margin:
    9px 0 0;

  color:
    rgba(
      226,
      232,
      240,
      .59
    );

  font-size:
    9.5px;

  line-height:
    1.65;
}


.vt-home-cta-actions {
  position:
    relative;

  z-index:
    2;

  display:
    flex;

  flex-direction:
    column;

  gap:
    8px;
}


.vt-home-cta-primary,
.vt-home-cta-secondary {
  min-width:
    150px;

  min-height:
    44px;

  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    7px;

  padding:
    0 15px;

  border-radius:
    9px;

  font-size:
    9px;

  font-weight:
    800;

  text-decoration:
    none;

  transition:
    transform .2s ease,
    background .2s ease;
}


.vt-home-cta-primary {
  background:
    #ffffff;

  color:
    #07152f;

  box-shadow:
    0 12px 26px
    rgba(
      0,
      0,
      0,
      .15
    );
}


.vt-home-cta-primary:hover {
  transform:
    translateY(
      -2px
    );
}


.vt-home-cta-secondary {
  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .13
    );

  background:
    rgba(
      255,
      255,
      255,
      .05
    );

  color:
    #ffffff;
}


.vt-home-cta-secondary:hover {
  background:
    rgba(
      255,
      255,
      255,
      .09
    );
}


/* =====================================================
   REVEAL
===================================================== */

.vt-reveal {
  opacity:
    0;

  transform:
    translateY(
      24px
    );
}


.vt-reveal.is-visible {
  opacity:
    1;

  transform:
    translateY(
      0
    );

  transition:
    opacity .7s ease,
    transform .7s ease;
}


/* =====================================================
   ENTRANCE KEYFRAMES
===================================================== */

@keyframes vtEnterDown {

  from {
    opacity:
      0;

    transform:
      translateY(
        -14px
      );
  }

  to {
    opacity:
      1;

    transform:
      translateY(
        0
      );
  }

}


@keyframes vtEnterUp {

  from {
    opacity:
      0;

    transform:
      translateY(
        20px
      );
  }

  to {
    opacity:
      1;

    transform:
      translateY(
        0
      );
  }

}


@keyframes vtSearchEnter {

  from {
    opacity:
      0;

    transform:
      translateY(
        27px
      );
  }

  to {
    opacity:
      1;

    transform:
      translateY(
        0
      );
  }

}


@keyframes vtSceneEnter {

  from {
    opacity:
      0;

    transform:
      translateX(
        25px
      );
  }

  to {
    opacity:
      1;

    transform:
      translateX(
        0
      );
  }

}


/* =====================================================
   RESPONSIVE 1080
===================================================== */

@media (
  max-width: 1080px
) {

  .vt-home-hero-layout {
    grid-template-columns:
      minmax(
        0,
        1fr
      )
      390px;

    gap:
      35px;
  }


  .vt-home-copy h1 {
    font-size:
      58px;
  }


  .vt-home-scene {
    min-height:
      560px;
  }


  .vt-scene-card-one {
    left:
      -10px;
  }


  .vt-scene-card-two {
    right:
      -10px;
  }


  .vt-home-experience-card {
    grid-template-columns:
      290px
      1fr;

    gap:
      35px;
  }


  .vt-home-steps {
    grid-template-columns:
      1fr
      22px
      1fr
      22px
      1fr;
  }

}


/* =====================================================
   RESPONSIVE 880
===================================================== */

@media (
  max-width: 880px
) {

  .vt-home-hero {
    padding-top:
      58px;
  }


  .vt-home-hero-layout {
    grid-template-columns:
      1fr;

    gap:
      22px;
  }


  .vt-home-copy {
    text-align:
      center;
  }


  .vt-home-brand-pill,
  .vt-home-kicker {
    margin-left:
      auto;

    margin-right:
      auto;
  }


  .vt-home-description {
    margin-left:
      auto;

    margin-right:
      auto;
  }


  .vt-home-trust-list {
    justify-content:
      center;
  }


  .vt-home-search {
    margin-left:
      auto;

    margin-right:
      auto;

    text-align:
      left;
  }


  .vt-home-scene {
    width:
      min(
        580px,
        100%
      );

    min-height:
      520px;

    margin:
      0 auto;
  }


  .vt-home-number-grid {
    grid-template-columns:
      repeat(
        2,
        1fr
      );
  }


  .vt-home-stat:nth-child(2) {
    border-right:
      0;
  }


  .vt-home-stat:nth-child(-n + 2) {
    border-bottom:
      1px solid
      #edf0f4;
  }


  .vt-home-section-heading {
    grid-template-columns:
      1fr;

    gap:
      17px;
  }


  .vt-home-heading-description {
    max-width:
      620px;
  }


  .vt-home-feature-grid {
    grid-template-columns:
      1fr;
  }


  .vt-home-feature {
    min-height:
      220px;
  }


  .vt-home-experience-card {
    grid-template-columns:
      1fr;
  }


  .vt-home-experience-copy {
    max-width:
      620px;
  }


  .vt-home-cta-card {
    grid-template-columns:
      95px
      1fr;
  }


  .vt-home-cta-actions {
    grid-column:
      1 / -1;

    flex-direction:
      row;

    justify-content:
      flex-start;

    margin-left:
      127px;
  }

}


/* =====================================================
   RESPONSIVE 650
===================================================== */

@media (
  max-width: 650px
) {

  .vt-home-container {
    width:
      calc(
        100%
        -
        28px
      );
  }


  .vt-home-hero {
    padding:
      46px 0 38px;
  }


  .vt-home-brand-status {
    display:
      none;
  }


  .vt-home-copy h1 {
    font-size:
      42px;
  }


  .vt-home-description {
    font-size:
      12px;
  }


  .vt-home-trust-list {
    gap:
      9px 13px;
  }


  .vt-home-search-head {
    align-items:
      flex-start;

    flex-direction:
      column;
  }


  .vt-home-tabs {
    width:
      100%;
  }


  .vt-home-tabs button {
    flex:
      1;
  }


  .vt-home-search-main {
    grid-template-columns:
      1fr;
  }


  .vt-home-search-submit {
    min-height:
      52px;
  }


  .vt-home-search-footer {
    align-items:
      flex-start;

    flex-direction:
      column;
  }


  .vt-home-scene {
    min-height:
      430px;
  }


  .vt-scene-orbit.orbit-a {
    width:
      350px;

    height:
      350px;
  }


  .vt-scene-orbit.orbit-b {
    width:
      300px;

    height:
      300px;
  }


  .vt-building-world {
    width:
      340px;

    height:
      300px;

    transform:
      translateX(
        -50%
      )
      scale(
        .82
      );
  }


  .vt-scene-logo-ring {
    width:
      140px;

    height:
      140px;
  }


  .vt-scene-logo {
    width:
      100px;

    height:
      100px;
  }


  .vt-scene-card {
    min-width:
      auto;
  }


  .vt-scene-card-one {
    left:
      0;
  }


  .vt-scene-card-two {
    right:
      0;
  }


  .vt-scene-card span {
    display:
      none;
  }


  .vt-scene-badge,
  .vt-home-scroll-hint {
    display:
      none;
  }


  .vt-home-number-grid {
    grid-template-columns:
      1fr;
  }


  .vt-home-stat {
    border-right:
      0;

    border-bottom:
      1px solid
      #edf0f4;
  }


  .vt-home-stat:last-child {
    border-bottom:
      0;
  }


  .vt-home-stat:nth-child(2) {
    border-bottom:
      1px solid
      #edf0f4;
  }


  .vt-home-experience-card {
    padding:
      30px 22px;
  }


  .vt-home-steps {
    grid-template-columns:
      1fr;
  }


  .vt-step-connector {
    height:
      30px;
  }


  .vt-step-connector span {
    width:
      1px;

    height:
      22px;
  }


  .vt-step-connector
  span::after {
    right:
      50%;

    top:
      auto;

    bottom:
      -1px;

    transform:
      translateX(
        50%
      )
      rotate(
        135deg
      );
  }


  .vt-home-cta-card {
    grid-template-columns:
      1fr;

    padding:
      30px 23px;

    text-align:
      center;
  }


  .vt-home-cta-logo {
    margin:
      0 auto;
  }


  .vt-home-cta-actions {
    grid-column:
      auto;

    width:
      100%;

    margin-left:
      0;

    flex-direction:
      column;
  }


  .vt-home-cta-primary,
  .vt-home-cta-secondary {
    width:
      100%;
  }

}


/* =====================================================
   RESPONSIVE 460
===================================================== */

@media (
  max-width: 460px
) {

  .vt-home-brand-pill {
    max-width:
      100%;
  }


  .vt-home-copy h1 {
    font-size:
      37px;
  }


  .vt-home-kicker {
    font-size:
      7px;
  }


  .vt-home-search {
    padding:
      12px;

    border-radius:
      16px;
  }


  .vt-home-search-field {
    min-height:
      55px;
  }


  .vt-home-search-icon {
    width:
      34px;

    height:
      34px;
  }


  .vt-home-scene {
    min-height:
      370px;
  }


  .vt-scene-orbit.orbit-a {
    width:
      305px;

    height:
      305px;
  }


  .vt-scene-orbit.orbit-b {
    width:
      260px;

    height:
      260px;
  }


  .vt-building-world {
    transform:
      translateX(
        -50%
      )
      scale(
        .70
      );
  }


  .vt-scene-logo-ring {
    width:
      123px;

    height:
      123px;
  }


  .vt-scene-logo {
    width:
      87px;

    height:
      87px;
  }


  .vt-scene-brand > span {
    font-size:
      12px;
  }


  .vt-scene-card {
    padding:
      8px;
  }


  .vt-scene-card-one {
    top:
      105px;
  }


  .vt-scene-card-two {
    bottom:
      83px;
  }


  .vt-scene-card-icon {
    width:
      32px;

    height:
      32px;
  }


  .vt-home-section-heading
  h2 {
    font-size:
      33px;
  }


  .vt-home-feature {
    min-height:
      235px;
  }

}


/* =====================================================
   REDUCED MOTION
===================================================== */

@media (
  prefers-reduced-motion: reduce
) {

  .vt-home-page *,
  .vt-home-page *::before,
  .vt-home-page *::after {
    scroll-behavior:
      auto !important;

    animation-duration:
      .001ms !important;

    animation-iteration-count:
      1 !important;

    transition-duration:
      .001ms !important;
  }


  .vt-reveal {
    opacity:
      1;

    transform:
      none;
  }

}

`;