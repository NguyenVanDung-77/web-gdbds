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

import http
  from "../../api/http";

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


  // =====================================================
  // LOAD USERS
  // =====================================================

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


  useEffect(() => {

    loadUsers();

  }, []);


  // =====================================================
  // STATS
  // =====================================================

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


  // =====================================================
  // FILTER
  // =====================================================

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


  // =====================================================
  // UPDATE LOCAL USER
  // =====================================================

  const updateLocalUser =
    (updatedUser) => {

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


  // =====================================================
  // CHANGE ROLE
  // =====================================================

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


  // =====================================================
  // CHANGE STATUS
  // =====================================================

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


  // =====================================================
  // PAGE
  // =====================================================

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

/* =========================================================
   PAGE WRAPPER
========================================================= */

.au-page {
  width: 100%;
  max-width: 100%;
  min-width: 0;

  box-sizing: border-box;

  padding:
    24px
    26px
    36px
    26px;

  color: #0f172a;
}


/* =========================================================
   HEADER
========================================================= */

.au-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;

  width: 100%;

  box-sizing: border-box;

  padding: 30px 32px;

  margin-bottom: 22px;

  border-radius: 24px;

  background:
    linear-gradient(
      135deg,
      #0f172a 0%,
      #172554 55%,
      #1d4ed8 100%
    );

  color: #fff;

  box-shadow:
    0 20px 45px rgba(15,23,42,.15);
}


.au-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  margin-bottom: 12px;

  padding: 6px 10px;

  border:
    1px solid rgba(255,255,255,.18);

  border-radius: 999px;

  background:
    rgba(255,255,255,.1);

  font-size: 10px;
  font-weight: 800;

  letter-spacing: .11em;
}


.au-header h1 {
  margin:
    0 0 8px;

  font-size: 32px;

  line-height: 1.2;

  letter-spacing: -.035em;
}


.au-header p {
  max-width: 680px;

  margin: 0;

  color:
    rgba(255,255,255,.72);

  font-size: 13px;

  line-height: 1.7;
}


.au-refresh {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  flex-shrink: 0;

  min-height: 44px;

  padding:
    11px 17px;

  border: none;

  border-radius: 12px;

  background: #fff;

  color: #0f172a;

  font-size: 12px;

  font-weight: 750;

  cursor: pointer;

  box-shadow:
    0 8px 20px rgba(15,23,42,.12);

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}


.au-refresh:hover:not(:disabled) {
  transform:
    translateY(-1px);

  box-shadow:
    0 12px 26px rgba(15,23,42,.16);
}


.au-refresh:disabled {
  opacity: .65;

  cursor: default;
}


/* =========================================================
   STATS
========================================================= */

.au-stats {
  display: grid;

  grid-template-columns:
    repeat(5, minmax(0, 1fr));

  gap: 14px;

  width: 100%;

  box-sizing: border-box;

  margin-bottom: 22px;
}


.au-stat {
  display: flex;
  align-items: center;
  gap: 12px;

  min-width: 0;

  padding: 18px;

  box-sizing: border-box;

  border:
    1px solid #e8edf4;

  border-radius: 18px;

  background: #fff;

  box-shadow:
    0 5px 18px rgba(15,23,42,.04);

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}


.au-stat:hover {
  transform:
    translateY(-2px);

  box-shadow:
    0 10px 25px rgba(15,23,42,.075);
}


.au-stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 43px;
  height: 43px;

  flex-shrink: 0;

  border-radius: 13px;
}


.au-stat-icon svg {
  width: 19px;
  height: 19px;
}


.au-stat strong {
  display: block;

  margin-bottom: 3px;

  color: #0f172a;

  font-size: 22px;

  line-height: 1.1;
}


.au-stat span {
  color: #64748b;

  font-size: 10.5px;
}


.au-stat-blue .au-stat-icon {
  background: #eff6ff;
  color: #2563eb;
}


.au-stat-cyan .au-stat-icon {
  background: #ecfeff;
  color: #0891b2;
}


.au-stat-purple .au-stat-icon {
  background: #f5f3ff;
  color: #7c3aed;
}


.au-stat-green .au-stat-icon {
  background: #ecfdf5;
  color: #059669;
}


.au-stat-red .au-stat-icon {
  background: #fef2f2;
  color: #dc2626;
}


/* =========================================================
   ALERT
========================================================= */

.au-alert {
  display: flex;
  align-items: flex-start;
  gap: 9px;

  padding:
    12px 14px;

  margin-bottom: 16px;

  border: 1px solid;

  border-radius: 12px;

  font-size: 12px;

  line-height: 1.55;
}


.au-alert svg {
  flex-shrink: 0;
}


.au-alert-error {
  border-color: #fecaca;

  background: #fef2f2;

  color: #b91c1c;
}


.au-alert-success {
  border-color: #bbf7d0;

  background: #f0fdf4;

  color: #166534;
}


/* =========================================================
   TOOLBAR
========================================================= */

.au-toolbar {
  display: grid;

  grid-template-columns:
    minmax(280px, 1fr)
    225px
    225px;

  gap: 12px;

  width: 100%;

  box-sizing: border-box;

  margin-bottom: 18px;
}


.au-search,
.au-filter {
  display: flex;
  align-items: center;

  min-width: 0;

  min-height: 48px;

  box-sizing: border-box;

  border:
    1px solid #e2e8f0;

  border-radius: 14px;

  background: #fff;

  box-shadow:
    0 3px 10px rgba(15,23,42,.025);
}


.au-search {
  gap: 9px;

  padding:
    0 15px;
}


.au-search svg {
  flex-shrink: 0;

  color: #94a3b8;
}


.au-search input {
  width: 100%;
  min-width: 0;

  padding:
    12px 0;

  border: none;

  outline: none;

  background: transparent;

  color: #0f172a;

  font-size: 12px;
}


.au-search input::placeholder {
  color: #94a3b8;
}


.au-filter {
  position: relative;

  padding:
    0 12px;
}


.au-filter select {
  width: 100%;

  padding:
    12px 28px
    12px 3px;

  border: none;

  outline: none;

  appearance: none;

  background: transparent;

  color: #334155;

  font-size: 11.5px;

  font-weight: 650;

  cursor: pointer;
}


.au-filter svg {
  position: absolute;

  right: 13px;

  pointer-events: none;

  color: #94a3b8;
}


/* =========================================================
   PANEL
========================================================= */

.au-panel {
  width: 100%;

  min-width: 0;

  box-sizing: border-box;

  overflow: hidden;

  border:
    1px solid #e8edf4;

  border-radius: 20px;

  background: #fff;

  box-shadow:
    0 6px 25px rgba(15,23,42,.04);
}


.au-panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;

  box-sizing: border-box;

  padding:
    20px 24px;

  border-bottom:
    1px solid #eef2f7;
}


.au-panel-header
> div:first-child
> span {
  display: block;

  margin-bottom: 4px;

  color: #94a3b8;

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .13em;
}


.au-panel-header h2 {
  margin: 0;

  color: #0f172a;

  font-size: 17px;
}


.au-panel-status {
  display: flex;
  align-items: center;
  gap: 7px;

  color: #64748b;

  font-size: 10px;
}


.au-panel-status > span {
  width: 7px;
  height: 7px;

  border-radius: 999px;

  background: #22c55e;

  box-shadow:
    0 0 0 4px rgba(34,197,94,.1);
}


/* =========================================================
   TABLE
========================================================= */

.au-table-wrap {
  width: 100%;

  max-width: 100%;

  overflow-x: auto;

  scrollbar-width: thin;

  scrollbar-color:
    #cbd5e1 transparent;
}


.au-table-wrap::-webkit-scrollbar {
  height: 7px;
}


.au-table-wrap::-webkit-scrollbar-thumb {
  border-radius: 999px;

  background: #cbd5e1;
}


.au-table {
  width: 100%;

  min-width: 990px;

  border-collapse: collapse;
}


.au-table th {
  padding:
    12px 17px;

  background: #f8fafc;

  color: #64748b;

  font-size: 9px;

  font-weight: 800;

  letter-spacing: .06em;

  text-align: left;

  text-transform: uppercase;
}


.au-table td {
  padding:
    15px 17px;

  border-top:
    1px solid #f1f5f9;

  vertical-align: middle;
}


.au-table tbody tr {
  transition:
    background .15s ease;
}


.au-table tbody tr:hover {
  background: #fbfdff;
}


/* =========================================================
   USER
========================================================= */

.au-user-cell {
  display: flex;
  align-items: center;
  gap: 10px;

  min-width: 185px;
}


.au-avatar {
  width: 40px;
  height: 40px;

  flex-shrink: 0;

  border-radius: 12px;

  object-fit: cover;
}


.au-avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #4f46e5
    );

  color: #fff;

  font-size: 10px;

  font-weight: 850;
}


.au-user-name {
  display: flex;
  align-items: center;
  gap: 7px;
}


.au-user-name strong {
  max-width: 160px;

  overflow: hidden;

  color: #1e293b;

  font-size: 11.5px;

  white-space: nowrap;

  text-overflow: ellipsis;
}


.au-user-cell small {
  display: block;

  margin-top: 3px;

  color: #94a3b8;

  font-size: 9px;
}


.au-you {
  padding:
    2px 5px;

  border-radius: 5px;

  background: #eef2ff;

  color: #4f46e5;

  font-size: 7.5px;

  font-weight: 850;
}


/* =========================================================
   CONTACT
========================================================= */

.au-contact {
  display: grid;

  gap: 5px;

  min-width: 190px;
}


.au-contact span {
  display: flex;
  align-items: center;
  gap: 6px;

  color: #64748b;

  font-size: 10px;
}


.au-contact svg {
  flex-shrink: 0;

  color: #94a3b8;
}


/* =========================================================
   ROLE
========================================================= */

.au-role-control {
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 6px;
}


.au-role-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;

  padding:
    4px 7px;

  border-radius: 999px;

  font-size: 8.5px;

  font-weight: 800;
}


.au-role-user {
  background: #f1f5f9;

  color: #475569;
}


.au-role-agent {
  background: #eff6ff;

  color: #2563eb;
}


.au-role-admin {
  background: #f5f3ff;

  color: #7c3aed;
}


.au-role-select-wrap {
  position: relative;

  display: flex;
  align-items: center;

  min-width: 110px;
}


.au-role-select-wrap select {
  width: 100%;

  padding:
    6px 28px
    6px 8px;

  border:
    1px solid #e2e8f0;

  border-radius: 8px;

  appearance: none;

  background: #fff;

  color: #334155;

  font-size: 9px;

  font-weight: 700;

  cursor: pointer;
}


.au-role-select-wrap select:disabled {
  cursor: not-allowed;

  opacity: .6;
}


.au-role-select-wrap svg {
  position: absolute;

  right: 7px;

  color: #94a3b8;

  pointer-events: none;
}


/* =========================================================
   STATUS
========================================================= */

.au-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  padding:
    5px 8px;

  border-radius: 999px;

  font-size: 9px;

  font-weight: 750;
}


.au-status > span {
  width: 6px;
  height: 6px;

  border-radius: 999px;
}


.au-status.active {
  background: #ecfdf5;

  color: #047857;
}


.au-status.active > span {
  background: #10b981;
}


.au-status.blocked {
  background: #fef2f2;

  color: #b91c1c;
}


.au-status.blocked > span {
  background: #ef4444;
}


/* =========================================================
   DATE
========================================================= */

.au-date strong,
.au-date span {
  display: block;
}


.au-date strong {
  margin-bottom: 2px;

  color: #334155;

  font-size: 10px;
}


.au-date span {
  color: #94a3b8;

  font-size: 8.5px;
}


/* =========================================================
   STATUS BUTTON
========================================================= */

.au-status-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  min-width: 86px;

  padding:
    7px 10px;

  border:
    1px solid;

  border-radius: 9px;

  background: #fff;

  font-size: 9.5px;

  font-weight: 750;

  cursor: pointer;

  transition:
    transform .15s ease,
    box-shadow .15s ease;
}


.au-status-button:hover:not(:disabled) {
  transform:
    translateY(-1px);
}


.au-status-button.danger {
  border-color: #fecaca;

  background: #fff7f7;

  color: #dc2626;
}


.au-status-button.success {
  border-color: #bbf7d0;

  background: #f0fdf4;

  color: #059669;
}


.au-status-button:disabled {
  opacity: .45;

  cursor: not-allowed;
}


/* =========================================================
   STATE
========================================================= */

.au-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  min-height: 280px;

  padding: 40px;

  color: #94a3b8;

  text-align: center;
}


.au-state strong {
  margin-top: 12px;

  color: #475569;

  font-size: 13px;
}


.au-state span {
  margin-top: 5px;

  font-size: 10.5px;
}


/* =========================================================
   SPINNER
========================================================= */

.au-spin {
  animation:
    auSpin .8s linear infinite;
}


@keyframes auSpin {

  to {
    transform:
      rotate(360deg);
  }
}


/* =========================================================
   RESPONSIVE - LAPTOP
========================================================= */

@media (max-width: 1350px) {

  .au-page {
    padding:
      22px
      22px
      32px;
  }


  .au-stats {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }


  .au-toolbar {
    grid-template-columns:
      minmax(240px, 1fr)
      190px
      190px;
  }
}


/* =========================================================
   RESPONSIVE - TABLET
========================================================= */

@media (max-width: 900px) {

  .au-page {
    padding:
      18px;
  }


  .au-header {
    align-items: stretch;

    flex-direction: column;

    padding:
      26px;
  }


  .au-refresh {
    width: 100%;
  }


  .au-toolbar {
    grid-template-columns:
      1fr;
  }


  .au-stats {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }
}


/* =========================================================
   RESPONSIVE - MOBILE
========================================================= */

@media (max-width: 560px) {

  .au-page {
    padding:
      12px;
  }


  .au-header {
    padding:
      22px;

    border-radius: 19px;
  }


  .au-header h1 {
    font-size: 27px;
  }


  .au-stats {
    grid-template-columns:
      1fr
      1fr;

    gap: 10px;
  }


  .au-stat {
    padding: 13px;
  }


  .au-stat-icon {
    width: 37px;
    height: 37px;
  }


  .au-panel {
    border-radius: 16px;
  }


  .au-panel-header {
    padding:
      16px;
  }
}

`;