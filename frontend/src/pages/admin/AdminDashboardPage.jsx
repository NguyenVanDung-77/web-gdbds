import {
  useEffect,
  useState,
} from "react";

import {
  Activity,
  Building2,
  CheckCircle2,
  Clock3,
  EyeOff,
  Heart,
  Home,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UserRoundCheck,
  Users,
} from "lucide-react";

import {
  dashboardApi,
} from "../../api/dashboardApi";


export default function AdminDashboardPage() {

  const [
    data,
    setData,
  ] =
    useState(null);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    error,
    setError,
  ] =
    useState("");


  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  const loadDashboard =
    async () => {

      try {

        setLoading(
          true
        );


        setError(
          ""
        );


        const response =
          await dashboardApi
            .getDashboard();


        setData(
          response.data
        );


      } catch (
        loadError
      ) {

        console.error(
          "Không thể tải Dashboard:",
          loadError
        );


        setError(
          loadError.response
            ?.data
            ?.message
          ||
          "Không thể tải Dashboard"
        );


      } finally {

        setLoading(
          false
        );
      }
    };


  useEffect(() => {

    loadDashboard();

  }, []);


  // =====================================================
  // LOADING
  // =====================================================

  if (
    loading
    &&
    !data
  ) {

    return (

      <>

        <style>
          {PAGE_STYLES}
        </style>


        <div className="ad-dashboard">

          <div className="ad-loading">

            <RefreshCw
              size={30}
              className="ad-spin"
            />


            <strong>
              Đang tải Dashboard
            </strong>


            <span>
              Hệ thống đang tổng hợp dữ liệu...
            </span>

          </div>

        </div>

      </>
    );
  }


  // =====================================================
  // ERROR
  // =====================================================

  if (
    error
    &&
    !data
  ) {

    return (

      <>

        <style>
          {PAGE_STYLES}
        </style>


        <div className="ad-dashboard">

          <div className="ad-error">

            <div className="ad-error-icon">

              <Activity
                size={24}
              />

            </div>


            <div>

              <strong>
                Không thể tải Dashboard
              </strong>


              <p>
                {error}
              </p>

            </div>


            <button
              type="button"
              onClick={
                loadDashboard
              }
            >

              <RefreshCw
                size={16}
              />

              Thử lại

            </button>

          </div>

        </div>

      </>
    );
  }


  // =====================================================
  // DATA SAFE
  // =====================================================

  const dashboard =
    data
    ||
    {};


  // =====================================================
  // PAGE
  // =====================================================

  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <div className="ad-dashboard">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="ad-header">

          <div className="ad-header-glow one" />

          <div className="ad-header-glow two" />


          <div className="ad-header-content">

            <div className="ad-eyebrow">

              <Activity
                size={14}
              />

              TỔNG QUAN HỆ THỐNG

            </div>


            <h1>
              Dashboard
            </h1>


            <p>
              Theo dõi nhanh số liệu, tình trạng bất động sản
              và hoạt động chính của hệ thống VẠN TÍNH LAND.
            </p>

          </div>


          <button
            type="button"
            className="ad-refresh"
            onClick={
              loadDashboard
            }
            disabled={
              loading
            }
          >

            <RefreshCw
              size={16}
              className={
                loading
                  ? "ad-spin"
                  : ""
              }
            />

            {
              loading
                ? "Đang làm mới..."
                : "Làm mới dữ liệu"
            }

          </button>

        </section>


        {/* =================================================
            MAIN STATISTICS
        ================================================= */}

        <section className="ad-stats">

          <StatCard
            icon={
              <Home />
            }
            label="Bất động sản"
            value={
              dashboard.totalProperties
            }
            description="Tổng BĐS trên hệ thống"
            variant="red"
          />


          <StatCard
            icon={
              <Building2 />
            }
            label="Dự án"
            value={
              dashboard.totalProjects
            }
            description="Dự án đang quản lý"
            variant="red"
          />


          <StatCard
            icon={
              <Users />
            }
            label="Người dùng"
            value={
              dashboard.totalUsers
            }
            description="Tài khoản hệ thống"
            variant="red"
          />


          <StatCard
            icon={
              <MessageSquare />
            }
            label="Lead mới"
            value={
              dashboard.newInquiries
            }
            description="Yêu cầu cần theo dõi"
            variant="red"
          />


          <StatCard
            icon={
              <ShieldCheck />
            }
            label="Đã xác minh"
            value={
              dashboard.verifiedProperties
            }
            description="BĐS đã được xác minh"
            variant="red"
          />


          <StatCard
            icon={
              <Heart />
            }
            label="Lượt yêu thích"
            value={
              dashboard.totalFavorites
            }
            description="Tổng lượt lưu BĐS"
            variant="red"
          />

        </section>


        {/* =================================================
            DETAIL OVERVIEW
        ================================================= */}

        <section className="ad-detail-grid">

          {/* ===============================================
              PROPERTY STATUS
          =============================================== */}

          <DashboardPanel
            icon={
              <Building2 />
            }
            eyebrow="TRẠNG THÁI BẤT ĐỘNG SẢN"
            title="Trạng thái bất động sản"
            description="Phân bổ BĐS theo trạng thái hiện tại."
          >

            <StatusRow
              icon={
                <CheckCircle2 />
              }
              label="Đang có sẵn"
              value={
                dashboard.availableProperties
              }
              total={
                dashboard.totalProperties
              }
              variant="red"
            />


            <StatusRow
              icon={
                <Clock3 />
              }
              label="Đã đặt"
              value={
                dashboard.reservedProperties
              }
              total={
                dashboard.totalProperties
              }
              variant="red"
            />


            <StatusRow
              icon={
                <ShoppingBag />
              }
              label="Đã bán"
              value={
                dashboard.soldProperties
              }
              total={
                dashboard.totalProperties
              }
              variant="red"
            />


            <StatusRow
              icon={
                <Home />
              }
              label="Đã thuê"
              value={
                dashboard.rentedProperties
              }
              total={
                dashboard.totalProperties
              }
              variant="red"
            />


            <StatusRow
              icon={
                <EyeOff />
              }
              label="Ẩn"
              value={
                dashboard.hiddenProperties
              }
              total={
                dashboard.totalProperties
              }
              variant="red"
            />

          </DashboardPanel>


          {/* ===============================================
              ACTIVITY
          =============================================== */}

          <DashboardPanel
            icon={
              <Activity />
            }
            eyebrow="HOẠT ĐỘNG HỆ THỐNG"
            title="Hoạt động hệ thống"
            description="Một số chỉ số vận hành đang được ghi nhận."
          >

            <ActivityRow
              icon={
                <Home />
              }
              label="BĐS bán"
              value={
                dashboard.saleProperties
              }
              variant="red"
            />


            <ActivityRow
              icon={
                <Building2 />
              }
              label="BĐS thuê"
              value={
                dashboard.rentProperties
              }
              variant="red"
            />


            <ActivityRow
              icon={
                <UserRoundCheck />
              }
              label="Agent"
              value={
                dashboard.totalAgents
              }
              variant="red"
            />


            <ActivityRow
              icon={
                <MessageSquare />
              }
              label="Inquiry"
              value={
                dashboard.totalInquiries
              }
              variant="red"
            />


            <ActivityRow
              icon={
                <ShieldCheck />
              }
              label="Ký gửi mới"
              value={
                dashboard.newConsignments
              }
              variant="red"
            />

          </DashboardPanel>

        </section>


        {/* =================================================
            SYSTEM SUMMARY
        ================================================= */}

        <section className="ad-summary">

          <div className="ad-summary-icon">

            <ShieldCheck
              size={21}
            />

          </div>


          <div className="ad-summary-content">

            <strong>
              Tổng quan quản trị VẠN TÍNH LAND
            </strong>


            <p>
              Các số liệu trên được lấy trực tiếp từ hệ thống
              và được cập nhật lại khi bạn nhấn{" "}
              <b>
                Làm mới dữ liệu
              </b>
              .
            </p>

          </div>


          <div className="ad-summary-number">

            <span>
              Tổng BĐS
            </span>


            <strong>
              {
                dashboard.totalProperties
                ??
                0
              }
            </strong>

          </div>

        </section>

      </div>

    </>
  );
}


/* =====================================================
   STAT CARD
===================================================== */

function StatCard({

  icon,

  label,

  value,

  description,

  variant,

}) {

  return (

    <article
      className={
        `ad-stat-card ${variant}`
      }
    >

      <div className="ad-stat-top">

        <div className="ad-stat-icon">
          {icon}
        </div>


        <div className="ad-stat-decoration" />

      </div>


      <div className="ad-stat-value">

        {
          value
          ??
          0
        }

      </div>


      <div className="ad-stat-label">

        {label}

      </div>


      <p>
        {description}
      </p>

    </article>
  );
}


/* =====================================================
   DASHBOARD PANEL
===================================================== */

function DashboardPanel({

  icon,

  eyebrow,

  title,

  description,

  children,

}) {

  return (

    <article className="ad-panel">

      <div className="ad-panel-header">

        <div className="ad-panel-icon">
          {icon}
        </div>


        <div>

          <span>
            {eyebrow}
          </span>


          <h2>
            {title}
          </h2>


          <p>
            {description}
          </p>

        </div>

      </div>


      <div className="ad-panel-body">

        {children}

      </div>

    </article>
  );
}


/* =====================================================
   STATUS ROW
===================================================== */

function StatusRow({

  icon,

  label,

  value,

  total,

  variant,

}) {

  const safeValue =
    Number(
      value
      ??
      0
    );


  const safeTotal =
    Number(
      total
      ??
      0
    );


  const percentage =
    safeTotal > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (
              safeValue
              /
              safeTotal
            )
            *
            100
          )
        )
      : 0;


  return (

    <div className="ad-status-row">

      <div className="ad-status-row-top">

        <div className="ad-status-name">

          <span
            className={
              `ad-status-icon ${variant}`
            }
          >

            {icon}

          </span>


          <span>
            {label}
          </span>

        </div>


        <strong>
          {safeValue}
        </strong>

      </div>


      <div className="ad-progress">

        <div
          className={
            `ad-progress-fill ${variant}`
          }
          style={{
            width:
              `${percentage}%`,
          }}
        />

      </div>

    </div>
  );
}


/* =====================================================
   ACTIVITY ROW
===================================================== */

function ActivityRow({

  icon,

  label,

  value,

  variant,

}) {

  return (

    <div className="ad-activity-row">

      <div className="ad-activity-left">

        <span
          className={
            `ad-activity-icon ${variant}`
          }
        >

          {icon}

        </span>


        <span>
          {label}
        </span>

      </div>


      <strong>

        {
          value
          ??
          0
        }

      </strong>

    </div>
  );
}


/* =====================================================
   PAGE STYLE
===================================================== */

const PAGE_STYLES = `

.ad-dashboard {

  --ad-red:
    #d71920;

  --ad-red-dark:
    #ad1016;

  --ad-red-deep:
    #8f0c12;

  --ad-red-soft:
    #fff1f2;

  --ad-red-softer:
    #fff8f8;

  --ad-red-border:
    #efcfd2;

  --ad-dark:
    #262626;

  --ad-text:
    #525252;

  --ad-muted:
    #858585;

  --ad-light:
    #a3a3a3;

  --ad-border:
    #e9e9e9;


  width:
    100%;


  box-sizing:
    border-box;


  display:
    flex;

  flex-direction:
    column;


  gap:
    22px;


  padding:
    8px
    24px
    32px
    26px;


  color:
    var(--ad-dark);
}


/* =====================================================
   HEADER
===================================================== */

.ad-header {

  position:
    relative;


  isolation:
    isolate;


  overflow:
    hidden;


  min-height:
    185px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    35px;


  padding:
    34px
    36px;


  border:
    1px solid
    #ecd8da;


  border-radius:
    22px;


  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 58%,
      #fff5f5 100%
    );


  box-shadow:
    0 13px 38px
    rgba(
      76,
      26,
      29,
      .065
    );
}


.ad-header::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    28px;


  bottom:
    28px;


  width:
    4px;


  border-radius:
    0
    999px
    999px
    0;


  background:
    linear-gradient(
      180deg,
      var(--ad-red),
      var(--ad-red-dark)
    );
}


.ad-header-glow {

  position:
    absolute;


  z-index:
    -1;


  border-radius:
    50%;


  pointer-events:
    none;
}


.ad-header-glow.one {

  width:
    270px;


  height:
    270px;


  top:
    -180px;


  right:
    16%;


  background:
    rgba(
      215,
      25,
      32,
      .06
    );
}


.ad-header-glow.two {

  width:
    170px;


  height:
    170px;


  right:
    -60px;


  bottom:
    -100px;


  background:
    rgba(
      215,
      25,
      32,
      .075
    );
}


.ad-header-content {

  position:
    relative;


  z-index:
    2;
}


.ad-eyebrow {

  width:
    fit-content;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    7px;


  margin-bottom:
    10px;


  padding:
    6px
    10px;


  border:
    1px solid
    var(--ad-red-border);


  border-radius:
    999px;


  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);


  font-size:
    9px;


  font-weight:
    900;


  letter-spacing:
    .13em;
}


.ad-header h1 {

  margin:
    0
    0
    8px;


  color:
    var(--ad-dark);


  font-size:
    clamp(
      31px,
      4vw,
      42px
    );


  font-weight:
    900;


  line-height:
    1.05;


  letter-spacing:
    -.04em;
}


.ad-header p {

  max-width:
    640px;


  margin:
    0;


  color:
    var(--ad-muted);


  font-size:
    12.5px;


  line-height:
    1.75;
}


/* =====================================================
   REFRESH
===================================================== */

.ad-refresh {

  position:
    relative;


  z-index:
    2;


  min-height:
    43px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    8px;


  flex-shrink:
    0;


  padding:
    0
    15px;


  border:
    1px solid
    var(--ad-red);


  border-radius:
    11px;


  background:
    var(--ad-red);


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
    0 7px 17px
    rgba(
      215,
      25,
      32,
      .18
    );


  transition:
    transform .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.ad-refresh:hover:not(:disabled) {

  transform:
    translateY(-1px);


  background:
    var(--ad-red-dark);


  box-shadow:
    0 10px 22px
    rgba(
      215,
      25,
      32,
      .24
    );
}


.ad-refresh:disabled {

  opacity:
    .55;


  cursor:
    not-allowed;
}


/* =====================================================
   STATS
===================================================== */

.ad-stats {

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
    14px;
}


.ad-stat-card {

  position:
    relative;


  overflow:
    hidden;


  min-height:
    165px;


  padding:
    20px;


  border:
    1px solid
    var(--ad-border);


  border-radius:
    17px;


  background:
    #ffffff;


  box-shadow:
    0 7px 23px
    rgba(
      50,
      28,
      30,
      .045
    );


  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.ad-stat-card::after {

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
    var(--ad-red);


  transform:
    scaleX(0);


  transform-origin:
    left;


  transition:
    transform .2s ease;
}


.ad-stat-card:hover {

  transform:
    translateY(-3px);


  border-color:
    #e6b8bb;


  box-shadow:
    0 14px 32px
    rgba(
      76,
      26,
      29,
      .09
    );
}


.ad-stat-card:hover::after {

  transform:
    scaleX(1);
}


.ad-stat-top {

  position:
    relative;


  display:
    flex;


  align-items:
    flex-start;


  justify-content:
    space-between;


  margin-bottom:
    18px;
}


.ad-stat-icon {

  position:
    relative;


  z-index:
    2;


  width:
    43px;


  height:
    43px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  border:
    1px solid
    var(--ad-red-border);


  border-radius:
    12px;


  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);
}


.ad-stat-icon svg {

  width:
    19px;


  height:
    19px;
}


.ad-stat-decoration {

  position:
    absolute;


  width:
    95px;


  height:
    95px;


  top:
    -55px;


  right:
    -50px;


  border-radius:
    50%;


  background:
    rgba(
      215,
      25,
      32,
      .06
    );
}


.ad-stat-value {

  color:
    var(--ad-dark);


  font-size:
    30px;


  font-weight:
    900;


  line-height:
    1;


  letter-spacing:
    -.04em;
}


.ad-stat-label {

  margin-top:
    5px;


  color:
    #444444;


  font-size:
    12px;


  font-weight:
    850;
}


.ad-stat-card p {

  margin:
    5px
    0
    0;


  color:
    var(--ad-light);


  font-size:
    9.5px;


  line-height:
    1.5;
}


.ad-stat-card.red:hover {

  border-color:
    #e6b8bb;
}


.ad-stat-card.red
.ad-stat-icon {

  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);
}


.ad-stat-card.red
.ad-stat-decoration {

  background:
    rgba(
      215,
      25,
      32,
      .06
    );
}


/* =====================================================
   DETAIL GRID
===================================================== */

.ad-detail-grid {

  display:
    grid;


  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );


  gap:
    16px;
}


/* =====================================================
   PANEL
===================================================== */

.ad-panel {

  overflow:
    hidden;


  border:
    1px solid
    var(--ad-border);


  border-radius:
    18px;


  background:
    #ffffff;


  box-shadow:
    0 8px 25px
    rgba(
      50,
      28,
      30,
      .045
    );
}


.ad-panel-header {

  display:
    flex;


  align-items:
    flex-start;


  gap:
    12px;


  padding:
    21px
    22px
    18px;


  border-bottom:
    1px solid
    #f0e2e3;


  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fff8f8
    );
}


.ad-panel-icon {

  width:
    41px;


  height:
    41px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  flex-shrink:
    0;


  border:
    1px solid
    var(--ad-red-border);


  border-radius:
    11px;


  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);
}


.ad-panel-icon svg {

  width:
    18px;


  height:
    18px;
}


.ad-panel-header span {

  display:
    block;


  margin-bottom:
    3px;


  color:
    var(--ad-red);


  font-size:
    8px;


  font-weight:
    900;


  letter-spacing:
    .12em;
}


.ad-panel-header h2 {

  margin:
    0;


  color:
    var(--ad-dark);


  font-size:
    16px;


  letter-spacing:
    -.015em;
}


.ad-panel-header p {

  margin:
    4px
    0
    0;


  color:
    var(--ad-muted);


  font-size:
    9.5px;


  line-height:
    1.5;
}


.ad-panel-body {

  padding:
    8px
    22px
    18px;
}


/* =====================================================
   STATUS
===================================================== */

.ad-status-row {

  padding:
    13px
    0;


  border-bottom:
    1px solid
    #f1f1f1;
}


.ad-status-row:last-child {

  border-bottom:
    0;
}


.ad-status-row-top {

  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    20px;
}


.ad-status-name {

  display:
    flex;


  align-items:
    center;


  gap:
    9px;


  color:
    #555555;


  font-size:
    10.5px;


  font-weight:
    750;
}


.ad-status-icon {

  width:
    29px;


  height:
    29px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  flex-shrink:
    0;


  border:
    1px solid
    var(--ad-red-border);


  border-radius:
    8px;


  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);
}


.ad-status-icon svg {

  width:
    14px;


  height:
    14px;
}


.ad-status-row-top > strong {

  color:
    var(--ad-dark);


  font-size:
    13px;
}


.ad-progress {

  height:
    5px;


  overflow:
    hidden;


  margin:
    8px
    0
    0
    38px;


  border-radius:
    999px;


  background:
    #f2f2f2;
}


.ad-progress-fill {

  height:
    100%;


  border-radius:
    inherit;


  background:
    linear-gradient(
      90deg,
      var(--ad-red),
      var(--ad-red-dark)
    );


  transition:
    width .4s ease;
}


/* =====================================================
   ACTIVITY
===================================================== */

.ad-activity-row {

  min-height:
    55px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    20px;


  border-bottom:
    1px solid
    #f1f1f1;
}


.ad-activity-row:last-child {

  border-bottom:
    0;
}


.ad-activity-left {

  display:
    flex;


  align-items:
    center;


  gap:
    10px;


  color:
    #555555;


  font-size:
    10.5px;


  font-weight:
    750;
}


.ad-activity-icon {

  width:
    31px;


  height:
    31px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  border:
    1px solid
    var(--ad-red-border);


  border-radius:
    8px;


  background:
    var(--ad-red-soft);


  color:
    var(--ad-red);
}


.ad-activity-icon svg {

  width:
    14px;


  height:
    14px;
}


.ad-activity-row > strong {

  min-width:
    38px;


  padding:
    5px
    8px;


  border:
    1px solid
    #f0d8da;


  border-radius:
    7px;


  background:
    #fff8f8;


  color:
    var(--ad-red);


  font-size:
    12px;


  text-align:
    center;
}


/* =====================================================
   SUMMARY
===================================================== */

.ad-summary {

  display:
    grid;


  grid-template-columns:
    auto
    minmax(
      0,
      1fr
    )
    auto;


  align-items:
    center;


  gap:
    13px;


  padding:
    17px
    19px;


  border:
    1px solid
    #ecd8da;


  border-radius:
    15px;


  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fff8f8
    );
}


.ad-summary-icon {

  width:
    42px;


  height:
    42px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  border-radius:
    11px;


  background:
    var(--ad-red);


  color:
    #ffffff;


  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.ad-summary-content strong {

  display:
    block;


  margin-bottom:
    3px;


  color:
    var(--ad-dark);


  font-size:
    11.5px;
}


.ad-summary-content p {

  margin:
    0;


  color:
    var(--ad-muted);


  font-size:
    9.5px;


  line-height:
    1.55;
}


.ad-summary-content b {

  color:
    var(--ad-red);
}


.ad-summary-number {

  min-width:
    78px;


  padding-left:
    18px;


  border-left:
    1px solid
    #ead7d9;


  text-align:
    right;
}


.ad-summary-number span {

  display:
    block;


  color:
    var(--ad-light);


  font-size:
    8.5px;


  font-weight:
    700;


  text-transform:
    uppercase;
}


.ad-summary-number strong {

  display:
    block;


  margin-top:
    2px;


  color:
    var(--ad-red);


  font-size:
    22px;
}


/* =====================================================
   LOADING
===================================================== */

.ad-loading {

  min-height:
    430px;


  display:
    flex;


  flex-direction:
    column;


  align-items:
    center;


  justify-content:
    center;


  gap:
    8px;


  border:
    1px solid
    var(--ad-border);


  border-radius:
    20px;


  background:
    #ffffff;


  color:
    var(--ad-muted);
}


.ad-loading svg {

  margin-bottom:
    7px;


  color:
    var(--ad-red);
}


.ad-loading strong {

  color:
    var(--ad-dark);


  font-size:
    14px;
}


.ad-loading span {

  font-size:
    10px;
}


/* =====================================================
   ERROR
===================================================== */

.ad-error {

  min-height:
    150px;


  display:
    flex;


  align-items:
    center;


  gap:
    14px;


  padding:
    22px;


  border:
    1px solid
    #f0c7ca;


  border-radius:
    17px;


  background:
    #fff7f7;


  color:
    #9f1b22;
}


.ad-error-icon {

  width:
    45px;


  height:
    45px;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  flex-shrink:
    0;


  border-radius:
    12px;


  background:
    var(--ad-red);


  color:
    #ffffff;
}


.ad-error > div:nth-child(2) {

  flex:
    1;
}


.ad-error strong {

  display:
    block;


  margin-bottom:
    3px;


  font-size:
    13px;
}


.ad-error p {

  margin:
    0;


  font-size:
    10.5px;


  line-height:
    1.5;
}


.ad-error button {

  min-height:
    39px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  padding:
    0
    13px;


  border:
    1px solid
    var(--ad-red);


  border-radius:
    9px;


  background:
    var(--ad-red);


  color:
    #ffffff;


  font-family:
    inherit;


  font-size:
    10px;


  font-weight:
    800;


  cursor:
    pointer;
}


.ad-error button:hover {

  background:
    var(--ad-red-dark);
}


/* =====================================================
   SPINNER
===================================================== */

.ad-spin {

  animation:
    ad-spin
    .8s
    linear
    infinite;
}


@keyframes ad-spin {

  to {

    transform:
      rotate(
        360deg
      );
  }
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width:
    1050px
) {

  .ad-stats {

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
  max-width:
    820px
) {

  .ad-header {

    align-items:
      flex-start;


    flex-direction:
      column;


    min-height:
      auto;


    padding:
      28px;
  }


  .ad-detail-grid {

    grid-template-columns:
      1fr;
  }
}


@media (
  max-width:
    600px
) {

  .ad-dashboard {

    gap:
      17px;


    padding:
      4px
      0
      24px;
  }


  .ad-header {

    padding:
      23px
      19px;


    border-radius:
      17px;
  }


  .ad-header h1 {

    font-size:
      30px;
  }


  .ad-header p {

    font-size:
      11px;
  }


  .ad-refresh {

    width:
      100%;
  }


  .ad-stats {

    grid-template-columns:
      1fr
      1fr;


    gap:
      9px;
  }


  .ad-stat-card {

    min-height:
      145px;


    padding:
      16px;


    border-radius:
      14px;
  }


  .ad-stat-icon {

    width:
      38px;


    height:
      38px;
  }


  .ad-stat-value {

    font-size:
      25px;
  }


  .ad-stat-label {

    font-size:
      10.5px;
  }


  .ad-stat-card p {

    font-size:
      8.5px;
  }


  .ad-panel {

    border-radius:
      15px;
  }


  .ad-panel-header {

    padding:
      18px;
  }


  .ad-panel-body {

    padding:
      7px
      18px
      15px;
  }


  .ad-summary {

    grid-template-columns:
      auto
      minmax(
        0,
        1fr
      );
  }


  .ad-summary-number {

    grid-column:
      1 / -1;


    padding:
      13px
      0
      0;


    border-left:
      0;


    border-top:
      1px solid
      #ead7d9;


    text-align:
      left;
  }


  .ad-error {

    align-items:
      flex-start;


    flex-direction:
      column;
  }
}


@media (
  max-width:
    420px
) {

  .ad-stats {

    grid-template-columns:
      1fr;
  }


  .ad-stat-card {

    min-height:
      135px;
  }
}

`;