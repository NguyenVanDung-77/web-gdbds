import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  useAuth,
} from "../../context/AuthContext";


export default function AgentDashboardPage() {

  const {
    user,
  } =
    useAuth();


  const displayName =
    user?.fullName
    ||
    user?.name
    ||
    "Agent";


  const firstLetter =
    displayName
      .trim()
      .charAt(0)
      .toUpperCase()
    ||
    "A";


  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <div className="agent-home-page">

        {/* =================================================
            HERO
        ================================================= */}

        <section className="agent-home-hero">

          <div className="agent-home-hero-decoration one" />

          <div className="agent-home-hero-decoration two" />


          <div className="agent-home-hero-content">

            <div className="agent-home-eyebrow">

              <Sparkles
                size={14}
              />

              AGENT CENTER

            </div>


            <h1>

              Xin chào,
              {" "}

              <span>
                {displayName}
              </span>

            </h1>


            <p>

              Không gian làm việc dành riêng cho Agent GDBDS.
              Quản lý bất động sản, khách hàng tư vấn và
              thông tin tài khoản của bạn tại một nơi.

            </p>


            <div className="agent-home-hero-badges">

              <div className="agent-home-hero-badge">

                <BadgeCheck
                  size={16}
                />

                Tài khoản Agent

              </div>


              <div className="agent-home-hero-badge">

                <ShieldCheck
                  size={16}
                />

                Khu vực nghiệp vụ

              </div>

            </div>

          </div>


          {/* =============================================
              AGENT MINI PROFILE
          ============================================= */}

          <div className="agent-home-profile-card">

            <div className="agent-home-avatar">

              {firstLetter}

            </div>


            <div className="agent-home-profile-info">

              <span>
                Tài khoản đang hoạt động
              </span>


              <strong>
                {displayName}
              </strong>


              <div>

                <BadgeCheck
                  size={14}
                />

                Agent GDBDS

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            QUICK ACCESS HEADING
        ================================================= */}

        <section className="agent-home-section-heading">

          <div>

            <span>
              TRUY CẬP NHANH
            </span>


            <h2>
              Công cụ làm việc
            </h2>


            <p>
              Chọn khu vực bạn muốn quản lý hoặc xử lý.
            </p>

          </div>

        </section>


        {/* =================================================
            ACTION CARDS
        ================================================= */}

        <section className="agent-home-actions">

          <AgentAction
            icon={
              <Building2 />
            }
            index="01"
            variant="blue"
            title="Bất động sản"
            description="Quản lý danh sách bất động sản thuộc phạm vi Agent."
            helper="Quản lý BĐS"
            to="/agent/properties"
          />


          <AgentAction
            icon={
              <MessageSquare />
            }
            index="02"
            variant="orange"
            title="Khách hàng tư vấn"
            description="Theo dõi và xử lý các yêu cầu tư vấn từ khách hàng."
            helper="Xử lý yêu cầu"
            to="/agent/inquiries"
          />


          <AgentAction
            icon={
              <UserRoundCheck />
            }
            index="03"
            variant="purple"
            title="Hồ sơ Agent"
            description="Quản lý thông tin tài khoản và thông tin liên hệ của bạn."
            helper="Thông tin cá nhân"
            to="/agent/profile"
          />

        </section>


        {/* =================================================
            BOTTOM INFO
        ================================================= */}

        <section className="agent-home-bottom-note">

          <div className="agent-home-bottom-icon">

            <ShieldCheck
              size={21}
            />

          </div>


          <div>

            <strong>
              Khu vực dành riêng cho Agent
            </strong>


            <p>
              Các nghiệp vụ trong khu vực này được thực hiện
              theo quyền của tài khoản Agent đang đăng nhập.
            </p>

          </div>

        </section>

      </div>

    </>
  );
}


/* =====================================================
   ACTION CARD
===================================================== */

function AgentAction({

  icon,

  index,

  variant,

  title,

  description,

  helper,

  to,

}) {

  return (

    <Link
      to={to}
      className={
        `agent-home-action-card ${variant}`
      }
    >

      <div className="agent-home-action-top">

        <div className="agent-home-action-icon">

          {icon}

        </div>


        <span className="agent-home-action-index">

          {index}

        </span>

      </div>


      <div className="agent-home-action-content">

        <span className="agent-home-action-helper">

          {helper}

        </span>


        <h3>
          {title}
        </h3>


        <p>
          {description}
        </p>

      </div>


      <div className="agent-home-action-footer">

        <span>
          Mở chức năng
        </span>


        <div className="agent-home-action-arrow">

          <ArrowRight
            size={17}
          />

        </div>

      </div>

    </Link>
  );
}


/* =====================================================
   PAGE CSS
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.agent-home-page {
  --agent-blue: #2563eb;
  --agent-blue-dark: #1d4ed8;

  --agent-navy: #0f172a;
  --agent-text: #334155;
  --agent-muted: #64748b;
  --agent-light: #94a3b8;

  --agent-border: #e2e8f0;

  display: flex;

  flex-direction: column;

  gap: 27px;

  width: 100%;
}


/* =====================================================
   HERO
===================================================== */

.agent-home-hero {
  position: relative;

  isolation: isolate;

  overflow: hidden;

  display: grid;

  grid-template-columns:
    minmax(0, 1fr)
    310px;

  align-items: center;

  gap: 40px;

  min-height: 300px;

  padding:
    42px 44px;

  border:
    1px solid
    rgba(
      37,
      99,
      235,
      .16
    );

  border-radius:
    24px;

  background:
    linear-gradient(
      130deg,
      #07152f 0%,
      #102d61 56%,
      #1d4ed8 100%
    );

  box-shadow:
    0 20px 55px
    rgba(
      15,
      23,
      42,
      .14
    );
}


/* =====================================================
   HERO DECORATION
===================================================== */

.agent-home-hero-decoration {
  position: absolute;

  z-index: -1;

  border-radius: 50%;

  pointer-events: none;
}


.agent-home-hero-decoration.one {
  width: 350px;

  height: 350px;

  top: -225px;

  right: 15%;

  background:
    rgba(
      96,
      165,
      250,
      .18
    );
}


.agent-home-hero-decoration.two {
  width: 230px;

  height: 230px;

  right: -85px;

  bottom: -125px;

  background:
    rgba(
      255,
      255,
      255,
      .08
    );
}


/* =====================================================
   HERO CONTENT
===================================================== */

.agent-home-hero-content {
  position: relative;

  z-index: 2;
}


.agent-home-eyebrow {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  margin-bottom: 16px;

  padding:
    7px 11px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .16
    );

  border-radius:
    999px;

  background:
    rgba(
      255,
      255,
      255,
      .08
    );

  color:
    #bfdbfe;

  font-size:
    10px;

  font-weight:
    850;

  letter-spacing:
    .13em;
}


.agent-home-hero h1 {
  max-width:
    700px;

  margin:
    0 0 14px;

  color:
    #ffffff;

  font-size:
    clamp(
      34px,
      4vw,
      48px
    );

  font-weight:
    850;

  line-height:
    1.08;

  letter-spacing:
    -.042em;
}


.agent-home-hero h1 span {
  color:
    #93c5fd;
}


.agent-home-hero-content > p {
  max-width:
    650px;

  margin:
    0;

  color:
    rgba(
      255,
      255,
      255,
      .69
    );

  font-size:
    13px;

  line-height:
    1.8;
}


/* =====================================================
   HERO BADGES
===================================================== */

.agent-home-hero-badges {
  display: flex;

  flex-wrap: wrap;

  gap: 9px;

  margin-top: 23px;
}


.agent-home-hero-badge {
  display: inline-flex;

  align-items: center;

  gap: 7px;

  min-height: 34px;

  padding:
    0 11px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .13
    );

  border-radius:
    9px;

  background:
    rgba(
      255,
      255,
      255,
      .07
    );

  color:
    rgba(
      255,
      255,
      255,
      .83
    );

  font-size:
    10px;

  font-weight:
    700;

  backdrop-filter:
    blur(8px);
}


/* =====================================================
   PROFILE CARD
===================================================== */

.agent-home-profile-card {
  position: relative;

  z-index: 3;

  min-width: 0;

  padding:
    24px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .17
    );

  border-radius:
    20px;

  background:
    rgba(
      255,
      255,
      255,
      .1
    );

  box-shadow:
    0 14px 40px
    rgba(
      0,
      0,
      0,
      .13
    );

  backdrop-filter:
    blur(14px);
}


.agent-home-avatar {
  width: 64px;

  height: 64px;

  display: flex;

  align-items: center;

  justify-content: center;

  margin-bottom:
    18px;

  border:
    2px solid
    rgba(
      255,
      255,
      255,
      .25
    );

  border-radius:
    18px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #dbeafe
    );

  color:
    #1d4ed8;

  font-size:
    25px;

  font-weight:
    900;

  box-shadow:
    0 10px 27px
    rgba(
      0,
      0,
      0,
      .12
    );
}


.agent-home-profile-info > span {
  display: block;

  margin-bottom:
    5px;

  color:
    rgba(
      255,
      255,
      255,
      .54
    );

  font-size:
    9px;

  font-weight:
    700;

  text-transform:
    uppercase;

  letter-spacing:
    .08em;
}


.agent-home-profile-info > strong {
  display: block;

  overflow: hidden;

  color:
    #ffffff;

  font-size:
    17px;

  text-overflow:
    ellipsis;

  white-space:
    nowrap;
}


.agent-home-profile-info > div {
  display: inline-flex;

  align-items: center;

  gap: 5px;

  margin-top:
    8px;

  color:
    #bfdbfe;

  font-size:
    10px;

  font-weight:
    750;
}


/* =====================================================
   SECTION HEADING
===================================================== */

.agent-home-section-heading {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 20px;
}


.agent-home-section-heading > div > span {
  display: block;

  margin-bottom:
    5px;

  color:
    var(--agent-blue);

  font-size:
    9px;

  font-weight:
    850;

  letter-spacing:
    .14em;
}


.agent-home-section-heading h2 {
  margin:
    0;

  color:
    var(--agent-navy);

  font-size:
    26px;

  letter-spacing:
    -.025em;
}


.agent-home-section-heading p {
  margin:
    6px 0 0;

  color:
    var(--agent-muted);

  font-size:
    11px;
}


/* =====================================================
   ACTION GRID
===================================================== */

.agent-home-actions {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap:
    17px;
}


/* =====================================================
   ACTION CARD
===================================================== */

.agent-home-action-card {
  position: relative;

  overflow: hidden;

  min-height:
    245px;

  display: flex;

  flex-direction: column;

  padding:
    24px;

  border:
    1px solid
    var(--agent-border);

  border-radius:
    19px;

  background:
    #ffffff;

  color:
    inherit;

  text-decoration:
    none;

  box-shadow:
    0 8px 26px
    rgba(
      15,
      23,
      42,
      .05
    );

  transition:
    transform .22s ease,
    border-color .22s ease,
    box-shadow .22s ease;
}


.agent-home-action-card::before {
  content:
    "";

  position: absolute;

  width:
    130px;

  height:
    130px;

  top:
    -85px;

  right:
    -55px;

  border-radius:
    50%;

  opacity:
    .48;

  transition:
    transform .25s ease;
}


.agent-home-action-card:hover {
  transform:
    translateY(-5px);

  box-shadow:
    0 18px 42px
    rgba(
      15,
      23,
      42,
      .1
    );
}


.agent-home-action-card:hover::before {
  transform:
    scale(1.2);
}


/* =====================================================
   CARD VARIANTS
===================================================== */

.agent-home-action-card.blue::before {
  background:
    #dbeafe;
}


.agent-home-action-card.orange::before {
  background:
    #ffedd5;
}


.agent-home-action-card.purple::before {
  background:
    #ede9fe;
}


.agent-home-action-card.blue:hover {
  border-color:
    #bfdbfe;
}


.agent-home-action-card.orange:hover {
  border-color:
    #fed7aa;
}


.agent-home-action-card.purple:hover {
  border-color:
    #ddd6fe;
}


/* =====================================================
   ACTION TOP
===================================================== */

.agent-home-action-top {
  display: flex;

  align-items: flex-start;

  justify-content: space-between;

  gap: 16px;
}


.agent-home-action-icon {
  width: 50px;

  height: 50px;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius:
    14px;
}


.agent-home-action-icon svg {
  width:
    22px;

  height:
    22px;
}


.agent-home-action-card.blue
.agent-home-action-icon {
  background:
    #eff6ff;

  color:
    #2563eb;
}


.agent-home-action-card.orange
.agent-home-action-icon {
  background:
    #fff7ed;

  color:
    #ea580c;
}


.agent-home-action-card.purple
.agent-home-action-icon {
  background:
    #f5f3ff;

  color:
    #7c3aed;
}


.agent-home-action-index {
  position: relative;

  z-index: 2;

  color:
    #e2e8f0;

  font-size:
    30px;

  font-weight:
    900;

  line-height:
    1;
}


/* =====================================================
   ACTION CONTENT
===================================================== */

.agent-home-action-content {
  margin-top:
    26px;
}


.agent-home-action-helper {
  display: block;

  margin-bottom:
    5px;

  color:
    var(--agent-light);

  font-size:
    9px;

  font-weight:
    750;

  text-transform:
    uppercase;

  letter-spacing:
    .07em;
}


.agent-home-action-content h3 {
  margin:
    0 0 8px;

  color:
    var(--agent-navy);

  font-size:
    19px;

  line-height:
    1.35;

  letter-spacing:
    -.018em;
}


.agent-home-action-content p {
  margin:
    0;

  color:
    var(--agent-muted);

  font-size:
    11.5px;

  line-height:
    1.7;
}


/* =====================================================
   ACTION FOOTER
===================================================== */

.agent-home-action-footer {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin-top:
    auto;

  padding-top:
    22px;
}


.agent-home-action-footer > span {
  color:
    #475569;

  font-size:
    10.5px;

  font-weight:
    750;
}


.agent-home-action-arrow {
  width:
    34px;

  height:
    34px;

  display: flex;

  align-items: center;

  justify-content: center;

  border-radius:
    10px;

  transition:
    transform .2s ease,
    color .2s ease,
    background .2s ease;
}


.agent-home-action-card.blue
.agent-home-action-arrow {
  background:
    #eff6ff;

  color:
    #2563eb;
}


.agent-home-action-card.orange
.agent-home-action-arrow {
  background:
    #fff7ed;

  color:
    #ea580c;
}


.agent-home-action-card.purple
.agent-home-action-arrow {
  background:
    #f5f3ff;

  color:
    #7c3aed;
}


.agent-home-action-card:hover
.agent-home-action-arrow {
  transform:
    translateX(3px);
}


/* =====================================================
   BOTTOM NOTE
===================================================== */

.agent-home-bottom-note {
  display: flex;

  align-items: center;

  gap: 13px;

  padding:
    17px 19px;

  border:
    1px solid
    #dce7f5;

  border-radius:
    14px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f8fbff
    );
}


.agent-home-bottom-icon {
  width:
    42px;

  height:
    42px;

  display: flex;

  align-items: center;

  justify-content: center;

  flex-shrink: 0;

  border-radius:
    11px;

  background:
    #eff6ff;

  color:
    #2563eb;
}


.agent-home-bottom-note strong {
  display: block;

  margin-bottom:
    3px;

  color:
    var(--agent-navy);

  font-size:
    12px;
}


.agent-home-bottom-note p {
  margin:
    0;

  color:
    var(--agent-muted);

  font-size:
    10.5px;

  line-height:
    1.55;
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 1050px
) {

  .agent-home-hero {
    grid-template-columns:
      minmax(
        0,
        1fr
      )
      260px;

    padding:
      36px;
  }


  .agent-home-actions {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .agent-home-action-card:last-child {
    grid-column:
      1 / -1;
  }
}


/* =====================================================
   MOBILE TABLET
===================================================== */

@media (
  max-width: 760px
) {

  .agent-home-page {
    gap:
      21px;
  }


  .agent-home-hero {
    grid-template-columns:
      1fr;

    gap:
      28px;

    padding:
      30px 25px;

    border-radius:
      19px;
  }


  .agent-home-profile-card {
    max-width:
      100%;
  }


  .agent-home-actions {
    grid-template-columns:
      1fr;
  }


  .agent-home-action-card:last-child {
    grid-column:
      auto;
  }


  .agent-home-action-card {
    min-height:
      220px;
  }
}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 520px
) {

  .agent-home-hero {
    padding:
      26px 20px;
  }


  .agent-home-hero h1 {
    font-size:
      31px;
  }


  .agent-home-hero-content > p {
    font-size:
      11.5px;
  }


  .agent-home-hero-badges {
    flex-direction:
      column;

    align-items:
      flex-start;
  }


  .agent-home-section-heading h2 {
    font-size:
      23px;
  }


  .agent-home-action-card {
    min-height:
      210px;

    padding:
      20px;

    border-radius:
      16px;
  }


  .agent-home-bottom-note {
    align-items:
      flex-start;
  }
}

`;