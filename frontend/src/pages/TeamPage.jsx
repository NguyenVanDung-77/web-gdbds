import {
  Award,
  Building2,
  CheckCircle2,
  Crown,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";


import giamDocImage
  from "../assets/GiamDoc.png";

import phoGiamDoc1Image
  from "../assets/phoGiamDoc1.png";

import phoGiamDoc2Image
  from "../assets/phoGiamDoc2.png";

import nhanVienKinhDoanhImage
  from "../assets/nhanVienKingDoanh.png";


/* =====================================================
   LEADERSHIP
===================================================== */

const LEADERS = [
  {
    id: 1,

    role:
      "TỔNG GIÁM ĐỐC",

    name:
      "LƯU CAO TRÍ",

    position:
      "Tổng Giám đốc VẠN TÍNH LAND",

    image:
      giamDocImage,

    description:
      "Định hướng chiến lược phát triển, xây dựng hệ thống vận hành và dẫn dắt VẠN TÍNH LAND phát triển bền vững.",

    highlight:
      "Leadership",

    icon:
      Crown,
  },

  {
    id: 2,

    role:
      "PHÓ GIÁM ĐỐC",

    name:
      "TRẦN QUỐC TÀU",

    position:
      "Phó Giám đốc VẠN TÍNH LAND",

    image:
      phoGiamDoc1Image,

    description:
      "Phụ trách hoạt động kinh doanh, phát triển thị trường và xây dựng đội ngũ tư vấn chuyên nghiệp.",

    highlight:
      "Business Development",

    icon:
      Target,
  },

  {
    id: 3,

    role:
      "PHÓ GIÁM ĐỐC",

    name:
      "MINH HẰNG",

    position:
      "Phó Giám đốc VẠN TÍNH LAND",

    image:
      phoGiamDoc2Image,

    description:
      "Phụ trách quản lý vận hành, phát triển nhân sự và nâng cao chất lượng dịch vụ khách hàng.",

    highlight:
      "Operations",

    icon:
      ShieldCheck,
  },
];


/* =====================================================
   SALES TEAM
===================================================== */

const SALES_TEAM = [
  {
    id: 1,

    name:
      "TRẦN GIA KÍNH",

    position:
      "Chuyên viên Kinh doanh",

    image:
      nhanVienKinhDoanhImage,

    phone:
      "0900 000 001",

    email:
      "sales@vantinland.vn",
  },
];


export default function TeamPage() {

  const generalDirector =
    LEADERS[0];


  const deputyDirectors =
    LEADERS.slice(
      1
    );


  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <main className="vt-team-page">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="vt-team-hero">

          <div className="vt-team-hero-glow vt-team-hero-glow-one" />

          <div className="vt-team-hero-glow vt-team-hero-glow-two" />


          <div className="vt-team-container vt-team-hero-layout">

            {/* =============================================
                HERO CONTENT
            ============================================= */}

            <div className="vt-team-hero-content">

              <div className="vt-team-eyebrow">

                <Building2
                  size={15}
                />

                VẠN TÍNH LAND

              </div>


              <h1>

                Con người là nền tảng{" "}

                <span>
                  tạo nên giá trị
                </span>

              </h1>


              <p>

                Một tập thể tận tâm, chuyên nghiệp
                và không ngừng phát triển.
                VẠN TÍNH LAND đồng hành cùng khách hàng
                bằng kiến thức, trách nhiệm và sự minh bạch
                trong từng quyết định bất động sản.

              </p>


              <div className="vt-team-hero-values">

                <div>

                  <CheckCircle2
                    size={17}
                  />

                  <span>
                    Chuyên nghiệp
                  </span>

                </div>


                <div>

                  <CheckCircle2
                    size={17}
                  />

                  <span>
                    Tận tâm
                  </span>

                </div>


                <div>

                  <CheckCircle2
                    size={17}
                  />

                  <span>
                    Minh bạch
                  </span>

                </div>

              </div>


              <Link
                to="/consignment"
                className="vt-team-hero-button"
              >

                Kết nối với VẠN TÍNH LAND

                <span>
                  →
                </span>

              </Link>

            </div>


            {/* =============================================
                HERO PEOPLE
            ============================================= */}

            <div className="vt-team-hero-people">

              <div className="vt-team-hero-circle" />


              <div className="vt-team-hero-person vt-team-hero-person-left">

                <img
                  src={
                    phoGiamDoc1Image
                  }
                  alt="Phó Giám đốc VẠN TÍNH LAND"
                />

              </div>


              <div className="vt-team-hero-person vt-team-hero-person-center">

                <img
                  src={
                    giamDocImage
                  }
                  alt="Tổng Giám đốc VẠN TÍNH LAND"
                />

              </div>


              <div className="vt-team-hero-person vt-team-hero-person-right">

                <img
                  src={
                    phoGiamDoc2Image
                  }
                  alt="Phó Giám đốc VẠN TÍNH LAND"
                />

              </div>


              <div className="vt-team-hero-company">

                <div>

                  <Building2
                    size={17}
                  />

                </div>


                <span>
                  VẠN TÍNH LAND
                </span>


                <strong>
                  Leadership Team
                </strong>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            LEADERSHIP
        ================================================= */}

        <section className="vt-team-leadership">

          <div className="vt-team-container">

            <div className="vt-team-heading">

              <div>

                <span className="vt-team-kicker">
                  BAN LÃNH ĐẠO
                </span>


                <h2>

                  Những người dẫn dắt{" "}

                  <em>
                    VẠN TÍNH LAND
                  </em>

                </h2>

              </div>


              <p>

                Ban lãnh đạo VẠN TÍNH LAND
                định hướng chiến lược,
                xây dựng văn hóa doanh nghiệp
                và phát triển đội ngũ kinh doanh
                hướng đến giá trị bền vững.

              </p>

            </div>


            <LeaderFeatureCard
              leader={
                generalDirector
              }
            />


            <div className="vt-deputy-grid">

              {deputyDirectors.map(
                (
                  leader
                ) => (

                  <DeputyCard
                    key={
                      leader.id
                    }
                    leader={
                      leader
                    }
                  />
                )
              )}

            </div>

          </div>

        </section>


        {/* =================================================
            LEADERSHIP / SALES DIVIDER
        ================================================= */}

        <section className="vt-team-sales-divider-section">

          <div className="vt-team-container">

            <div className="vt-team-sales-divider">

              <div className="vt-team-divider-line left">

                <span />

              </div>


              <div className="vt-team-divider-center">

                <div className="vt-team-divider-icon">

                  <Users
                    size={18}
                  />

                </div>


                <div className="vt-team-divider-text">

                  <span>
                    VẠN TÍNH LAND
                  </span>

                  <strong>
                    ĐỘI NGŨ KINH DOANH
                  </strong>

                </div>

              </div>


              <div className="vt-team-divider-line right">

                <span />

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            SALES TEAM
        ================================================= */}

        <section className="vt-sales-section">

          <div className="vt-team-container">

            <div className="vt-sales-heading">

              <div>

                <span className="vt-team-kicker">
                  ĐỘI NGŨ KINH DOANH
                </span>


                <h2>
                  Những người đồng hành
                  cùng khách hàng
                </h2>


                <p>

                  Đội ngũ chuyên viên VẠN TÍNH LAND
                  luôn sẵn sàng lắng nghe nhu cầu,
                  cung cấp thông tin và hỗ trợ khách hàng
                  tìm kiếm sản phẩm phù hợp.

                </p>

              </div>


              <div className="vt-sales-count">

                <div className="vt-sales-count-icon">

                  <Users
                    size={23}
                  />

                </div>


                <div>

                  <strong>
                    {SALES_TEAM.length}
                  </strong>

                  <span>
                    Chuyên viên
                  </span>

                </div>

              </div>

            </div>


            <div
              className={
                `vt-sales-grid ${
                  SALES_TEAM.length === 1
                    ? "single"
                    : ""
                }`
              }
            >

              {SALES_TEAM.map(
                (
                  member
                ) => (

                  <SalesCard
                    key={
                      member.id
                    }
                    member={
                      member
                    }
                  />
                )
              )}

            </div>

          </div>

        </section>


        {/* =================================================
            CTA
        ================================================= */}

        <section className="vt-team-cta">

          <div className="vt-team-container">

            <div className="vt-team-cta-card">

              <div className="vt-team-cta-pattern" />


              <div className="vt-team-cta-content">

                <span>
                  VẠN TÍNH LAND
                </span>


                <h2>

                  Cùng bạn kiến tạo{" "}

                  <strong>
                    giá trị bất động sản
                  </strong>

                </h2>


                <p>

                  Hãy để đội ngũ VẠN TÍNH LAND
                  đồng hành cùng bạn trong hành trình
                  tìm kiếm và khai thác giá trị
                  bất động sản phù hợp.

                </p>

              </div>


              <Link
                to="/consignment"
                className="vt-team-cta-button"
              >

                Liên hệ đội ngũ

                <span>
                  →
                </span>

              </Link>

            </div>

          </div>

        </section>

      </main>

    </>
  );
}


/* =====================================================
   GENERAL DIRECTOR CARD
===================================================== */

function LeaderFeatureCard({
  leader,
}) {

  const Icon =
    leader.icon;


  return (

    <article className="vt-featured-leader">

      <div className="vt-featured-photo">

        <div className="vt-featured-photo-glow" />

        <div className="vt-featured-photo-ring" />


        <img
          src={
            leader.image
          }
          alt={
            leader.name
          }
        />


        <div className="vt-featured-role">

          <Icon
            size={16}
          />

          {
            leader.role
          }

        </div>

      </div>


      <div className="vt-featured-content">

        <div className="vt-featured-label">

          {
            leader.highlight
          }

        </div>


        <h3>
          {
            leader.name
          }
        </h3>


        <strong>
          {
            leader.position
          }
        </strong>


        <div className="vt-featured-divider" />


        <p>
          {
            leader.description
          }
        </p>


        <div className="vt-featured-quote">

          <Sparkles
            size={18}
          />


          <span>

            Kiến tạo một tập thể chuyên nghiệp,
            bền vững và luôn đặt giá trị khách hàng
            làm trọng tâm.

          </span>

        </div>

      </div>

    </article>
  );
}


/* =====================================================
   DEPUTY CARD
===================================================== */

function DeputyCard({
  leader,
}) {

  const Icon =
    leader.icon;


  return (

    <article className="vt-deputy-card">

      <div className="vt-deputy-photo">

        <div className="vt-deputy-photo-shape" />


        <img
          src={
            leader.image
          }
          alt={
            leader.name
          }
        />


        <span className="vt-deputy-role">

          <Icon
            size={14}
          />

          {
            leader.role
          }

        </span>

      </div>


      <div className="vt-deputy-content">

        <span className="vt-deputy-highlight">

          {
            leader.highlight
          }

        </span>


        <h3>
          {
            leader.name
          }
        </h3>


        <strong>
          {
            leader.position
          }
        </strong>


        <p>
          {
            leader.description
          }
        </p>

      </div>

    </article>
  );
}


/* =====================================================
   VALUE CARD
===================================================== */

function ValueCard({
  icon,
  title,
  description,
}) {

  return (

    <article className="vt-team-value-card">

      <div className="vt-team-value-icon">
        {icon}
      </div>


      <strong>
        {title}
      </strong>


      <p>
        {description}
      </p>

    </article>
  );
}


/* =====================================================
   SALES CARD
===================================================== */

function SalesCard({
  member,
}) {

  return (

    <article className="vt-sales-card">

      <div className="vt-sales-photo">

        <div className="vt-sales-photo-decoration" />

        <div className="vt-sales-photo-circle" />


        <img
          src={
            member.image
          }
          alt={
            member.name
          }
        />


        <div className="vt-sales-badge">

          <Users
            size={14}
          />

          SALES CONSULTANT

        </div>

      </div>


      <div className="vt-sales-info">

        <span>
          VẠN TÍNH LAND
        </span>


        <h3>
          {
            member.name
          }
        </h3>


        <strong>
          {
            member.position
          }
        </strong>


        <div className="vt-sales-contact">

          <a
            href={
              `tel:${member.phone}`
            }
          >

            <span>

              <Phone
                size={16}
              />

            </span>


            <div>

              <small>
                Điện thoại
              </small>

              <strong>
                {
                  member.phone
                }
              </strong>

            </div>

          </a>


          <a
            href={
              `mailto:${member.email}`
            }
          >

            <span>

              <Mail
                size={16}
              />

            </span>


            <div>

              <small>
                Email
              </small>

              <strong>
                {
                  member.email
                }
              </strong>

            </div>

          </a>

        </div>

      </div>

    </article>
  );
}


/* =====================================================
   PAGE STYLE
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.vt-team-page {
  --vt-primary: #d71920;
  --vt-primary-dark: #b10e15;
  --vt-primary-deep: #930b11;

  --vt-primary-soft: #fff1f2;
  --vt-primary-softer: #fff8f8;

  --vt-dark: #242424;
  --vt-text: #4f4f4f;
  --vt-muted: #777777;

  --vt-line: #e9e9e9;
  --vt-white: #ffffff;

  min-height: 100vh;

  overflow: hidden;

  background: #ffffff;

  color: var(--vt-dark);
}


.vt-team-page ::selection {
  background:
    rgba(
      215,
      25,
      32,
      .15
    );

  color:
    #202020;
}


.vt-team-container {
  width:
    min(
      1240px,
      calc(100% - 48px)
    );

  margin: 0 auto;
}


/* =====================================================
   HERO
===================================================== */

.vt-team-hero {
  position: relative;

  min-height: 620px;

  display: flex;

  align-items: center;

  overflow: hidden;

  border-bottom:
    1px solid #f1dddd;

  background:
    linear-gradient(
      120deg,
      #ffffff 0%,
      #ffffff 48%,
      #fff6f6 100%
    );
}


.vt-team-hero::before {
  content: "";

  position: absolute;

  inset: 0;

  background-image:
    linear-gradient(
      rgba(
        215,
        25,
        32,
        .025
      )
      1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      rgba(
        215,
        25,
        32,
        .025
      )
      1px,
      transparent 1px
    );

  background-size:
    54px 54px;

  mask-image:
    linear-gradient(
      to right,
      transparent 20%,
      black
    );

  pointer-events: none;
}


.vt-team-hero-glow {
  position: absolute;

  border-radius: 999px;

  pointer-events: none;
}


.vt-team-hero-glow-one {
  width: 570px;
  height: 570px;

  right: -170px;
  top: -300px;

  background:
    rgba(
      215,
      25,
      32,
      .06
    );
}


.vt-team-hero-glow-two {
  width: 360px;
  height: 360px;

  left: 44%;
  bottom: -285px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .08
    );

  background:
    rgba(
      215,
      25,
      32,
      .02
    );
}


.vt-team-hero-layout {
  position: relative;

  z-index: 2;

  display: grid;

  grid-template-columns:
    minmax(
      0,
      .92fr
    )
    minmax(
      500px,
      1.08fr
    );

  align-items: center;

  gap: 55px;

  padding:
    76px 0 55px;
}


/* =====================================================
   HERO CONTENT
===================================================== */

.vt-team-eyebrow {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  margin-bottom: 20px;

  padding:
    8px 13px;

  border:
    1px solid #efcacc;

  border-radius: 999px;

  background:
    var(--vt-primary-soft);

  color:
    var(--vt-primary);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .14em;
}


.vt-team-eyebrow svg {
  color:
    var(--vt-primary);
}


.vt-team-hero h1 {
  max-width: 650px;

  margin:
    0 0 22px;

  color:
    var(--vt-dark);

  font-size:
    clamp(
      45px,
      5vw,
      69px
    );

  font-weight: 850;

  line-height: .99;

  letter-spacing: -.055em;
}


.vt-team-hero h1 span {
  position: relative;

  width: fit-content;

  display: block;

  margin-top: 9px;

  color:
    var(--vt-primary);
}


.vt-team-hero h1 span::after {
  content: "";

  position: absolute;

  left: 2px;
  bottom: -12px;

  width: 80px;
  height: 4px;

  border-radius: 999px;

  background:
    linear-gradient(
      90deg,
      var(--vt-primary),
      rgba(
        215,
        25,
        32,
        0
      )
    );
}


.vt-team-hero-content > p {
  max-width: 620px;

  margin: 0;

  color:
    var(--vt-muted);

  font-size: 14px;

  line-height: 1.85;
}


.vt-team-hero-values {
  display: flex;

  flex-wrap: wrap;

  gap: 10px;

  margin-top: 28px;
}


.vt-team-hero-values > div {
  min-height: 37px;

  display: flex;

  align-items: center;

  gap: 7px;

  padding:
    0 11px;

  border:
    1px solid #eed5d6;

  border-radius: 9px;

  background: #ffffff;

  color:
    #4b4b4b;

  font-size: 12px;

  font-weight: 700;

  box-shadow:
    0 5px 15px
    rgba(
      80,
      28,
      31,
      .035
    );
}


.vt-team-hero-values svg {
  color:
    var(--vt-primary);
}


.vt-team-hero-button {
  min-height: 49px;

  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 15px;

  margin-top: 32px;

  padding:
    0 19px;

  border:
    1px solid
    var(--vt-primary);

  border-radius: 10px;

  background:
    var(--vt-primary);

  color: #ffffff;

  font-size: 12px;

  font-weight: 800;

  text-decoration: none;

  box-shadow:
    0 11px 25px
    rgba(
      215,
      25,
      32,
      .20
    );

  transition:
    transform .2s ease,
    background .2s ease,
    box-shadow .2s ease;
}


.vt-team-hero-button:hover {
  transform:
    translateY(-2px);

  background:
    var(--vt-primary-dark);

  color: #ffffff;

  box-shadow:
    0 16px 31px
    rgba(
      215,
      25,
      32,
      .27
    );
}


.vt-team-hero-button span {
  color: #ffffff;

  font-size: 20px;
}


/* =====================================================
   HERO PEOPLE
===================================================== */

.vt-team-hero-people {
  position: relative;

  height: 505px;

  isolation: isolate;
}


.vt-team-hero-circle {
  position: absolute;

  width: 420px;
  height: 420px;

  left: 50%;
  bottom: 4px;

  transform:
    translateX(-50%);

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .10
    );

  border-radius: 50%;

  background:
    radial-gradient(
      circle at 50% 45%,
      rgba(
        215,
        25,
        32,
        .15
      ),
      rgba(
        215,
        25,
        32,
        .035
      )
      58%,
      transparent 59%
    );

  box-shadow:
    0 0 0 55px
    rgba(
      215,
      25,
      32,
      .025
    );
}


.vt-team-hero-person {
  position: absolute;

  bottom: 0;
}


.vt-team-hero-person img {
  width: 100%;
  height: 100%;

  object-fit: contain;

  object-position:
    center bottom;

  filter:
    drop-shadow(
      0 22px 20px
      rgba(
        62,
        28,
        30,
        .18
      )
    );
}


.vt-team-hero-person-center {
  z-index: 3;

  width: 310px;
  height: 500px;

  left: 50%;

  transform:
    translateX(-50%);
}


.vt-team-hero-person-left {
  z-index: 2;

  width: 250px;
  height: 410px;

  left: 4%;

  opacity: .94;
}


.vt-team-hero-person-right {
  z-index: 2;

  width: 250px;
  height: 410px;

  right: 4%;

  opacity: .94;
}


.vt-team-hero-company {
  position: absolute;

  z-index: 5;

  right: 15px;
  bottom: 25px;

  display: grid;

  grid-template-columns:
    38px 1fr;

  column-gap: 10px;

  padding:
    11px 14px;

  border:
    1px solid #eed1d3;

  border-radius: 13px;

  background:
    rgba(
      255,
      255,
      255,
      .94
    );

  box-shadow:
    0 14px 34px
    rgba(
      71,
      27,
      30,
      .10
    );

  backdrop-filter:
    blur(12px);
}


.vt-team-hero-company > div {
  grid-row:
    1 / 3;

  width: 38px;
  height: 38px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 9px;

  background:
    var(--vt-primary);

  color: #ffffff;
}


.vt-team-hero-company span {
  color:
    var(--vt-dark);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .09em;
}


.vt-team-hero-company strong {
  color:
    var(--vt-muted);

  font-size: 9px;

  font-weight: 650;
}


/* =====================================================
   LEADERSHIP HEADING
===================================================== */

.vt-team-leadership {
  padding:
    95px 0;

  background: #ffffff;
}


.vt-team-heading {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    470px;

  align-items: end;

  gap: 70px;

  margin-bottom: 48px;

  padding-bottom: 28px;

  border-bottom:
    1px solid #eeeeee;
}


.vt-team-kicker {
  display: block;

  margin-bottom: 10px;

  color:
    var(--vt-primary);

  font-size: 10px;

  font-weight: 900;

  letter-spacing: .16em;
}


.vt-team-heading h2,
.vt-sales-heading h2 {
  margin: 0;

  color:
    var(--vt-dark);

  font-size:
    clamp(
      34px,
      4vw,
      48px
    );

  font-weight: 850;

  line-height: 1.09;

  letter-spacing: -.04em;
}


.vt-team-heading h2 em {
  color:
    var(--vt-primary);

  font-style: normal;
}


.vt-team-heading > p {
  margin: 0;

  color:
    var(--vt-muted);

  font-size: 13px;

  line-height: 1.8;
}


/* =====================================================
   GENERAL DIRECTOR
===================================================== */

.vt-featured-leader {
  display: grid;

  grid-template-columns:
    minmax(
      420px,
      .9fr
    )
    minmax(
      0,
      1.1fr
    );

  min-height: 500px;

  overflow: hidden;

  border:
    1px solid
    var(--vt-line);

  border-radius: 26px;

  background: #ffffff;

  box-shadow:
    0 20px 58px
    rgba(
      68,
      32,
      34,
      .07
    );

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}


.vt-featured-leader:hover {
  transform:
    translateY(-4px);

  border-color:
    #edc7c9;

  box-shadow:
    0 26px 68px
    rgba(
      89,
      28,
      32,
      .10
    );
}


.vt-featured-photo {
  position: relative;

  min-height: 500px;

  overflow: hidden;

  background:
    linear-gradient(
      145deg,
      #fff7f7,
      #ffe8e9
    );
}


.vt-featured-photo::before {
  content: "";

  position: absolute;

  width: 280px;
  height: 280px;

  left: -105px;
  top: -105px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .12
    );

  border-radius: 50%;
}


.vt-featured-photo-glow {
  position: absolute;

  width: 370px;
  height: 370px;

  left: 50%;
  bottom: 30px;

  transform:
    translateX(-50%);

  border-radius: 50%;

  background:
    linear-gradient(
      145deg,
      #ffd5d7,
      #ef898d
    );

  opacity: .56;
}


.vt-featured-photo-ring {
  position: absolute;

  width: 430px;
  height: 430px;

  left: 50%;
  bottom: -20px;

  transform:
    translateX(-50%);

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .15
    );

  border-radius: 50%;
}


.vt-featured-photo img {
  position: absolute;

  z-index: 2;

  width: 96%;
  height: 96%;

  left: 50%;
  bottom: 0;

  transform:
    translateX(-50%);

  object-fit: contain;

  object-position:
    center bottom;

  filter:
    drop-shadow(
      0 22px 18px
      rgba(
        70,
        28,
        31,
        .15
      )
    );
}


.vt-featured-role {
  position: absolute;

  z-index: 4;

  left: 24px;
  bottom: 24px;

  min-height: 38px;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  padding:
    0 13px;

  border-radius: 9px;

  background:
    rgba(
      174,
      13,
      20,
      .91
    );

  color: #ffffff;

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .07em;

  backdrop-filter:
    blur(8px);
}


.vt-featured-content {
  display: flex;

  flex-direction: column;

  justify-content: center;

  padding:
    55px 60px;
}


.vt-featured-label {
  width: fit-content;

  margin-bottom: 12px;

  padding:
    6px 10px;

  border:
    1px solid #efcfd1;

  border-radius: 6px;

  background:
    var(--vt-primary-soft);

  color:
    var(--vt-primary);

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .13em;

  text-transform: uppercase;
}


.vt-featured-content h3 {
  margin:
    0 0 8px;

  color:
    var(--vt-dark);

  font-size:
    clamp(
      29px,
      3vw,
      40px
    );

  font-weight: 850;

  line-height: 1.12;

  letter-spacing: -.035em;
}


.vt-featured-content > strong {
  color:
    var(--vt-primary);

  font-size: 13px;

  font-weight: 750;
}


.vt-featured-divider {
  width: 52px;
  height: 3px;

  margin:
    24px 0;

  border-radius: 999px;

  background:
    var(--vt-primary);
}


.vt-featured-content > p {
  max-width: 570px;

  margin: 0;

  color:
    var(--vt-muted);

  font-size: 13px;

  line-height: 1.85;
}


.vt-featured-quote {
  display: flex;

  align-items: flex-start;

  gap: 11px;

  margin-top: 27px;

  padding:
    17px 18px;

  border:
    1px solid #efd5d6;

  border-radius: 13px;

  background:
    var(--vt-primary-softer);

  color:
    #5b4748;
}


.vt-featured-quote svg {
  flex-shrink: 0;

  margin-top: 2px;

  color:
    var(--vt-primary);
}


.vt-featured-quote span {
  font-size: 12px;

  font-weight: 600;

  line-height: 1.65;
}


/* =====================================================
   DEPUTY DIRECTORS
===================================================== */

.vt-deputy-grid {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 24px;

  margin-top: 24px;
}


.vt-deputy-card {
  display: grid;

  grid-template-columns:
    245px
    minmax(
      0,
      1fr
    );

  min-height: 330px;

  overflow: hidden;

  border:
    1px solid
    var(--vt-line);

  border-radius: 22px;

  background: #ffffff;

  box-shadow:
    0 13px 36px
    rgba(
      66,
      30,
      32,
      .05
    );

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}


.vt-deputy-card:hover {
  transform:
    translateY(-5px);

  border-color:
    #edc6c8;

  box-shadow:
    0 20px 48px
    rgba(
      84,
      28,
      31,
      .09
    );
}


.vt-deputy-photo {
  position: relative;

  min-height: 330px;

  overflow: hidden;

  background:
    linear-gradient(
      150deg,
      #fff7f7,
      #ffe8e9
    );
}


.vt-deputy-photo-shape {
  position: absolute;

  width: 210px;
  height: 210px;

  left: 50%;
  bottom: 25px;

  transform:
    translateX(-50%);

  border-radius: 50%;

  background:
    linear-gradient(
      145deg,
      #ffd7d9,
      #ed8c90
    );

  opacity: .54;
}


.vt-deputy-photo img {
  position: absolute;

  z-index: 2;

  width: 98%;
  height: 96%;

  left: 50%;
  bottom: 0;

  transform:
    translateX(-50%);

  object-fit: contain;

  object-position:
    center bottom;

  filter:
    drop-shadow(
      0 17px 14px
      rgba(
        71,
        28,
        31,
        .12
      )
    );
}


.vt-deputy-role {
  position: absolute;

  z-index: 3;

  left: 15px;
  bottom: 15px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    8px 10px;

  border-radius: 8px;

  background:
    rgba(
      172,
      13,
      20,
      .91
    );

  color: #ffffff;

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .06em;
}


.vt-deputy-content {
  display: flex;

  flex-direction: column;

  justify-content: center;

  padding:
    30px;
}


.vt-deputy-highlight {
  margin-bottom: 7px;

  color:
    var(--vt-primary);

  font-size: 9px;

  font-weight: 900;

  letter-spacing: .13em;

  text-transform: uppercase;
}


.vt-deputy-content h3 {
  margin:
    0 0 5px;

  color:
    var(--vt-dark);

  font-size: 22px;

  font-weight: 850;

  line-height: 1.25;

  letter-spacing: -.025em;
}


.vt-deputy-content > strong {
  color: #555555;

  font-size: 12px;
}


.vt-deputy-content p {
  margin:
    18px 0 0;

  color:
    var(--vt-muted);

  font-size: 12px;

  line-height: 1.75;
}


/* =====================================================
   VALUE CARD
===================================================== */

.vt-team-value-card {
  padding:
    31px 23px;

  border-right:
    1px solid #eeeeee;
}


.vt-team-value-card:last-child {
  border-right: 0;
}


.vt-team-value-icon {
  width: 46px;
  height: 46px;

  display: flex;

  align-items: center;
  justify-content: center;

  margin-bottom: 17px;

  border-radius: 13px;

  background:
    var(--vt-primary-soft);

  color:
    var(--vt-primary);
}


.vt-team-value-card > strong {
  display: block;

  margin-bottom: 7px;

  color:
    var(--vt-dark);

  font-size: 14px;
}


.vt-team-value-card p {
  margin: 0;

  color:
    var(--vt-muted);

  font-size: 11px;

  line-height: 1.65;
}


/* =====================================================
   LEADERSHIP / SALES DIVIDER
===================================================== */

.vt-team-sales-divider-section {
  position: relative;

  z-index: 4;

  padding:
    9px 0 0;

  background:
    linear-gradient(
      180deg,
      #ffffff,
      #fffafa
    );
}


.vt-team-sales-divider {
  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    auto
    minmax(
      0,
      1fr
    );

  align-items: center;

  gap: 20px;
}


.vt-team-divider-line {
  height: 1px;

  background:
    #efd4d5;
}


.vt-team-divider-line span {
  display: block;

  width: 80px;
  height: 1px;

  background:
    var(--vt-primary);
}


.vt-team-divider-line.right span {
  margin-left: auto;
}


.vt-team-divider-center {
  display: flex;

  align-items: center;

  gap: 11px;

  padding:
    10px 15px;

  border:
    1px solid #eed0d2;

  border-radius: 999px;

  background: #ffffff;

  box-shadow:
    0 8px 24px
    rgba(
      79,
      28,
      31,
      .055
    );
}


.vt-team-divider-icon {
  width: 38px;
  height: 38px;

  display: grid;

  place-items: center;

  border-radius: 50%;

  background:
    var(--vt-primary);

  color: #ffffff;
}


.vt-team-divider-text {
  display: flex;

  flex-direction: column;
}


.vt-team-divider-text span {
  color:
    var(--vt-primary);

  font-size: 8px;

  font-weight: 900;

  letter-spacing: .13em;
}


.vt-team-divider-text strong {
  margin-top: 2px;

  color:
    var(--vt-dark);

  font-size: 10px;

  letter-spacing: .04em;
}


/* =====================================================
   SALES SECTION
===================================================== */

.vt-sales-section {
  position: relative;

  padding:
    88px 0 95px;

  background:
    linear-gradient(
      180deg,
      #fffafa,
      #ffffff
    );
}


.vt-sales-section::before {
  content: "";

  position: absolute;

  width: 280px;
  height: 280px;

  left: -175px;
  top: 80px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .06
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 55px
    rgba(
      215,
      25,
      32,
      .016
    );

  pointer-events: none;
}


.vt-sales-heading {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 40px;

  margin-bottom: 43px;

  padding-bottom: 27px;

  border-bottom:
    1px solid #eeeeee;
}


.vt-sales-heading > div:first-child {
  max-width: 720px;
}


.vt-sales-heading
> div:first-child
> p {
  max-width: 650px;

  margin:
    14px 0 0;

  color:
    var(--vt-muted);

  font-size: 13px;

  line-height: 1.8;
}


.vt-sales-count {
  flex-shrink: 0;

  display: flex;

  align-items: center;

  gap: 12px;

  padding:
    12px 17px;

  border:
    1px solid #efd1d2;

  border-radius: 13px;

  background: #ffffff;
}


.vt-sales-count-icon {
  width: 43px;
  height: 43px;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 11px;

  background:
    var(--vt-primary);

  color: #ffffff;
}


.vt-sales-count
> div:last-child {
  display: flex;

  flex-direction: column;
}


.vt-sales-count strong {
  color:
    var(--vt-dark);

  font-size: 20px;

  line-height: 1;
}


.vt-sales-count span {
  margin-top: 4px;

  color:
    var(--vt-muted);

  font-size: 10px;

  font-weight: 650;
}


/* =====================================================
   SALES GRID
===================================================== */

.vt-sales-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 24px;
}


.vt-sales-grid.single {
  grid-template-columns:
    minmax(
      0,
      420px
    );

  justify-content: center;
}


/* =====================================================
   SALES CARD
===================================================== */

.vt-sales-card {
  position: relative;

  overflow: hidden;

  border:
    1px solid
    var(--vt-line);

  border-radius: 22px;

  background: #ffffff;

  box-shadow:
    0 14px 38px
    rgba(
      71,
      29,
      31,
      .065
    );

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}


.vt-sales-card::after {
  content: "";

  position: absolute;

  z-index: 5;

  width: 0;
  height: 3px;

  left: 50%;
  bottom: 0;

  transform:
    translateX(-50%);

  border-radius:
    999px 999px 0 0;

  background:
    var(--vt-primary);

  transition:
    width .28s ease;
}


.vt-sales-card:hover {
  transform:
    translateY(-5px);

  border-color:
    #edc5c7;

  box-shadow:
    0 22px 52px
    rgba(
      89,
      28,
      32,
      .10
    );
}


.vt-sales-card:hover::after {
  width: 72%;
}


.vt-sales-photo {
  position: relative;

  height: 390px;

  overflow: hidden;

  isolation: isolate;

  background:
    linear-gradient(
      145deg,
      #fff6f6,
      #ffe7e8
    );
}


.vt-sales-photo-decoration {
  position: absolute;

  width: 140px;
  height: 140px;

  right: -55px;
  top: -55px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .14
    );

  border-radius: 50%;
}


.vt-sales-photo-circle {
  position: absolute;

  width: 285px;
  height: 285px;

  left: 50%;
  bottom: 28px;

  transform:
    translateX(-50%);

  border-radius: 50%;

  background:
    linear-gradient(
      145deg,
      #ffd5d7,
      #ec898d
    );

  opacity: .58;
}


.vt-sales-photo img {
  position: absolute;

  z-index: 2;

  width: 95%;
  height: 98%;

  left: 50%;
  bottom: 0;

  transform:
    translateX(-50%);

  object-fit: contain;

  object-position:
    center bottom;

  filter:
    drop-shadow(
      0 18px 16px
      rgba(
        70,
        28,
        31,
        .14
      )
    );
}


.vt-sales-badge {
  position: absolute;

  z-index: 3;

  left: 17px;
  bottom: 17px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    8px 10px;

  border-radius: 8px;

  background:
    rgba(
      173,
      13,
      20,
      .91
    );

  color: #ffffff;

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .06em;
}


.vt-sales-info {
  padding: 24px;
}


.vt-sales-info > span {
  color:
    var(--vt-primary);

  font-size: 9px;

  font-weight: 900;

  letter-spacing: .14em;
}


.vt-sales-info h3 {
  margin:
    7px 0 4px;

  color:
    var(--vt-dark);

  font-size: 21px;

  font-weight: 850;

  line-height: 1.25;
}


.vt-sales-info > strong {
  color:
    var(--vt-muted);

  font-size: 12px;
}


.vt-sales-contact {
  display: grid;

  gap: 9px;

  margin-top: 20px;

  padding-top: 18px;

  border-top:
    1px solid #eeeeee;
}


.vt-sales-contact a {
  display: flex;

  align-items: center;

  gap: 11px;

  padding:
    9px 10px;

  border:
    1px solid transparent;

  border-radius: 10px;

  color:
    var(--vt-text);

  text-decoration: none;

  transition:
    transform .18s ease,
    background .18s ease,
    border-color .18s ease;
}


.vt-sales-contact a:hover {
  transform:
    translateX(3px);

  border-color:
    #efd0d2;

  background:
    var(--vt-primary-softer);
}


.vt-sales-contact
a > span {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: flex;

  align-items: center;
  justify-content: center;

  border-radius: 9px;

  background:
    var(--vt-primary-soft);

  color:
    var(--vt-primary);
}


.vt-sales-contact
a > div {
  min-width: 0;

  display: flex;

  flex-direction: column;
}


.vt-sales-contact small {
  color: #999999;

  font-size: 9px;
}


.vt-sales-contact strong {
  overflow: hidden;

  color: #555555;

  font-size: 11px;

  font-weight: 650;

  text-overflow: ellipsis;
}


/* =====================================================
   CTA
===================================================== */

.vt-team-cta {
  padding:
    0 0 95px;

  background: #ffffff;
}


.vt-team-cta-card {
  position: relative;

  min-height: 250px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 60px;

  overflow: hidden;

  padding:
    45px 50px;

  border-radius: 25px;

  background:
    linear-gradient(
      125deg,
      #b10e15 0%,
      #d71920 55%,
      #940b11 100%
    );

  color: #ffffff;

  box-shadow:
    0 24px 60px
    rgba(
      166,
      13,
      19,
      .18
    );
}


.vt-team-cta-card::before {
  content: "";

  position: absolute;

  width: 220px;
  height: 220px;

  left: -110px;
  bottom: -130px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .10
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 55px
    rgba(
      255,
      255,
      255,
      .018
    );
}


.vt-team-cta-pattern {
  position: absolute;

  width: 350px;
  height: 350px;

  right: -120px;
  top: -170px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .12
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 70px
    rgba(
      255,
      255,
      255,
      .025
    );
}


.vt-team-cta-content {
  position: relative;

  z-index: 2;

  max-width: 720px;
}


.vt-team-cta-content > span {
  display: block;

  margin-bottom: 9px;

  color:
    #ffd2d4;

  font-size: 10px;

  font-weight: 900;

  letter-spacing: .16em;
}


.vt-team-cta h2 {
  margin: 0;

  color: #ffffff;

  font-size:
    clamp(
      28px,
      3vw,
      39px
    );

  font-weight: 850;

  line-height: 1.18;

  letter-spacing: -.03em;
}


.vt-team-cta h2 strong {
  color:
    #ffd6d8;

  font-weight: inherit;
}


.vt-team-cta p {
  max-width: 620px;

  margin:
    13px 0 0;

  color:
    rgba(
      255,
      255,
      255,
      .74
    );

  font-size: 12px;

  line-height: 1.75;
}


.vt-team-cta-button {
  position: relative;

  z-index: 2;

  flex-shrink: 0;

  min-height: 50px;

  display: inline-flex;

  align-items: center;

  gap: 15px;

  padding:
    0 19px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .45
    );

  border-radius: 10px;

  background: #ffffff;

  color:
    var(--vt-primary);

  font-size: 12px;

  font-weight: 850;

  text-decoration: none;

  box-shadow:
    0 14px 32px
    rgba(
      75,
      0,
      3,
      .15
    );

  transition:
    transform .2s ease,
    background .2s ease;
}


.vt-team-cta-button:hover {
  transform:
    translateY(-2px);

  background:
    #fff4f4;

  color:
    var(--vt-primary-dark);
}


.vt-team-cta-button span {
  color:
    var(--vt-primary);

  font-size: 20px;
}


/* =====================================================
   ANIMATION
===================================================== */

.vt-featured-leader,
.vt-deputy-card,
.vt-sales-card {
  animation:
    vtCardAppear
    .55s ease both;
}


.vt-deputy-card:nth-child(2) {
  animation-delay: .07s;
}


@keyframes vtCardAppear {

  from {
    opacity: 0;

    transform:
      translateY(18px);
  }

  to {
    opacity: 1;

    transform:
      translateY(0);
  }
}


/* =====================================================
   RESPONSIVE 1100
===================================================== */

@media (
  max-width: 1100px
) {

  .vt-team-hero-layout {
    grid-template-columns:
      minmax(
        0,
        .9fr
      )
      minmax(
        430px,
        1.1fr
      );

    gap: 25px;
  }


  .vt-team-hero-person-center {
    width: 280px;
  }


  .vt-team-hero-person-left,
  .vt-team-hero-person-right {
    width: 215px;
  }


  .vt-featured-leader {
    grid-template-columns:
      390px
      1fr;
  }


  .vt-deputy-card {
    grid-template-columns:
      205px
      1fr;
  }

}


/* =====================================================
   RESPONSIVE TABLET
===================================================== */

@media (
  max-width: 900px
) {

  .vt-team-hero {
    min-height: auto;
  }


  .vt-team-hero-layout {
    grid-template-columns:
      1fr;

    padding:
      65px 0 35px;
  }


  .vt-team-hero-content {
    text-align: center;
  }


  .vt-team-eyebrow,
  .vt-team-hero-button {
    margin-left: auto;
    margin-right: auto;
  }


  .vt-team-hero h1 span {
    width: fit-content;

    margin-left: auto;
    margin-right: auto;
  }


  .vt-team-hero-content > p {
    margin-left: auto;
    margin-right: auto;
  }


  .vt-team-hero-values {
    justify-content: center;
  }


  .vt-team-hero-people {
    max-width: 620px;

    width: 100%;

    margin:
      10px auto 0;
  }


  .vt-team-heading {
    grid-template-columns:
      1fr;

    gap: 20px;
  }


  .vt-team-heading > p {
    max-width: 650px;
  }


  .vt-featured-leader {
    grid-template-columns:
      1fr;
  }


  .vt-featured-photo {
    min-height: 540px;
  }


  .vt-deputy-grid {
    grid-template-columns:
      1fr;
  }


  .vt-deputy-card {
    grid-template-columns:
      290px
      1fr;
  }


  .vt-sales-grid {
    grid-template-columns:
      repeat(
        2,
        1fr
      );
  }


  .vt-sales-heading {
    align-items: flex-start;

    flex-direction: column;
  }


  .vt-team-cta-card {
    align-items: flex-start;

    flex-direction: column;

    gap: 25px;
  }


  .vt-featured-leader:hover,
  .vt-deputy-card:hover,
  .vt-sales-card:hover {
    transform: none;
  }

}


/* =====================================================
   RESPONSIVE MOBILE
===================================================== */

@media (
  max-width: 700px
) {

  .vt-team-container {
    width:
      calc(
        100% - 28px
      );
  }


  .vt-team-hero-layout {
    padding:
      54px 0 18px;
  }


  .vt-team-hero h1 {
    font-size: 43px;
  }


  .vt-team-hero h1 span::after {
    left: 50%;

    transform:
      translateX(-50%);
  }


  .vt-team-hero-content > p {
    font-size: 12.5px;
  }


  .vt-team-hero-values > div {
    min-height: 34px;

    padding:
      0 9px;

    font-size: 11px;
  }


  .vt-team-hero-people {
    height: 405px;
  }


  .vt-team-hero-circle {
    width: 340px;
    height: 340px;
  }


  .vt-team-hero-person-center {
    width: 245px;
    height: 405px;
  }


  .vt-team-hero-person-left,
  .vt-team-hero-person-right {
    width: 180px;
    height: 320px;
  }


  .vt-team-hero-person-left {
    left: -2%;
  }


  .vt-team-hero-person-right {
    right: -2%;
  }


  .vt-team-hero-company {
    right: 0;
    bottom: 15px;
  }


  .vt-team-leadership {
    padding:
      72px 0;
  }


  .vt-team-heading {
    margin-bottom: 32px;
  }


  .vt-featured-photo {
    min-height: 450px;
  }


  .vt-featured-content {
    padding:
      35px 26px;
  }


  .vt-deputy-card {
    grid-template-columns:
      1fr;
  }


  .vt-deputy-photo {
    min-height: 390px;
  }


  .vt-team-sales-divider {
    gap: 9px;
  }


  .vt-team-divider-line span {
    width: 35px;
  }


  .vt-team-divider-center {
    padding:
      8px 10px;
  }


  .vt-team-divider-icon {
    width: 34px;
    height: 34px;
  }


  .vt-sales-section {
    padding:
      70px 0;
  }


  .vt-sales-grid {
    grid-template-columns:
      1fr;
  }


  .vt-sales-grid.single {
    grid-template-columns:
      minmax(
        0,
        420px
      );
  }


  .vt-sales-heading {
    margin-bottom: 30px;
  }


  .vt-team-cta {
    padding-bottom: 70px;
  }


  .vt-team-cta-card {
    min-height: auto;

    padding:
      34px 26px;

    border-radius: 20px;
  }

}


/* =====================================================
   SMALL MOBILE
===================================================== */

@media (
  max-width: 500px
) {

  .vt-team-hero h1 {
    font-size: 36px;
  }


  .vt-team-eyebrow {
    font-size: 9px;
  }


  .vt-team-hero-button {
    width: 100%;

    box-sizing: border-box;

    justify-content: center;
  }


  .vt-team-hero-people {
    height: 340px;
  }


  .vt-team-hero-circle {
    width: 280px;
    height: 280px;
  }


  .vt-team-hero-person-center {
    width: 210px;
    height: 340px;
  }


  .vt-team-hero-person-left,
  .vt-team-hero-person-right {
    width: 145px;
    height: 270px;
  }


  .vt-team-hero-company {
    padding:
      8px 10px;
  }


  .vt-team-hero-company strong {
    display: none;
  }


  .vt-team-heading h2,
  .vt-sales-heading h2 {
    font-size: 30px;
  }


  .vt-featured-photo {
    min-height: 390px;
  }


  .vt-featured-content {
    padding:
      30px 20px;
  }


  .vt-featured-role,
  .vt-deputy-role,
  .vt-sales-badge {
    font-size: 8px;
  }


  .vt-deputy-photo {
    min-height: 340px;
  }


  .vt-team-divider-line {
    display: none;
  }


  .vt-team-sales-divider {
    grid-template-columns:
      1fr;
  }


  .vt-team-divider-center {
    width: fit-content;

    margin: 0 auto;
  }


  .vt-sales-heading {
    gap: 20px;
  }


  .vt-sales-count {
    width: 100%;

    box-sizing: border-box;
  }


  .vt-sales-photo {
    height: 350px;
  }


  .vt-team-cta-card {
    padding:
      30px 20px;
  }


  .vt-team-cta-button {
    width: 100%;

    box-sizing: border-box;

    justify-content: center;
  }

}


/* =====================================================
   REDUCED MOTION
===================================================== */

@media (
  prefers-reduced-motion: reduce
) {

  .vt-featured-leader,
  .vt-deputy-card,
  .vt-sales-card {
    animation: none;
  }

}

`;