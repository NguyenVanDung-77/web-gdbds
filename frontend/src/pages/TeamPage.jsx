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
      "Tổng Giám đốc Vạn Tín Land",

    image:
      giamDocImage,

    description:
      "Định hướng chiến lược phát triển, xây dựng hệ thống vận hành và dẫn dắt Vạn Tín Land phát triển bền vững.",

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
      "Phó Giám đốc Vạn Tín Land",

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
      "Phó Giám đốc Vạn Tín Land",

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

                <Building2 size={15} />

                VẠN TÍN LAND

              </div>


              <h1>

                Con người là nền tảng
                {" "}

                <span>
                  tạo nên giá trị
                </span>

              </h1>


              <p>

                Một tập thể tận tâm, chuyên nghiệp
                và không ngừng phát triển.
                Vạn Tín Land đồng hành cùng khách hàng
                bằng kiến thức, trách nhiệm và sự minh bạch
                trong từng quyết định bất động sản.

              </p>


              <div className="vt-team-hero-values">

                <div>

                  <CheckCircle2 size={17} />

                  <span>
                    Chuyên nghiệp
                  </span>

                </div>


                <div>

                  <CheckCircle2 size={17} />

                  <span>
                    Tận tâm
                  </span>

                </div>


                <div>

                  <CheckCircle2 size={17} />

                  <span>
                    Minh bạch
                  </span>

                </div>

              </div>


              <Link
                to="/consignment"
                className="vt-team-hero-button"
              >

                Kết nối với Vạn Tín Land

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
                  alt="Phó Giám đốc Vạn Tín Land"
                />

              </div>


              <div className="vt-team-hero-person vt-team-hero-person-center">

                <img
                  src={
                    giamDocImage
                  }
                  alt="Tổng Giám đốc Vạn Tín Land"
                />

              </div>


              <div className="vt-team-hero-person vt-team-hero-person-right">

                <img
                  src={
                    phoGiamDoc2Image
                  }
                  alt="Phó Giám đốc Vạn Tín Land"
                />

              </div>


              <div className="vt-team-hero-company">

                <div>

                  <Building2 size={17} />

                </div>


                <span>
                  VẠN TÍN LAND
                </span>


                <strong>
                  Leadership Team
                </strong>

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            LEADERSHIP INTRO
        ================================================= */}

        <section className="vt-team-leadership">

          <div className="vt-team-container">

            <div className="vt-team-heading">

              <div>

                <span className="vt-team-kicker">
                  BAN LÃNH ĐẠO
                </span>


                <h2>

                  Những người dẫn dắt
                  {" "}

                  <em>
                    Vạn Tín Land
                  </em>

                </h2>

              </div>


              <p>

                Ban lãnh đạo Vạn Tín Land
                định hướng chiến lược,
                xây dựng văn hóa doanh nghiệp
                và phát triển đội ngũ kinh doanh
                hướng đến giá trị bền vững.

              </p>

            </div>


            {/* =============================================
                GENERAL DIRECTOR
            ============================================= */}

            <LeaderFeatureCard
              leader={
                generalDirector
              }
            />


            {/* =============================================
                DEPUTY DIRECTORS
            ============================================= */}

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
            VALUES
        ================================================= */}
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

                  <Users size={18} />

                </div>


                <div className="vt-team-divider-text">

                  <span>
                    VẠN TÍN LAND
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

                  Đội ngũ chuyên viên Vạn Tín Land
                  luôn sẵn sàng lắng nghe nhu cầu,
                  cung cấp thông tin và hỗ trợ khách hàng
                  tìm kiếm sản phẩm phù hợp.

                </p>

              </div>


              <div className="vt-sales-count">

                <div className="vt-sales-count-icon">

                  <Users size={23} />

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
                  VẠN TÍN LAND
                </span>


                <h2>

                  Cùng bạn kiến tạo
                  {" "}

                  <strong>
                    giá trị bất động sản
                  </strong>

                </h2>


                <p>

                  Hãy để đội ngũ Vạn Tín Land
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

          <Icon size={16} />

          {leader.role}

        </div>

      </div>


      <div className="vt-featured-content">

        <div className="vt-featured-label">
          {leader.highlight}
        </div>


        <h3>
          {leader.name}
        </h3>


        <strong>
          {leader.position}
        </strong>


        <div className="vt-featured-divider" />


        <p>
          {leader.description}
        </p>


        <div className="vt-featured-quote">

          <Sparkles size={18} />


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

          <Icon size={14} />

          {leader.role}

        </span>

      </div>


      <div className="vt-deputy-content">

        <span className="vt-deputy-highlight">
          {leader.highlight}
        </span>


        <h3>
          {leader.name}
        </h3>


        <strong>
          {leader.position}
        </strong>


        <p>
          {leader.description}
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

          <Users size={14} />

          SALES CONSULTANT

        </div>

      </div>


      <div className="vt-sales-info">

        <span>
          VẠN TÍN LAND
        </span>


        <h3>
          {member.name}
        </h3>


        <strong>
          {member.position}
        </strong>


        <div className="vt-sales-contact">

          <a
            href={
              `tel:${member.phone}`
            }
          >

            <span>

              <Phone size={16} />

            </span>

            <div>

              <small>
                Điện thoại
              </small>

              <strong>
                {member.phone}
              </strong>

            </div>

          </a>


          <a
            href={
              `mailto:${member.email}`
            }
          >

            <span>

              <Mail size={16} />

            </span>

            <div>

              <small>
                Email
              </small>

              <strong>
                {member.email}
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
  --vt-primary: #175bea;
  --vt-primary-dark: #0f47bf;
  --vt-primary-soft: #eaf2ff;
  --vt-navy: #07152f;
  --vt-dark: #0f172a;
  --vt-text: #334155;
  --vt-muted: #64748b;
  --vt-line: #e5eaf1;
  --vt-white: #ffffff;

  min-height: 100vh;

  overflow: hidden;

  background: #ffffff;

  color: var(--vt-dark);
}


.vt-team-container {
  width: min(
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

  min-height: 610px;

  display: flex;

  align-items: center;

  overflow: hidden;

  background:
    linear-gradient(
      118deg,
      #041126 0%,
      #071d42 47%,
      #0b3886 100%
    );
}


.vt-team-hero::before {
  content: "";

  position: absolute;

  inset: 0;

  background-image:
    linear-gradient(
      rgba(255,255,255,.025) 1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      rgba(255,255,255,.025) 1px,
      transparent 1px
    );

  background-size:
    55px 55px;

  mask-image:
    linear-gradient(
      to right,
      transparent,
      black
    );
}


.vt-team-hero-glow {
  position: absolute;

  border-radius: 999px;

  filter: blur(2px);

  pointer-events: none;
}


.vt-team-hero-glow-one {
  width: 560px;
  height: 560px;

  right: -160px;
  top: -280px;

  background:
    rgba(
      59,
      130,
      246,
      .18
    );
}


.vt-team-hero-glow-two {
  width: 360px;
  height: 360px;

  left: 42%;
  bottom: -270px;

  background:
    rgba(
      96,
      165,
      250,
      .12
    );
}


.vt-team-hero-layout {
  position: relative;

  z-index: 2;

  display: grid;

  grid-template-columns:
    minmax(0, .92fr)
    minmax(500px, 1.08fr);

  align-items: center;

  gap: 55px;

  padding:
    75px 0 55px;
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
    1px solid
    rgba(
      147,
      197,
      253,
      .28
    );

  border-radius: 999px;

  background:
    rgba(
      59,
      130,
      246,
      .12
    );

  color: #bfdbfe;

  font-size: 11px;

  font-weight: 800;

  letter-spacing: .14em;
}


.vt-team-hero h1 {
  max-width: 650px;

  margin:
    0 0 22px;

  color: #ffffff;

  font-size:
    clamp(
      45px,
      5vw,
      70px
    );

  line-height: .98;

  letter-spacing: -.055em;
}


.vt-team-hero h1 span {
  display: block;

  margin-top: 8px;

  color: #73a9ff;
}


.vt-team-hero-content > p {
  max-width: 620px;

  margin: 0;

  color:
    rgba(
      226,
      232,
      240,
      .76
    );

  font-size: 15px;

  line-height: 1.85;
}


.vt-team-hero-values {
  display: flex;

  flex-wrap: wrap;

  gap: 22px;

  margin-top: 28px;
}


.vt-team-hero-values > div {
  display: flex;

  align-items: center;

  gap: 8px;

  color: #e2e8f0;

  font-size: 13px;

  font-weight: 650;
}


.vt-team-hero-values svg {
  color: #60a5fa;
}


.vt-team-hero-button {
  min-height: 48px;

  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 15px;

  margin-top: 34px;

  padding:
    0 18px;

  border-radius: 10px;

  background: #ffffff;

  color: #0f172a;

  font-size: 13px;

  font-weight: 750;

  text-decoration: none;

  box-shadow:
    0 14px 36px
    rgba(
      0,
      0,
      0,
      .16
    );

  transition:
    transform .2s ease,
    box-shadow .2s ease;
}


.vt-team-hero-button:hover {
  transform:
    translateY(-2px);

  box-shadow:
    0 18px 42px
    rgba(
      0,
      0,
      0,
      .22
    );
}


.vt-team-hero-button span {
  color: var(--vt-primary);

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

  width: 415px;
  height: 415px;

  left: 50%;
  bottom: 5px;

  transform:
    translateX(-50%);

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .09
    );

  border-radius: 50%;

  background:
    radial-gradient(
      circle at 50% 45%,
      rgba(74,144,255,.33),
      rgba(31,78,154,.09) 57%,
      transparent 58%
    );

  box-shadow:
    inset
    0 0 90px
    rgba(
      96,
      165,
      250,
      .12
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
        0,
        0,
        0,
        .24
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

  opacity: .92;
}


.vt-team-hero-person-right {
  z-index: 2;

  width: 250px;
  height: 410px;

  right: 4%;

  opacity: .92;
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
    1px solid
    rgba(
      255,
      255,
      255,
      .13
    );

  border-radius: 13px;

  background:
    rgba(
      3,
      15,
      36,
      .72
    );

  box-shadow:
    0 16px 38px
    rgba(
      0,
      0,
      0,
      .18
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

  background: var(--vt-primary);

  color: #ffffff;
}


.vt-team-hero-company span {
  color: #ffffff;

  font-size: 11px;

  font-weight: 800;

  letter-spacing: .09em;
}


.vt-team-hero-company strong {
  color: #93a7c6;

  font-size: 10px;

  font-weight: 600;
}


/* =====================================================
   GENERAL HEADING
===================================================== */

.vt-team-leadership {
  padding:
    100px 0;
}


.vt-team-heading {
  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    470px;

  align-items: end;

  gap: 70px;

  margin-bottom: 52px;
}


.vt-team-kicker {
  display: block;

  margin-bottom: 10px;

  color: var(--vt-primary);

  font-size: 11px;

  font-weight: 850;

  letter-spacing: .16em;
}


.vt-team-heading h2,
.vt-sales-heading h2 {
  margin: 0;

  color: var(--vt-dark);

  font-size:
    clamp(
      34px,
      4vw,
      48px
    );

  line-height: 1.09;

  letter-spacing: -.04em;
}


.vt-team-heading h2 em {
  color: var(--vt-primary);

  font-style: normal;
}


.vt-team-heading > p {
  margin: 0;

  color: var(--vt-muted);

  font-size: 14px;

  line-height: 1.8;
}


/* =====================================================
   FEATURED LEADER
===================================================== */

.vt-featured-leader {
  display: grid;

  grid-template-columns:
    minmax(420px, .9fr)
    minmax(0, 1.1fr);

  min-height: 500px;

  overflow: hidden;

  border:
    1px solid
    var(--vt-line);

  border-radius: 28px;

  background: #ffffff;

  box-shadow:
    0 24px 70px
    rgba(
      15,
      23,
      42,
      .08
    );
}


.vt-featured-photo {
  position: relative;

  min-height: 500px;

  overflow: hidden;

  background:
    linear-gradient(
      145deg,
      #e8f1ff,
      #cfe1ff
    );
}


.vt-featured-photo::before {
  content: "";

  position: absolute;

  width: 280px;
  height: 280px;

  left: -100px;
  top: -100px;

  border-radius: 50%;

  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .15
    );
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
      #bed8ff,
      #72a7ff
    );

  opacity: .62;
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
      23,
      91,
      234,
      .18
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
        15,
        23,
        42,
        .18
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
      7,
      21,
      47,
      .9
    );

  color: #ffffff;

  font-size: 11px;

  font-weight: 800;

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

  border-radius: 6px;

  background:
    var(--vt-primary-soft);

  color:
    var(--vt-primary);

  font-size: 10px;

  font-weight: 800;

  letter-spacing: .13em;

  text-transform: uppercase;
}


.vt-featured-content h3 {
  margin:
    0 0 8px;

  color: var(--vt-dark);

  font-size:
    clamp(
      29px,
      3vw,
      40px
    );

  line-height: 1.12;

  letter-spacing: -.035em;
}


.vt-featured-content > strong {
  color: var(--vt-primary);

  font-size: 14px;

  font-weight: 700;
}


.vt-featured-divider {
  width: 52px;
  height: 3px;

  margin:
    24px 0;

  border-radius: 999px;

  background: var(--vt-primary);
}


.vt-featured-content > p {
  max-width: 570px;

  margin: 0;

  color: var(--vt-muted);

  font-size: 14px;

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
    1px solid
    #dce8fb;

  border-radius: 13px;

  background: #f7faff;

  color: #3b4e6b;
}


.vt-featured-quote svg {
  flex-shrink: 0;

  margin-top: 2px;

  color: var(--vt-primary);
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
    minmax(0, 1fr);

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
      15,
      23,
      42,
      .055
    );

  transition:
    transform .22s ease,
    box-shadow .22s ease;
}


.vt-deputy-card:hover {
  transform:
    translateY(-5px);

  box-shadow:
    0 20px 50px
    rgba(
      15,
      23,
      42,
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
      #f2f7ff,
      #dceaff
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
      #c5ddff,
      #80b2ff
    );

  opacity: .55;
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
        15,
        23,
        42,
        .14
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
      7,
      21,
      47,
      .88
    );

  color: #ffffff;

  font-size: 9px;

  font-weight: 800;

  letter-spacing: .06em;
}


.vt-deputy-content {
  display: flex;

  flex-direction: column;

  justify-content: center;

  padding:
    30px 30px;
}


.vt-deputy-highlight {
  margin-bottom: 7px;

  color: var(--vt-primary);

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .13em;

  text-transform: uppercase;
}


.vt-deputy-content h3 {
  margin:
    0 0 5px;

  color: var(--vt-dark);

  font-size: 22px;

  line-height: 1.25;

  letter-spacing: -.025em;
}


.vt-deputy-content > strong {
  color: #475569;

  font-size: 12px;
}


.vt-deputy-content p {
  margin:
    18px 0 0;

  color: var(--vt-muted);

  font-size: 12px;

  line-height: 1.75;
}


/* =====================================================
   VALUES
===================================================== */

.vt-team-values-section {
  padding:
    85px 0;

  background:
    #f5f8fc;
}


.vt-team-values-box {
  display: grid;

  grid-template-columns:
    1.3fr
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  overflow: hidden;

  border:
    1px solid
    #dde5ef;

  border-radius: 24px;

  background: #ffffff;

  box-shadow:
    0 16px 46px
    rgba(
      15,
      23,
      42,
      .05
    );
}


.vt-team-value-intro {
  padding:
    34px 30px;

  background:
    linear-gradient(
      145deg,
      #07152f,
      #123773
    );

  color: #ffffff;
}


.vt-team-value-intro > span {
  color: #7fb0ff;

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .14em;
}


.vt-team-value-intro h2 {
  margin:
    10px 0;

  font-size: 24px;

  line-height: 1.2;

  letter-spacing: -.025em;
}


.vt-team-value-intro p {
  margin: 0;

  color:
    rgba(
      255,
      255,
      255,
      .64
    );

  font-size: 11px;

  line-height: 1.7;
}


.vt-team-value-card {
  padding:
    31px 23px;

  border-right:
    1px solid
    #edf1f6;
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

  background: var(--vt-primary-soft);

  color: var(--vt-primary);
}


.vt-team-value-card > strong {
  display: block;

  margin-bottom: 7px;

  color: var(--vt-dark);

  font-size: 14px;
}


.vt-team-value-card p {
  margin: 0;

  color: var(--vt-muted);

  font-size: 11px;

  line-height: 1.65;
}


/* =====================================================
   SALES
===================================================== */

.vt-sales-section {
  padding:
    100px 0;

  background: #ffffff;
}


.vt-sales-heading {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 40px;

  margin-bottom: 45px;
}


.vt-sales-heading > div:first-child {
  max-width: 720px;
}


.vt-sales-heading > div:first-child > p {
  max-width: 650px;

  margin:
    14px 0 0;

  color: var(--vt-muted);

  font-size: 14px;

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
    1px solid
    #dbe7f8;

  border-radius: 13px;

  background: #f6f9fe;
}


.vt-sales-count-icon {
  width: 43px;
  height: 43px;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius: 11px;

  background: var(--vt-primary);

  color: #ffffff;
}


.vt-sales-count > div:last-child {
  display: flex;

  flex-direction: column;
}


.vt-sales-count strong {
  color: var(--vt-dark);

  font-size: 20px;

  line-height: 1;
}


.vt-sales-count span {
  margin-top: 4px;

  color: var(--vt-muted);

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


.vt-sales-card {
  overflow: hidden;

  border:
    1px solid
    var(--vt-line);

  border-radius: 22px;

  background: #ffffff;

  box-shadow:
    0 14px 42px
    rgba(
      15,
      23,
      42,
      .07
    );

  transition:
    transform .22s ease,
    box-shadow .22s ease;
}


.vt-sales-card:hover {
  transform:
    translateY(-5px);

  box-shadow:
    0 22px 55px
    rgba(
      15,
      23,
      42,
      .105
    );
}


.vt-sales-photo {
  position: relative;

  height: 390px;

  overflow: hidden;

  background:
    linear-gradient(
      145deg,
      #eef5ff,
      #dceaff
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
      23,
      91,
      234,
      .17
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
      #bed8ff,
      #7dafef
    );

  opacity: .62;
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
        15,
        23,
        42,
        .15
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
      7,
      21,
      47,
      .88
    );

  color: #ffffff;

  font-size: 9px;

  font-weight: 800;

  letter-spacing: .06em;
}


.vt-sales-info {
  padding:
    24px;
}


.vt-sales-info > span {
  color: var(--vt-primary);

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .14em;
}


.vt-sales-info h3 {
  margin:
    7px 0 4px;

  color: var(--vt-dark);

  font-size: 21px;

  line-height: 1.25;
}


.vt-sales-info > strong {
  color: var(--vt-muted);

  font-size: 12px;
}


.vt-sales-contact {
  display: grid;

  gap: 9px;

  margin-top: 20px;

  padding-top: 18px;

  border-top:
    1px solid
    #edf1f5;
}


.vt-sales-contact a {
  display: flex;

  align-items: center;

  gap: 11px;

  padding:
    9px 10px;

  border-radius: 10px;

  color: var(--vt-text);

  text-decoration: none;

  transition:
    background .18s ease;
}


.vt-sales-contact a:hover {
  background: #f5f8fc;
}


.vt-sales-contact a > span {
  width: 34px;
  height: 34px;

  flex-shrink: 0;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius: 9px;

  background: var(--vt-primary-soft);

  color: var(--vt-primary);
}


.vt-sales-contact a > div {
  min-width: 0;

  display: flex;

  flex-direction: column;
}


.vt-sales-contact small {
  color: #94a3b8;

  font-size: 9px;
}


.vt-sales-contact strong {
  overflow: hidden;

  color: #475569;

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

  border-radius: 26px;

  background:
    linear-gradient(
      125deg,
      #06142e,
      #0d2e65 62%,
      #175bea
    );

  color: #ffffff;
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
      .11
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 70px
    rgba(
      255,
      255,
      255,
      .02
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

  color: #8ebaff;

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .16em;
}


.vt-team-cta h2 {
  margin: 0;

  font-size:
    clamp(
      28px,
      3vw,
      39px
    );

  line-height: 1.18;

  letter-spacing: -.03em;
}


.vt-team-cta h2 strong {
  color: #7eafff;

  font-weight: inherit;
}


.vt-team-cta p {
  max-width: 620px;

  margin:
    13px 0 0;

  color:
    rgba(
      226,
      232,
      240,
      .69
    );

  font-size: 12px;

  line-height: 1.75;
}


.vt-team-cta-button {
  position: relative;

  z-index: 2;

  flex-shrink: 0;

  min-height: 49px;

  display: inline-flex;

  align-items: center;

  gap: 15px;

  padding:
    0 18px;

  border-radius: 10px;

  background: #ffffff;

  color: #0f172a;

  font-size: 12px;

  font-weight: 800;

  text-decoration: none;

  box-shadow:
    0 15px 35px
    rgba(
      0,
      0,
      0,
      .15
    );

  transition:
    transform .2s ease;
}


.vt-team-cta-button:hover {
  transform:
    translateY(-2px);
}


.vt-team-cta-button span {
  color: var(--vt-primary);

  font-size: 20px;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1100px
) {

  .vt-team-hero-layout {
    grid-template-columns:
      minmax(0, .9fr)
      minmax(430px, 1.1fr);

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


  .vt-team-values-box {
    grid-template-columns:
      repeat(
        2,
        1fr
      );
  }


  .vt-team-value-intro {
    grid-column:
      1 / -1;
  }


  .vt-team-value-card {
    border-top:
      1px solid
      #edf1f6;
  }
}


@media (
  max-width: 900px
) {

  .vt-team-hero {
    min-height: auto;
  }


  .vt-team-hero-layout {
    grid-template-columns:
      1fr;

    padding-top: 65px;
  }


  .vt-team-hero-content {
    text-align: center;
  }


  .vt-team-eyebrow,
  .vt-team-hero-button {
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

}


@media (
  max-width: 700px
) {

  .vt-team-container {
    width:
      calc(
        100%
        -
        28px
      );
  }


  .vt-team-hero h1 {
    font-size: 44px;
  }


  .vt-team-hero-people {
    height: 420px;
  }


  .vt-team-hero-person-center {
    width: 250px;
    height: 420px;
  }


  .vt-team-hero-person-left,
  .vt-team-hero-person-right {
    width: 190px;
    height: 340px;
  }


  .vt-team-hero-company {
    right: 0;
  }


  .vt-team-leadership,
  .vt-sales-section {
    padding:
      72px 0;
  }


  .vt-featured-photo {
    min-height: 450px;
  }


  .vt-featured-content {
    padding:
      35px 27px;
  }


  .vt-deputy-card {
    grid-template-columns:
      1fr;
  }


  .vt-deputy-photo {
    min-height: 410px;
  }


  .vt-deputy-content {
    padding:
      25px;
  }


  .vt-team-values-box {
    grid-template-columns:
      1fr;
  }


  .vt-team-value-intro {
    grid-column: auto;
  }


  .vt-team-value-card {
    border-right: 0;
  }


  .vt-sales-heading {
    align-items: flex-start;

    flex-direction: column;
  }


  .vt-sales-grid,
  .vt-sales-grid.single {
    grid-template-columns:
      1fr;
  }


  .vt-sales-grid.single {
    max-width: 430px;

    margin: 0 auto;
  }


  .vt-team-cta-card {
    align-items: flex-start;

    flex-direction: column;

    gap: 28px;

    padding:
      36px 28px;
  }

}


@media (
  max-width: 500px
) {

  .vt-team-hero h1 {
    font-size: 38px;
  }


  .vt-team-hero-content > p {
    font-size: 13px;
  }


  .vt-team-hero-values {
    gap: 11px 18px;
  }


  .vt-team-hero-people {
    height: 350px;
  }


  .vt-team-hero-circle {
    width: 310px;
    height: 310px;
  }


  .vt-team-hero-person-center {
    width: 205px;
    height: 350px;
  }


  .vt-team-hero-person-left,
  .vt-team-hero-person-right {
    width: 145px;
    height: 285px;
  }


  .vt-team-hero-person-left {
    left: 0;
  }


  .vt-team-hero-person-right {
    right: 0;
  }


  .vt-team-hero-company {
    display: none;
  }


  .vt-featured-photo {
    min-height: 390px;
  }


  .vt-featured-photo-glow {
    width: 300px;
    height: 300px;
  }


  .vt-deputy-photo {
    min-height: 360px;
  }


  .vt-sales-photo {
    height: 350px;
  }

}





/* =====================================================
   PREMIUM DECORATION LAYER
   GIỮ NGUYÊN BỐ CỤC HIỆN TẠI
===================================================== */


/* =====================================================
   PAGE POLISH
===================================================== */

.vt-team-page {
  position: relative;

  background:
    linear-gradient(
      180deg,
      #ffffff 0%,
      #fbfdff 48%,
      #ffffff 100%
    );
}


/* =====================================================
   HERO - DECORATIVE LIGHT
===================================================== */

.vt-team-hero {
  isolation: isolate;
}


.vt-team-hero::after {
  content: "";

  position: absolute;

  z-index: 0;

  width: 720px;
  height: 720px;

  right: -360px;
  bottom: -480px;

  border-radius: 50%;

  border:
    1px solid
    rgba(
      147,
      197,
      253,
      .12
    );

  box-shadow:
    0 0 0 80px
      rgba(
        96,
        165,
        250,
        .025
      ),
    0 0 0 160px
      rgba(
        96,
        165,
        250,
        .018
      );

  pointer-events: none;
}


/* =====================================================
   HERO TITLE
===================================================== */

.vt-team-hero h1 {
  position: relative;

  text-shadow:
    0 10px 35px
    rgba(
      0,
      0,
      0,
      .16
    );
}


.vt-team-hero h1 span {
  position: relative;

  width: fit-content;
}


.vt-team-hero h1 span::after {
  content: "";

  position: absolute;

  left: 2px;
  bottom: -12px;

  width: 78px;
  height: 4px;

  border-radius: 999px;

  background:
    linear-gradient(
      90deg,
      #60a5fa,
      rgba(
        96,
        165,
        250,
        0
      )
    );
}


/* =====================================================
   HERO EYEBROW
===================================================== */

.vt-team-eyebrow {
  position: relative;

  overflow: hidden;

  box-shadow:
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .08
    ),
    0 8px 30px
    rgba(
      0,
      0,
      0,
      .08
    );
}


.vt-team-eyebrow::before {
  content: "";

  position: absolute;

  width: 45px;
  height: 150%;

  left: -70px;
  top: -25%;

  transform:
    rotate(18deg);

  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(
        255,
        255,
        255,
        .18
      ),
      transparent
    );

  animation:
    vtEyebrowShine
    6s ease-in-out
    infinite;
}


@keyframes vtEyebrowShine {

  0%,
  72% {
    left: -70px;
  }

  88%,
  100% {
    left: 115%;
  }

}


/* =====================================================
   HERO VALUES
===================================================== */

.vt-team-hero-values > div {
  position: relative;

  padding:
    8px 11px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .075
    );

  border-radius: 999px;

  background:
    rgba(
      255,
      255,
      255,
      .035
    );

  backdrop-filter:
    blur(6px);

  transition:
    border-color .2s ease,
    background .2s ease,
    transform .2s ease;
}


.vt-team-hero-values > div:hover {
  transform:
    translateY(-2px);

  border-color:
    rgba(
      96,
      165,
      250,
      .25
    );

  background:
    rgba(
      96,
      165,
      250,
      .08
    );
}


/* =====================================================
   HERO BUTTON
===================================================== */

.vt-team-hero-button,
.vt-team-cta-button {
  position: relative;

  overflow: hidden;
}


.vt-team-hero-button::before,
.vt-team-cta-button::before {
  content: "";

  position: absolute;

  width: 45px;
  height: 180%;

  left: -75px;
  top: -40%;

  transform:
    rotate(18deg);

  background:
    linear-gradient(
      90deg,
      transparent,
      rgba(
        59,
        130,
        246,
        .13
      ),
      transparent
    );

  transition:
    left .55s ease;
}


.vt-team-hero-button:hover::before,
.vt-team-cta-button:hover::before {
  left: 120%;
}


/* =====================================================
   HERO PEOPLE AREA
===================================================== */

.vt-team-hero-people::before {
  content: "";

  position: absolute;

  z-index: -1;

  width: 86%;
  height: 78%;

  left: 50%;
  bottom: -5%;

  transform:
    translateX(-50%);

  border-radius:
    50% 50% 10% 10%;

  background:
    radial-gradient(
      ellipse at center,
      rgba(
        59,
        130,
        246,
        .20
      ) 0%,
      rgba(
        59,
        130,
        246,
        .07
      ) 45%,
      transparent 72%
    );

  filter:
    blur(8px);

  pointer-events: none;
}


.vt-team-hero-circle {
  animation:
    vtCirclePulse
    6s ease-in-out
    infinite;
}


@keyframes vtCirclePulse {

  0%,
  100% {
    transform:
      translateX(-50%)
      scale(1);

    opacity: .9;
  }

  50% {
    transform:
      translateX(-50%)
      scale(1.035);

    opacity: 1;
  }

}


.vt-team-hero-person-center img {
  filter:
    drop-shadow(
      0 28px 25px
      rgba(
        0,
        0,
        0,
        .30
      )
    )
    drop-shadow(
      0 0 30px
      rgba(
        59,
        130,
        246,
        .08
      )
    );
}


.vt-team-hero-person-left img,
.vt-team-hero-person-right img {
  filter:
    drop-shadow(
      0 20px 18px
      rgba(
        0,
        0,
        0,
        .23
      )
    );
}


/* =====================================================
   COMPANY FLOATING CARD
===================================================== */

.vt-team-hero-company {
  overflow: hidden;

  box-shadow:
    0 22px 55px
    rgba(
      0,
      0,
      0,
      .26
    ),
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .06
    );
}


.vt-team-hero-company::after {
  content: "";

  position: absolute;

  width: 80px;
  height: 80px;

  right: -35px;
  top: -45px;

  border-radius: 50%;

  background:
    rgba(
      59,
      130,
      246,
      .18
    );
}


/* =====================================================
   SECTION HEADINGS
===================================================== */

.vt-team-kicker {
  position: relative;

  width: fit-content;

  padding-left: 24px;
}


.vt-team-kicker::before {
  content: "";

  position: absolute;

  width: 14px;
  height: 3px;

  left: 0;
  top: 50%;

  transform:
    translateY(-50%);

  border-radius: 999px;

  background:
    var(--vt-primary);

  box-shadow:
    6px 0 0
    rgba(
      23,
      91,
      234,
      .20
    );
}


/* =====================================================
   LEADERSHIP SECTION BACKGROUND
===================================================== */

.vt-team-leadership {
  position: relative;

  background:
    radial-gradient(
      circle at 5% 20%,
      rgba(
        59,
        130,
        246,
        .035
      ),
      transparent 30%
    ),
    radial-gradient(
      circle at 95% 80%,
      rgba(
        59,
        130,
        246,
        .035
      ),
      transparent 28%
    ),
    #ffffff;
}


/* =====================================================
   FEATURED GENERAL DIRECTOR
===================================================== */

.vt-featured-leader {
  position: relative;

  border-color:
    rgba(
      23,
      91,
      234,
      .13
    );

  box-shadow:
    0 30px 80px
    rgba(
      15,
      23,
      42,
      .09
    );
}


.vt-featured-leader::before {
  content: "";

  position: absolute;

  z-index: 3;

  width: 90px;
  height: 90px;

  right: -45px;
  top: -45px;

  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .10
    );

  border-radius: 50%;
}


.vt-featured-leader::after {
  content: "";

  position: absolute;

  z-index: 3;

  width: 7px;
  height: 90px;

  right: 0;
  top: 50%;

  transform:
    translateY(-50%);

  border-radius:
    8px 0 0 8px;

  background:
    linear-gradient(
      180deg,
      transparent,
      #175bea,
      transparent
    );

  opacity: .7;
}


/* =====================================================
   FEATURED PHOTO DETAILS
===================================================== */

.vt-featured-photo {
  isolation: isolate;
}


.vt-featured-photo::after {
  content: "VẠN TÍN LAND";

  position: absolute;

  z-index: 1;

  left: 50%;
  top: 40px;

  transform:
    translateX(-50%);

  color:
    rgba(
      23,
      91,
      234,
      .07
    );

  font-size: 39px;

  font-weight: 900;

  letter-spacing: .09em;

  white-space: nowrap;

  pointer-events: none;
}


.vt-featured-photo-ring {
  box-shadow:
    inset
    0 0 60px
    rgba(
      23,
      91,
      234,
      .07
    );
}


/* =====================================================
   FEATURED CONTENT
===================================================== */

.vt-featured-content {
  position: relative;
}


.vt-featured-content::before {
  content: "";

  position: absolute;

  width: 150px;
  height: 150px;

  right: -70px;
  bottom: -80px;

  border-radius: 50%;

  background:
    radial-gradient(
      circle,
      rgba(
        23,
        91,
        234,
        .055
      ),
      transparent 70%
    );
}


.vt-featured-label {
  box-shadow:
    inset
    0 0 0 1px
    rgba(
      23,
      91,
      234,
      .07
    );
}


/* =====================================================
   DEPUTY CARDS
===================================================== */

.vt-deputy-card {
  position: relative;
}


.vt-deputy-card::before {
  content: "";

  position: absolute;

  z-index: 4;

  width: 4px;
  height: 0;

  left: 0;
  top: 50%;

  transform:
    translateY(-50%);

  border-radius:
    0 999px 999px 0;

  background:
    linear-gradient(
      180deg,
      #60a5fa,
      #175bea
    );

  transition:
    height .28s ease;
}


.vt-deputy-card:hover::before {
  height: 58%;
}


.vt-deputy-photo {
  isolation: isolate;
}


.vt-deputy-photo::after {
  content: "";

  position: absolute;

  z-index: 1;

  width: 90px;
  height: 90px;

  right: -25px;
  top: -25px;

  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .13
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 25px
    rgba(
      23,
      91,
      234,
      .025
    );
}


/* =====================================================
   ROLE LABELS
===================================================== */

.vt-featured-role,
.vt-deputy-role,
.vt-sales-badge {
  box-shadow:
    0 10px 25px
    rgba(
      7,
      21,
      47,
      .22
    ),
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .10
    );
}


/* =====================================================
   SALES SECTION
===================================================== */

.vt-sales-section {
  position: relative;

  background:
    radial-gradient(
      circle at 85% 12%,
      rgba(
        59,
        130,
        246,
        .045
      ),
      transparent 24%
    ),
    linear-gradient(
      180deg,
      #ffffff,
      #fbfdff
    );
}


.vt-sales-section::before {
  content: "";

  position: absolute;

  width: 280px;
  height: 280px;

  left: -170px;
  top: 80px;

  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .06
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 55px
    rgba(
      23,
      91,
      234,
      .018
    );

  pointer-events: none;
}


/* =====================================================
   SALES CARD
===================================================== */

.vt-sales-card {
  position: relative;

  border-color:
    rgba(
      23,
      91,
      234,
      .10
    );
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
    linear-gradient(
      90deg,
      #60a5fa,
      #175bea
    );

  transition:
    width .28s ease;
}


.vt-sales-card:hover::after {
  width: 72%;
}


.vt-sales-photo {
  isolation: isolate;
}


.vt-sales-photo::before {
  content: "";

  position: absolute;

  z-index: 1;

  width: 90%;
  height: 80px;

  left: 5%;
  bottom: -40px;

  border-radius: 50%;

  background:
    rgba(
      23,
      91,
      234,
      .09
    );

  filter:
    blur(30px);

  pointer-events: none;
}


/* =====================================================
   CONTACT ROWS
===================================================== */

.vt-sales-contact a {
  border:
    1px solid
    transparent;

  transition:
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}


.vt-sales-contact a:hover {
  transform:
    translateX(3px);

  border-color:
    #e1eafa;

  background:
    #f7faff;
}


/* =====================================================
   CTA DECORATION
===================================================== */

.vt-team-cta-card {
  box-shadow:
    0 25px 70px
    rgba(
      7,
      21,
      47,
      .16
    );
}


.vt-team-cta-card::before {
  content: "";

  position: absolute;

  width: 180px;
  height: 180px;

  left: -95px;
  bottom: -110px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .08
    );

  border-radius: 50%;

  box-shadow:
    0 0 0 45px
    rgba(
      255,
      255,
      255,
      .015
    );
}


.vt-team-cta-card::after {
  content: "";

  position: absolute;

  width: 300px;
  height: 120px;

  right: 120px;
  bottom: -80px;

  transform:
    rotate(-15deg);

  border-radius: 50%;

  background:
    rgba(
      96,
      165,
      250,
      .09
    );

  filter:
    blur(25px);

  pointer-events: none;
}


/* =====================================================
   SUBTLE ENTRANCE FEEL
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
   ACCESSIBILITY
===================================================== */

@media (
  prefers-reduced-motion: reduce
) {

  .vt-team-eyebrow::before,
  .vt-team-hero-circle,
  .vt-featured-leader,
  .vt-deputy-card,
  .vt-sales-card {
    animation: none;
  }

}


/* =====================================================
   MOBILE DECORATION FIXES
===================================================== */

@media (
  max-width: 700px
) {

  .vt-team-hero h1 span {
    width: auto;
  }


  .vt-team-hero h1 span::after {
    left: 50%;

    transform:
      translateX(-50%);
  }


  .vt-featured-photo::after {
    top: 30px;

    font-size: 27px;
  }


  .vt-featured-leader::after {
    display: none;
  }


  .vt-sales-section::before {
    display: none;
  }

}


@media (
  max-width: 500px
) {

  .vt-team-hero-values > div {
    padding:
      7px 9px;

    font-size: 11px;
  }


  .vt-team-hero h1 span::after {
    bottom: -8px;

    width: 58px;
  }


  .vt-featured-photo::after {
    font-size: 22px;
  }

}





/* =====================================================
   VẠN TÍN LAND
   ULTRA PREMIUM VISUAL LAYER
   GIỮ NGUYÊN JSX + BỐ CỤC
===================================================== */


/* =====================================================
   PREMIUM COLOR SYSTEM
===================================================== */

.vt-team-page {
  --vt-gold: #d8b76a;
  --vt-gold-light: #f0d99b;
  --vt-gold-soft: #fff9ec;

  background:
    linear-gradient(
      180deg,
      #ffffff 0%,
      #f9fbff 45%,
      #ffffff 100%
    );
}


/* =====================================================
   TEXT SELECTION
===================================================== */

.vt-team-page ::selection {
  background:
    rgba(
      23,
      91,
      234,
      .18
    );

  color: #07152f;
}


/* =====================================================
   HERO - LUXURY BACKGROUND
===================================================== */

.vt-team-hero {
  border-bottom:
    1px solid
    rgba(
      216,
      183,
      106,
      .18
    );

  background:
    radial-gradient(
      circle at 78% 25%,
      rgba(
        59,
        130,
        246,
        .22
      ),
      transparent 31%
    ),
    radial-gradient(
      circle at 53% 100%,
      rgba(
        216,
        183,
        106,
        .07
      ),
      transparent 31%
    ),
    linear-gradient(
      118deg,
      #030b19 0%,
      #071a3a 45%,
      #0a3480 100%
    );
}


.vt-team-hero-layout {
  padding:
    88px 0 68px;
}


/* =====================================================
   HERO EYEBROW
===================================================== */

.vt-team-eyebrow {
  border-color:
    rgba(
      240,
      217,
      155,
      .22
    );

  background:
    linear-gradient(
      135deg,
      rgba(
        255,
        255,
        255,
        .08
      ),
      rgba(
        216,
        183,
        106,
        .055
      )
    );

  color: #dbeafe;

  box-shadow:
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .09
    ),
    0 10px 30px
    rgba(
      0,
      0,
      0,
      .1
    );
}


.vt-team-eyebrow svg {
  color: var(--vt-gold-light);
}


/* =====================================================
   HERO HEADING
===================================================== */

.vt-team-hero h1 {
  font-weight: 780;

  text-wrap: balance;
}


.vt-team-hero h1 span {
  color: transparent;

  background:
    linear-gradient(
      90deg,
      #78aaff 0%,
      #9cc2ff 45%,
      #f0d99b 100%
    );

  background-clip: text;

  -webkit-background-clip: text;

  -webkit-text-fill-color:
    transparent;
}


.vt-team-hero h1 span::after {
  width: 110px;

  height: 3px;

  background:
    linear-gradient(
      90deg,
      #5f9cff,
      #d8b76a,
      transparent
    );
}


/* =====================================================
   HERO DESCRIPTION
===================================================== */

.vt-team-hero-content > p {
  max-width: 600px;

  color:
    rgba(
      226,
      232,
      240,
      .79
    );
}


/* =====================================================
   HERO VALUE PILLS
===================================================== */

.vt-team-hero-values > div {
  min-height: 37px;

  padding:
    0 13px;

  border-color:
    rgba(
      255,
      255,
      255,
      .09
    );

  background:
    linear-gradient(
      135deg,
      rgba(
        255,
        255,
        255,
        .065
      ),
      rgba(
        255,
        255,
        255,
        .025
      )
    );

  box-shadow:
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .055
    );
}


.vt-team-hero-values > div:hover {
  border-color:
    rgba(
      216,
      183,
      106,
      .30
    );

  background:
    rgba(
      216,
      183,
      106,
      .055
    );
}


.vt-team-hero-values svg {
  color: var(--vt-gold-light);
}


/* =====================================================
   HERO BUTTON PREMIUM
===================================================== */

.vt-team-hero-button {
  min-height: 52px;

  padding:
    0 21px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .6
    );

  border-radius: 12px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f7faff
    );

  box-shadow:
    0 18px 45px
    rgba(
      0,
      0,
      0,
      .22
    );
}


.vt-team-hero-button:hover {
  transform:
    translateY(-3px);

  box-shadow:
    0 24px 55px
    rgba(
      0,
      0,
      0,
      .28
    );
}


.vt-team-hero-button span {
  color: #b88d36;
}


/* =====================================================
   HERO PEOPLE
===================================================== */

.vt-team-hero-circle {
  border-color:
    rgba(
      216,
      183,
      106,
      .15
    );

  background:
    radial-gradient(
      circle at 50% 43%,
      rgba(
        77,
        145,
        255,
        .34
      ),
      rgba(
        23,
        72,
        150,
        .11
      ) 48%,
      rgba(
        216,
        183,
        106,
        .03
      ) 65%,
      transparent 67%
    );

  box-shadow:
    inset
    0 0 95px
    rgba(
      96,
      165,
      250,
      .13
    ),
    0 0 80px
    rgba(
      37,
      99,
      235,
      .06
    );
}


/* =====================================================
   PERSON IMAGE MOTION
===================================================== */

.vt-team-hero-person img {
  transition:
    transform .45s
    cubic-bezier(
      .2,
      .75,
      .25,
      1
    ),
    filter .45s ease;
}


.vt-team-hero-people:hover
.vt-team-hero-person-center
img {
  transform:
    scale(1.025);
}


.vt-team-hero-people:hover
.vt-team-hero-person-left
img {
  transform:
    translateX(-3px)
    scale(1.01);
}


.vt-team-hero-people:hover
.vt-team-hero-person-right
img {
  transform:
    translateX(3px)
    scale(1.01);
}


/* =====================================================
   HERO COMPANY CARD
===================================================== */

.vt-team-hero-company {
  border-color:
    rgba(
      216,
      183,
      106,
      .17
    );

  background:
    linear-gradient(
      135deg,
      rgba(
        3,
        15,
        36,
        .86
      ),
      rgba(
        13,
        46,
        101,
        .75
      )
    );
}


.vt-team-hero-company > div {
  background:
    linear-gradient(
      145deg,
      #2563eb,
      #1548b8
    );

  box-shadow:
    0 9px 20px
    rgba(
      37,
      99,
      235,
      .28
    );
}


.vt-team-hero-company strong {
  color:
    rgba(
      240,
      217,
      155,
      .75
    );
}


/* =====================================================
   LEADERSHIP SECTION
===================================================== */

.vt-team-leadership {
  padding:
    112px 0 105px;
}


/* =====================================================
   SECTION HEADING
===================================================== */

.vt-team-heading {
  position: relative;

  padding-bottom: 30px;

  border-bottom:
    1px solid
    rgba(
      15,
      23,
      42,
      .065
    );
}


.vt-team-heading::after {
  content: "";

  position: absolute;

  width: 105px;
  height: 2px;

  left: 0;
  bottom: -1px;

  border-radius: 999px;

  background:
    linear-gradient(
      90deg,
      var(--vt-primary),
      var(--vt-gold)
    );
}


.vt-team-kicker {
  color: #175bea;
}


.vt-team-heading h2,
.vt-sales-heading h2 {
  text-wrap: balance;
}


.vt-team-heading h2 em {
  color: transparent;

  background:
    linear-gradient(
      90deg,
      #175bea,
      #4d88f4
    );

  background-clip: text;

  -webkit-background-clip:
    text;

  -webkit-text-fill-color:
    transparent;
}


/* =====================================================
   GENERAL DIRECTOR PREMIUM CARD
===================================================== */

.vt-featured-leader {
  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .12
    );

  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 65%,
      #fbfdff 100%
    );

  box-shadow:
    0 30px 80px
    rgba(
      15,
      23,
      42,
      .095
    ),
    0 3px 12px
    rgba(
      15,
      23,
      42,
      .035
    );

  transition:
    transform .3s ease,
    box-shadow .3s ease;
}


.vt-featured-leader:hover {
  transform:
    translateY(-5px);

  box-shadow:
    0 38px 95px
    rgba(
      15,
      23,
      42,
      .13
    );
}


/* =====================================================
   GENERAL DIRECTOR PHOTO
===================================================== */

.vt-featured-photo {
  background:
    radial-gradient(
      circle at 50% 68%,
      rgba(
        255,
        255,
        255,
        .75
      ),
      transparent 40%
    ),
    linear-gradient(
      145deg,
      #edf5ff,
      #cfdeef
    );
}


.vt-featured-photo-glow {
  background:
    linear-gradient(
      145deg,
      #b7d3ff,
      #6fa5ff 62%,
      #d7b96f
    );

  box-shadow:
    0 20px 65px
    rgba(
      37,
      99,
      235,
      .12
    );
}


.vt-featured-photo img {
  transition:
    transform .38s ease,
    filter .38s ease;
}


.vt-featured-leader:hover
.vt-featured-photo img {
  transform:
    translateX(-50%)
    scale(1.018);

  filter:
    drop-shadow(
      0 28px 24px
      rgba(
        15,
        23,
        42,
        .22
      )
    );
}


/* =====================================================
   GENERAL DIRECTOR ROLE
===================================================== */

.vt-featured-role {
  min-height: 42px;

  padding:
    0 15px;

  border:
    1px solid
    rgba(
      240,
      217,
      155,
      .15
    );

  background:
    linear-gradient(
      135deg,
      rgba(
        4,
        18,
        42,
        .96
      ),
      rgba(
        16,
        51,
        105,
        .94
      )
    );
}


.vt-featured-role svg {
  color: var(--vt-gold-light);
}


/* =====================================================
   FEATURED INFO
===================================================== */

.vt-featured-label {
  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .09
    );

  background:
    linear-gradient(
      135deg,
      #edf4ff,
      #fff9ec
    );
}


.vt-featured-divider {
  width: 70px;

  background:
    linear-gradient(
      90deg,
      var(--vt-primary),
      var(--vt-gold)
    );
}


.vt-featured-quote {
  position: relative;

  overflow: hidden;

  border-color:
    rgba(
      23,
      91,
      234,
      .10
    );

  background:
    linear-gradient(
      135deg,
      #f7faff,
      #fffdf8
    );

  box-shadow:
    inset
    4px 0 0
    rgba(
      216,
      183,
      106,
      .72
    );
}


.vt-featured-quote svg {
  color: #bd913c;
}


/* =====================================================
   DEPUTY CARDS
===================================================== */

.vt-deputy-card {
  border-color:
    rgba(
      15,
      23,
      42,
      .075
    );

  box-shadow:
    0 16px 45px
    rgba(
      15,
      23,
      42,
      .06
    );
}


.vt-deputy-card:hover {
  transform:
    translateY(-7px);

  border-color:
    rgba(
      23,
      91,
      234,
      .14
    );

  box-shadow:
    0 27px 65px
    rgba(
      15,
      23,
      42,
      .105
    );
}


.vt-deputy-photo {
  background:
    radial-gradient(
      circle at 50% 80%,
      rgba(
        255,
        255,
        255,
        .7
      ),
      transparent 45%
    ),
    linear-gradient(
      150deg,
      #f2f7ff,
      #dce9fb
    );
}


.vt-deputy-photo-shape {
  background:
    linear-gradient(
      145deg,
      #c5dcff,
      #80aff9 75%,
      #dfc686
    );
}


.vt-deputy-photo img {
  transition:
    transform .35s ease,
    filter .35s ease;
}


.vt-deputy-card:hover
.vt-deputy-photo img {
  transform:
    translateX(-50%)
    scale(1.025);

  filter:
    drop-shadow(
      0 24px 20px
      rgba(
        15,
        23,
        42,
        .19
      )
    );
}


.vt-deputy-role svg {
  color: var(--vt-gold-light);
}


/* =====================================================
   VALUE CARDS
===================================================== */

.vt-team-values-section {
  position: relative;

  background:
    linear-gradient(
      180deg,
      #f7f9fd,
      #f2f6fb
    );
}


.vt-team-values-box {
  border-color:
    rgba(
      15,
      23,
      42,
      .075
    );

  box-shadow:
    0 22px 65px
    rgba(
      15,
      23,
      42,
      .06
    );
}


.vt-team-value-intro {
  background:
    radial-gradient(
      circle at 90% 10%,
      rgba(
        216,
        183,
        106,
        .13
      ),
      transparent 35%
    ),
    linear-gradient(
      145deg,
      #06142e,
      #123873
    );
}


.vt-team-value-card {
  position: relative;

  transition:
    background .25s ease,
    transform .25s ease;
}


.vt-team-value-card:hover {
  z-index: 2;

  transform:
    translateY(-4px);

  background:
    linear-gradient(
      180deg,
      #ffffff,
      #f7faff
    );
}


.vt-team-value-icon {
  box-shadow:
    0 9px 24px
    rgba(
      23,
      91,
      234,
      .10
    );

  transition:
    transform .25s ease,
    background .25s ease;
}


.vt-team-value-card:hover
.vt-team-value-icon {
  transform:
    translateY(-3px)
    rotate(-3deg);

  background:
    linear-gradient(
      135deg,
      #eaf2ff,
      #fff6df
    );
}


/* =====================================================
   SALES HEADING
===================================================== */

.vt-sales-heading {
  position: relative;

  padding-bottom: 28px;

  border-bottom:
    1px solid
    rgba(
      15,
      23,
      42,
      .065
    );
}


.vt-sales-heading::after {
  content: "";

  position: absolute;

  width: 90px;
  height: 2px;

  left: 0;
  bottom: -1px;

  background:
    linear-gradient(
      90deg,
      #175bea,
      #d8b76a
    );
}


/* =====================================================
   SALES COUNT
===================================================== */

.vt-sales-count {
  border-color:
    rgba(
      23,
      91,
      234,
      .10
    );

  background:
    linear-gradient(
      135deg,
      #f7faff,
      #fffdf8
    );

  box-shadow:
    0 10px 30px
    rgba(
      15,
      23,
      42,
      .045
    );
}


.vt-sales-count-icon {
  background:
    linear-gradient(
      145deg,
      #2467ed,
      #1247ba
    );

  box-shadow:
    0 10px 24px
    rgba(
      23,
      91,
      234,
      .22
    );
}


/* =====================================================
   SALES CARD PREMIUM
===================================================== */

.vt-sales-card {
  border-color:
    rgba(
      15,
      23,
      42,
      .075
    );

  box-shadow:
    0 18px 50px
    rgba(
      15,
      23,
      42,
      .075
    );
}


.vt-sales-card:hover {
  transform:
    translateY(-8px);

  border-color:
    rgba(
      23,
      91,
      234,
      .13
    );

  box-shadow:
    0 30px 75px
    rgba(
      15,
      23,
      42,
      .13
    );
}


.vt-sales-photo {
  background:
    radial-gradient(
      circle at 50% 78%,
      rgba(
        255,
        255,
        255,
        .85
      ),
      transparent 43%
    ),
    linear-gradient(
      145deg,
      #eef5ff,
      #d9e7f8
    );
}


.vt-sales-photo-circle {
  background:
    linear-gradient(
      145deg,
      #bcd7ff,
      #7daaf1 75%,
      #dec37d
    );
}


.vt-sales-photo img {
  transition:
    transform .35s ease,
    filter .35s ease;
}


.vt-sales-card:hover
.vt-sales-photo img {
  transform:
    translateX(-50%)
    scale(1.025);

  filter:
    drop-shadow(
      0 25px 20px
      rgba(
        15,
        23,
        42,
        .20
      )
    );
}


.vt-sales-badge {
  border:
    1px solid
    rgba(
      240,
      217,
      155,
      .13
    );
}


.vt-sales-badge svg {
  color: var(--vt-gold-light);
}


/* =====================================================
   SALES INFO
===================================================== */

.vt-sales-info h3 {
  letter-spacing:
    -.025em;
}


.vt-sales-contact a > span {
  transition:
    transform .2s ease,
    background .2s ease;
}


.vt-sales-contact a:hover > span {
  transform:
    scale(1.07);

  background:
    linear-gradient(
      135deg,
      #eaf2ff,
      #fff5dc
    );
}


/* =====================================================
   CTA PREMIUM
===================================================== */

.vt-team-cta {
  padding-bottom:
    110px;
}


.vt-team-cta-card {
  min-height: 270px;

  border:
    1px solid
    rgba(
      240,
      217,
      155,
      .10
    );

  background:
    radial-gradient(
      circle at 80% 30%,
      rgba(
        83,
        142,
        255,
        .24
      ),
      transparent 30%
    ),
    radial-gradient(
      circle at 60% 110%,
      rgba(
        216,
        183,
        106,
        .10
      ),
      transparent 35%
    ),
    linear-gradient(
      125deg,
      #041126,
      #0b2c63 64%,
      #1457d4
    );

  box-shadow:
    0 30px 85px
    rgba(
      7,
      21,
      47,
      .20
    );
}


.vt-team-cta-content > span {
  color:
    var(--vt-gold-light);
}


.vt-team-cta h2 strong {
  color: transparent;

  background:
    linear-gradient(
      90deg,
      #8ab6ff,
      #f0d99b
    );

  background-clip: text;

  -webkit-background-clip:
    text;

  -webkit-text-fill-color:
    transparent;
}


.vt-team-cta-button {
  min-height: 53px;

  padding:
    0 21px;

  border-radius: 12px;
}


/* =====================================================
   CARD FOCUS
===================================================== */

.vt-featured-leader,
.vt-deputy-card,
.vt-sales-card {
  transform-origin:
    center center;
}


/* =====================================================
   DESKTOP ONLY EFFECTS
===================================================== */

@media (
  min-width: 901px
) {

  .vt-team-hero-person-left {
    transform:
      translateY(8px);
  }


  .vt-team-hero-person-right {
    transform:
      translateY(8px);
  }


  .vt-team-hero-person-center {
    transform:
      translateX(-50%)
      translateY(-4px);
  }

}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 900px
) {

  .vt-team-hero-layout {
    padding:
      70px 0 40px;
  }


  .vt-team-heading,
  .vt-sales-heading {
    padding-bottom: 23px;
  }


  .vt-featured-leader:hover,
  .vt-deputy-card:hover,
  .vt-sales-card:hover {
    transform: none;
  }

}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 700px
) {

  .vt-team-leadership {
    padding:
      78px 0 72px;
  }


  .vt-team-hero-values > div {
    min-height: 34px;
  }


  .vt-team-heading::after,
  .vt-sales-heading::after {
    width: 65px;
  }


  .vt-featured-leader {
    border-radius: 22px;
  }


  .vt-featured-content {
    background:
      linear-gradient(
        180deg,
        #ffffff,
        #fbfdff
      );
  }


  .vt-deputy-card,
  .vt-sales-card {
    border-radius: 20px;
  }


  .vt-team-cta {
    padding-bottom: 75px;
  }

}


/* =====================================================
   SMALL MOBILE
===================================================== */

@media (
  max-width: 500px
) {

  .vt-team-hero-layout {
    padding:
      55px 0 24px;
  }


  .vt-team-eyebrow {
    font-size: 9px;
  }


  .vt-team-hero-button {
    width: 100%;

    justify-content: center;
  }


  .vt-team-cta-button {
    width: 100%;

    justify-content: center;
  }


  .vt-featured-role,
  .vt-deputy-role,
  .vt-sales-badge {
    font-size: 8px;
  }

}



/* =====================================================
   LEADERSHIP → SALES HORIZONTAL DIVIDER
===================================================== */

.vt-team-sales-divider-section {
  position: relative;

  z-index: 4;

  padding:
    12px 0 0;

  background:
    linear-gradient(
      180deg,
      #ffffff 0%,
      #fbfdff 100%
    );
}


.vt-team-sales-divider {
  display: grid;

  grid-template-columns:
    minmax(40px, 1fr)
    auto
    minmax(40px, 1fr);

  align-items: center;

  gap: 22px;
}


/* =====================================================
   HORIZONTAL LINES
===================================================== */

.vt-team-divider-line {
  position: relative;

  height: 1px;
}


.vt-team-divider-line span {
  position: absolute;

  inset: 0;

  border-radius: 999px;
}


.vt-team-divider-line.left span {
  background:
    linear-gradient(
      90deg,
      transparent 0%,
      rgba(
        23,
        91,
        234,
        .16
      ) 30%,
      rgba(
        23,
        91,
        234,
        .68
      ) 100%
    );
}


.vt-team-divider-line.right span {
  background:
    linear-gradient(
      90deg,
      rgba(
        216,
        183,
        106,
        .72
      ) 0%,
      rgba(
        23,
        91,
        234,
        .16
      ) 70%,
      transparent 100%
    );
}


/* =====================================================
   SMALL DOTS NEXT TO CENTER
===================================================== */

.vt-team-divider-line.left::after,
.vt-team-divider-line.right::before {
  content: "";

  position: absolute;

  top: 50%;

  width: 7px;
  height: 7px;

  transform:
    translateY(-50%);

  border-radius: 50%;

  background: #ffffff;

  border:
    2px solid
    #175bea;

  box-shadow:
    0 0 0 5px
    rgba(
      23,
      91,
      234,
      .07
    );
}


.vt-team-divider-line.left::after {
  right: -2px;
}


.vt-team-divider-line.right::before {
  left: -2px;

  border-color:
    #d8b76a;

  box-shadow:
    0 0 0 5px
    rgba(
      216,
      183,
      106,
      .09
    );
}


/* =====================================================
   CENTER BADGE
===================================================== */

.vt-team-divider-center {
  position: relative;

  min-width: 255px;

  display: flex;

  align-items: center;

  justify-content: center;

  gap: 12px;

  padding:
    10px 18px 10px 11px;

  border:
    1px solid
    rgba(
      23,
      91,
      234,
      .13
    );

  border-radius: 999px;

  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #f8fbff 58%,
      #fffaf0 100%
    );

  box-shadow:
    0 14px 38px
    rgba(
      15,
      23,
      42,
      .08
    ),
    inset
    0 1px 0
    rgba(
      255,
      255,
      255,
      .95
    );
}


/* subtle outer glow */

.vt-team-divider-center::before {
  content: "";

  position: absolute;

  z-index: -1;

  inset: -6px;

  border-radius: 999px;

  background:
    linear-gradient(
      90deg,
      rgba(
        23,
        91,
        234,
        .07
      ),
      rgba(
        216,
        183,
        106,
        .08
      )
    );

  filter:
    blur(8px);
}


/* =====================================================
   CENTER ICON
===================================================== */

.vt-team-divider-icon {
  width: 39px;
  height: 39px;

  flex-shrink: 0;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius: 50%;

  background:
    linear-gradient(
      145deg,
      #07152f 0%,
      #123d82 100%
    );

  color: #f0d99b;

  box-shadow:
    0 8px 20px
    rgba(
      7,
      21,
      47,
      .20
    );
}


/* =====================================================
   DIVIDER TEXT
===================================================== */

.vt-team-divider-text {
  display: flex;

  flex-direction: column;

  gap: 1px;
}


.vt-team-divider-text span {
  color:
    #9b7933;

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .17em;
}


.vt-team-divider-text strong {
  color:
    #07152f;

  font-size: 11px;

  font-weight: 850;

  letter-spacing: .08em;

  white-space: nowrap;
}


/* =====================================================
   MAKE SALES START CLOSER TO DIVIDER
===================================================== */

.vt-team-sales-divider-section
+
.vt-sales-section {
  padding-top: 64px;
}


/* =====================================================
   HOVER
===================================================== */

.vt-team-divider-center {
  transition:
    transform .25s ease,
    box-shadow .25s ease,
    border-color .25s ease;
}


.vt-team-divider-center:hover {
  transform:
    translateY(-2px);

  border-color:
    rgba(
      216,
      183,
      106,
      .28
    );

  box-shadow:
    0 18px 46px
    rgba(
      15,
      23,
      42,
      .11
    );
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 700px
) {

  .vt-team-sales-divider {
    gap: 12px;
  }


  .vt-team-divider-center {
    min-width: 215px;

    padding:
      8px 13px 8px 9px;
  }


  .vt-team-divider-icon {
    width: 35px;
    height: 35px;
  }


  .vt-team-divider-text strong {
    font-size: 9px;
  }


  .vt-team-divider-text span {
    font-size: 7px;
  }


  .vt-team-sales-divider-section
  +
  .vt-sales-section {
    padding-top: 52px;
  }

}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 500px
) {

  .vt-team-sales-divider-section {
    padding-top: 4px;
  }


  .vt-team-sales-divider {
    grid-template-columns:
      1fr
      auto
      1fr;

    gap: 8px;
  }


  .vt-team-divider-center {
    min-width: auto;

    padding:
      7px 10px;
  }


  .vt-team-divider-icon {
    width: 32px;
    height: 32px;
  }


  .vt-team-divider-text span {
    display: none;
  }


  .vt-team-divider-text strong {
    font-size: 8px;

    letter-spacing: .05em;
  }


  .vt-team-divider-line.left::after,
  .vt-team-divider-line.right::before {
    width: 5px;
    height: 5px;
  }

}


`;

