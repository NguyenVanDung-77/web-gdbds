import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Ban,
  CheckCircle2,
  ChevronDown,
  CircleUserRound,
  KeyRound,
  LoaderCircle,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldUser,
  UserCog,
  UserRound,
  UsersRound,
} from "lucide-react";

import http from "../../api/http";

import {
  useAuth,
} from "../../context/AuthContext";


const ROLE_FILTERS = [
  {
    value: "",
    label: "Tất cả vai trò",
  },
  {
    value: "USER",
    label: "Người dùng",
  },
  {
    value: "AGENT",
    label: "Agent",
  },
  {
    value: "ADMIN",
    label: "Admin",
  },
];


const STATUS_FILTERS = [
  {
    value: "",
    label: "Tất cả trạng thái",
  },
  {
    value: "ACTIVE",
    label: "Đang hoạt động",
  },
  {
    value: "BLOCKED",
    label: "Đã khóa",
  },
];


export default function AdminUsersPage() {

  const {
    user: currentUser,
  } =
    useAuth();


  const [
    users,
    setUsers,
  ] =
    useState([]);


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


  const [
    success,
    setSuccess,
  ] =
    useState("");


  const [
    searchKeyword,
    setSearchKeyword,
  ] =
    useState("");


  const [
    roleFilter,
    setRoleFilter,
  ] =
    useState("");


  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState("");


  const [
    processing,
    setProcessing,
  ] =
    useState({
      userId: null,
      action: null,
    });


  /* =====================================================
     LOAD USERS
  ===================================================== */

  const loadUsers =
    async () => {

      try {

        setLoading(
          true
        );


        setError(
          ""
        );


        const response =
          await http.get(
            "/admin/users"
          );


        setUsers(
          Array.isArray(
            response.data
          )
            ? response.data
            : []
        );


      } catch (
        loadError
      ) {

        console.error(
          "Không tải được danh sách người dùng:",
          loadError
        );


        setError(
          getErrorMessage(
            loadError
          )
        );


      } finally {

        setLoading(
          false
        );
      }
    };


  useEffect(
    () => {

      loadUsers();

    },
    []
  );


  /* =====================================================
     STATS
  ===================================================== */

  const stats =
    useMemo(
      () => {

        return {

          total:
            users.length,

          users:
            users.filter(
              (item) =>
                item.role === "USER"
            ).length,

          agents:
            users.filter(
              (item) =>
                item.role === "AGENT"
            ).length,

          admins:
            users.filter(
              (item) =>
                item.role === "ADMIN"
            ).length,

          blocked:
            users.filter(
              (item) =>
                item.status === "BLOCKED"
            ).length,
        };
      },
      [
        users,
      ]
    );


  /* =====================================================
     FILTER
  ===================================================== */

  const filteredUsers =
    useMemo(
      () => {

        const keyword =
          searchKeyword
            .trim()
            .toLowerCase();


        return users.filter(
          (item) => {

            if (
              roleFilter
              &&
              item.role !== roleFilter
            ) {

              return false;
            }


            if (
              statusFilter
              &&
              item.status !== statusFilter
            ) {

              return false;
            }


            if (
              !keyword
            ) {

              return true;
            }


            const searchable =
              [
                item.id,
                item.fullName,
                item.email,
                item.phone,
                item.role,
                item.status,
              ]
                .filter(
                  Boolean
                )
                .join(
                  " "
                )
                .toLowerCase();


            return searchable
              .includes(
                keyword
              );
          }
        );
      },
      [
        users,
        searchKeyword,
        roleFilter,
        statusFilter,
      ]
    );


  /* =====================================================
     UPDATE LOCAL USER
  ===================================================== */

  const updateLocalUser =
    (
      updatedUser
    ) => {

      setUsers(
        (current) =>
          current.map(
            (item) =>
              item.id === updatedUser.id
                ? updatedUser
                : item
          )
      );
    };


  /* =====================================================
     CHANGE ROLE
  ===================================================== */

  const handleRoleChange =
    async (
      targetUser,
      newRole
    ) => {

      if (
        !targetUser
        ||
        !newRole
        ||
        targetUser.role === newRole
      ) {

        return;
      }


      const isCurrentUser =
        currentUser?.id != null
        &&
        Number(
          currentUser.id
        )
        ===
        Number(
          targetUser.id
        );


      if (
        isCurrentUser
      ) {

        setError(
          "Bạn không thể thay đổi quyền của chính tài khoản Admin đang đăng nhập."
        );

        return;
      }


      const confirmed =
        window.confirm(
          `Bạn có chắc muốn đổi quyền của "${targetUser.fullName}" từ ${translateRole(targetUser.role)} thành ${translateRole(newRole)} không?`
        );


      if (
        !confirmed
      ) {

        return;
      }


      try {

        setProcessing({
          userId:
            targetUser.id,

          action:
            "role",
        });


        setError(
          ""
        );


        setSuccess(
          ""
        );


        const response =
          await http.patch(
            `/admin/users/${targetUser.id}/role`,
            {
              role:
                newRole,
            }
          );


        updateLocalUser(
          response.data
        );


        setSuccess(
          `Đã đổi quyền của ${response.data.fullName} thành ${translateRole(response.data.role)}.`
        );


      } catch (
        changeError
      ) {

        console.error(
          "Không đổi được role:",
          changeError
        );


        setError(
          getErrorMessage(
            changeError
          )
        );


      } finally {

        setProcessing({
          userId: null,
          action: null,
        });
      }
    };


  /* =====================================================
     CHANGE STATUS
  ===================================================== */

  const handleStatusChange =
    async (
      targetUser
    ) => {

      if (
        !targetUser
      ) {

        return;
      }


      const isCurrentUser =
        currentUser?.id != null
        &&
        Number(
          currentUser.id
        )
        ===
        Number(
          targetUser.id
        );


      if (
        isCurrentUser
      ) {

        setError(
          "Bạn không thể khóa tài khoản Admin đang đăng nhập."
        );

        return;
      }


      const newStatus =
        targetUser.status === "ACTIVE"
          ? "BLOCKED"
          : "ACTIVE";


      const actionText =
        newStatus === "BLOCKED"
          ? "khóa"
          : "mở khóa";


      const confirmed =
        window.confirm(
          `Bạn có chắc muốn ${actionText} tài khoản "${targetUser.fullName}" không?`
        );


      if (
        !confirmed
      ) {

        return;
      }


      try {

        setProcessing({
          userId:
            targetUser.id,

          action:
            "status",
        });


        setError(
          ""
        );


        setSuccess(
          ""
        );


        const response =
          await http.patch(
            `/admin/users/${targetUser.id}/status`,
            {
              status:
                newStatus,
            }
          );


        updateLocalUser(
          response.data
        );


        setSuccess(
          newStatus === "BLOCKED"
            ? `Đã khóa tài khoản ${response.data.fullName}.`
            : `Đã mở khóa tài khoản ${response.data.fullName}.`
        );


      } catch (
        changeError
      ) {

        console.error(
          "Không đổi được trạng thái:",
          changeError
        );


        setError(
          getErrorMessage(
            changeError
          )
        );


      } finally {

        setProcessing({
          userId: null,
          action: null,
        });
      }
    };


  /* =====================================================
     PAGE
  ===================================================== */

  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <div className="au-page">

        {/* ===============================================
            HEADER
        =============================================== */}

        <section className="au-header">

          <div>

            <div className="au-eyebrow">

              <ShieldCheck
                size={15}
              />

              QUẢN TRỊ HỆ THỐNG

            </div>


            <h1>
              Quản lý người dùng
            </h1>


            <p>
              Theo dõi tài khoản, phân quyền
              User / Agent / Admin và quản lý
              trạng thái hoạt động của người dùng.
            </p>

          </div>


          <button
            type="button"
            className="au-refresh"
            onClick={
              loadUsers
            }
            disabled={
              loading
            }
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? "au-spin"
                  : ""
              }
            />

            Làm mới

          </button>

        </section>


        {/* ===============================================
            STATS
        =============================================== */}

        <section className="au-stats">

          <StatCard
            icon={
              <UsersRound />
            }
            label="Tổng tài khoản"
            value={
              stats.total
            }
            variant="blue"
          />


          <StatCard
            icon={
              <UserRound />
            }
            label="Người dùng"
            value={
              stats.users
            }
            variant="cyan"
          />


          <StatCard
            icon={
              <UserCog />
            }
            label="Agent"
            value={
              stats.agents
            }
            variant="purple"
          />


          <StatCard
            icon={
              <ShieldUser />
            }
            label="Admin"
            value={
              stats.admins
            }
            variant="green"
          />


          <StatCard
            icon={
              <Ban />
            }
            label="Bị khóa"
            value={
              stats.blocked
            }
            variant="red"
          />

        </section>


        {/* ===============================================
            MESSAGES
        =============================================== */}

        {error && (

          <div className="au-alert au-alert-error">

            <Ban
              size={19}
            />

            <span>
              {error}
            </span>

          </div>
        )}


        {success && (

          <div className="au-alert au-alert-success">

            <CheckCircle2
              size={19}
            />

            <span>
              {success}
            </span>

          </div>
        )}


        {/* ===============================================
            FILTER BAR
        =============================================== */}

        <section className="au-toolbar">

          <div className="au-search">

            <Search
              size={18}
            />


            <input
              type="text"
              value={
                searchKeyword
              }
              onChange={
                (event) =>
                  setSearchKeyword(
                    event.target.value
                  )
              }
              placeholder="Tìm theo tên, email, số điện thoại..."
            />

          </div>


          <FilterSelect
            value={
              roleFilter
            }
            onChange={
              setRoleFilter
            }
            options={
              ROLE_FILTERS
            }
          />


          <FilterSelect
            value={
              statusFilter
            }
            onChange={
              setStatusFilter
            }
            options={
              STATUS_FILTERS
            }
          />

        </section>


        {/* ===============================================
            CONTENT
        =============================================== */}

        <section className="au-panel">

          <div className="au-panel-header">

            <div>

              <span>
                DANH SÁCH TÀI KHOẢN
              </span>


              <h2>

                {
                  filteredUsers.length
                }

                {" "}

                người dùng

              </h2>

            </div>


            <div className="au-panel-status">

              <span />

              Dữ liệu hệ thống

            </div>

          </div>


          {/* LOADING */}

          {loading && (

            <div className="au-state">

              <LoaderCircle
                size={31}
                className="au-spin"
              />

              <strong>
                Đang tải danh sách tài khoản...
              </strong>

            </div>
          )}


          {/* EMPTY */}

          {
            !loading
            &&
            filteredUsers.length === 0
            && (

              <div className="au-state">

                <CircleUserRound
                  size={42}
                />


                <strong>
                  Không tìm thấy tài khoản
                </strong>


                <span>
                  Hãy thử thay đổi từ khóa hoặc bộ lọc.
                </span>

              </div>
            )
          }


          {/* TABLE */}

          {
            !loading
            &&
            filteredUsers.length > 0
            && (

              <div className="au-table-wrap">

                <table className="au-table">

                  <thead>

                    <tr>

                      <th>
                        Người dùng
                      </th>

                      <th>
                        Liên hệ
                      </th>

                      <th>
                        Vai trò
                      </th>

                      <th>
                        Trạng thái
                      </th>

                      <th>
                        Ngày tạo
                      </th>

                      <th>
                        Thao tác
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {filteredUsers.map(
                      (item) => {

                        const isCurrentUser =
                          currentUser?.id != null
                          &&
                          Number(
                            currentUser.id
                          )
                          ===
                          Number(
                            item.id
                          );


                        const changingRole =
                          processing.userId
                          === item.id
                          &&
                          processing.action
                          === "role";


                        const changingStatus =
                          processing.userId
                          === item.id
                          &&
                          processing.action
                          === "status";


                        return (

                          <tr
                            key={
                              item.id
                            }
                          >

                            {/* USER */}

                            <td>

                              <div className="au-user-cell">

                                <UserAvatar
                                  user={
                                    item
                                  }
                                />


                                <div>

                                  <div className="au-user-name">

                                    <strong>

                                      {
                                        item.fullName
                                        ||
                                        "Chưa cập nhật"
                                      }

                                    </strong>


                                    {isCurrentUser && (

                                      <span className="au-you">
                                        Bạn
                                      </span>
                                    )}

                                  </div>


                                  <small>
                                    ID #{item.id}
                                  </small>

                                </div>

                              </div>

                            </td>


                            {/* CONTACT */}

                            <td>

                              <div className="au-contact">

                                <span>

                                  <Mail
                                    size={14}
                                  />

                                  {item.email}

                                </span>


                                <span>

                                  <Phone
                                    size={14}
                                  />

                                  {
                                    item.phone
                                    ||
                                    "Chưa có SĐT"
                                  }

                                </span>

                              </div>

                            </td>


                            {/* ROLE */}

                            <td>

                              <div className="au-role-control">

                                <RoleBadge
                                  role={
                                    item.role
                                  }
                                />


                                <div className="au-role-select-wrap">

                                  <select
                                    value={
                                      item.role
                                    }
                                    disabled={
                                      changingRole
                                      ||
                                      isCurrentUser
                                    }
                                    onChange={
                                      (event) =>
                                        handleRoleChange(
                                          item,
                                          event.target.value
                                        )
                                    }
                                  >

                                    <option value="USER">
                                      USER
                                    </option>

                                    <option value="AGENT">
                                      AGENT
                                    </option>

                                    <option value="ADMIN">
                                      ADMIN
                                    </option>

                                  </select>


                                  {
                                    changingRole
                                      ? (

                                        <LoaderCircle
                                          size={15}
                                          className="au-spin"
                                        />

                                      )
                                      : (

                                        <ChevronDown
                                          size={15}
                                        />
                                      )
                                  }

                                </div>

                              </div>

                            </td>


                            {/* STATUS */}

                            <td>

                              <StatusBadge
                                status={
                                  item.status
                                }
                              />

                            </td>


                            {/* CREATED */}

                            <td>

                              <div className="au-date">

                                <strong>

                                  {
                                    formatDate(
                                      item.createdAt
                                    )
                                  }

                                </strong>


                                <span>

                                  {
                                    formatTime(
                                      item.createdAt
                                    )
                                  }

                                </span>

                              </div>

                            </td>


                            {/* ACTION */}

                            <td>

                              <button
                                type="button"
                                className={
                                  item.status === "ACTIVE"
                                    ? "au-status-button danger"
                                    : "au-status-button success"
                                }
                                disabled={
                                  changingStatus
                                  ||
                                  isCurrentUser
                                }
                                onClick={
                                  () =>
                                    handleStatusChange(
                                      item
                                    )
                                }
                              >

                                {
                                  changingStatus
                                    ? (

                                      <LoaderCircle
                                        size={15}
                                        className="au-spin"
                                      />

                                    )
                                    : item.status === "ACTIVE"
                                      ? (

                                        <Ban
                                          size={15}
                                        />

                                      )
                                      : (

                                        <CheckCircle2
                                          size={15}
                                        />
                                      )
                                }


                                {
                                  item.status === "ACTIVE"
                                    ? "Khóa"
                                    : "Mở khóa"
                                }

                              </button>

                            </td>

                          </tr>
                        );
                      }
                    )}

                  </tbody>

                </table>

              </div>
            )
          }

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
  variant,
}) {

  return (

    <article
      className={
        `au-stat au-stat-${variant}`
      }
    >

      <div className="au-stat-icon">
        {icon}
      </div>


      <div>

        <strong>
          {value}
        </strong>

        <span>
          {label}
        </span>

      </div>

    </article>
  );
}


/* =====================================================
   FILTER
===================================================== */

function FilterSelect({
  value,
  onChange,
  options,
}) {

  return (

    <div className="au-filter">

      <select
        value={
          value
        }
        onChange={
          (event) =>
            onChange(
              event.target.value
            )
        }
      >

        {options.map(
          (option) => (

            <option
              key={
                option.value
                ||
                "all"
              }
              value={
                option.value
              }
            >

              {option.label}

            </option>
          )
        )}

      </select>


      <ChevronDown
        size={16}
      />

    </div>
  );
}


/* =====================================================
   AVATAR
===================================================== */

function UserAvatar({
  user,
}) {

  if (
    user.avatarUrl
  ) {

    return (

      <img
        className="au-avatar"
        src={
          user.avatarUrl
        }
        alt={
          user.fullName
          ||
          "User"
        }
      />
    );
  }


  return (

    <div className="au-avatar au-avatar-fallback">

      {
        getInitials(
          user.fullName
        )
      }

    </div>
  );
}


/* =====================================================
   ROLE BADGE
===================================================== */

function RoleBadge({
  role,
}) {

  return (

    <span
      className={
        `au-role-badge au-role-${role?.toLowerCase()}`
      }
    >

      {
        role === "ADMIN"
          ? (

            <ShieldCheck
              size={13}
            />

          )
          : role === "AGENT"
            ? (

              <KeyRound
                size={13}
              />

            )
            : (

              <UserRound
                size={13}
              />
            )
      }


      {
        translateRole(
          role
        )
      }

    </span>
  );
}


/* =====================================================
   STATUS BADGE
===================================================== */

function StatusBadge({
  status,
}) {

  const active =
    status === "ACTIVE";


  return (

    <span
      className={
        active
          ? "au-status active"
          : "au-status blocked"
      }
    >

      <span />


      {
        active
          ? "Hoạt động"
          : "Đã khóa"
      }

    </span>
  );
}


/* =====================================================
   HELPERS
===================================================== */

function translateRole(
  role
) {

  const map = {

    USER:
      "Người dùng",

    AGENT:
      "Agent",

    ADMIN:
      "Admin",
  };


  return (
    map[role]
    ||
    role
    ||
    "Không xác định"
  );
}


function getInitials(
  fullName
) {

  if (
    !fullName
  ) {

    return "U";
  }


  const parts =
    fullName
      .trim()
      .split(
        /\s+/
      );


  if (
    parts.length === 1
  ) {

    return parts[0]
      .charAt(0)
      .toUpperCase();
  }


  return (
    parts[0]
      .charAt(0)
    +
    parts[
      parts.length - 1
    ]
      .charAt(0)
  )
    .toUpperCase();
}


function formatDate(
  value
) {

  if (
    !value
  ) {

    return "—";
  }


  const date =
    new Date(
      value
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "—";
  }


  return new Intl.DateTimeFormat(
    "vi-VN",
    {
      day:
        "2-digit",

      month:
        "2-digit",

      year:
        "numeric",
    }
  )
    .format(
      date
    );
}


function formatTime(
  value
) {

  if (
    !value
  ) {

    return "";
  }


  const date =
    new Date(
      value
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return "";
  }


  return new Intl.DateTimeFormat(
    "vi-VN",
    {
      hour:
        "2-digit",

      minute:
        "2-digit",
    }
  )
    .format(
      date
    );
}


function getErrorMessage(
  error
) {

  const data =
    error?.response?.data;


  if (
    typeof data === "string"
    &&
    data.trim()
  ) {

    return data;
  }


  if (
    data?.message
  ) {

    return data.message;
  }


  if (
    Array.isArray(
      data?.errors
    )
    &&
    data.errors.length > 0
  ) {

    const first =
      data.errors[0];


    if (
      typeof first === "string"
    ) {

      return first;
    }


    if (
      first?.defaultMessage
    ) {

      return first.defaultMessage;
    }


    if (
      first?.message
    ) {

      return first.message;
    }
  }


  if (
    error?.response?.status
    === 403
  ) {

    return "Bạn không có quyền thực hiện thao tác này.";
  }


  return "Có lỗi xảy ra. Vui lòng thử lại.";
}


/* =====================================================
   CSS
===================================================== */

const PAGE_STYLES = `

.au-page {

  --au-red:
    #d71920;

  --au-red-dark:
    #ad1016;

  --au-red-deep:
    #8f0d13;

  --au-red-soft:
    #fff1f2;

  --au-red-softer:
    #fff8f8;

  --au-red-border:
    #efcdd0;

  --au-text:
    #2e2e2e;

  --au-muted:
    #858585;

  --au-border:
    #e9e9e9;

  --au-surface:
    #ffffff;


  width:
    100%;

  max-width:
    100%;

  min-width:
    0;


  box-sizing:
    border-box;


  padding:
    24px
    26px
    36px;


  color:
    var(--au-text);
}


/* =========================================================
   HEADER
========================================================= */

.au-header {

  position:
    relative;

  isolation:
    isolate;

  overflow:
    hidden;


  display:
    flex;

  justify-content:
    space-between;

  align-items:
    center;

  gap:
    24px;


  width:
    100%;


  box-sizing:
    border-box;


  padding:
    29px
    31px;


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
      #ffffff 70%,
      #fff5f6 100%
    );


  box-shadow:
    0 10px 32px
    rgba(
      78,
      28,
      31,
      .055
    );
}


.au-header::before {

  content:
    "";


  position:
    absolute;

  z-index:
    -1;


  top:
    -135px;

  right:
    -80px;


  width:
    295px;

  height:
    295px;


  border:
    44px solid
    rgba(
      215,
      25,
      32,
      .035
    );


  border-radius:
    50%;
}


.au-header::after {

  content:
    "";


  position:
    absolute;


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
      var(--au-red),
      var(--au-red-dark)
    );
}


.au-eyebrow {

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


  margin-bottom:
    11px;


  padding:
    0
    10px;


  border:
    1px solid
    var(--au-red-border);


  border-radius:
    999px;


  background:
    var(--au-red-soft);


  color:
    var(--au-red);


  font-size:
    9px;

  font-weight:
    900;

  letter-spacing:
    .12em;
}


.au-header h1 {

  margin:
    0
    0
    8px;


  color:
    #282828;


  font-size:
    31px;

  font-weight:
    900;


  line-height:
    1.18;


  letter-spacing:
    -.032em;
}


.au-header p {

  max-width:
    690px;


  margin:
    0;


  color:
    #777777;


  font-size:
    11.5px;


  line-height:
    1.75;
}


.au-refresh {

  min-height:
    45px;


  flex-shrink:
    0;


  display:
    inline-flex;

  align-items:
    center;

  justify-content:
    center;

  gap:
    8px;


  padding:
    0
    17px;


  border:
    1px solid
    var(--au-red);


  border-radius:
    10px;


  background:
    linear-gradient(
      135deg,
      #e3232b,
      var(--au-red)
    );


  color:
    #ffffff;


  font-family:
    inherit;


  font-size:
    10.5px;

  font-weight:
    850;


  cursor:
    pointer;


  box-shadow:
    0 8px 20px
    rgba(
      215,
      25,
      32,
      .17
    );


  transition:
    transform .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.au-refresh:hover:not(:disabled) {

  transform:
    translateY(-1px);


  background:
    var(--au-red-dark);


  box-shadow:
    0 11px 24px
    rgba(
      215,
      25,
      32,
      .23
    );
}


.au-refresh:disabled {

  opacity:
    .55;


  cursor:
    default;
}


/* =========================================================
   STATS
========================================================= */

.au-stats {

  display:
    grid;


  grid-template-columns:
    repeat(
      5,
      minmax(
        0,
        1fr
      )
    );


  gap:
    12px;


  width:
    100%;


  box-sizing:
    border-box;


  margin-bottom:
    22px;
}


.au-stat {

  position:
    relative;


  overflow:
    hidden;


  min-width:
    0;


  display:
    flex;

  align-items:
    center;

  gap:
    12px;


  padding:
    17px
    18px;


  border:
    1px solid
    var(--au-border);


  border-radius:
    14px;


  background:
    #ffffff;


  box-shadow:
    0 5px 18px
    rgba(
      45,
      28,
      29,
      .035
    );


  transition:
    transform .18s ease,
    border-color .18s ease,
    box-shadow .18s ease;
}


.au-stat::before {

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
    3px;


  background:
    var(--au-red);
}


.au-stat::after {

  content:
    "";


  position:
    absolute;


  right:
    -35px;

  top:
    -35px;


  width:
    78px;

  height:
    78px;


  border-radius:
    50%;


  background:
    rgba(
      215,
      25,
      32,
      .035
    );
}


.au-stat:hover {

  transform:
    translateY(-2px);


  border-color:
    #e8c3c6;


  box-shadow:
    0 10px 26px
    rgba(
      76,
      28,
      30,
      .075
    );
}


.au-stat-icon {

  position:
    relative;

  z-index:
    1;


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
    #efcfd2;


  border-radius:
    11px;


  background:
    var(--au-red-soft);


  color:
    var(--au-red);
}


.au-stat-icon svg {

  width:
    19px;

  height:
    19px;
}


.au-stat > div:last-child {

  position:
    relative;

  z-index:
    1;


  min-width:
    0;
}


.au-stat strong {

  display:
    block;


  margin-bottom:
    4px;


  color:
    #2e2e2e;


  font-size:
    22px;

  font-weight:
    900;


  line-height:
    1;


  letter-spacing:
    -.03em;
}


.au-stat span {

  color:
    #858585;


  font-size:
    9.5px;

  font-weight:
    700;
}


.au-stat-blue .au-stat-icon,
.au-stat-cyan .au-stat-icon,
.au-stat-purple .au-stat-icon,
.au-stat-green .au-stat-icon,
.au-stat-red .au-stat-icon {

  border-color:
    #efcfd2;


  background:
    var(--au-red-soft);


  color:
    var(--au-red);
}


/* =========================================================
   ALERT
========================================================= */

.au-alert {

  display:
    flex;

  align-items:
    flex-start;

  gap:
    9px;


  padding:
    12px
    14px;


  margin-bottom:
    16px;


  border:
    1px solid;


  border-radius:
    10px;


  font-size:
    10.5px;

  font-weight:
    650;


  line-height:
    1.6;
}


.au-alert svg {

  flex-shrink:
    0;
}


.au-alert-error {

  border-color:
    #efb5b9;


  background:
    #fff0f1;


  color:
    #a60f16;
}


.au-alert-success {

  border-color:
    #efd0d2;


  background:
    #fff8f8;


  color:
    #8e1117;
}


/* =========================================================
   TOOLBAR
========================================================= */

.au-toolbar {

  display:
    grid;


  grid-template-columns:
    minmax(
      280px,
      1fr
    )
    220px
    220px;


  gap:
    10px;


  width:
    100%;


  box-sizing:
    border-box;


  margin-bottom:
    18px;


  padding:
    11px;


  border:
    1px solid
    var(--au-border);


  border-radius:
    13px;


  background:
    #ffffff;


  box-shadow:
    0 4px 16px
    rgba(
      35,
      30,
      30,
      .025
    );
}


.au-search,
.au-filter {

  min-width:
    0;


  min-height:
    44px;


  display:
    flex;

  align-items:
    center;


  box-sizing:
    border-box;


  border:
    1px solid
    #e1e1e1;


  border-radius:
    9px;


  background:
    #fafafa;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.au-search:focus-within,
.au-filter:focus-within {

  border-color:
    #dda0a4;


  background:
    #ffffff;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .055
    );
}


.au-search {

  gap:
    9px;


  padding:
    0
    13px;
}


.au-search svg {

  flex-shrink:
    0;


  color:
    var(--au-red);
}


.au-search input {

  width:
    100%;


  min-width:
    0;


  padding:
    11px
    0;


  border:
    none;


  outline:
    none;


  background:
    transparent;


  color:
    #3f3f3f;


  font-family:
    inherit;


  font-size:
    11px;
}


.au-search input::placeholder {

  color:
    #a5a5a5;
}


.au-filter {

  position:
    relative;


  padding:
    0
    12px;
}


.au-filter select {

  width:
    100%;


  min-height:
    42px;


  padding:
    0 28px 0 2px;


  border:
    none;


  outline:
    none;


  appearance:
    none;


  background:
    transparent;


  color:
    #555555;


  font-family:
    inherit;


  font-size:
    10.5px;

  font-weight:
    750;


  cursor:
    pointer;
}


.au-filter svg {

  position:
    absolute;


  right:
    12px;


  pointer-events:
    none;


  color:
    var(--au-red);
}


/* =========================================================
   PANEL
========================================================= */

.au-panel {

  width:
    100%;


  min-width:
    0;


  box-sizing:
    border-box;


  overflow:
    hidden;


  border:
    1px solid
    var(--au-border);


  border-radius:
    16px;


  background:
    #ffffff;


  box-shadow:
    0 8px 28px
    rgba(
      50,
      28,
      29,
      .04
    );
}


.au-panel-header {

  position:
    relative;


  display:
    flex;

  justify-content:
    space-between;

  align-items:
    center;

  gap:
    18px;


  box-sizing:
    border-box;


  padding:
    18px
    21px;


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


.au-panel-header::before {

  content:
    "";


  position:
    absolute;


  left:
    0;

  top:
    15px;

  bottom:
    15px;


  width:
    3px;


  border-radius:
    0
    999px
    999px
    0;


  background:
    var(--au-red);
}


.au-panel-header
> div:first-child
> span {

  display:
    block;


  margin-bottom:
    4px;


  color:
    var(--au-red);


  font-size:
    7.5px;

  font-weight:
    900;


  letter-spacing:
    .13em;
}


.au-panel-header h2 {

  margin:
    0;


  color:
    #303030;


  font-size:
    16px;

  font-weight:
    900;
}


.au-panel-status {

  display:
    flex;

  align-items:
    center;

  gap:
    7px;


  color:
    #777777;


  font-size:
    9.5px;
}


.au-panel-status > span {

  width:
    7px;

  height:
    7px;


  border-radius:
    999px;


  background:
    var(--au-red);


  box-shadow:
    0 0 0 4px
    rgba(
      215,
      25,
      32,
      .08
    );
}


/* =========================================================
   TABLE
========================================================= */

.au-table-wrap {

  width:
    100%;


  max-width:
    100%;


  overflow-x:
    auto;


  scrollbar-width:
    thin;


  scrollbar-color:
    #d6d6d6
    #f7f7f7;
}


.au-table-wrap::-webkit-scrollbar {

  height:
    8px;
}


.au-table-wrap::-webkit-scrollbar-track {

  background:
    #f7f7f7;
}


.au-table-wrap::-webkit-scrollbar-thumb {

  border:
    2px solid
    #f7f7f7;


  border-radius:
    999px;


  background:
    #d2d2d2;
}


.au-table {

  width:
    100%;


  min-width:
    990px;


  border-collapse:
    collapse;
}


.au-table th {

  padding:
    12px
    16px;


  border-bottom:
    1px solid
    #ecdfe0;


  background:
    #fff6f7;


  color:
    #796669;


  font-size:
    8.5px;

  font-weight:
    900;


  letter-spacing:
    .06em;


  text-align:
    left;


  text-transform:
    uppercase;


  white-space:
    nowrap;
}


.au-table td {

  padding:
    14px
    16px;


  border-bottom:
    1px solid
    #f0f0f0;


  color:
    #555555;


  vertical-align:
    middle;


  transition:
    background .15s ease;
}


.au-table tbody tr:last-child td {

  border-bottom:
    0;
}


.au-table tbody tr:hover td {

  background:
    #fffafa;
}


/* =========================================================
   USER
========================================================= */

.au-user-cell {

  display:
    flex;

  align-items:
    center;

  gap:
    10px;


  min-width:
    185px;
}


.au-avatar {

  width:
    41px;

  height:
    41px;


  flex-shrink:
    0;


  border:
    1px solid
    #efcfd2;


  border-radius:
    11px;


  object-fit:
    cover;


  box-shadow:
    0 4px 12px
    rgba(
      76,
      27,
      30,
      .06
    );
}


.au-avatar-fallback {

  display:
    grid;

  place-items:
    center;


  background:
    linear-gradient(
      135deg,
      #e52931,
      var(--au-red-dark)
    );


  color:
    #ffffff;


  font-size:
    10px;

  font-weight:
    900;
}


.au-user-name {

  display:
    flex;

  align-items:
    center;

  gap:
    7px;
}


.au-user-name strong {

  max-width:
    160px;


  overflow:
    hidden;


  color:
    #343434;


  font-size:
    11px;

  font-weight:
    850;


  white-space:
    nowrap;


  text-overflow:
    ellipsis;
}


.au-user-cell small {

  display:
    block;


  margin-top:
    3px;


  color:
    #969696;


  font-size:
    8.5px;
}


.au-you {

  padding:
    3px
    6px;


  border:
    1px solid
    #efcfd2;


  border-radius:
    999px;


  background:
    var(--au-red-soft);


  color:
    var(--au-red);


  font-size:
    7px;

  font-weight:
    900;
}


/* =========================================================
   CONTACT
========================================================= */

.au-contact {

  display:
    grid;


  gap:
    5px;


  min-width:
    190px;
}


.au-contact span {

  display:
    flex;

  align-items:
    center;

  gap:
    6px;


  color:
    #6f6f6f;


  font-size:
    9.5px;
}


.au-contact svg {

  flex-shrink:
    0;


  color:
    var(--au-red);
}


/* =========================================================
   ROLE
========================================================= */

.au-role-control {

  display:
    flex;

  flex-direction:
    column;

  align-items:
    flex-start;


  gap:
    6px;
}


.au-role-badge {

  min-height:
    25px;


  display:
    inline-flex;

  align-items:
    center;

  gap:
    5px;


  padding:
    0
    8px;


  border:
    1px solid
    #efcfd2;


  border-radius:
    999px;


  background:
    #fff8f8;


  color:
    var(--au-red);


  font-size:
    8px;

  font-weight:
    850;
}


.au-role-user {

  background:
    #ffffff;


  color:
    #765f61;
}


.au-role-agent {

  background:
    var(--au-red-soft);


  color:
    var(--au-red);
}


.au-role-admin {

  border-color:
    var(--au-red);


  background:
    var(--au-red);


  color:
    #ffffff;
}


.au-role-select-wrap {

  position:
    relative;


  min-width:
    112px;


  display:
    flex;

  align-items:
    center;
}


.au-role-select-wrap select {

  width:
    100%;


  min-height:
    31px;


  padding:
    0 29px 0 9px;


  border:
    1px solid
    #dddddd;


  border-radius:
    8px;


  outline:
    none;


  appearance:
    none;


  background:
    #ffffff;


  color:
    #4f4f4f;


  font-family:
    inherit;


  font-size:
    8.5px;

  font-weight:
    750;


  cursor:
    pointer;


  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}


.au-role-select-wrap select:focus {

  border-color:
    #dfa0a5;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .05
    );
}


.au-role-select-wrap select:disabled {

  cursor:
    not-allowed;


  opacity:
    .55;
}


.au-role-select-wrap svg {

  position:
    absolute;


  right:
    8px;


  color:
    var(--au-red);


  pointer-events:
    none;
}


/* =========================================================
   STATUS
========================================================= */

.au-status {

  min-height:
    27px;


  display:
    inline-flex;

  align-items:
    center;

  gap:
    6px;


  padding:
    0
    9px;


  border:
    1px solid
    #ececec;


  border-radius:
    999px;


  background:
    #ffffff;


  font-size:
    8.5px;

  font-weight:
    800;


  white-space:
    nowrap;
}


.au-status > span {

  width:
    6px;

  height:
    6px;


  border-radius:
    999px;
}


.au-status.active {

  border-color:
    #efcfd2;


  background:
    #fff8f8;


  color:
    var(--au-red);
}


.au-status.active > span {

  background:
    var(--au-red);


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.au-status.blocked {

  border-color:
    #dfafb3;


  background:
    #fff0f1;


  color:
    var(--au-red-dark);
}


.au-status.blocked > span {

  background:
    var(--au-red-dark);
}


/* =========================================================
   DATE
========================================================= */

.au-date strong,
.au-date span {

  display:
    block;
}


.au-date strong {

  margin-bottom:
    2px;


  color:
    #4a4a4a;


  font-size:
    9.5px;
}


.au-date span {

  color:
    #999999;


  font-size:
    8px;
}


/* =========================================================
   STATUS BUTTON
========================================================= */

.au-status-button {

  min-width:
    86px;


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
    0
    10px;


  border:
    1px solid;


  border-radius:
    8px;


  background:
    #ffffff;


  font-family:
    inherit;


  font-size:
    9px;

  font-weight:
    800;


  cursor:
    pointer;


  transition:
    transform .15s ease,
    background .15s ease,
    border-color .15s ease,
    color .15s ease,
    box-shadow .15s ease;
}


.au-status-button:hover:not(:disabled) {

  transform:
    translateY(-1px);
}


.au-status-button.danger {

  border-color:
    #efb8bc;


  background:
    #fff7f7;


  color:
    var(--au-red);
}


.au-status-button.danger:hover:not(:disabled) {

  border-color:
    var(--au-red);


  background:
    var(--au-red);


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


.au-status-button.success {

  border-color:
    var(--au-red);


  background:
    var(--au-red);


  color:
    #ffffff;
}


.au-status-button.success:hover:not(:disabled) {

  background:
    var(--au-red-dark);
}


.au-status-button:disabled {

  opacity:
    .42;


  cursor:
    not-allowed;
}


/* =========================================================
   STATE
========================================================= */

.au-state {

  min-height:
    280px;


  display:
    flex;

  flex-direction:
    column;

  align-items:
    center;

  justify-content:
    center;


  padding:
    40px;


  color:
    #999999;


  text-align:
    center;
}


.au-state > svg {

  color:
    var(--au-red);
}


.au-state strong {

  margin-top:
    12px;


  color:
    #4a4a4a;


  font-size:
    12.5px;
}


.au-state span {

  margin-top:
    5px;


  font-size:
    10px;
}


/* =========================================================
   SPINNER
========================================================= */

.au-spin {

  animation:
    auSpin
    .8s
    linear
    infinite;
}


@keyframes auSpin {

  to {

    transform:
      rotate(
        360deg
      );
  }
}


/* =========================================================
   RESPONSIVE - LAPTOP
========================================================= */

@media (
  max-width:
    1350px
) {

  .au-page {

    padding:
      22px
      22px
      32px;
  }


  .au-stats {

    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .au-toolbar {

    grid-template-columns:
      minmax(
        240px,
        1fr
      )
      190px
      190px;
  }
}


/* =========================================================
   RESPONSIVE - TABLET
========================================================= */

@media (
  max-width:
    900px
) {

  .au-page {

    padding:
      18px;
  }


  .au-header {

    align-items:
      stretch;


    flex-direction:
      column;


    padding:
      25px;
  }


  .au-refresh {

    width:
      100%;
  }


  .au-toolbar {

    grid-template-columns:
      1fr;
  }


  .au-stats {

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


/* =========================================================
   RESPONSIVE - MOBILE
========================================================= */

@media (
  max-width:
    560px
) {

  .au-page {

    padding:
      12px;
  }


  .au-header {

    padding:
      21px
      20px;


    border-radius:
      15px;
  }


  .au-header h1 {

    font-size:
      25px;
  }


  .au-stats {

    grid-template-columns:
      1fr
      1fr;


    gap:
      9px;
  }


  .au-stat {

    padding:
      13px;
  }


  .au-stat-icon {

    width:
      37px;


    height:
      37px;
  }


  .au-panel {

    border-radius:
      13px;
  }


  .au-panel-header {

    padding:
      15px
      16px;
  }
}

`;