import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ExternalLink,
  Handshake,
  LoaderCircle,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  RefreshCw,
  Search,
  Sparkles,
  UserRound,
  UserRoundCheck,
  X,
  XCircle,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import http
  from "../../api/http";

import {
  useAuth,
} from "../../context/AuthContext";


/* =========================================================
   FILTER CONFIG
========================================================= */

const FILTERS = [

  {
    key: "",
    label: "Tất cả",
  },

  {
    key: "NEW",
    label: "Chờ tiếp nhận",
  },

  {
    key: "CONTACTED",
    label: "Đang tư vấn",
  },

  {
    key: "APPOINTMENT",
    label: "Đã hẹn",
  },

  {
    key: "CLOSED",
    label: "Hoàn tất",
  },

  {
    key: "CANCELLED",
    label: "Đã hủy",
  },
];


/* =========================================================
   MAIN PAGE
========================================================= */

export default function AgentInquiriesPage() {

  const {
    user,
  } =
    useAuth();


  const [
    inquiries,
    setInquiries,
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
    activeFilter,
    setActiveFilter,
  ] =
    useState("");


  const [
    searchKeyword,
    setSearchKeyword,
  ] =
    useState("");


  const [
    selected,
    setSelected,
  ] =
    useState(null);


  const [
    detailLoading,
    setDetailLoading,
  ] =
    useState(false);


  const [
    actionLoading,
    setActionLoading,
  ] =
    useState(false);


  const [
    actionError,
    setActionError,
  ] =
    useState("");


  const [
    actionSuccess,
    setActionSuccess,
  ] =
    useState("");


  // =====================================================
  // LOAD DATA
  // =====================================================

  const loadInquiries =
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
            "/agent/inquiries"
          );


        setInquiries(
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
          "Không tải được yêu cầu tư vấn:",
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

    loadInquiries();

  }, []);


  // =====================================================
  // STATS
  // =====================================================

  const stats =
    useMemo(
      () => ({

        total:
          inquiries.length,

        new:
          countStatus(
            inquiries,
            "NEW"
          ),

        contacted:
          countStatus(
            inquiries,
            "CONTACTED"
          ),

        appointment:
          countStatus(
            inquiries,
            "APPOINTMENT"
          ),

        closed:
          countStatus(
            inquiries,
            "CLOSED"
          ),

        cancelled:
          countStatus(
            inquiries,
            "CANCELLED"
          ),
      }),
      [
        inquiries,
      ]
    );


  // =====================================================
  // FILTER + SEARCH
  // =====================================================

  const filteredInquiries =
    useMemo(
      () => {

        const keyword =
          searchKeyword
            .trim()
            .toLowerCase();


        return inquiries
          .filter(
            (item) => {

              if (
                activeFilter
                &&
                item.status !== activeFilter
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
                  item.phone,
                  item.email,
                  item.propertyCode,
                  item.propertyTitle,
                  item.propertyAddress,
                  item.assignedAgentName,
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
        inquiries,
        activeFilter,
        searchKeyword,
      ]
    );


  // =====================================================
  // OPEN DETAIL
  // =====================================================

  const openDetail =
    async (item) => {

      try {

        setDetailLoading(
          true
        );


        setActionError(
          ""
        );


        setActionSuccess(
          ""
        );


        const response =
          await http.get(
            `/agent/inquiries/${item.id}`
          );


        setSelected(
          response.data
        );


      } catch (
        detailError
      ) {

        console.error(
          "Không tải được chi tiết yêu cầu:",
          detailError
        );


        setError(
          getErrorMessage(
            detailError
          )
        );


      } finally {

        setDetailLoading(
          false
        );
      }
    };


  // =====================================================
  // CLOSE DETAIL
  // =====================================================

  const closeDetail =
    () => {

      if (
        actionLoading
      ) {

        return;
      }


      setSelected(
        null
      );


      setActionError(
        ""
      );


      setActionSuccess(
        ""
      );
    };


  // =====================================================
  // UPDATE LOCAL
  // =====================================================

  const updateLocalInquiry =
    (updated) => {

      setInquiries(
        (current) =>
          current.map(
            (item) =>
              item.id === updated.id
                ? updated
                : item
          )
      );


      setSelected(
        updated
      );
    };


  // =====================================================
  // WORKFLOW ACTION
  // =====================================================

  const handleAction =
    async (action) => {

      if (
        !selected?.id
        ||
        actionLoading
      ) {

        return;
      }


      if (
        action === "complete"
      ) {

        const confirmed =
          window.confirm(
            "Xác nhận giao bất động sản cho khách hàng này?\n\nSau khi xác nhận, bất động sản sẽ chuyển sang ĐÃ BÁN hoặc ĐÃ CHO THUÊ và không còn hiển thị công khai."
          );


        if (
          !confirmed
        ) {

          return;
        }
      }


      if (
        action === "cancel"
      ) {

        const confirmed =
          window.confirm(
            "Bạn có chắc muốn hủy yêu cầu tư vấn này?"
          );


        if (
          !confirmed
        ) {

          return;
        }
      }


      try {

        setActionLoading(
          true
        );


        setActionError(
          ""
        );


        setActionSuccess(
          ""
        );


        let response;


        switch (
          action
        ) {

          case "claim":

            response =
              await http.post(
                `/agent/inquiries/${selected.id}/claim`
              );

            break;


          case "appointment":

            response =
              await http.post(
                `/agent/inquiries/${selected.id}/appointment`
              );

            break;


          case "complete":

            response =
              await http.post(
                `/agent/inquiries/${selected.id}/complete`
              );

            break;


          case "cancel":

            response =
              await http.post(
                `/agent/inquiries/${selected.id}/cancel`
              );

            break;


          default:

            return;
        }


        const updated =
          response.data;


        updateLocalInquiry(
          updated
        );


        setActionSuccess(
          getActionSuccessMessage(
            action,
            updated
          )
        );


      } catch (
        actionRequestError
      ) {

        console.error(
          "Không thực hiện được thao tác:",
          actionRequestError
        );


        setActionError(
          getErrorMessage(
            actionRequestError
          )
        );


      } finally {

        setActionLoading(
          false
        );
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


      <div className="ai-page">

        {/* ===============================================
            HERO
        =============================================== */}

        <section className="ai-hero">

          <div className="ai-hero-decoration ai-hero-decoration-one" />

          <div className="ai-hero-decoration ai-hero-decoration-two" />


          <div className="ai-hero-content">

            <div className="ai-eyebrow">

              <Sparkles
                size={15}
              />

              CRM KHÁCH HÀNG

            </div>


            <h1>

              Yêu cầu tư vấn

            </h1>


            <p>

              Theo dõi khách hàng quan tâm,
              tiếp nhận yêu cầu và quản lý toàn bộ
              tiến trình tư vấn bất động sản.

            </p>

          </div>


          <div className="ai-hero-actions">

            <div className="ai-hero-summary">

              <span>
                Đang cần xử lý
              </span>

              <strong>

                {
                  stats.new
                  +
                  stats.contacted
                  +
                  stats.appointment
                }

              </strong>

            </div>


            <button
              type="button"
              className="ai-refresh-button"
              onClick={
                loadInquiries
              }
              disabled={
                loading
              }
            >

              <RefreshCw
                size={17}
                className={
                  loading
                    ? "ai-spin"
                    : ""
                }
              />

              Làm mới

            </button>

          </div>

        </section>


        {/* ===============================================
            KPI
        =============================================== */}

        <section className="ai-stats-grid">

          <StatCard
            variant="primary"
            icon={
              <MessageSquareText />
            }
            label="Tổng yêu cầu"
            value={
              stats.total
            }
            description="Toàn bộ khách quan tâm"
          />


          <StatCard
            variant="warning"
            icon={
              <Clock3 />
            }
            label="Chờ tiếp nhận"
            value={
              stats.new
            }
            description="Cần Agent xử lý"
          />


          <StatCard
            variant="info"
            icon={
              <UserRoundCheck />
            }
            label="Đang tư vấn"
            value={
              stats.contacted
            }
            description="Đang được chăm sóc"
          />


          <StatCard
            variant="purple"
            icon={
              <CalendarCheck2 />
            }
            label="Đã hẹn khách"
            value={
              stats.appointment
            }
            description="Đang chờ giao dịch"
          />


          <StatCard
            variant="success"
            icon={
              <CheckCircle2 />
            }
            label="Hoàn tất"
            value={
              stats.closed
            }
            description="Đã giao bất động sản"
          />

        </section>


        {/* ===============================================
            TOOLBAR
        =============================================== */}

        <section className="ai-toolbar">

          <div className="ai-search">

            <Search
              size={19}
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
              placeholder="Tìm khách hàng, số điện thoại, mã BĐS..."
            />


            {searchKeyword && (

              <button
                type="button"
                onClick={
                  () =>
                    setSearchKeyword(
                      ""
                    )
                }
                aria-label="Xóa tìm kiếm"
              >

                <X
                  size={17}
                />

              </button>
            )}

          </div>


          <div className="ai-result-count">

            Hiển thị

            <strong>

              {filteredInquiries.length}

            </strong>

            yêu cầu

          </div>

        </section>


        {/* ===============================================
            FILTERS
        =============================================== */}

        <section className="ai-filter-tabs">

          {FILTERS.map(
            (filter) => {

              const count =
                getFilterCount(
                  filter.key,
                  stats
                );


              return (

                <button
                  key={
                    filter.key
                    ||
                    "all"
                  }
                  type="button"
                  className={
                    activeFilter === filter.key
                      ? "ai-filter-tab active"
                      : "ai-filter-tab"
                  }
                  onClick={
                    () =>
                      setActiveFilter(
                        filter.key
                      )
                  }
                >

                  <span>

                    {filter.label}

                  </span>


                  <strong>

                    {count}

                  </strong>

                </button>
              );
            }
          )}

        </section>


        {/* ===============================================
            MAIN CARD
        =============================================== */}

        <section className="ai-list-panel">

          <div className="ai-list-header">

            <div>

              <span className="ai-section-kicker">

                DANH SÁCH KHÁCH HÀNG

              </span>


              <h2>

                {
                  activeFilter
                    ? getInquiryStatusConfig(
                        activeFilter
                      ).label
                    : "Tất cả yêu cầu"
                }

              </h2>

            </div>


            <div className="ai-list-header-note">

              <span className="ai-live-dot" />

              Dữ liệu hệ thống

            </div>

          </div>


          {/* ERROR */}

          {error && (

            <div className="ai-alert ai-alert-error">

              <XCircle
                size={19}
              />

              <span>

                {error}

              </span>

            </div>
          )}


          {/* LOADING */}

          {loading && (

            <div className="ai-state-box">

              <div className="ai-loader">

                <LoaderCircle
                  size={30}
                  className="ai-spin"
                />

              </div>


              <strong>

                Đang tải dữ liệu

              </strong>


              <span>

                Vui lòng chờ trong giây lát...

              </span>

            </div>
          )}


          {/* EMPTY */}

          {
            !loading
            &&
            !error
            &&
            filteredInquiries.length === 0
            && (

              <div className="ai-state-box">

                <div className="ai-empty-icon">

                  <MessageSquareText
                    size={30}
                  />

                </div>


                <strong>

                  Không có yêu cầu phù hợp

                </strong>


                <span>

                  Hãy thử thay đổi trạng thái hoặc
                  từ khóa tìm kiếm.

                </span>

              </div>
            )
          }


          {/* LIST */}

          {
            !loading
            &&
            filteredInquiries.length > 0
            && (

              <div className="ai-inquiry-list">

                {filteredInquiries.map(
                  (item) => (

                    <InquiryRow
                      key={
                        item.id
                      }
                      item={
                        item
                      }
                      onOpen={
                        () =>
                          openDetail(
                            item
                          )
                      }
                    />
                  )
                )}

              </div>
            )
          }

        </section>


        {/* ===============================================
            DETAIL LOADING
        =============================================== */}

        {detailLoading && (

          <div className="ai-overlay">

            <div className="ai-modal-loader">

              <LoaderCircle
                size={28}
                className="ai-spin"
              />


              <div>

                <strong>

                  Đang tải chi tiết

                </strong>


                <span>

                  Vui lòng chờ...

                </span>

              </div>

            </div>

          </div>
        )}


        {/* ===============================================
            DETAIL DRAWER
        =============================================== */}

        {
          selected
          &&
          !detailLoading
          && (

            <div
              className="ai-overlay"
              onClick={
                closeDetail
              }
            >

              <div
                className="ai-detail-modal"
                onClick={
                  (event) =>
                    event.stopPropagation()
                }
              >

                {/* HEADER */}

                <div className="ai-modal-header">

                  <div className="ai-modal-title-wrap">

                    <div className="ai-modal-icon">

                      <MessageSquareText
                        size={22}
                      />

                    </div>


                    <div>

                      <span>

                        Yêu cầu tư vấn

                      </span>


                      <h2>

                        #{selected.id}

                      </h2>

                    </div>

                  </div>


                  <button
                    type="button"
                    className="ai-close-button"
                    onClick={
                      closeDetail
                    }
                    disabled={
                      actionLoading
                    }
                  >

                    <X
                      size={21}
                    />

                  </button>

                </div>


                {/* CONTENT */}

                <div className="ai-modal-body">

                  {/* TOP STATUS */}

                  <div className="ai-detail-status-bar">

                    <StatusBadge
                      status={
                        selected.status
                      }
                      large
                    />


                    {selected.assignedAgentName ? (

                      <div className="ai-agent-owner">

                        <div className="ai-mini-avatar">

                          {
                            getInitials(
                              selected.assignedAgentName
                            )
                          }

                        </div>


                        <div>

                          <span>
                            Agent phụ trách
                          </span>

                          <strong>

                            {
                              selected
                                .assignedAgentName
                            }

                          </strong>

                        </div>

                      </div>

                    ) : (

                      <div className="ai-unassigned">

                        <UserRoundCheck
                          size={17}
                        />

                        Chưa có Agent phụ trách

                      </div>
                    )}

                  </div>


                  {/* ACTION MESSAGE */}

                  {actionError && (

                    <div className="ai-alert ai-alert-error">

                      <XCircle
                        size={19}
                      />

                      <span>

                        {actionError}

                      </span>

                    </div>
                  )}


                  {actionSuccess && (

                    <div className="ai-alert ai-alert-success">

                      <CheckCircle2
                        size={19}
                      />

                      <span>

                        {actionSuccess}

                      </span>

                    </div>
                  )}


                  {/* WORKFLOW */}

                  <WorkflowTimeline
                    inquiry={
                      selected
                    }
                  />


                  {/* CUSTOMER + PROPERTY */}

                  <div className="ai-detail-columns">

                    {/* CUSTOMER */}

                    <section className="ai-detail-card">

                      <SectionTitle
                        icon={
                          <UserRound />
                        }
                        eyebrow="KHÁCH HÀNG"
                        title="Thông tin liên hệ"
                      />


                      <div className="ai-customer-profile">

                        <div className="ai-customer-avatar">

                          {
                            getInitials(
                              selected.fullName
                            )
                          }

                        </div>


                        <div>

                          <strong>

                            {
                              selected.fullName
                              ||
                              "Khách hàng"
                            }

                          </strong>


                          <span>

                            Yêu cầu #{selected.id}

                          </span>

                        </div>

                      </div>


                      <InfoItem
                        icon={
                          <Phone />
                        }
                        label="Số điện thoại"
                        value={
                          selected.phone
                        }
                        href={
                          selected.phone
                            ? `tel:${selected.phone}`
                            : null
                        }
                      />


                      <InfoItem
                        icon={
                          <Mail />
                        }
                        label="Email"
                        value={
                          selected.email
                          ||
                          "Không có email"
                        }
                        href={
                          selected.email
                            ? `mailto:${selected.email}`
                            : null
                        }
                      />


                      <InfoItem
                        icon={
                          <Clock3 />
                        }
                        label="Thời gian gửi"
                        value={
                          formatDateTime(
                            selected.createdAt
                          )
                        }
                      />

                    </section>


                    {/* PROPERTY */}

                    <section className="ai-detail-card">

                      <SectionTitle
                        icon={
                          <Building2 />
                        }
                        eyebrow="BẤT ĐỘNG SẢN"
                        title="Sản phẩm quan tâm"
                      />


                      <div className="ai-property-highlight">

                        <div className="ai-property-code">

                          {
                            selected.propertyCode
                            ||
                            "BĐS"
                          }

                        </div>


                        <div>

                          <strong>

                            {
                              selected.propertyTitle
                              ||
                              "Bất động sản"
                            }

                          </strong>


                          <span>

                            {
                              translateTransactionType(
                                selected.transactionType
                              )
                            }

                          </span>

                        </div>

                      </div>


                      <div className="ai-price-box">

                        <span>
                          Giá
                        </span>

                        <strong>

                          {
                            formatPrice(
                              selected.propertyPrice,
                              selected.propertyCurrency
                            )
                          }

                        </strong>

                      </div>


                      <InfoItem
                        icon={
                          <MapPin />
                        }
                        label="Địa chỉ"
                        value={
                          selected.propertyAddress
                          ||
                          "Đang cập nhật"
                        }
                      />


                      <InfoItem
                        icon={
                          <BadgeCheck />
                        }
                        label="Trạng thái"
                        value={
                          translatePropertyStatus(
                            selected.propertyStatus
                          )
                        }
                      />


                      {
                        selected.propertySlug
                        &&
                        (
                          selected.propertyStatus
                          === "AVAILABLE"
                          ||
                          selected.propertyStatus
                          === "RESERVED"
                        )
                        && (

                          <Link
                            to={
                              `/properties/${selected.propertySlug}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="ai-property-link"
                          >

                            Xem bất động sản

                            <ExternalLink
                              size={15}
                            />

                          </Link>
                        )
                      }

                    </section>

                  </div>


                  {/* MESSAGE */}

                  <section className="ai-detail-card ai-message-card">

                    <SectionTitle
                      icon={
                        <MessageSquareText />
                      }
                      eyebrow="NỘI DUNG"
                      title="Lời nhắn của khách hàng"
                    />


                    <blockquote>

                      {
                        selected.message
                        ||
                        "Khách hàng không để lại lời nhắn."
                      }

                    </blockquote>

                  </section>


                  {/* PROCESS INFO */}

                  <section className="ai-detail-card">

                    <SectionTitle
                      icon={
                        <Handshake />
                      }
                      eyebrow="XỬ LÝ"
                      title="Thông tin nghiệp vụ"
                    />


                    <div className="ai-info-grid">

                      <MiniInfo
                        label="Agent phụ trách"
                        value={
                          selected.assignedAgentName
                          ||
                          "Chưa tiếp nhận"
                        }
                      />


                      <MiniInfo
                        label="Tiếp nhận lúc"
                        value={
                          formatDateTime(
                            selected.claimedAt
                          )
                        }
                      />


                      <MiniInfo
                        label="Hoàn tất lúc"
                        value={
                          formatDateTime(
                            selected.completedAt
                          )
                        }
                      />

                    </div>

                  </section>

                </div>


                {/* FOOTER ACTION */}

                <InquiryActions
                  inquiry={
                    selected
                  }
                  currentUser={
                    user
                  }
                  loading={
                    actionLoading
                  }
                  onAction={
                    handleAction
                  }
                />

              </div>

            </div>
          )
        }

      </div>

    </>
  );
}


/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  variant,
  icon,
  label,
  value,
  description,
}) {

  return (

    <article
      className={
        `ai-stat-card ai-stat-${variant}`
      }
    >

      <div className="ai-stat-top">

        <div className="ai-stat-icon">

          {icon}

        </div>


        <div className="ai-stat-value">

          {value}

        </div>

      </div>


      <div className="ai-stat-label">

        {label}

      </div>


      <div className="ai-stat-description">

        {description}

      </div>

    </article>
  );
}


/* =========================================================
   INQUIRY ROW
========================================================= */

function InquiryRow({
  item,
  onOpen,
}) {

  const statusConfig =
    getInquiryStatusConfig(
      item.status
    );


  return (

    <article
      className="ai-inquiry-row"
      onClick={
        onOpen
      }
    >

      <div
        className="ai-row-status-line"
        style={{
          background:
            statusConfig.accent,
        }}
      />


      <div className="ai-row-main">

        <div className="ai-row-client">

          <div className="ai-client-avatar">

            {
              getInitials(
                item.fullName
              )
            }

          </div>


          <div className="ai-client-text">

            <div className="ai-client-name-line">

              <strong>

                {
                  item.fullName
                  ||
                  "Khách hàng"
                }

              </strong>


              <span className="ai-id-badge">

                #{item.id}

              </span>

            </div>


            <div className="ai-client-contact">

              <span>

                <Phone
                  size={14}
                />

                {
                  item.phone
                  ||
                  "Không có SĐT"
                }

              </span>


              {item.email && (

                <span>

                  <Mail
                    size={14}
                  />

                  {item.email}

                </span>
              )}

            </div>

          </div>

        </div>


        <div className="ai-row-property">

          <div className="ai-property-icon">

            <Building2
              size={19}
            />

          </div>


          <div>

            <span className="ai-row-label">

              Bất động sản

            </span>


            <strong>

              {
                item.propertyTitle
                ||
                "Bất động sản"
              }

            </strong>


            <small>

              {
                item.propertyCode
                ||
                "Chưa có mã"
              }

              {" · "}

              {
                translateTransactionType(
                  item.transactionType
                )
              }

            </small>

          </div>

        </div>


        <div className="ai-row-time">

          <span className="ai-row-label">

            Thời gian gửi

          </span>


          <strong>

            {
              formatShortDate(
                item.createdAt
              )
            }

          </strong>


          <small>

            {
              formatShortTime(
                item.createdAt
              )
            }

          </small>

        </div>


        <div className="ai-row-agent">

          <span className="ai-row-label">

            Phụ trách

          </span>


          {
            item.assignedAgentName
              ? (

                <div className="ai-agent-inline">

                  <div className="ai-agent-dot">

                    {
                      getInitials(
                        item.assignedAgentName
                      )
                    }

                  </div>


                  <strong>

                    {
                      item
                        .assignedAgentName
                    }

                  </strong>

                </div>
              )
              : (

                <span className="ai-awaiting-agent">

                  Chưa tiếp nhận

                </span>
              )
          }

        </div>


        <div className="ai-row-status">

          <StatusBadge
            status={
              item.status
            }
          />

        </div>


        <button
          type="button"
          className="ai-row-open"
          onClick={
            (event) => {

              event.stopPropagation();

              onOpen();
            }
          }
        >

          <ChevronRight
            size={20}
          />

        </button>

      </div>

    </article>
  );
}


/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({
  status,
  large = false,
}) {

  const config =
    getInquiryStatusConfig(
      status
    );


  return (

    <span
      className={
        large
          ? "ai-status-badge large"
          : "ai-status-badge"
      }
      style={{
        color:
          config.color,

        background:
          config.background,

        borderColor:
          config.border,
      }}
    >

      <span
        className="ai-status-dot"
        style={{
          background:
            config.accent,
        }}
      />


      {config.label}

    </span>
  );
}


/* =========================================================
   SECTION TITLE
========================================================= */

function SectionTitle({
  icon,
  eyebrow,
  title,
}) {

  return (

    <div className="ai-section-title">

      <div className="ai-section-title-icon">

        {icon}

      </div>


      <div>

        <span>

          {eyebrow}

        </span>


        <h3>

          {title}

        </h3>

      </div>

    </div>
  );
}


/* =========================================================
   INFO ITEM
========================================================= */

function InfoItem({
  icon,
  label,
  value,
  href,
}) {

  const content =
    (

      <div className="ai-info-content">

        <span>

          {label}

        </span>


        <strong>

          {value || "—"}

        </strong>

      </div>
    );


  return (

    <div className="ai-info-item">

      <div className="ai-info-icon">

        {icon}

      </div>


      {
        href
          ? (

            <a href={href}>

              {content}

            </a>
          )
          : content
      }

    </div>
  );
}


/* =========================================================
   MINI INFO
========================================================= */

function MiniInfo({
  label,
  value,
}) {

  return (

    <div className="ai-mini-info">

      <span>

        {label}

      </span>


      <strong>

        {value || "—"}

      </strong>

    </div>
  );
}


/* =========================================================
   WORKFLOW TIMELINE
========================================================= */

function WorkflowTimeline({
  inquiry,
}) {

  const currentIndex =
    getWorkflowIndex(
      inquiry.status
    );


  const cancelled =
    inquiry.status
    === "CANCELLED";


  const steps = [

    {
      label:
        "Yêu cầu mới",

      icon:
        <MessageSquareText
          size={16}
        />,
    },

    {
      label:
        "Đang tư vấn",

      icon:
        <UserRoundCheck
          size={16}
        />,
    },

    {
      label:
        "Đã hẹn",

      icon:
        <CalendarCheck2
          size={16}
        />,
    },

    {
      label:
        "Hoàn tất",

      icon:
        <CheckCircle2
          size={16}
        />,
    },
  ];


  if (
    cancelled
  ) {

    return (

      <div className="ai-cancelled-workflow">

        <XCircle
          size={18}
        />

        Yêu cầu đã được hủy

      </div>
    );
  }


  return (

    <div className="ai-workflow">

      {steps.map(
        (
          step,
          index
        ) => {

          const completed =
            index <= currentIndex;


          return (

            <div
              key={
                step.label
              }
              className={
                completed
                  ? "ai-workflow-step active"
                  : "ai-workflow-step"
              }
            >

              <div className="ai-workflow-circle">

                {step.icon}

              </div>


              <span>

                {step.label}

              </span>


              {
                index < steps.length - 1
                && (

                  <div className="ai-workflow-line" />
                )
              }

            </div>
          );
        }
      )}

    </div>
  );
}


/* =========================================================
   ACTIONS
========================================================= */

function InquiryActions({

  inquiry,

  currentUser,

  loading,

  onAction,

}) {

  const status =
    inquiry.status;


  const assignedAgentId =
    inquiry.assignedAgentId;


  const currentUserId =
    currentUser?.id;


  const hasAssignedAgent =
    assignedAgentId != null;


  const sameAgent =
    hasAssignedAgent
    &&
    currentUserId != null
    &&
    Number(
      assignedAgentId
    )
    ===
    Number(
      currentUserId
    );


  const assignedToAnotherAgent =
    hasAssignedAgent
    &&
    currentUserId != null
    &&
    !sameAgent;


  if (
    status === "CLOSED"
    ||
    status === "CANCELLED"
  ) {

    return (

      <div className="ai-action-footer ai-action-footer-done">

        {
          status === "CLOSED"
            ? (

              <>
                <CheckCircle2
                  size={20}
                />

                <div>

                  <strong>
                    Giao dịch đã hoàn tất
                  </strong>

                  <span>
                    Yêu cầu này không cần xử lý thêm.
                  </span>

                </div>
              </>
            )
            : (

              <>
                <XCircle
                  size={20}
                />

                <div>

                  <strong>
                    Yêu cầu đã hủy
                  </strong>

                  <span>
                    Yêu cầu này đã kết thúc.
                  </span>

                </div>
              </>
            )
        }

      </div>
    );
  }


  if (
    assignedToAnotherAgent
  ) {

    return (

      <div className="ai-action-footer ai-action-locked">

        <UserRoundCheck
          size={20}
        />


        <div>

          <strong>

            {
              inquiry.assignedAgentName
            }
            {" "}
            đang phụ trách

          </strong>


          <span>

            Bạn có thể xem thông tin nhưng
            không thể thay đổi yêu cầu này.

          </span>

        </div>

      </div>
    );
  }


  return (

    <div className="ai-action-footer">

      <div className="ai-action-description">

        <strong>

          Hành động tiếp theo

        </strong>


        <span>

          Cập nhật tiến trình chăm sóc khách hàng.

        </span>

      </div>


      <div className="ai-action-buttons">

        {status === "NEW" && (

          <>

            <button
              type="button"
              className="ai-btn ai-btn-danger-soft"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "cancel"
                  )
              }
            >

              <XCircle
                size={17}
              />

              Hủy yêu cầu

            </button>


            <button
              type="button"
              className="ai-btn ai-btn-primary"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "claim"
                  )
              }
            >

              {
                loading
                  ? (
                    <LoaderCircle
                      size={17}
                      className="ai-spin"
                    />
                  )
                  : (
                    <UserRoundCheck
                      size={17}
                    />
                  )
              }

              Tiếp nhận khách hàng

              <ArrowRight
                size={16}
              />

            </button>

          </>
        )}


        {status === "CONTACTED" && (

          <>

            <button
              type="button"
              className="ai-btn ai-btn-danger-soft"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "cancel"
                  )
              }
            >

              <XCircle
                size={17}
              />

              Hủy

            </button>


            <button
              type="button"
              className="ai-btn ai-btn-secondary"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "appointment"
                  )
              }
            >

              <CalendarCheck2
                size={17}
              />

              Đã hẹn khách

            </button>


            <button
              type="button"
              className="ai-btn ai-btn-success"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "complete"
                  )
              }
            >

              <Handshake
                size={17}
              />

              Đồng ý giao BĐS

            </button>

          </>
        )}


        {status === "APPOINTMENT" && (

          <>

            <button
              type="button"
              className="ai-btn ai-btn-danger-soft"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "cancel"
                  )
              }
            >

              <XCircle
                size={17}
              />

              Hủy

            </button>


            <button
              type="button"
              className="ai-btn ai-btn-success"
              disabled={
                loading
              }
              onClick={
                () =>
                  onAction(
                    "complete"
                  )
              }
            >

              <Handshake
                size={17}
              />

              Đồng ý giao bất động sản

            </button>

          </>
        )}

      </div>

    </div>
  );
}


/* =========================================================
   HELPERS
========================================================= */

function countStatus(
  items,
  status
) {

  return items.filter(
    (item) =>
      item.status === status
  ).length;
}


function getFilterCount(
  key,
  stats
) {

  const map = {

    "":
      stats.total,

    NEW:
      stats.new,

    CONTACTED:
      stats.contacted,

    APPOINTMENT:
      stats.appointment,

    CLOSED:
      stats.closed,

    CANCELLED:
      stats.cancelled,
  };


  return map[key] ?? 0;
}


function getWorkflowIndex(
  status
) {

  const map = {

    NEW:
      0,

    CONTACTED:
      1,

    APPOINTMENT:
      2,

    CLOSED:
      3,
  };


  return map[status] ?? 0;
}


function getInquiryStatusConfig(
  status
) {

  const map = {

    NEW: {
      label:
        "Chờ tiếp nhận",

      color:
        "#b45309",

      background:
        "#fffbeb",

      border:
        "#fde68a",

      accent:
        "#f59e0b",
    },


    CONTACTED: {
      label:
        "Đang tư vấn",

      color:
        "#1d4ed8",

      background:
        "#eff6ff",

      border:
        "#bfdbfe",

      accent:
        "#3b82f6",
    },


    APPOINTMENT: {
      label:
        "Đã hẹn khách",

      color:
        "#6d28d9",

      background:
        "#f5f3ff",

      border:
        "#ddd6fe",

      accent:
        "#8b5cf6",
    },


    CLOSED: {
      label:
        "Hoàn tất",

      color:
        "#047857",

      background:
        "#ecfdf5",

      border:
        "#a7f3d0",

      accent:
        "#10b981",
    },


    CANCELLED: {
      label:
        "Đã hủy",

      color:
        "#b91c1c",

      background:
        "#fef2f2",

      border:
        "#fecaca",

      accent:
        "#ef4444",
    },
  };


  return (
    map[status]
    ||
    {
      label:
        status
        ||
        "Không xác định",

      color:
        "#475569",

      background:
        "#f8fafc",

      border:
        "#e2e8f0",

      accent:
        "#64748b",
    }
  );
}


function getActionSuccessMessage(
  action,
  inquiry
) {

  switch (
    action
  ) {

    case "claim":

      return "Bạn đã tiếp nhận khách hàng này thành công.";


    case "appointment":

      return "Đã ghi nhận lịch hẹn với khách hàng.";


    case "complete":

      return inquiry.transactionType === "RENT"
        ? "Giao dịch hoàn tất. Bất động sản đã chuyển sang Đã cho thuê."
        : "Giao dịch hoàn tất. Bất động sản đã chuyển sang Đã bán.";


    case "cancel":

      return "Yêu cầu tư vấn đã được hủy.";


    default:

      return "Cập nhật thành công.";
  }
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


function formatDateTime(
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

    return value;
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


function formatShortDate(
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


function formatShortTime(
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


function formatPrice(
  value,
  currency = "VND"
) {

  if (
    value == null
  ) {

    return "Liên hệ";
  }


  const price =
    Number(
      value
    );


  if (
    !Number.isFinite(
      price
    )
  ) {

    return "Liên hệ";
  }


  if (
    currency === "VND"
    &&
    price >= 1_000_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          price
          /
          1_000_000_000
        )
      +
      " tỷ"
    );
  }


  if (
    currency === "VND"
    &&
    price >= 1_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          price
          /
          1_000_000
        )
      +
      " triệu"
    );
  }


  return (
    new Intl.NumberFormat(
      "vi-VN"
    )
      .format(
        price
      )
    +
    " "
    +
    (
      currency
      ||
      "VND"
    )
  );
}


function translateTransactionType(
  value
) {

  const map = {

    SALE:
      "Bán",

    RENT:
      "Cho thuê",
  };


  return (
    map[value]
    ||
    value
    ||
    "—"
  );
}


function translatePropertyStatus(
  value
) {

  const map = {

    AVAILABLE:
      "Đang có sẵn",

    RESERVED:
      "Đã giữ chỗ",

    SOLD:
      "Đã bán",

    RENTED:
      "Đã cho thuê",

    HIDDEN:
      "Đã ẩn",
  };


  return (
    map[value]
    ||
    value
    ||
    "—"
  );
}


function getInitials(
  value
) {

  if (
    !value
    ||
    !String(
      value
    ).trim()
  ) {

    return "?";
  }


  const words =
    String(
      value
    )
      .trim()
      .split(
        /\s+/
      );


  if (
    words.length === 1
  ) {

    return words[0]
      .slice(
        0,
        2
      )
      .toUpperCase();
  }


  return (
    words[0][0]
    +
    words[
      words.length - 1
    ][0]
  )
    .toUpperCase();
}


/* =========================================================
   CSS
========================================================= */

const PAGE_STYLES = `

.ai-page {
  width: 100%;
  min-width: 0;
  color: #0f172a;
}


/* =========================================================
   HERO
========================================================= */

.ai-hero {
  position: relative;
  overflow: hidden;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;

  min-height: 210px;

  padding: 36px 38px;

  margin-bottom: 24px;

  border-radius: 26px;

  background:
    linear-gradient(
      135deg,
      #0f172a 0%,
      #172554 48%,
      #1d4ed8 100%
    );

  box-shadow:
    0 24px 50px rgba(15, 23, 42, 0.16);

  color: #ffffff;
}


.ai-hero-content {
  position: relative;
  z-index: 2;

  max-width: 680px;
}


.ai-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  margin-bottom: 15px;

  padding: 7px 11px;

  border: 1px solid rgba(255,255,255,.2);
  border-radius: 999px;

  background: rgba(255,255,255,.1);

  font-size: 11px;
  font-weight: 800;
  letter-spacing: .12em;
}


.ai-hero h1 {
  margin: 0 0 12px;

  font-size: clamp(30px, 4vw, 42px);
  line-height: 1.08;

  letter-spacing: -.04em;
}


.ai-hero p {
  max-width: 600px;

  margin: 0;

  color: rgba(255,255,255,.76);

  font-size: 15px;
  line-height: 1.8;
}


.ai-hero-actions {
  position: relative;
  z-index: 2;

  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;

  min-width: 180px;
}


.ai-hero-summary {
  padding: 15px 18px;

  border: 1px solid rgba(255,255,255,.15);
  border-radius: 17px;

  background: rgba(255,255,255,.1);
  backdrop-filter: blur(10px);
}


.ai-hero-summary span {
  display: block;

  margin-bottom: 2px;

  color: rgba(255,255,255,.7);

  font-size: 12px;
}


.ai-hero-summary strong {
  display: block;

  font-size: 29px;
  line-height: 1.2;
}


.ai-refresh-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  width: 100%;

  padding: 11px 16px;

  border: none;
  border-radius: 13px;

  background: #ffffff;
  color: #0f172a;

  font-size: 13px;
  font-weight: 800;

  cursor: pointer;

  box-shadow:
    0 8px 20px rgba(15,23,42,.12);

  transition:
    transform .18s ease,
    box-shadow .18s ease;
}


.ai-refresh-button:hover {
  transform: translateY(-1px);

  box-shadow:
    0 12px 25px rgba(15,23,42,.16);
}


.ai-refresh-button:disabled {
  opacity: .65;
  cursor: default;
}


.ai-hero-decoration {
  position: absolute;

  border-radius: 999px;

  pointer-events: none;
}


.ai-hero-decoration-one {
  width: 260px;
  height: 260px;

  right: 13%;
  top: -150px;

  background:
    rgba(96,165,250,.18);
}


.ai-hero-decoration-two {
  width: 190px;
  height: 190px;

  right: -45px;
  bottom: -120px;

  background:
    rgba(255,255,255,.09);
}


/* =========================================================
   STATS
========================================================= */

.ai-stats-grid {
  display: grid;

  grid-template-columns:
    repeat(5, minmax(0, 1fr));

  gap: 14px;

  margin-bottom: 24px;
}


.ai-stat-card {
  position: relative;

  overflow: hidden;

  padding: 20px;

  border: 1px solid #e8edf4;
  border-radius: 20px;

  background: #ffffff;

  box-shadow:
    0 5px 20px rgba(15,23,42,.045);

  transition:
    transform .2s ease,
    box-shadow .2s ease,
    border-color .2s ease;
}


.ai-stat-card:hover {
  transform: translateY(-3px);

  box-shadow:
    0 14px 32px rgba(15,23,42,.08);
}


.ai-stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 17px;
}


.ai-stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 42px;
  height: 42px;

  border-radius: 13px;
}


.ai-stat-icon svg {
  width: 20px;
  height: 20px;
}


.ai-stat-value {
  font-size: 29px;
  font-weight: 850;
  letter-spacing: -.04em;
}


.ai-stat-label {
  margin-bottom: 5px;

  font-size: 14px;
  font-weight: 750;
}


.ai-stat-description {
  color: #94a3b8;

  font-size: 11.5px;
  line-height: 1.45;
}


.ai-stat-primary .ai-stat-icon {
  background: #eff6ff;
  color: #2563eb;
}


.ai-stat-warning .ai-stat-icon {
  background: #fff7ed;
  color: #ea580c;
}


.ai-stat-info .ai-stat-icon {
  background: #ecfeff;
  color: #0891b2;
}


.ai-stat-purple .ai-stat-icon {
  background: #f5f3ff;
  color: #7c3aed;
}


.ai-stat-success .ai-stat-icon {
  background: #ecfdf5;
  color: #059669;
}


/* =========================================================
   TOOLBAR
========================================================= */

.ai-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;

  margin-bottom: 15px;
}


.ai-search {
  display: flex;
  align-items: center;
  gap: 10px;

  width: min(520px, 100%);

  padding: 0 14px;

  border: 1px solid #e2e8f0;
  border-radius: 15px;

  background: #ffffff;

  box-shadow:
    0 3px 12px rgba(15,23,42,.035);
}


.ai-search > svg {
  flex-shrink: 0;

  color: #94a3b8;
}


.ai-search input {
  width: 100%;

  padding: 13px 0;

  border: none;
  outline: none;

  background: transparent;

  color: #0f172a;

  font-size: 13px;
}


.ai-search input::placeholder {
  color: #94a3b8;
}


.ai-search button {
  display: flex;
  align-items: center;
  justify-content: center;

  padding: 5px;

  border: none;

  background: transparent;

  color: #94a3b8;

  cursor: pointer;
}


.ai-result-count {
  color: #64748b;

  font-size: 12px;
}


.ai-result-count strong {
  margin: 0 4px;

  color: #0f172a;
}


/* =========================================================
   FILTER
========================================================= */

.ai-filter-tabs {
  display: flex;
  gap: 7px;

  padding: 6px;

  margin-bottom: 18px;

  overflow-x: auto;

  border: 1px solid #e8edf4;
  border-radius: 16px;

  background: #ffffff;
}


.ai-filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;

  flex-shrink: 0;

  padding: 9px 12px;

  border: none;
  border-radius: 11px;

  background: transparent;
  color: #64748b;

  font-size: 12px;
  font-weight: 700;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease;
}


.ai-filter-tab strong {
  min-width: 23px;

  padding: 3px 6px;

  border-radius: 999px;

  background: #f1f5f9;

  color: #64748b;

  font-size: 10px;
  text-align: center;
}


.ai-filter-tab:hover {
  background: #f8fafc;
}


.ai-filter-tab.active {
  background: #0f172a;
  color: #ffffff;
}


.ai-filter-tab.active strong {
  background: rgba(255,255,255,.15);
  color: #ffffff;
}


/* =========================================================
   LIST PANEL
========================================================= */

.ai-list-panel {
  overflow: hidden;

  border: 1px solid #e8edf4;
  border-radius: 22px;

  background: #ffffff;

  box-shadow:
    0 7px 28px rgba(15,23,42,.045);
}


.ai-list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  padding: 21px 24px;

  border-bottom: 1px solid #eef2f7;
}


.ai-section-kicker {
  display: block;

  margin-bottom: 4px;

  color: #94a3b8;

  font-size: 9.5px;
  font-weight: 850;

  letter-spacing: .14em;
}


.ai-list-header h2 {
  margin: 0;

  font-size: 18px;
  letter-spacing: -.02em;
}


.ai-list-header-note {
  display: flex;
  align-items: center;
  gap: 7px;

  color: #64748b;

  font-size: 11px;
}


.ai-live-dot {
  width: 7px;
  height: 7px;

  border-radius: 999px;

  background: #22c55e;

  box-shadow:
    0 0 0 4px rgba(34,197,94,.1);
}


/* =========================================================
   INQUIRY ROW
========================================================= */

.ai-inquiry-list {
  display: flex;
  flex-direction: column;
}


.ai-inquiry-row {
  position: relative;

  cursor: pointer;

  transition:
    background .18s ease;
}


.ai-inquiry-row:not(:last-child) {
  border-bottom: 1px solid #f0f3f7;
}


.ai-inquiry-row:hover {
  background: #fbfdff;
}


.ai-row-status-line {
  position: absolute;

  left: 0;
  top: 14px;
  bottom: 14px;

  width: 3px;

  border-radius: 0 5px 5px 0;

  opacity: .85;
}


.ai-row-main {
  display: grid;

  grid-template-columns:
    minmax(230px, 1.25fr)
    minmax(240px, 1.3fr)
    105px
    minmax(140px, .8fr)
    128px
    36px;

  gap: 17px;

  align-items: center;

  padding: 17px 19px 17px 22px;
}


.ai-row-client {
  display: flex;
  align-items: center;
  gap: 11px;

  min-width: 0;
}


.ai-client-avatar,
.ai-customer-avatar {
  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  color: #ffffff;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #4f46e5
    );

  font-weight: 800;
}


.ai-client-avatar {
  width: 40px;
  height: 40px;

  border-radius: 13px;

  font-size: 12px;
}


.ai-client-text {
  min-width: 0;
}


.ai-client-name-line {
  display: flex;
  align-items: center;
  gap: 7px;

  min-width: 0;
}


.ai-client-name-line strong {
  overflow: hidden;

  color: #0f172a;

  font-size: 13.5px;

  white-space: nowrap;
  text-overflow: ellipsis;
}


.ai-id-badge {
  padding: 2px 6px;

  border-radius: 6px;

  background: #f1f5f9;
  color: #64748b;

  font-size: 9px;
  font-weight: 750;
}


.ai-client-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 10px;

  margin-top: 4px;
}


.ai-client-contact span {
  display: inline-flex;
  align-items: center;
  gap: 4px;

  overflow: hidden;

  max-width: 175px;

  color: #94a3b8;

  font-size: 10.5px;

  white-space: nowrap;
  text-overflow: ellipsis;
}


.ai-row-property {
  display: flex;
  align-items: center;
  gap: 10px;

  min-width: 0;
}


.ai-property-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  width: 37px;
  height: 37px;

  border-radius: 11px;

  background: #f0f9ff;
  color: #0284c7;
}


.ai-row-property > div:last-child {
  min-width: 0;
}


.ai-row-property strong,
.ai-row-time strong {
  display: block;

  overflow: hidden;

  margin-top: 3px;

  color: #1e293b;

  font-size: 12px;
  line-height: 1.35;

  white-space: nowrap;
  text-overflow: ellipsis;
}


.ai-row-property small,
.ai-row-time small {
  display: block;

  margin-top: 3px;

  color: #94a3b8;

  font-size: 10px;
}


.ai-row-label {
  display: block;

  color: #94a3b8;

  font-size: 9.5px;
  font-weight: 700;

  letter-spacing: .02em;
}


.ai-agent-inline {
  display: flex;
  align-items: center;
  gap: 7px;

  margin-top: 5px;
}


.ai-agent-dot {
  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  width: 25px;
  height: 25px;

  border-radius: 8px;

  background: #eef2ff;
  color: #4f46e5;

  font-size: 8px;
  font-weight: 850;
}


.ai-agent-inline strong {
  overflow: hidden;

  color: #334155;

  font-size: 11px;

  white-space: nowrap;
  text-overflow: ellipsis;
}


.ai-awaiting-agent {
  display: inline-block;

  margin-top: 5px;

  color: #f59e0b;

  font-size: 10.5px;
  font-weight: 700;
}


.ai-row-open {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 32px;
  height: 32px;

  border: 1px solid transparent;
  border-radius: 9px;

  background: transparent;

  color: #94a3b8;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease;
}


.ai-inquiry-row:hover .ai-row-open {
  background: #f1f5f9;
  color: #0f172a;
}


/* =========================================================
   STATUS
========================================================= */

.ai-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  width: fit-content;

  padding: 5px 8px;

  border: 1px solid;
  border-radius: 999px;

  font-size: 9.5px;
  font-weight: 800;

  white-space: nowrap;
}


.ai-status-badge.large {
  padding: 7px 11px;

  font-size: 11px;
}


.ai-status-dot {
  width: 6px;
  height: 6px;

  border-radius: 999px;
}


/* =========================================================
   STATE
========================================================= */

.ai-state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  min-height: 310px;

  padding: 40px;

  color: #64748b;

  text-align: center;
}


.ai-state-box strong {
  margin-top: 14px;

  color: #334155;

  font-size: 15px;
}


.ai-state-box span {
  margin-top: 5px;

  color: #94a3b8;

  font-size: 12px;
}


.ai-loader,
.ai-empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 58px;
  height: 58px;

  border-radius: 18px;
}


.ai-loader {
  background: #eff6ff;
  color: #2563eb;
}


.ai-empty-icon {
  background: #f8fafc;
  color: #94a3b8;
}


/* =========================================================
   ALERT
========================================================= */

.ai-alert {
  display: flex;
  align-items: flex-start;
  gap: 9px;

  padding: 12px 14px;

  margin: 16px 24px;

  border: 1px solid;
  border-radius: 12px;

  font-size: 12px;
  line-height: 1.6;
}


.ai-alert svg {
  flex-shrink: 0;

  margin-top: 1px;
}


.ai-alert-error {
  border-color: #fecaca;

  background: #fef2f2;
  color: #b91c1c;
}


.ai-alert-success {
  border-color: #bbf7d0;

  background: #f0fdf4;
  color: #166534;
}


/* =========================================================
   OVERLAY + MODAL
========================================================= */

.ai-overlay {
  position: fixed;

  inset: 0;

  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 24px;

  overflow-y: auto;

  background:
    rgba(15,23,42,.63);

  backdrop-filter:
    blur(5px);
}


.ai-detail-modal {
  display: flex;
  flex-direction: column;

  width: min(920px, 100%);
  max-height: calc(100vh - 44px);

  overflow: hidden;

  border: 1px solid rgba(255,255,255,.7);
  border-radius: 24px;

  background: #f8fafc;

  box-shadow:
    0 40px 100px rgba(15,23,42,.32);

  animation:
    aiModalIn .22s ease-out;
}


@keyframes aiModalIn {

  from {
    opacity: 0;
    transform: translateY(12px) scale(.985);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}


.ai-modal-loader {
  display: flex;
  align-items: center;
  gap: 13px;

  padding: 20px 24px;

  border-radius: 16px;

  background: #ffffff;

  box-shadow:
    0 20px 50px rgba(15,23,42,.18);
}


.ai-modal-loader strong,
.ai-modal-loader span {
  display: block;
}


.ai-modal-loader strong {
  margin-bottom: 3px;

  font-size: 13px;
}


.ai-modal-loader span {
  color: #94a3b8;

  font-size: 11px;
}


.ai-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;

  padding: 17px 20px;

  border-bottom:
    1px solid #e8edf4;

  background: #ffffff;
}


.ai-modal-title-wrap {
  display: flex;
  align-items: center;
  gap: 11px;
}


.ai-modal-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 42px;
  height: 42px;

  border-radius: 13px;

  background:
    linear-gradient(
      135deg,
      #2563eb,
      #4f46e5
    );

  color: #ffffff;
}


.ai-modal-title-wrap span {
  display: block;

  margin-bottom: 2px;

  color: #94a3b8;

  font-size: 10px;
  font-weight: 700;
}


.ai-modal-title-wrap h2 {
  margin: 0;

  font-size: 19px;
}


.ai-close-button {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 37px;
  height: 37px;

  border: 1px solid #e2e8f0;
  border-radius: 11px;

  background: #ffffff;
  color: #64748b;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease;
}


.ai-close-button:hover {
  background: #f1f5f9;
  color: #0f172a;
}


.ai-modal-body {
  padding: 18px 20px;

  overflow-y: auto;
}


/* =========================================================
   DETAIL STATUS
========================================================= */

.ai-detail-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;

  margin-bottom: 16px;
}


.ai-agent-owner {
  display: flex;
  align-items: center;
  gap: 9px;
}


.ai-agent-owner span,
.ai-agent-owner strong {
  display: block;
}


.ai-agent-owner span {
  margin-bottom: 2px;

  color: #94a3b8;

  font-size: 9px;
}


.ai-agent-owner strong {
  color: #334155;

  font-size: 11.5px;
}


.ai-mini-avatar {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 31px;
  height: 31px;

  border-radius: 10px;

  background: #eef2ff;
  color: #4f46e5;

  font-size: 9px;
  font-weight: 850;
}


.ai-unassigned {
  display: inline-flex;
  align-items: center;
  gap: 7px;

  padding: 7px 10px;

  border-radius: 10px;

  background: #fff7ed;
  color: #c2410c;

  font-size: 10.5px;
  font-weight: 700;
}


/* =========================================================
   WORKFLOW
========================================================= */

.ai-workflow {
  display: grid;

  grid-template-columns:
    repeat(4, minmax(0, 1fr));

  padding: 16px 18px;

  margin-bottom: 16px;

  border: 1px solid #e8edf4;
  border-radius: 16px;

  background: #ffffff;
}


.ai-workflow-step {
  position: relative;

  display: flex;
  flex-direction: column;
  align-items: center;

  color: #cbd5e1;
}


.ai-workflow-circle {
  position: relative;
  z-index: 2;

  display: flex;
  align-items: center;
  justify-content: center;

  width: 31px;
  height: 31px;

  margin-bottom: 6px;

  border: 2px solid #e2e8f0;
  border-radius: 999px;

  background: #ffffff;
}


.ai-workflow-step > span {
  font-size: 9.5px;
  font-weight: 700;
}


.ai-workflow-step.active {
  color: #2563eb;
}


.ai-workflow-step.active .ai-workflow-circle {
  border-color: #2563eb;

  background: #eff6ff;
}


.ai-workflow-line {
  position: absolute;

  top: 15px;
  left: calc(50% + 16px);
  right: calc(-50% + 16px);

  z-index: 1;

  height: 2px;

  background: #e2e8f0;
}


.ai-workflow-step.active .ai-workflow-line {
  background: #bfdbfe;
}


.ai-cancelled-workflow {
  display: flex;
  align-items: center;
  gap: 8px;

  padding: 12px 14px;

  margin-bottom: 16px;

  border: 1px solid #fecaca;
  border-radius: 13px;

  background: #fef2f2;
  color: #b91c1c;

  font-size: 11px;
  font-weight: 700;
}


/* =========================================================
   DETAIL CARDS
========================================================= */

.ai-detail-columns {
  display: grid;

  grid-template-columns:
    repeat(2, minmax(0, 1fr));

  gap: 14px;

  margin-bottom: 14px;
}


.ai-detail-card {
  padding: 17px;

  border: 1px solid #e8edf4;
  border-radius: 17px;

  background: #ffffff;

  box-shadow:
    0 3px 10px rgba(15,23,42,.025);
}


.ai-message-card {
  margin-bottom: 14px;
}


.ai-section-title {
  display: flex;
  align-items: center;
  gap: 9px;

  padding-bottom: 12px;

  margin-bottom: 13px;

  border-bottom: 1px solid #f1f5f9;
}


.ai-section-title-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 34px;
  height: 34px;

  border-radius: 10px;

  background: #f8fafc;
  color: #475569;
}


.ai-section-title-icon svg {
  width: 17px;
  height: 17px;
}


.ai-section-title span {
  display: block;

  margin-bottom: 2px;

  color: #94a3b8;

  font-size: 8px;
  font-weight: 850;

  letter-spacing: .1em;
}


.ai-section-title h3 {
  margin: 0;

  font-size: 13px;
}


.ai-customer-profile,
.ai-property-highlight {
  display: flex;
  align-items: center;
  gap: 11px;

  padding: 11px;

  margin-bottom: 13px;

  border-radius: 13px;

  background: #f8fafc;
}


.ai-customer-avatar {
  width: 39px;
  height: 39px;

  border-radius: 12px;

  font-size: 11px;
}


.ai-customer-profile strong,
.ai-customer-profile span,
.ai-property-highlight strong,
.ai-property-highlight span {
  display: block;
}


.ai-customer-profile strong,
.ai-property-highlight strong {
  margin-bottom: 3px;

  font-size: 12.5px;
}


.ai-customer-profile span,
.ai-property-highlight span {
  color: #94a3b8;

  font-size: 9.5px;
}


.ai-property-code {
  display: flex;
  align-items: center;
  justify-content: center;

  min-width: 43px;
  height: 38px;

  padding: 0 8px;

  border-radius: 10px;

  background: #eff6ff;
  color: #2563eb;

  font-size: 8px;
  font-weight: 850;
}


.ai-price-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;

  padding: 10px 12px;

  margin-bottom: 10px;

  border-radius: 11px;

  background: #0f172a;
  color: #ffffff;
}


.ai-price-box span {
  color: #94a3b8;

  font-size: 9px;
}


.ai-price-box strong {
  font-size: 13px;
}


/* =========================================================
   INFO ITEMS
========================================================= */

.ai-info-item {
  display: flex;
  align-items: flex-start;
  gap: 9px;

  padding: 8px 0;

  border-bottom: 1px solid #f8fafc;
}


.ai-info-item:last-of-type {
  border-bottom: none;
}


.ai-info-icon {
  display: flex;
  align-items: center;
  justify-content: center;

  flex-shrink: 0;

  width: 27px;
  height: 27px;

  border-radius: 8px;

  background: #f8fafc;
  color: #64748b;
}


.ai-info-icon svg {
  width: 14px;
  height: 14px;
}


.ai-info-item > a {
  flex: 1;

  min-width: 0;

  color: inherit;
  text-decoration: none;
}


.ai-info-content {
  flex: 1;

  min-width: 0;
}


.ai-info-content span,
.ai-info-content strong {
  display: block;
}


.ai-info-content span {
  margin-bottom: 2px;

  color: #94a3b8;

  font-size: 8.5px;
}


.ai-info-content strong {
  color: #334155;

  font-size: 10.5px;
  line-height: 1.5;

  word-break: break-word;
}


.ai-property-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  margin-top: 11px;

  color: #2563eb;

  font-size: 10.5px;
  font-weight: 750;

  text-decoration: none;
}


.ai-property-link:hover {
  text-decoration: underline;
}


/* =========================================================
   MESSAGE
========================================================= */

.ai-message-card blockquote {
  position: relative;

  margin: 0;

  padding: 14px 16px;

  border-left: 3px solid #3b82f6;
  border-radius: 0 11px 11px 0;

  background: #f8fafc;

  color: #475569;

  font-size: 11px;
  line-height: 1.75;

  white-space: pre-wrap;
}


/* =========================================================
   MINI INFO
========================================================= */

.ai-info-grid {
  display: grid;

  grid-template-columns:
    repeat(3, minmax(0, 1fr));

  gap: 10px;
}


.ai-mini-info {
  padding: 11px;

  border: 1px solid #eef2f7;
  border-radius: 11px;

  background: #fbfdff;
}


.ai-mini-info span,
.ai-mini-info strong {
  display: block;
}


.ai-mini-info span {
  margin-bottom: 4px;

  color: #94a3b8;

  font-size: 8.5px;
}


.ai-mini-info strong {
  color: #334155;

  font-size: 10.5px;
}


/* =========================================================
   FOOTER
========================================================= */

.ai-action-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;

  padding: 15px 20px;

  border-top: 1px solid #e8edf4;

  background: #ffffff;
}


.ai-action-description strong,
.ai-action-description span {
  display: block;
}


.ai-action-description strong {
  margin-bottom: 2px;

  font-size: 11px;
}


.ai-action-description span {
  color: #94a3b8;

  font-size: 9px;
}


.ai-action-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}


.ai-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;

  min-height: 38px;

  padding: 9px 13px;

  border: 1px solid transparent;
  border-radius: 11px;

  font-size: 10.5px;
  font-weight: 800;

  cursor: pointer;

  transition:
    transform .16s ease,
    box-shadow .16s ease,
    background .16s ease;
}


.ai-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}


.ai-btn:disabled {
  opacity: .55;
  cursor: default;
}


.ai-btn-primary {
  background:
    linear-gradient(
      135deg,
      #2563eb,
      #4f46e5
    );

  color: #ffffff;

  box-shadow:
    0 7px 16px rgba(37,99,235,.2);
}


.ai-btn-secondary {
  border-color: #dbe4ef;

  background: #ffffff;
  color: #334155;
}


.ai-btn-success {
  background: #059669;
  color: #ffffff;

  box-shadow:
    0 7px 16px rgba(5,150,105,.18);
}


.ai-btn-danger-soft {
  border-color: #fecaca;

  background: #fff7f7;
  color: #dc2626;
}


.ai-action-footer-done,
.ai-action-locked {
  justify-content: flex-start;
}


.ai-action-footer-done > div,
.ai-action-locked > div {
  flex: 1;
}


.ai-action-footer-done strong,
.ai-action-footer-done span,
.ai-action-locked strong,
.ai-action-locked span {
  display: block;
}


.ai-action-footer-done strong,
.ai-action-locked strong {
  margin-bottom: 2px;

  font-size: 11px;
}


.ai-action-footer-done span,
.ai-action-locked span {
  color: #64748b;

  font-size: 9.5px;
}


.ai-action-footer-done {
  color: #059669;
}


.ai-action-locked {
  color: #d97706;
}


/* =========================================================
   SPINNER
========================================================= */

.ai-spin {
  animation:
    aiSpin .8s linear infinite;
}


@keyframes aiSpin {

  to {
    transform: rotate(360deg);
  }
}


/* =========================================================
   RESPONSIVE
========================================================= */

@media (max-width: 1280px) {

  .ai-stats-grid {
    grid-template-columns:
      repeat(3, minmax(0, 1fr));
  }


  .ai-row-main {
    grid-template-columns:
      minmax(210px, 1.2fr)
      minmax(220px, 1.2fr)
      95px
      125px
      115px
      32px;
  }
}


@media (max-width: 1050px) {

  .ai-hero {
    align-items: flex-start;
  }


  .ai-row-main {
    grid-template-columns:
      minmax(230px, 1fr)
      minmax(230px, 1fr)
      115px
      34px;
  }


  .ai-row-time,
  .ai-row-agent {
    display: none;
  }
}


@media (max-width: 820px) {

  .ai-hero {
    flex-direction: column;

    min-height: auto;

    padding: 28px;
  }


  .ai-hero-actions {
    width: 100%;
  }


  .ai-stats-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }


  .ai-toolbar {
    align-items: stretch;
    flex-direction: column;
  }


  .ai-search {
    width: 100%;
  }


  .ai-row-main {
    grid-template-columns:
      minmax(0, 1fr)
      100px
      32px;
  }


  .ai-row-property {
    display: none;
  }


  .ai-detail-columns {
    grid-template-columns: 1fr;
  }


  .ai-info-grid {
    grid-template-columns: 1fr;
  }


  .ai-action-footer {
    align-items: stretch;
    flex-direction: column;
  }


  .ai-action-buttons {
    justify-content: stretch;
  }


  .ai-action-buttons .ai-btn {
    flex: 1;
  }
}


@media (max-width: 560px) {

  .ai-hero {
    padding: 23px;

    border-radius: 20px;
  }


  .ai-stats-grid {
    grid-template-columns: 1fr 1fr;

    gap: 10px;
  }


  .ai-stat-card {
    padding: 15px;
  }


  .ai-filter-tabs {
    border-radius: 13px;
  }


  .ai-list-panel {
    border-radius: 17px;
  }


  .ai-list-header {
    padding: 17px;
  }


  .ai-list-header-note {
    display: none;
  }


  .ai-row-main {
    grid-template-columns:
      minmax(0, 1fr)
      30px;

    padding: 15px 13px 15px 18px;
  }


  .ai-row-status {
    display: none;
  }


  .ai-detail-modal {
    max-height: calc(100vh - 18px);

    border-radius: 19px;
  }


  .ai-overlay {
    padding: 9px;
  }


  .ai-modal-body {
    padding: 14px;
  }


  .ai-detail-status-bar {
    align-items: flex-start;
    flex-direction: column;
  }


  .ai-workflow {
    padding: 14px 7px;
  }


  .ai-workflow-step > span {
    font-size: 8px;
    text-align: center;
  }


  .ai-action-buttons {
    display: grid;

    grid-template-columns:
      1fr;
  }


  .ai-action-buttons .ai-btn {
    width: 100%;
  }
}

`;