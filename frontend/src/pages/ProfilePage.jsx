import {
  BadgeCheck,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserRound,
} from "lucide-react";

import {
  useAuth,
} from "../context/AuthContext";


export default function ProfilePage() {

  const {
    user,
  } =
    useAuth();


  const displayName =
    user?.fullName
    ||
    "Người dùng";


  const firstLetter =
    displayName
      .trim()
      .charAt(0)
      .toUpperCase()
    ||
    "U";


  const roleLabel =
    translateRole(
      user?.role
    );


  const statusLabel =
    translateStatus(
      user?.status
    );


  const isActive =
    user?.status === "ACTIVE";


  return (

    <>

      <style>
        {PROFILE_STYLES}
      </style>


      <section className="profile-page">

        <div className="profile-container">

          


          {/* =========================================
              MAIN
          ========================================= */}

          <div className="profile-layout">

            {/* =====================================
                LEFT PROFILE
            ===================================== */}

            <aside className="profile-summary-card">

              <div className="profile-summary-top">

                <div className="profile-avatar">

                  {firstLetter}

                  <span className="profile-avatar-check">

                    <BadgeCheck
                      size={17}
                    />

                  </span>

                </div>


                <h2>
                  {displayName}
                </h2>


                <span className="profile-role-badge">

                  <ShieldCheck
                    size={14}
                  />

                  {roleLabel}

                </span>

              </div>


              <div className="profile-summary-divider" />


              <div className="profile-summary-meta">

                <span>
                  TRẠNG THÁI TÀI KHOẢN
                </span>


                <div className="profile-account-state">

                  <i
                    className={
                      isActive
                        ? "active"
                        : "inactive"
                    }
                  />

                  <strong>
                    {statusLabel}
                  </strong>

                </div>

              </div>

            </aside>


            {/* =====================================
                RIGHT INFORMATION
            ===================================== */}

            <section className="profile-information-card">

              <div className="profile-card-heading">

                <div>

                  <span>
                    THÔNG TIN CÁ NHÂN
                  </span>


                  <h2>
                    Thông tin tài khoản
                  </h2>

                </div>


                <div className="profile-heading-icon">

                  <UserRound
                    size={22}
                  />

                </div>

              </div>


              <div className="profile-information-grid">

                <ProfileItem
                  icon={
                    <User size={19} />
                  }
                  label="Họ và tên"
                  value={
                    displayName
                  }
                />


                <ProfileItem
                  icon={
                    <Mail size={19} />
                  }
                  label="Email"
                  value={
                    user?.email
                    ||
                    "Chưa cập nhật"
                  }
                />


                <ProfileItem
                  icon={
                    <Phone size={19} />
                  }
                  label="Số điện thoại"
                  value={
                    user?.phone
                    ||
                    "Chưa cập nhật"
                  }
                />


                <ProfileItem
                  icon={
                    <ShieldCheck size={19} />
                  }
                  label="Vai trò"
                  value={
                    roleLabel
                  }
                />


                <ProfileItem
                  icon={
                    <BadgeCheck size={19} />
                  }
                  label="Trạng thái"
                  value={
                    statusLabel
                  }
                  full
                />

              </div>


              

            </section>

          </div>

        </div>

      </section>

    </>
  );
}


/* =====================================================
   PROFILE ITEM
===================================================== */

function ProfileItem({
  icon,
  label,
  value,
  full = false,
}) {

  return (

    <div
      className={
        full
          ? "profile-info-item full"
          : "profile-info-item"
      }
    >

      <div className="profile-info-icon">

        {icon}

      </div>


      <div>

        <span>
          {label}
        </span>


        <strong>
          {value}
        </strong>

      </div>

    </div>
  );
}


/* =====================================================
   HELPERS
===================================================== */

function translateRole(
  role
) {

  const roles = {

    USER:
      "Người dùng",

    AGENT:
      "Nhân viên môi giới",

    ADMIN:
      "Quản trị viên",
  };


  return (
    roles[role]
    ||
    role
    ||
    "Người dùng"
  );
}


function translateStatus(
  status
) {

  const statuses = {

    ACTIVE:
      "Đang hoạt động",

    BLOCKED:
      "Đã khóa",

    INACTIVE:
      "Không hoạt động",
  };


  return (
    statuses[status]
    ||
    status
    ||
    "Đang hoạt động"
  );
}


/* =====================================================
   STYLES
===================================================== */

const PROFILE_STYLES = `

.profile-page {

  --profile-red:
    #d71920;

  --profile-red-dark:
    #ae1016;

  --profile-red-deep:
    #8f0d13;

  --profile-red-soft:
    #fff1f2;

  --profile-red-softer:
    #fff8f8;

  --profile-red-border:
    #efcfd2;

  --profile-dark:
    #292929;

  --profile-text:
    #555555;

  --profile-muted:
    #8b8b8b;

  --profile-border:
    #e9e9e9;


  min-height:
    calc(
      100vh - 80px
    );


  padding:
    38px
    0
    60px;


  background:
    linear-gradient(
      180deg,
      #fafafa 0%,
      #ffffff 100%
    );


  color:
    var(--profile-text);
}


.profile-container {

  width:
    min(
      1180px,
      calc(
        100% - 40px
      )
    );


  margin:
    0 auto;
}


/* =====================================================
   HEADER
===================================================== */

.profile-header {

  position:
    relative;


  isolation:
    isolate;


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
    31px
    34px;


  margin-bottom:
    22px;


  border:
    1px solid
    #ead9da;


  border-radius:
    20px;


  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 69%,
      #fff5f6 100%
    );


  box-shadow:
    0 12px 35px
    rgba(
      73,
      25,
      28,
      .055
    );
}


.profile-header::before {

  content:
    "";


  position:
    absolute;


  z-index:
    -1;


  left:
    0;


  top:
    23px;


  bottom:
    23px;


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
      var(--profile-red),
      var(--profile-red-dark)
    );
}


.profile-header-decoration {

  position:
    absolute;


  z-index:
    -1;


  top:
    -150px;


  right:
    -85px;


  width:
    310px;


  height:
    310px;


  border:
    46px solid
    rgba(
      215,
      25,
      32,
      .035
    );


  border-radius:
    50%;
}


.profile-eyebrow {

  width:
    fit-content;


  min-height:
    28px;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    7px;


  padding:
    0 11px;


  margin-bottom:
    11px;


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    999px;


  background:
    var(--profile-red-soft);


  color:
    var(--profile-red);


  font-size:
    9px;


  font-weight:
    900;


  letter-spacing:
    .12em;
}


.profile-header h1 {

  margin:
    0 0 8px;


  color:
    var(--profile-dark);


  font-size:
    32px;


  font-weight:
    900;


  line-height:
    1.15;


  letter-spacing:
    -.035em;
}


.profile-header p {

  max-width:
    650px;


  margin:
    0;


  color:
    #7b7b7b;


  font-size:
    12px;


  line-height:
    1.75;
}


.profile-header-status {

  min-height:
    40px;


  flex-shrink:
    0;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    8px;


  padding:
    0 13px;


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    999px;


  background:
    #ffffff;


  color:
    #5d5d5d;


  font-size:
    9.5px;


  font-weight:
    800;


  box-shadow:
    0 5px 16px
    rgba(
      45,
      31,
      31,
      .04
    );
}


.profile-header-status > span {

  width:
    8px;


  height:
    8px;


  border-radius:
    50%;
}


.profile-header-status > span.active {

  background:
    var(--profile-red);


  box-shadow:
    0 0 0 4px
    rgba(
      215,
      25,
      32,
      .09
    );
}


.profile-header-status > span.inactive {

  background:
    #999999;
}


/* =====================================================
   LAYOUT
===================================================== */

.profile-layout {

  display:
    grid;


  grid-template-columns:
    330px
    minmax(
      0,
      1fr
    );


  gap:
    20px;
}


/* =====================================================
   SUMMARY
===================================================== */

.profile-summary-card {

  overflow:
    hidden;


  border:
    1px solid
    var(--profile-border);


  border-radius:
    18px;


  background:
    #ffffff;


  box-shadow:
    0 8px 28px
    rgba(
      48,
      30,
      31,
      .045
    );
}


.profile-summary-top {

  position:
    relative;


  display:
    flex;


  flex-direction:
    column;


  align-items:
    center;


  padding:
    38px
    25px
    29px;


  text-align:
    center;


  background:
    linear-gradient(
      180deg,
      #fff5f6 0%,
      #ffffff 100%
    );
}


.profile-summary-top::before {

  content:
    "";


  position:
    absolute;


  top:
    0;


  left:
    0;


  right:
    0;


  height:
    4px;


  background:
    linear-gradient(
      90deg,
      var(--profile-red-dark),
      var(--profile-red),
      #ef464d
    );
}


.profile-avatar {

  position:
    relative;


  width:
    96px;


  height:
    96px;


  display:
    grid;


  place-items:
    center;


  margin-bottom:
    17px;


  border:
    5px solid
    #ffffff;


  border-radius:
    26px;


  background:
    linear-gradient(
      135deg,
      #e6252d,
      var(--profile-red-dark)
    );


  color:
    #ffffff;


  font-size:
    34px;


  font-weight:
    900;


  box-shadow:
    0 14px 30px
    rgba(
      215,
      25,
      32,
      .20
    );
}


.profile-avatar-check {

  position:
    absolute;


  right:
    -5px;


  bottom:
    -4px;


  width:
    29px;


  height:
    29px;


  display:
    grid;


  place-items:
    center;


  border:
    3px solid
    #ffffff;


  border-radius:
    50%;


  background:
    var(--profile-red);


  color:
    #ffffff;
}


.profile-summary-top h2 {

  max-width:
    100%;


  margin:
    0;


  overflow:
    hidden;


  color:
    #2d2d2d;


  font-size:
    19px;


  font-weight:
    900;


  text-overflow:
    ellipsis;


  white-space:
    nowrap;
}


.profile-role-badge {

  min-height:
    29px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    6px;


  margin-top:
    10px;


  padding:
    0 10px;


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    999px;


  background:
    var(--profile-red-soft);


  color:
    var(--profile-red);


  font-size:
    9px;


  font-weight:
    850;
}


.profile-summary-divider {

  height:
    1px;


  margin:
    0 20px;


  background:
    #eeeeee;
}


.profile-summary-meta {

  padding:
    20px
    22px
    23px;
}


.profile-summary-meta > span {

  display:
    block;


  margin-bottom:
    10px;


  color:
    #9a9a9a;


  font-size:
    7.5px;


  font-weight:
    900;


  letter-spacing:
    .12em;
}


.profile-account-state {

  display:
    flex;


  align-items:
    center;


  gap:
    8px;


  min-height:
    42px;


  padding:
    0 12px;


  border:
    1px solid
    #ededed;


  border-radius:
    10px;


  background:
    #fafafa;
}


.profile-account-state i {

  width:
    8px;


  height:
    8px;


  flex-shrink:
    0;


  border-radius:
    50%;
}


.profile-account-state i.active {

  background:
    var(--profile-red);


  box-shadow:
    0 0 0 4px
    rgba(
      215,
      25,
      32,
      .09
    );
}


.profile-account-state i.inactive {

  background:
    #999999;
}


.profile-account-state strong {

  color:
    #555555;


  font-size:
    10px;


  font-weight:
    800;
}


/* =====================================================
   INFORMATION CARD
===================================================== */

.profile-information-card {

  overflow:
    hidden;


  border:
    1px solid
    var(--profile-border);


  border-radius:
    18px;


  background:
    #ffffff;


  box-shadow:
    0 8px 28px
    rgba(
      48,
      30,
      31,
      .045
    );
}


.profile-card-heading {

  position:
    relative;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    20px;


  padding:
    20px
    22px;


  border-bottom:
    1px solid
    #eee6e7;


  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fffafa
    );
}


.profile-card-heading::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    17px;


  bottom:
    17px;


  width:
    3px;


  border-radius:
    0
    999px
    999px
    0;


  background:
    var(--profile-red);
}


.profile-card-heading span {

  display:
    block;


  margin-bottom:
    5px;


  color:
    var(--profile-red);


  font-size:
    7.5px;


  font-weight:
    900;


  letter-spacing:
    .13em;
}


.profile-card-heading h2 {

  margin:
    0;


  color:
    #303030;


  font-size:
    17px;


  font-weight:
    900;
}


.profile-heading-icon {

  width:
    42px;


  height:
    42px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    11px;


  background:
    var(--profile-red-soft);


  color:
    var(--profile-red);
}


/* =====================================================
   INFORMATION
===================================================== */

.profile-information-grid {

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
    12px;


  padding:
    22px;
}


.profile-info-item {

  min-width:
    0;


  min-height:
    79px;


  display:
    flex;


  align-items:
    center;


  gap:
    12px;


  padding:
    13px
    14px;


  border:
    1px solid
    #e9e9e9;


  border-radius:
    12px;


  background:
    #fbfbfb;


  transition:
    transform .18s ease,
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.profile-info-item:hover {

  transform:
    translateY(-2px);


  border-color:
    #e9c0c3;


  background:
    #fffafa;


  box-shadow:
    0 7px 17px
    rgba(
      65,
      30,
      32,
      .055
    );
}


.profile-info-item.full {

  grid-column:
    1 / -1;
}


.profile-info-icon {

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


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    10px;


  background:
    var(--profile-red-soft);


  color:
    var(--profile-red);
}


.profile-info-item > div:last-child {

  min-width:
    0;
}


.profile-info-item span {

  display:
    block;


  margin-bottom:
    5px;


  color:
    #969696;


  font-size:
    8px;


  font-weight:
    750;


  letter-spacing:
    .03em;
}


.profile-info-item strong {

  display:
    block;


  overflow:
    hidden;


  color:
    #3d3d3d;


  font-size:
    11.5px;


  font-weight:
    800;


  text-overflow:
    ellipsis;


  white-space:
    nowrap;
}


/* =====================================================
   SECURITY NOTE
===================================================== */

.profile-security-note {

  display:
    flex;


  align-items:
    flex-start;


  gap:
    12px;


  margin:
    0 22px 22px;


  padding:
    15px;


  border:
    1px solid
    var(--profile-red-border);


  border-radius:
    12px;


  background:
    linear-gradient(
      135deg,
      #fff8f8,
      #ffffff
    );
}


.profile-security-icon {

  width:
    40px;


  height:
    40px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border-radius:
    10px;


  background:
    var(--profile-red);


  color:
    #ffffff;


  box-shadow:
    0 7px 16px
    rgba(
      215,
      25,
      32,
      .15
    );
}


.profile-security-note strong {

  display:
    block;


  color:
    #454545;


  font-size:
    10.5px;


  font-weight:
    850;
}


.profile-security-note p {

  margin:
    5px 0 0;


  color:
    #818181;


  font-size:
    9.5px;


  line-height:
    1.65;
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width:
    900px
) {

  .profile-layout {

    grid-template-columns:
      1fr;
  }


  .profile-summary-top {

    padding:
      30px;
  }


  .profile-header {

    align-items:
      flex-start;


    flex-direction:
      column;
  }
}


@media (
  max-width:
    640px
) {

  .profile-page {

    padding:
      22px
      0
      40px;
  }


  .profile-container {

    width:
      calc(
        100% - 24px
      );
  }


  .profile-header {

    padding:
      23px
      20px;


    border-radius:
      15px;
  }


  .profile-header h1 {

    font-size:
      26px;
  }


  .profile-header-status {

    width:
      100%;


    justify-content:
      center;
  }


  .profile-information-grid {

    grid-template-columns:
      1fr;


    padding:
      15px;
  }


  .profile-info-item.full {

    grid-column:
      auto;
  }


  .profile-card-heading {

    padding:
      17px;
  }


  .profile-security-note {

    margin:
      0 15px 15px;
  }
}

`;