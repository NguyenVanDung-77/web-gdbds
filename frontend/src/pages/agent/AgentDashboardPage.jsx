import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ClipboardList,
  FolderKanban,
  MessageSquare,
  ShieldCheck,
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


      <div className="agent-dashboard-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="agent-dashboard-header">

          <div className="agent-dashboard-header-main">

            <div className="agent-dashboard-title-row">

              <div className="agent-dashboard-title-icon">

                <ShieldCheck
                  size={22}
                />

              </div>


              <div>

                <span className="agent-dashboard-eyebrow">
                  TRUNG TÂM QUẢN TRỊ AGENT
                </span>

                <h1>
                  Tổng quan quản lý
                </h1>

              </div>

            </div>


            <p className="agent-dashboard-description">

              Quản lý các nghiệp vụ bất động sản thuộc quyền
              Agent trên hệ thống VẠN TÍNH LAND.

            </p>

          </div>


          <div className="agent-dashboard-account">

            <div className="agent-dashboard-avatar">

              {firstLetter}

            </div>


            <div className="agent-dashboard-account-info">

              <span>
                Đang đăng nhập
              </span>

              <strong>
                {displayName}
              </strong>

              <small>

                <BadgeCheck
                  size={13}
                />

                Tài khoản Agent

              </small>

            </div>

          </div>

        </section>


        {/* =================================================
            WELCOME
        ================================================= */}

        <section className="agent-dashboard-welcome">

          <div className="agent-dashboard-welcome-content">

            <span className="agent-dashboard-welcome-label">
              VẠN TÍNH LAND AGENT
            </span>


            <h2>

              Xin chào,{" "}

              <span>
                {displayName}
              </span>

            </h2>


            <p>

              Chọn một khu vực quản lý bên dưới để bắt đầu
              thực hiện công việc của bạn.

            </p>

          </div>


          <div className="agent-dashboard-welcome-mark">

            <span>
              AGENT
            </span>

          </div>

        </section>


        {/* =================================================
            SECTION HEADING
        ================================================= */}

        <section className="agent-dashboard-section-heading">

          <div>

            <span>
              NGHIỆP VỤ QUẢN LÝ
            </span>

            <h2>
              Khu vực làm việc
            </h2>

            <p>
              Các chức năng được phân quyền cho tài khoản Agent.
            </p>

          </div>

        </section>


        {/* =================================================
            ACTIONS
        ================================================= */}

        <section className="agent-dashboard-actions">

          <AgentAction
            icon={
              <Building2 />
            }
            number="01"
            title="Bất động sản"
            description="Quản lý danh sách bất động sản, thông tin bán hoặc cho thuê và hình ảnh."
            to="/agent/properties"
          />


          <AgentAction
            icon={
              <FolderKanban />
            }
            number="02"
            title="Dự án"
            description="Quản lý thông tin dự án, trạng thái mở bán, quy mô, giá và hình ảnh dự án."
            to="/agent/projects"
          />


          <AgentAction
            icon={
              <ClipboardList />
            }
            number="03"
            title="Ký gửi"
            description="Tiếp nhận và xử lý các bất động sản được người dùng gửi ký gửi."
            to="/agent/consignments"
          />


          <AgentAction
            icon={
              <MessageSquare />
            }
            number="04"
            title="Yêu cầu tư vấn"
            description="Theo dõi và xử lý các yêu cầu tư vấn bất động sản được gửi từ người dùng."
            to="/agent/inquiries"
          />

        </section>


        {/* =================================================
            BOTTOM NOTE
        ================================================= */}

        <section className="agent-dashboard-note">

          <div className="agent-dashboard-note-icon">

            <ShieldCheck
              size={20}
            />

          </div>


          <div>

            <strong>
              Khu vực quản trị dành riêng cho Agent
            </strong>

            <p>

              Chỉ các chức năng thuộc quyền của Agent mới được
              hiển thị và thao tác trong khu vực này.

            </p>

          </div>


          <span className="agent-dashboard-note-status">

            <span />

            Đang hoạt động

          </span>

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

  number,

  title,

  description,

  to,

}) {

  return (

    <Link
      to={to}
      className="agent-dashboard-action-card"
    >

      <div className="agent-dashboard-action-top">

        <div className="agent-dashboard-action-icon">

          {icon}

        </div>


        <span className="agent-dashboard-action-number">

          {number}

        </span>

      </div>


      <div className="agent-dashboard-action-content">

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

      </div>


      <div className="agent-dashboard-action-footer">

        <span>
          Truy cập quản lý
        </span>


        <div className="agent-dashboard-action-arrow">

          <ArrowRight
            size={16}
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

.agent-dashboard-page {

  --agent-red:
    #d71920;

  --agent-red-dark:
    #b10e15;

  --agent-red-deep:
    #941017;

  --agent-red-soft:
    #fff1f2;

  --agent-red-softer:
    #fff8f8;

  --agent-dark:
    #252525;

  --agent-text:
    #515151;

  --agent-muted:
    #8a8a8a;

  --agent-border:
    #e8e8e8;


  width:
    100%;


  display:
    flex;


  flex-direction:
    column;


  gap:
    22px;
}


/* =====================================================
   HEADER
===================================================== */

.agent-dashboard-header {

  position:
    relative;


  overflow:
    hidden;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    30px;


  padding:
    24px 27px;


  border:
    1px solid
    var(--agent-border);


  border-radius:
    16px;


  background:
    #ffffff;


  box-shadow:
    0 7px 24px
    rgba(
      30,
      30,
      30,
      .045
    );
}


.agent-dashboard-header::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    0;


  bottom:
    0;


  width:
    4px;


  background:
    var(--agent-red);
}


.agent-dashboard-header-main {

  min-width:
    0;
}


.agent-dashboard-title-row {

  display:
    flex;


  align-items:
    center;


  gap:
    13px;
}


.agent-dashboard-title-icon {

  width:
    47px;


  height:
    47px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border-radius:
    12px;


  background:
    var(--agent-red);


  color:
    #ffffff;


  box-shadow:
    0 7px 18px
    rgba(
      215,
      25,
      32,
      .18
    );
}


.agent-dashboard-eyebrow {

  display:
    block;


  margin-bottom:
    4px;


  color:
    var(--agent-red);


  font-size:
    8px;


  font-weight:
    900;


  letter-spacing:
    .14em;
}


.agent-dashboard-title-row h1 {

  margin:
    0;


  color:
    var(--agent-dark);


  font-size:
    24px;


  font-weight:
    900;


  letter-spacing:
    -.025em;
}


.agent-dashboard-description {

  margin:
    11px 0 0 60px;


  color:
    var(--agent-muted);


  font-size:
    10px;


  line-height:
    1.65;
}


/* =====================================================
   ACCOUNT
===================================================== */

.agent-dashboard-account {

  min-width:
    245px;


  display:
    flex;


  align-items:
    center;


  gap:
    11px;


  padding:
    10px 12px;


  border:
    1px solid
    #ededed;


  border-radius:
    12px;


  background:
    #fafafa;
}


.agent-dashboard-avatar {

  width:
    43px;


  height:
    43px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border-radius:
    11px;


  background:
    var(--agent-red-soft);


  color:
    var(--agent-red);


  font-size:
    17px;


  font-weight:
    950;
}


.agent-dashboard-account-info {

  min-width:
    0;
}


.agent-dashboard-account-info > span {

  display:
    block;


  color:
    #9a9a9a;


  font-size:
    7px;


  font-weight:
    700;
}


.agent-dashboard-account-info > strong {

  display:
    block;


  overflow:
    hidden;


  margin-top:
    2px;


  color:
    #353535;


  font-size:
    11px;


  font-weight:
    850;


  text-overflow:
    ellipsis;


  white-space:
    nowrap;
}


.agent-dashboard-account-info > small {

  display:
    flex;


  align-items:
    center;


  gap:
    4px;


  margin-top:
    4px;


  color:
    var(--agent-red);


  font-size:
    7.5px;


  font-weight:
    750;
}


/* =====================================================
   WELCOME
===================================================== */

.agent-dashboard-welcome {

  position:
    relative;


  isolation:
    isolate;


  overflow:
    hidden;


  min-height:
    180px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    30px;


  padding:
    30px 32px;


  border:
    1px solid
    #ebd7d9;


  border-radius:
    18px;


  background:
    linear-gradient(
      125deg,
      #ffffff 0%,
      #ffffff 62%,
      #fff5f5 100%
    );


  box-shadow:
    0 8px 26px
    rgba(
      75,
      28,
      30,
      .045
    );
}


.agent-dashboard-welcome::before {

  content:
    "";


  position:
    absolute;


  z-index:
    -1;


  width:
    290px;


  height:
    290px;


  right:
    -100px;


  top:
    -140px;


  border-radius:
    50%;


  border:
    45px solid
    rgba(
      215,
      25,
      32,
      .035
    );
}


.agent-dashboard-welcome-content {

  min-width:
    0;
}


.agent-dashboard-welcome-label {

  display:
    block;


  margin-bottom:
    8px;


  color:
    var(--agent-red);


  font-size:
    8px;


  font-weight:
    900;


  letter-spacing:
    .14em;
}


.agent-dashboard-welcome h2 {

  margin:
    0;


  color:
    var(--agent-dark);


  font-size:
    clamp(
      26px,
      3vw,
      36px
    );


  font-weight:
    900;


  letter-spacing:
    -.035em;
}


.agent-dashboard-welcome h2 span {

  color:
    var(--agent-red);
}


.agent-dashboard-welcome p {

  max-width:
    580px;


  margin:
    9px 0 0;


  color:
    #777777;


  font-size:
    10.5px;


  line-height:
    1.7;
}


.agent-dashboard-welcome-mark {

  flex-shrink:
    0;


  padding-right:
    8px;
}


.agent-dashboard-welcome-mark span {

  color:
    rgba(
      215,
      25,
      32,
      .075
    );


  font-size:
    clamp(
      54px,
      7vw,
      86px
    );


  font-weight:
    950;


  letter-spacing:
    -.07em;


  user-select:
    none;
}


/* =====================================================
   SECTION TITLE
===================================================== */

.agent-dashboard-section-heading {

  display:
    flex;


  align-items:
    flex-end;


  justify-content:
    space-between;


  padding:
    4px 2px 0;
}


.agent-dashboard-section-heading > div > span {

  display:
    block;


  margin-bottom:
    5px;


  color:
    var(--agent-red);


  font-size:
    8px;


  font-weight:
    900;


  letter-spacing:
    .13em;
}


.agent-dashboard-section-heading h2 {

  margin:
    0;


  color:
    var(--agent-dark);


  font-size:
    23px;


  font-weight:
    900;


  letter-spacing:
    -.025em;
}


.agent-dashboard-section-heading p {

  margin:
    5px 0 0;


  color:
    var(--agent-muted);


  font-size:
    9.5px;
}


/* =====================================================
   ACTION GRID
===================================================== */

.agent-dashboard-actions {

  display:
    grid;


  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );


  gap:
    14px;
}


/* =====================================================
   ACTION CARD
===================================================== */

.agent-dashboard-action-card {

  position:
    relative;


  overflow:
    hidden;


  min-height:
    220px;


  display:
    flex;


  flex-direction:
    column;


  padding:
    20px;


  border:
    1px solid
    var(--agent-border);


  border-radius:
    15px;


  background:
    #ffffff;


  color:
    inherit;


  text-decoration:
    none;


  box-shadow:
    0 5px 18px
    rgba(
      35,
      35,
      35,
      .035
    );


  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.agent-dashboard-action-card::after {

  content:
    "";


  position:
    absolute;


  left:
    0;


  right:
    0;


  bottom:
    0;


  height:
    3px;


  background:
    var(--agent-red);


  transform:
    scaleX(0);


  transform-origin:
    left;


  transition:
    transform .22s ease;
}


.agent-dashboard-action-card:hover {

  transform:
    translateY(-4px);


  border-color:
    #e7c3c6;


  box-shadow:
    0 14px 34px
    rgba(
      83,
      25,
      29,
      .09
    );
}


.agent-dashboard-action-card:hover::after {

  transform:
    scaleX(1);
}


/* =====================================================
   ACTION TOP
===================================================== */

.agent-dashboard-action-top {

  display:
    flex;


  align-items:
    flex-start;


  justify-content:
    space-between;


  gap:
    15px;
}


.agent-dashboard-action-icon {

  width:
    46px;


  height:
    46px;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    #efd0d2;


  border-radius:
    12px;


  background:
    var(--agent-red-soft);


  color:
    var(--agent-red);


  transition:
    background .2s ease,
    color .2s ease,
    transform .2s ease;
}


.agent-dashboard-action-icon svg {

  width:
    20px;


  height:
    20px;
}


.agent-dashboard-action-card:hover
.agent-dashboard-action-icon {

  transform:
    translateY(-2px);


  background:
    var(--agent-red);


  color:
    #ffffff;
}


.agent-dashboard-action-number {

  color:
    #eeeeee;


  font-size:
    25px;


  font-weight:
    950;


  line-height:
    1;
}


/* =====================================================
   ACTION CONTENT
===================================================== */

.agent-dashboard-action-content {

  margin-top:
    23px;
}


.agent-dashboard-action-content h3 {

  margin:
    0;


  color:
    var(--agent-dark);


  font-size:
    16px;


  font-weight:
    900;


  letter-spacing:
    -.018em;


  transition:
    color .2s ease;
}


.agent-dashboard-action-card:hover
.agent-dashboard-action-content h3 {

  color:
    var(--agent-red);
}


.agent-dashboard-action-content p {

  margin:
    8px 0 0;


  color:
    #7f7f7f;


  font-size:
    9.5px;


  line-height:
    1.7;
}


/* =====================================================
   ACTION FOOTER
===================================================== */

.agent-dashboard-action-footer {

  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    10px;


  margin-top:
    auto;


  padding-top:
    18px;
}


.agent-dashboard-action-footer > span {

  color:
    #5d5d5d;


  font-size:
    8.5px;


  font-weight:
    750;
}


.agent-dashboard-action-arrow {

  width:
    31px;


  height:
    31px;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    #efd0d2;


  border-radius:
    8px;


  background:
    #ffffff;


  color:
    var(--agent-red);


  transition:
    transform .2s ease,
    background .2s ease,
    color .2s ease;
}


.agent-dashboard-action-card:hover
.agent-dashboard-action-arrow {

  transform:
    translateX(2px);


  background:
    var(--agent-red);


  color:
    #ffffff;
}


/* =====================================================
   NOTE
===================================================== */

.agent-dashboard-note {

  display:
    flex;


  align-items:
    center;


  gap:
    12px;


  padding:
    14px 16px;


  border:
    1px solid
    #ead9da;


  border-radius:
    13px;


  background:
    #ffffff;
}


.agent-dashboard-note-icon {

  width:
    39px;


  height:
    39px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border-radius:
    10px;


  background:
    var(--agent-red-soft);


  color:
    var(--agent-red);
}


.agent-dashboard-note > div:nth-child(2) {

  min-width:
    0;


  flex:
    1;
}


.agent-dashboard-note strong {

  display:
    block;


  color:
    #3d3d3d;


  font-size:
    10.5px;
}


.agent-dashboard-note p {

  margin:
    3px 0 0;


  color:
    #8c8c8c;


  font-size:
    8.5px;


  line-height:
    1.55;
}


.agent-dashboard-note-status {

  flex-shrink:
    0;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    6px;


  padding:
    7px 10px;


  border:
    1px solid
    #eeeeee;


  border-radius:
    999px;


  background:
    #fafafa;


  color:
    #6d6d6d;


  font-size:
    8px;


  font-weight:
    750;
}


.agent-dashboard-note-status > span {

  width:
    7px;


  height:
    7px;


  border-radius:
    50%;


  background:
    #1f9d67;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1150px
) {

  .agent-dashboard-actions {

    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }
}


@media (
  max-width: 800px
) {

  .agent-dashboard-header {

    align-items:
      flex-start;


    flex-direction:
      column;
  }


  .agent-dashboard-account {

    width:
      100%;


    box-sizing:
      border-box;
  }


  .agent-dashboard-description {

    margin-left:
      0;
  }


  .agent-dashboard-welcome-mark {

    display:
      none;
  }
}


@media (
  max-width: 600px
) {

  .agent-dashboard-page {

    gap:
      18px;
  }


  .agent-dashboard-header {

    padding:
      20px;
  }


  .agent-dashboard-title-row {

    align-items:
      flex-start;
  }


  .agent-dashboard-title-row h1 {

    font-size:
      21px;
  }


  .agent-dashboard-welcome {

    min-height:
      auto;


    padding:
      24px 20px;
  }


  .agent-dashboard-welcome h2 {

    font-size:
      27px;
  }


  .agent-dashboard-actions {

    grid-template-columns:
      1fr;
  }


  .agent-dashboard-action-card {

    min-height:
      200px;
  }


  .agent-dashboard-note {

    align-items:
      flex-start;
  }


  .agent-dashboard-note-status {

    display:
      none;
  }
}

`;