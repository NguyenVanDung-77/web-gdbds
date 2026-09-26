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

              OVERVIEW

            </div>


            <h1>
              Dashboard
            </h1>


            <p>
              Theo dõi nhanh số liệu, tình trạng bất động sản
              và hoạt động chính của hệ thống GDBDS.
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
            variant="blue"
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
            variant="purple"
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
            variant="cyan"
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
            variant="orange"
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
            variant="green"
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
            eyebrow="PROPERTY STATUS"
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
              variant="green"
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
              variant="orange"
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
              variant="blue"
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
              variant="purple"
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
              variant="gray"
            />

          </DashboardPanel>


          {/* ===============================================
              ACTIVITY
          =============================================== */}

          <DashboardPanel
            icon={
              <Activity />
            }
            eyebrow="SYSTEM ACTIVITY"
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
              variant="blue"
            />


            <ActivityRow
              icon={
                <Building2 />
              }
              label="BĐS thuê"
              value={
                dashboard.rentProperties
              }
              variant="purple"
            />


            <ActivityRow
              icon={
                <UserRoundCheck />
              }
              label="Agent"
              value={
                dashboard.totalAgents
              }
              variant="cyan"
            />


            <ActivityRow
              icon={
                <MessageSquare />
              }
              label="Inquiry"
              value={
                dashboard.totalInquiries
              }
              variant="orange"
            />


            <ActivityRow
              icon={
                <ShieldCheck />
              }
              label="Ký gửi mới"
              value={
                dashboard.newConsignments
              }
              variant="green"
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
              Tổng quan quản trị GDBDS
            </strong>


            <p>
              Các số liệu trên được lấy trực tiếp từ hệ thống
              và được cập nhật lại khi bạn nhấn
              {" "}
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

/* =====================================================
   ROOT
===================================================== */

.ad-dashboard {
  --ad-blue: #2563eb;
  --ad-blue-dark: #1d4ed8;
  --ad-navy: #0f172a;
  --ad-text: #334155;
  --ad-muted: #64748b;
  --ad-light: #94a3b8;
  --ad-border: #e2e8f0;

  width: 100%;

  box-sizing: border-box;

  display: flex;
  flex-direction: column;

  gap: 22px;

  padding:
    8px
    24px
    32px
    26px;

  color: var(--ad-navy);
}


/* =====================================================
   HEADER
===================================================== */

.ad-header {
  position: relative;

  isolation: isolate;

  overflow: hidden;

  min-height: 185px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 35px;

  padding: 34px 36px;

  border:
    1px solid
    #dce7f6;

  border-radius: 22px;

  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #f8fbff 53%,
      #edf5ff 100%
    );

  box-shadow:
    0 13px 38px
    rgba(
      15,
      23,
      42,
      .06
    );
}


.ad-header-glow {
  position: absolute;

  z-index: -1;

  border-radius: 50%;

  pointer-events: none;
}


.ad-header-glow.one {
  width: 270px;
  height: 270px;

  top: -180px;
  right: 16%;

  background:
    rgba(
      37,
      99,
      235,
      .09
    );
}


.ad-header-glow.two {
  width: 150px;
  height: 150px;

  right: -55px;
  bottom: -95px;

  background:
    rgba(
      96,
      165,
      250,
      .11
    );
}


.ad-header-content {
  position: relative;

  z-index: 2;
}


.ad-eyebrow {
  width: fit-content;

  display: inline-flex;
  align-items: center;

  gap: 7px;

  margin-bottom: 10px;

  padding: 6px 9px;

  border:
    1px solid
    #dbeafe;

  border-radius: 999px;

  background: #eff6ff;

  color: var(--ad-blue);

  font-size: 9px;
  font-weight: 850;

  letter-spacing: .13em;
}


.ad-header h1 {
  margin: 0 0 8px;

  color: var(--ad-navy);

  font-size:
    clamp(
      31px,
      4vw,
      42px
    );

  line-height: 1.05;

  letter-spacing: -.04em;
}


.ad-header p {
  max-width: 640px;

  margin: 0;

  color: var(--ad-muted);

  font-size: 12.5px;

  line-height: 1.75;
}


/* =====================================================
   REFRESH
===================================================== */

.ad-refresh {
  position: relative;

  z-index: 2;

  min-height: 43px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 8px;

  flex-shrink: 0;

  padding: 0 15px;

  border:
    1px solid
    #d6e2f0;

  border-radius: 11px;

  background: #ffffff;

  color: #475569;

  font-family: inherit;

  font-size: 10.5px;
  font-weight: 750;

  cursor: pointer;

  box-shadow:
    0 5px 15px
    rgba(
      15,
      23,
      42,
      .05
    );

  transition:
    transform .18s ease,
    color .18s ease,
    border-color .18s ease,
    box-shadow .18s ease;
}


.ad-refresh:hover:not(:disabled) {
  transform:
    translateY(-1px);

  border-color:
    #bfdbfe;

  color:
    var(--ad-blue);

  box-shadow:
    0 8px 20px
    rgba(
      37,
      99,
      235,
      .1
    );
}


.ad-refresh:disabled {
  opacity: .6;

  cursor: not-allowed;
}


/* =====================================================
   STATS GRID
===================================================== */

.ad-stats {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 14px;
}


/* =====================================================
   STAT CARD
===================================================== */

.ad-stat-card {
  position: relative;

  overflow: hidden;

  min-height: 165px;

  padding: 20px;

  border:
    1px solid
    var(--ad-border);

  border-radius: 17px;

  background: #ffffff;

  box-shadow:
    0 7px 23px
    rgba(
      15,
      23,
      42,
      .045
    );

  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.ad-stat-card:hover {
  transform:
    translateY(-3px);

  box-shadow:
    0 14px 32px
    rgba(
      15,
      23,
      42,
      .08
    );
}


.ad-stat-top {
  position: relative;

  display: flex;
  align-items: flex-start;
  justify-content: space-between;

  margin-bottom: 18px;
}


.ad-stat-icon {
  position: relative;

  z-index: 2;

  width: 43px;
  height: 43px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 12px;
}


.ad-stat-icon svg {
  width: 19px;
  height: 19px;
}


.ad-stat-decoration {
  position: absolute;

  width: 95px;
  height: 95px;

  top: -55px;
  right: -50px;

  border-radius: 50%;
}


.ad-stat-value {
  color: var(--ad-navy);

  font-size: 30px;
  font-weight: 880;

  line-height: 1;

  letter-spacing: -.04em;
}


.ad-stat-label {
  margin-top: 5px;

  color: #334155;

  font-size: 12px;
  font-weight: 780;
}


.ad-stat-card p {
  margin: 5px 0 0;

  color: var(--ad-light);

  font-size: 9.5px;

  line-height: 1.5;
}


/* =====================================================
   STAT COLORS
===================================================== */

.ad-stat-card.blue:hover {
  border-color: #bfdbfe;
}

.ad-stat-card.blue
.ad-stat-icon {
  background: #eff6ff;
  color: #2563eb;
}

.ad-stat-card.blue
.ad-stat-decoration {
  background: #dbeafe;
}


.ad-stat-card.purple:hover {
  border-color: #ddd6fe;
}

.ad-stat-card.purple
.ad-stat-icon {
  background: #f5f3ff;
  color: #7c3aed;
}

.ad-stat-card.purple
.ad-stat-decoration {
  background: #ede9fe;
}


.ad-stat-card.cyan:hover {
  border-color: #bae6fd;
}

.ad-stat-card.cyan
.ad-stat-icon {
  background: #f0f9ff;
  color: #0284c7;
}

.ad-stat-card.cyan
.ad-stat-decoration {
  background: #e0f2fe;
}


.ad-stat-card.orange:hover {
  border-color: #fed7aa;
}

.ad-stat-card.orange
.ad-stat-icon {
  background: #fff7ed;
  color: #ea580c;
}

.ad-stat-card.orange
.ad-stat-decoration {
  background: #ffedd5;
}


.ad-stat-card.green:hover {
  border-color: #bbf7d0;
}

.ad-stat-card.green
.ad-stat-icon {
  background: #f0fdf4;
  color: #16a34a;
}

.ad-stat-card.green
.ad-stat-decoration {
  background: #dcfce7;
}


.ad-stat-card.red:hover {
  border-color: #fecaca;
}

.ad-stat-card.red
.ad-stat-icon {
  background: #fef2f2;
  color: #dc2626;
}

.ad-stat-card.red
.ad-stat-decoration {
  background: #fee2e2;
}


/* =====================================================
   DETAIL GRID
===================================================== */

.ad-detail-grid {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 16px;
}


/* =====================================================
   PANEL
===================================================== */

.ad-panel {
  overflow: hidden;

  border:
    1px solid
    var(--ad-border);

  border-radius: 18px;

  background: #ffffff;

  box-shadow:
    0 8px 25px
    rgba(
      15,
      23,
      42,
      .045
    );
}


.ad-panel-header {
  display: flex;

  align-items: flex-start;

  gap: 12px;

  padding: 21px 22px 18px;

  border-bottom:
    1px solid
    #edf2f7;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fafcff
    );
}


.ad-panel-icon {
  width: 41px;
  height: 41px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 11px;

  background: #eff6ff;

  color: var(--ad-blue);
}


.ad-panel-icon svg {
  width: 18px;
  height: 18px;
}


.ad-panel-header span {
  display: block;

  margin-bottom: 3px;

  color: var(--ad-blue);

  font-size: 8px;
  font-weight: 850;

  letter-spacing: .12em;
}


.ad-panel-header h2 {
  margin: 0;

  color: var(--ad-navy);

  font-size: 16px;

  letter-spacing: -.015em;
}


.ad-panel-header p {
  margin: 4px 0 0;

  color: var(--ad-muted);

  font-size: 9.5px;

  line-height: 1.5;
}


.ad-panel-body {
  padding: 8px 22px 18px;
}


/* =====================================================
   STATUS ROW
===================================================== */

.ad-status-row {
  padding: 13px 0;

  border-bottom:
    1px solid
    #f1f5f9;
}


.ad-status-row:last-child {
  border-bottom: 0;
}


.ad-status-row-top {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;
}


.ad-status-name {
  display: flex;

  align-items: center;

  gap: 9px;

  color: #475569;

  font-size: 10.5px;
  font-weight: 700;
}


.ad-status-icon {
  width: 29px;
  height: 29px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 8px;
}


.ad-status-icon svg {
  width: 14px;
  height: 14px;
}


.ad-status-icon.green {
  background: #f0fdf4;
  color: #16a34a;
}

.ad-status-icon.orange {
  background: #fff7ed;
  color: #ea580c;
}

.ad-status-icon.blue {
  background: #eff6ff;
  color: #2563eb;
}

.ad-status-icon.purple {
  background: #f5f3ff;
  color: #7c3aed;
}

.ad-status-icon.gray {
  background: #f1f5f9;
  color: #64748b;
}


.ad-status-row-top > strong {
  color: var(--ad-navy);

  font-size: 13px;
}


.ad-progress {
  height: 4px;

  overflow: hidden;

  margin:
    8px 0 0
    38px;

  border-radius: 999px;

  background: #f1f5f9;
}


.ad-progress-fill {
  height: 100%;

  border-radius: inherit;

  transition:
    width .4s ease;
}


.ad-progress-fill.green {
  background: #22c55e;
}

.ad-progress-fill.orange {
  background: #f97316;
}

.ad-progress-fill.blue {
  background: #3b82f6;
}

.ad-progress-fill.purple {
  background: #8b5cf6;
}

.ad-progress-fill.gray {
  background: #94a3b8;
}


/* =====================================================
   ACTIVITY ROW
===================================================== */

.ad-activity-row {
  min-height: 55px;

  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  border-bottom:
    1px solid
    #f1f5f9;
}


.ad-activity-row:last-child {
  border-bottom: 0;
}


.ad-activity-left {
  display: flex;

  align-items: center;

  gap: 10px;

  color: #475569;

  font-size: 10.5px;
  font-weight: 700;
}


.ad-activity-icon {
  width: 31px;
  height: 31px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 8px;
}


.ad-activity-icon svg {
  width: 14px;
  height: 14px;
}


.ad-activity-icon.blue {
  background: #eff6ff;
  color: #2563eb;
}

.ad-activity-icon.purple {
  background: #f5f3ff;
  color: #7c3aed;
}

.ad-activity-icon.cyan {
  background: #f0f9ff;
  color: #0284c7;
}

.ad-activity-icon.orange {
  background: #fff7ed;
  color: #ea580c;
}

.ad-activity-icon.green {
  background: #f0fdf4;
  color: #16a34a;
}


.ad-activity-row > strong {
  min-width: 38px;

  padding: 5px 8px;

  border-radius: 7px;

  background: #f8fafc;

  color: var(--ad-navy);

  font-size: 12px;

  text-align: center;
}


/* =====================================================
   SUMMARY
===================================================== */

.ad-summary {
  display: grid;

  grid-template-columns:
    auto
    minmax(
      0,
      1fr
    )
    auto;

  align-items: center;

  gap: 13px;

  padding: 17px 19px;

  border:
    1px solid
    #dce7f5;

  border-radius: 15px;

  background:
    linear-gradient(
      135deg,
      #ffffff,
      #f8fbff
    );
}


.ad-summary-icon {
  width: 42px;
  height: 42px;

  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: 11px;

  background: #eff6ff;

  color: var(--ad-blue);
}


.ad-summary-content strong {
  display: block;

  margin-bottom: 3px;

  color: var(--ad-navy);

  font-size: 11.5px;
}


.ad-summary-content p {
  margin: 0;

  color: var(--ad-muted);

  font-size: 9.5px;

  line-height: 1.55;
}


.ad-summary-number {
  min-width: 78px;

  padding-left: 18px;

  border-left:
    1px solid
    #e2e8f0;

  text-align: right;
}


.ad-summary-number span {
  display: block;

  color: var(--ad-light);

  font-size: 8.5px;
  font-weight: 700;

  text-transform: uppercase;
}


.ad-summary-number strong {
  display: block;

  margin-top: 2px;

  color: var(--ad-blue);

  font-size: 22px;
}


/* =====================================================
   LOADING
===================================================== */

.ad-loading {
  min-height: 430px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  gap: 8px;

  border:
    1px solid
    var(--ad-border);

  border-radius: 20px;

  background: #ffffff;

  color: var(--ad-muted);
}


.ad-loading svg {
  margin-bottom: 7px;

  color: var(--ad-blue);
}


.ad-loading strong {
  color: var(--ad-navy);

  font-size: 14px;
}


.ad-loading span {
  font-size: 10px;
}


/* =====================================================
   ERROR
===================================================== */

.ad-error {
  min-height: 150px;

  display: flex;
  align-items: center;

  gap: 14px;

  padding: 22px;

  border:
    1px solid
    #fecaca;

  border-radius: 17px;

  background: #fff7f7;

  color: #991b1b;
}


.ad-error-icon {
  width: 45px;
  height: 45px;

  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  border-radius: 12px;

  background: #fee2e2;

  color: #dc2626;
}


.ad-error > div:nth-child(2) {
  flex: 1;
}


.ad-error strong {
  display: block;

  margin-bottom: 3px;

  font-size: 13px;
}


.ad-error p {
  margin: 0;

  font-size: 10.5px;

  line-height: 1.5;
}


.ad-error button {
  min-height: 39px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding: 0 13px;

  border:
    1px solid
    #fecaca;

  border-radius: 9px;

  background: #ffffff;

  color: #dc2626;

  font-family: inherit;

  font-size: 10px;
  font-weight: 750;

  cursor: pointer;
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
      rotate(360deg);
  }
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1050px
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
  max-width: 820px
) {

  .ad-header {
    align-items: flex-start;

    flex-direction: column;

    min-height: auto;

    padding: 28px;
  }


  .ad-detail-grid {
    grid-template-columns:
      1fr;
  }
}


@media (
  max-width: 600px
) {

  .ad-dashboard {
    gap: 17px;
  }


  .ad-header {
    padding: 23px 19px;

    border-radius: 17px;
  }


  .ad-header h1 {
    font-size: 30px;
  }


  .ad-header p {
    font-size: 11px;
  }


  .ad-refresh {
    width: 100%;
  }


  .ad-stats {
    grid-template-columns:
      1fr 1fr;

    gap: 9px;
  }


  .ad-stat-card {
    min-height: 145px;

    padding: 16px;

    border-radius: 14px;
  }


  .ad-stat-icon {
    width: 38px;
    height: 38px;
  }


  .ad-stat-value {
    font-size: 25px;
  }


  .ad-stat-label {
    font-size: 10.5px;
  }


  .ad-stat-card p {
    font-size: 8.5px;
  }


  .ad-panel {
    border-radius: 15px;
  }


  .ad-panel-header {
    padding: 18px;
  }


  .ad-panel-body {
    padding:
      7px 18px 15px;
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
      13px 0 0;

    border-left: 0;

    border-top:
      1px solid
      #e2e8f0;

    text-align: left;
  }


  .ad-error {
    align-items: flex-start;

    flex-direction: column;
  }
}


@media (
  max-width: 420px
) {

  .ad-stats {
    grid-template-columns:
      1fr;
  }


  .ad-stat-card {
    min-height: 135px;
  }
}

`;