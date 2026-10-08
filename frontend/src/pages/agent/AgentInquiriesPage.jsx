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

import http from "../../api/http";

import {
  useAuth,
} from "../../context/AuthContext";


/* =========================================================
   FILTERS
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
   PAGE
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


  /* =====================================================
     LOAD
  ===================================================== */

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


  useEffect(
    () => {

      loadInquiries();

    },
    []
  );


  /* =====================================================
     STATS
  ===================================================== */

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


  /* =====================================================
     FILTER + SEARCH
  ===================================================== */

  const filteredInquiries =
    useMemo(
      () => {

        const keyword =
          searchKeyword
            .trim()
            .toLowerCase();


        return inquiries.filter(
          (
            item
          ) => {

            if (
              activeFilter
              &&
              item.status
              !==
              activeFilter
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


  /* =====================================================
     OPEN DETAIL
  ===================================================== */

  const openDetail =
    async (
      item
    ) => {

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


  /* =====================================================
     CLOSE DETAIL
  ===================================================== */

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


  /* =====================================================
     UPDATE LOCAL
  ===================================================== */

  const updateLocalInquiry =
    (
      updated
    ) => {

      setInquiries(
        (
          current
        ) =>
          current.map(
            (
              item
            ) =>
              item.id
              ===
              updated.id
                ? updated
                : item
          )
      );


      setSelected(
        updated
      );
    };


  /* =====================================================
     ACTION
  ===================================================== */

  const handleAction =
    async (
      action
    ) => {

      if (
        !selected?.id
        ||
        actionLoading
      ) {

        return;
      }


      if (
        action
        ===
        "complete"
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
        action
        ===
        "cancel"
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


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <div className="ai-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="ai-header">

          <div className="ai-header-decoration one" />

          <div className="ai-header-decoration two" />


          <div className="ai-header-content">

            <div className="ai-eyebrow">

              <Sparkles
                size={14}
              />

              QUẢN LÝ KHÁCH HÀNG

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


          <div className="ai-header-side">

            <div className="ai-processing-card">

              <div className="ai-processing-icon">

                <MessageSquareText
                  size={22}
                />

              </div>


              <div>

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
                size={16}
                className={
                  loading
                    ? "ai-spin"
                    : ""
                }
              />

              Làm mới dữ liệu

            </button>

          </div>

        </section>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <section className="ai-stats">

          <StatCard
            icon={
              <MessageSquareText />
            }
            label="Tổng yêu cầu"
            value={
              stats.total
            }
            description="Toàn bộ yêu cầu"
          />


          <StatCard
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
            icon={
              <UserRoundCheck />
            }
            label="Đang tư vấn"
            value={
              stats.contacted
            }
            description="Đang chăm sóc"
          />


          <StatCard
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
            icon={
              <CheckCircle2 />
            }
            label="Hoàn tất"
            value={
              stats.closed
            }
            description="Đã giao BĐS"
          />

        </section>


        {/* =================================================
            CONTROL BAR
        ================================================= */}

        <section className="ai-control-card">

          <div className="ai-search">

            <Search
              size={18}
            />


            <input
              type="text"
              value={
                searchKeyword
              }
              onChange={
                (
                  event
                ) =>
                  setSearchKeyword(
                    event.target.value
                  )
              }
              placeholder="Tìm khách hàng, số điện thoại, email, mã BĐS..."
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
                aria-label="Xóa từ khóa tìm kiếm"
              >

                <X
                  size={16}
                />

              </button>
            )}

          </div>


          <div className="ai-result-counter">

            <span>
              Kết quả
            </span>

            <strong>
              {filteredInquiries.length}
            </strong>

          </div>

        </section>


        {/* =================================================
            FILTERS
        ================================================= */}

        <section className="ai-filter-card">

          {FILTERS.map(
            (
              filter
            ) => {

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
                    activeFilter
                    ===
                    filter.key
                      ? "ai-filter active"
                      : "ai-filter"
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


        {/* =================================================
            LIST
        ================================================= */}

        <section className="ai-list-card">

          <div className="ai-list-header">

            <div>

              <span>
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


            <div className="ai-system-status">

              <span />

              Dữ liệu hệ thống

            </div>

          </div>


          {error && (

            <div className="ai-alert ai-alert-error">

              <XCircle
                size={18}
              />

              <span>
                {error}
              </span>

            </div>
          )}


          {loading && (

            <LoadingState />

          )}


          {
            !loading
            &&
            !error
            &&
            filteredInquiries.length
            ===
            0
            && (

              <EmptyState />

            )
          }


          {
            !loading
            &&
            filteredInquiries.length
            >
            0
            && (

              <div className="ai-inquiry-list">

                {filteredInquiries.map(
                  (
                    item
                  ) => (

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


        {/* =================================================
            DETAIL LOADING
        ================================================= */}

        {detailLoading && (

          <div className="ai-overlay">

            <div className="ai-modal-loader">

              <LoaderCircle
                size={27}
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


        {/* =================================================
            DETAIL MODAL
        ================================================= */}

        {
          selected
          &&
          !detailLoading
          && (

            <div
              className="ai-overlay"
              onMouseDown={
                (
                  event
                ) => {

                  if (
                    event.target
                    ===
                    event.currentTarget
                  ) {

                    closeDetail();
                  }
                }
              }
            >

              <div className="ai-detail-modal">

                {/* HEADER */}

                <div className="ai-modal-header">

                  <div className="ai-modal-heading">

                    <div className="ai-modal-heading-icon">

                      <MessageSquareText
                        size={21}
                      />

                    </div>


                    <div>

                      <span>
                        CHI TIẾT YÊU CẦU
                      </span>

                      <h2>
                        Yêu cầu #{selected.id}
                      </h2>

                    </div>

                  </div>


                  <button
                    type="button"
                    className="ai-close"
                    onClick={
                      closeDetail
                    }
                    disabled={
                      actionLoading
                    }
                  >

                    <X
                      size={20}
                    />

                  </button>

                </div>


                {/* BODY */}

                <div className="ai-modal-body">

                  <div className="ai-status-owner">

                    <StatusBadge
                      status={
                        selected.status
                      }
                      large
                    />


                    {selected.assignedAgentName ? (

                      <div className="ai-owner">

                        <div className="ai-owner-avatar">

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
                            {selected.assignedAgentName}
                          </strong>

                        </div>

                      </div>

                    ) : (

                      <div className="ai-unassigned">

                        <UserRoundCheck
                          size={16}
                        />

                        Chưa có Agent phụ trách

                      </div>
                    )}

                  </div>


                  {actionError && (

                    <div className="ai-alert ai-alert-error modal-alert">

                      <XCircle
                        size={18}
                      />

                      <span>
                        {actionError}
                      </span>

                    </div>
                  )}


                  {actionSuccess && (

                    <div className="ai-alert ai-alert-success modal-alert">

                      <CheckCircle2
                        size={18}
                      />

                      <span>
                        {actionSuccess}
                      </span>

                    </div>
                  )}


                  <WorkflowTimeline
                    inquiry={
                      selected
                    }
                  />


                  <div className="ai-detail-columns">

                    {/* CUSTOMER */}

                    <section className="ai-detail-section">

                      <SectionTitle
                        icon={
                          <UserRound />
                        }
                        eyebrow="KHÁCH HÀNG"
                        title="Thông tin liên hệ"
                      />


                      <div className="ai-customer-main">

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

                    <section className="ai-detail-section">

                      <SectionTitle
                        icon={
                          <Building2 />
                        }
                        eyebrow="BẤT ĐỘNG SẢN"
                        title="Sản phẩm quan tâm"
                      />


                      <div className="ai-property-main">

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


                      <div className="ai-price">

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
                          ===
                          "AVAILABLE"
                          ||
                          selected.propertyStatus
                          ===
                          "RESERVED"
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
                              size={14}
                            />

                          </Link>
                        )
                      }

                    </section>

                  </div>


                  {/* MESSAGE */}

                  <section className="ai-detail-section ai-message">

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


                  {/* PROCESS */}

                  <section className="ai-detail-section">

                    <SectionTitle
                      icon={
                        <Handshake />
                      }
                      eyebrow="NGHIỆP VỤ"
                      title="Thông tin xử lý"
                    />


                    <div className="ai-process-grid">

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


                {/* ACTIONS */}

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
  icon,
  label,
  value,
  description,
}) {

  return (

    <article className="ai-stat-card">

      <div className="ai-stat-top">

        <div className="ai-stat-icon">

          {icon}

        </div>


        <strong>
          {value}
        </strong>

      </div>


      <span className="ai-stat-label">
        {label}
      </span>


      <small>
        {description}
      </small>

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

      <span
        className="ai-row-line"
        style={{
          background:
            statusConfig.accent,
        }}
      />


      <div className="ai-row-content">

        <div className="ai-row-customer">

          <div className="ai-customer-avatar">

            {
              getInitials(
                item.fullName
              )
            }

          </div>


          <div className="ai-row-customer-text">

            <div className="ai-customer-name">

              <strong>

                {
                  item.fullName
                  ||
                  "Khách hàng"
                }

              </strong>


              <span>
                #{item.id}
              </span>

            </div>


            <div className="ai-customer-contact">

              <span>

                <Phone
                  size={13}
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
                    size={13}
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
              size={18}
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
            Thời gian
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


          {item.assignedAgentName ? (

            <div className="ai-agent-inline">

              <div>

                {
                  getInitials(
                    item.assignedAgentName
                  )
                }

              </div>


              <strong>
                {item.assignedAgentName}
              </strong>

            </div>

          ) : (

            <span className="ai-no-agent">
              Chưa tiếp nhận
            </span>
          )}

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
            (
              event
            ) => {

              event.stopPropagation();

              onOpen();
            }
          }
        >

          <ChevronRight
            size={19}
          />

        </button>

      </div>

    </article>
  );
}


/* =========================================================
   STATUS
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
          ? "ai-status large"
          : "ai-status"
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

      <div className="ai-section-icon">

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
   INFO
========================================================= */

function InfoItem({
  icon,
  label,
  value,
  href,
}) {

  const content = (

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


      {href ? (

        <a href={href}>

          {content}

        </a>

      ) : (

        content
      )}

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
   WORKFLOW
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
    ===
    "CANCELLED";


  const steps = [
    {
      label:
        "Yêu cầu mới",
      icon:
        <MessageSquareText
          size={15}
        />,
    },
    {
      label:
        "Đang tư vấn",
      icon:
        <UserRoundCheck
          size={15}
        />,
    },
    {
      label:
        "Đã hẹn",
      icon:
        <CalendarCheck2
          size={15}
        />,
    },
    {
      label:
        "Hoàn tất",
      icon:
        <CheckCircle2
          size={15}
        />,
    },
  ];


  if (
    cancelled
  ) {

    return (

      <div className="ai-workflow-cancelled">

        <XCircle
          size={17}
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

          const active =
            index
            <=
            currentIndex;


          return (

            <div
              key={
                step.label
              }
              className={
                active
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


              {index < steps.length - 1 && (

                <div className="ai-workflow-line" />

              )}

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
    assignedAgentId
    !=
    null;


  const sameAgent =
    hasAssignedAgent
    &&
    currentUserId
    !=
    null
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
    currentUserId
    !=
    null
    &&
    !sameAgent;


  if (
    status
    ===
    "CLOSED"
    ||
    status
    ===
    "CANCELLED"
  ) {

    return (

      <div
        className={
          status
          ===
          "CLOSED"
            ? "ai-action-footer completed"
            : "ai-action-footer cancelled"
        }
      >

        {status === "CLOSED" ? (

          <CheckCircle2
            size={20}
          />

        ) : (

          <XCircle
            size={20}
          />
        )}


        <div>

          <strong>

            {
              status
              ===
              "CLOSED"
                ? "Giao dịch đã hoàn tất"
                : "Yêu cầu đã hủy"
            }

          </strong>


          <span>

            {
              status
              ===
              "CLOSED"
                ? "Yêu cầu này không cần xử lý thêm."
                : "Yêu cầu này đã kết thúc."
            }

          </span>

        </div>

      </div>
    );
  }


  if (
    assignedToAnotherAgent
  ) {

    return (

      <div className="ai-action-footer locked">

        <UserRoundCheck
          size={20}
        />


        <div>

          <strong>

            {inquiry.assignedAgentName}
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
              className="ai-btn ai-btn-outline-danger"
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
                size={16}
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

              {loading ? (

                <LoaderCircle
                  size={16}
                  className="ai-spin"
                />

              ) : (

                <UserRoundCheck
                  size={16}
                />
              )}

              Tiếp nhận khách hàng

              <ArrowRight
                size={15}
              />

            </button>

          </>
        )}


        {status === "CONTACTED" && (

          <>

            <button
              type="button"
              className="ai-btn ai-btn-outline-danger"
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
                size={16}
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
                size={16}
              />

              Đã hẹn khách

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
                    "complete"
                  )
              }
            >

              <Handshake
                size={16}
              />

              Đồng ý giao BĐS

            </button>

          </>
        )}


        {status === "APPOINTMENT" && (

          <>

            <button
              type="button"
              className="ai-btn ai-btn-outline-danger"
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
                size={16}
              />

              Hủy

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
                    "complete"
                  )
              }
            >

              <Handshake
                size={16}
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
   STATES
========================================================= */

function LoadingState() {

  return (

    <div className="ai-state">

      <div>

        <LoaderCircle
          size={28}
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
  );
}


function EmptyState() {

  return (

    <div className="ai-state">

      <div>

        <MessageSquareText
          size={28}
        />

      </div>


      <strong>
        Không có yêu cầu phù hợp
      </strong>


      <span>
        Hãy thử thay đổi trạng thái hoặc từ khóa tìm kiếm.
      </span>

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
    (
      item
    ) =>
      item.status
      ===
      status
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


  return map[key]
    ??
    0;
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


  return map[status]
    ??
    0;
}


function getInquiryStatusConfig(
  status
) {

  const map = {

    NEW: {
      label:
        "Chờ tiếp nhận",
      color:
        "#a50f16",
      background:
        "#fff5f5",
      border:
        "#efc5c8",
      accent:
        "#d71920",
    },


    CONTACTED: {
      label:
        "Đang tư vấn",
      color:
        "#981017",
      background:
        "#fff1f2",
      border:
        "#ecc6c9",
      accent:
        "#c9151c",
    },


    APPOINTMENT: {
      label:
        "Đã hẹn khách",
      color:
        "#871017",
      background:
        "#fff7f7",
      border:
        "#e8cfd1",
      accent:
        "#b41d24",
    },


    CLOSED: {
      label:
        "Hoàn tất",
      color:
        "#6e1116",
      background:
        "#fffafa",
      border:
        "#e5d8d9",
      accent:
        "#93151b",
    },


    CANCELLED: {
      label:
        "Đã hủy",
      color:
        "#b10e15",
      background:
        "#fff0f1",
      border:
        "#efbfc3",
      accent:
        "#d71920",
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
        "#666666",

      background:
        "#fafafa",

      border:
        "#e6e6e6",

      accent:
        "#a0a0a0",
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

      return inquiry.transactionType
      ===
      "RENT"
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
    typeof data
    ===
    "string"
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
    data.errors.length
    >
    0
  ) {

    const first =
      data.errors[0];


    if (
      typeof first
      ===
      "string"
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
    ===
    403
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
  ).format(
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
  ).format(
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
  ).format(
    date
  );
}


function formatPrice(
  value,
  currency =
    "VND"
) {

  if (
    value
    ==
    null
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
    currency
    ===
    "VND"
    &&
    price
    >=
    1_000_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      ).format(
        price
        /
        1_000_000_000
      )
      +
      " tỷ"
    );
  }


  if (
    currency
    ===
    "VND"
    &&
    price
    >=
    1_000_000
  ) {

    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      ).format(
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
    ).format(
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
    words.length
    ===
    1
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
      words.length
      -
      1
    ][0]
  ).toUpperCase();
}


/* =========================================================
   STYLES
========================================================= */

const PAGE_STYLES = `

/* =========================================================
   ROOT
========================================================= */

.ai-page {
  --ai-red: #d71920;
  --ai-red-dark: #b10e15;
  --ai-red-deep: #8e0d13;

  --ai-red-soft: #fff1f2;
  --ai-red-softer: #fff8f8;
  --ai-red-border: #efcfd2;

  --ai-dark: #262626;
  --ai-text: #555555;
  --ai-muted: #888888;
  --ai-light: #a4a4a4;

  --ai-border: #e8e8e8;
  --ai-border-soft: #f0f0f0;

  width: 100%;
  min-width: 0;

  display: flex;
  flex-direction: column;

  gap: 20px;

  color: var(--ai-dark);
}


/* =========================================================
   HEADER
========================================================= */

.ai-header {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  min-height: 205px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 35px;

  padding: 31px 34px;

  border: 1px solid #ead9da;
  border-radius: 18px;

  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 64%,
      #fff6f6 100%
    );

  box-shadow:
    0 10px 32px
    rgba(
      79,
      24,
      27,
      .055
    );
}


.ai-header::before {
  content: "";

  position: absolute;

  left: 0;
  top: 24px;
  bottom: 24px;

  width: 4px;

  border-radius:
    0
    999px
    999px
    0;

  background:
    linear-gradient(
      180deg,
      var(--ai-red),
      var(--ai-red-dark)
    );
}


.ai-header-content {
  position: relative;

  z-index: 3;

  max-width: 680px;
}


.ai-eyebrow {
  width: fit-content;

  min-height: 27px;

  display: inline-flex;
  align-items: center;

  gap: 7px;

  margin-bottom: 12px;
  padding: 0 10px;

  border: 1px solid var(--ai-red-border);
  border-radius: 999px;

  background: var(--ai-red-soft);

  color: var(--ai-red);

  font-size: 9px;
  font-weight: 900;

  letter-spacing: .14em;
}


.ai-header h1 {
  margin:
    0
    0
    10px;

  color: var(--ai-dark);

  font-size:
    clamp(
      30px,
      3.7vw,
      39px
    );

  font-weight: 900;
  line-height: 1.08;

  letter-spacing: -.04em;
}


.ai-header p {
  max-width: 620px;

  margin: 0;

  color: #777777;

  font-size: 12px;
  line-height: 1.75;
}


.ai-header-side {
  position: relative;

  z-index: 3;

  min-width: 210px;

  display: flex;
  flex-direction: column;

  gap: 9px;
}


.ai-processing-card {
  display: flex;
  align-items: center;

  gap: 12px;

  padding: 14px;

  border: 1px solid #ead9da;
  border-radius: 13px;

  background: #ffffff;

  box-shadow:
    0 7px 20px
    rgba(
      70,
      30,
      32,
      .055
    );
}


.ai-processing-icon {
  width: 42px;
  height: 42px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border-radius: 11px;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-processing-card span,
.ai-processing-card strong {
  display: block;
}


.ai-processing-card span {
  margin-bottom: 2px;

  color: #949494;

  font-size: 9px;
}


.ai-processing-card strong {
  color: var(--ai-red);

  font-size: 25px;
  font-weight: 900;
}


.ai-refresh-button {
  min-height: 42px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  border: 1px solid var(--ai-red);
  border-radius: 10px;

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red)
    );

  color: #ffffff;

  font-family: inherit;
  font-size: 10px;
  font-weight: 850;

  cursor: pointer;

  box-shadow:
    0 7px 17px
    rgba(
      215,
      25,
      32,
      .16
    );

  transition:
    transform .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.ai-refresh-button:hover:not(:disabled) {
  transform: translateY(-1px);

  background: var(--ai-red-dark);

  box-shadow:
    0 10px 22px
    rgba(
      215,
      25,
      32,
      .21
    );
}


.ai-refresh-button:disabled {
  opacity: .5;

  cursor: not-allowed;
}


.ai-header-decoration {
  position: absolute;

  border-radius: 50%;

  pointer-events: none;
}


.ai-header-decoration.one {
  width: 310px;
  height: 310px;

  top: -180px;
  right: 12%;

  border: 45px solid rgba(215, 25, 32, .03);

  background: rgba(215, 25, 32, .015);
}


.ai-header-decoration.two {
  width: 220px;
  height: 220px;

  right: -85px;
  bottom: -130px;

  background:
    radial-gradient(
      circle,
      rgba(
        215,
        25,
        32,
        .08
      ),
      rgba(
        215,
        25,
        32,
        .01
      )
      70%
    );
}


/* =========================================================
   STATS
========================================================= */

.ai-stats {
  display: grid;

  grid-template-columns:
    repeat(
      5,
      minmax(
        0,
        1fr
      )
    );

  gap: 12px;
}


.ai-stat-card {
  position: relative;
  overflow: hidden;

  min-height: 116px;

  padding: 17px;

  border: 1px solid var(--ai-border);
  border-radius: 14px;

  background: #ffffff;

  box-shadow:
    0 5px 18px
    rgba(
      45,
      28,
      29,
      .035
    );

  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.ai-stat-card::before {
  content: "";

  position: absolute;

  left: 0;
  top: 0;
  bottom: 0;

  width: 3px;

  background: var(--ai-red);
}


.ai-stat-card::after {
  content: "";

  position: absolute;

  width: 90px;
  height: 90px;

  top: -45px;
  right: -40px;

  border-radius: 50%;

  background:
    rgba(
      215,
      25,
      32,
      .038
    );
}


.ai-stat-card:hover {
  transform: translateY(-2px);

  border-color: #e8c5c8;

  box-shadow:
    0 11px 27px
    rgba(
      78,
      26,
      29,
      .075
    );
}


.ai-stat-top {
  position: relative;

  z-index: 1;

  display: flex;
  align-items: center;
  justify-content: space-between;

  margin-bottom: 11px;
}


.ai-stat-icon {
  width: 41px;
  height: 41px;

  display: grid;
  place-items: center;

  border: 1px solid #efd0d2;
  border-radius: 11px;

  background: var(--ai-red-soft);

  color: var(--ai-red);

  transition:
    background .18s ease,
    color .18s ease;
}


.ai-stat-icon svg {
  width: 19px;
  height: 19px;
}


.ai-stat-card:hover
.ai-stat-icon {
  background: var(--ai-red);

  color: #ffffff;
}


.ai-stat-top strong {
  color: var(--ai-dark);

  font-size: 27px;
  font-weight: 900;

  letter-spacing: -.04em;
}


.ai-stat-label {
  position: relative;

  z-index: 1;

  display: block;

  color: #424242;

  font-size: 11.5px;
  font-weight: 850;
}


.ai-stat-card small {
  position: relative;

  z-index: 1;

  display: block;

  margin-top: 4px;

  color: #969696;

  font-size: 9px;
}


/* =========================================================
   CONTROL
========================================================= */

.ai-control-card {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;

  padding: 11px;

  border: 1px solid var(--ai-border);
  border-radius: 13px;

  background: #ffffff;

  box-shadow:
    0 4px 16px
    rgba(
      30,
      30,
      30,
      .025
    );
}


.ai-search {
  min-height: 43px;

  flex: 1;

  display: flex;
  align-items: center;

  gap: 9px;

  padding: 0 12px;

  border: 1px solid #e2e2e2;
  border-radius: 9px;

  background: #fafafa;

  transition:
    border-color .18s ease,
    box-shadow .18s ease,
    background .18s ease;
}


.ai-search:focus-within {
  border-color: #dfa2a7;

  background: #ffffff;

  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .055
    );
}


.ai-search > svg {
  flex-shrink: 0;

  color: var(--ai-red);
}


.ai-search input {
  width: 100%;

  border: 0;
  outline: 0;

  background: transparent;

  color: #3d3d3d;

  font-family: inherit;
  font-size: 11px;
}


.ai-search input::placeholder {
  color: #aaaaaa;
}


.ai-search button {
  width: 30px;
  height: 30px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border: 0;
  border-radius: 7px;

  background: transparent;

  color: #999999;

  cursor: pointer;
}


.ai-search button:hover {
  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-result-counter {
  min-width: 92px;

  display: flex;
  align-items: center;
  justify-content: center;

  gap: 7px;

  padding:
    0
    10px;
}


.ai-result-counter span {
  color: #929292;

  font-size: 9px;
}


.ai-result-counter strong {
  color: var(--ai-red);

  font-size: 15px;
  font-weight: 900;
}


/* =========================================================
   FILTER
========================================================= */

.ai-filter-card {
  display: flex;

  gap: 5px;

  overflow-x: auto;

  padding: 6px;

  border: 1px solid var(--ai-border);
  border-radius: 12px;

  background: #ffffff;

  scrollbar-width: none;
}


.ai-filter-card::-webkit-scrollbar {
  display: none;
}


.ai-filter {
  min-height: 36px;

  display: inline-flex;
  align-items: center;

  gap: 7px;

  flex-shrink: 0;

  padding: 0 12px;

  border: 0;
  border-radius: 8px;

  background: transparent;

  color: #777777;

  font-family: inherit;
  font-size: 9.5px;
  font-weight: 800;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease,
    box-shadow .18s ease;
}


.ai-filter strong {
  min-width: 21px;

  padding:
    3px
    6px;

  border-radius: 999px;

  background: #f3f3f3;

  color: #8c8c8c;

  font-size: 8.5px;
}


.ai-filter:hover {
  background: var(--ai-red-softer);

  color: var(--ai-red);
}


.ai-filter.active {
  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red)
    );

  color: #ffffff;

  box-shadow:
    0 5px 13px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.ai-filter.active strong {
  background:
    rgba(
      255,
      255,
      255,
      .18
    );

  color: #ffffff;
}


/* =========================================================
   LIST CARD
========================================================= */

.ai-list-card {
  overflow: hidden;

  border: 1px solid var(--ai-border);
  border-radius: 15px;

  background: #ffffff;

  box-shadow:
    0 7px 26px
    rgba(
      50,
      28,
      29,
      .04
    );
}


.ai-list-header {
  position: relative;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 20px;

  padding:
    18px
    21px;

  border-bottom: 1px solid var(--ai-border-soft);

  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fffafa
    );
}


.ai-list-header::before {
  content: "";

  position: absolute;

  left: 0;
  top: 16px;
  bottom: 16px;

  width: 3px;

  background: var(--ai-red);
}


.ai-list-header > div:first-child > span {
  display: block;

  margin-bottom: 4px;

  color: var(--ai-red);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .14em;
}


.ai-list-header h2 {
  margin: 0;

  color: var(--ai-dark);

  font-size: 17px;
  font-weight: 900;
}


.ai-system-status {
  display: inline-flex;
  align-items: center;

  gap: 7px;

  color: #8d8d8d;

  font-size: 9px;
}


.ai-system-status > span {
  width: 7px;
  height: 7px;

  border-radius: 50%;

  background: var(--ai-red);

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
   ROW
========================================================= */

.ai-inquiry-row {
  position: relative;

  cursor: pointer;

  transition:
    background .18s ease;
}


.ai-inquiry-row:not(:last-child) {
  border-bottom: 1px solid #f0f0f0;
}


.ai-inquiry-row:hover {
  background: #fffafa;
}


.ai-row-line {
  position: absolute;

  left: 0;
  top: 14px;
  bottom: 14px;

  width: 3px;

  border-radius:
    0
    999px
    999px
    0;
}


.ai-row-content {
  display: grid;

  grid-template-columns:
    minmax(
      225px,
      1.25fr
    )
    minmax(
      240px,
      1.3fr
    )
    100px
    minmax(
      135px,
      .75fr
    )
    125px
    34px;

  align-items: center;

  gap: 16px;

  padding:
    15px
    17px
    15px
    21px;
}


.ai-row-customer {
  min-width: 0;

  display: flex;
  align-items: center;

  gap: 10px;
}


.ai-customer-avatar {
  width: 40px;
  height: 40px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border-radius: 11px;

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red-dark)
    );

  color: #ffffff;

  font-size: 10px;
  font-weight: 900;

  box-shadow:
    0 5px 13px
    rgba(
      215,
      25,
      32,
      .13
    );
}


.ai-row-customer-text {
  min-width: 0;
}


.ai-customer-name {
  display: flex;
  align-items: center;

  gap: 6px;

  min-width: 0;
}


.ai-customer-name strong {
  overflow: hidden;

  color: #333333;

  font-size: 12px;
  font-weight: 850;

  white-space: nowrap;

  text-overflow: ellipsis;
}


.ai-customer-name > span {
  flex-shrink: 0;

  padding:
    2px
    6px;

  border: 1px solid #eeeeee;
  border-radius: 6px;

  background: #fafafa;

  color: #8e8e8e;

  font-size: 8px;
  font-weight: 750;
}


.ai-customer-contact {
  display: flex;
  flex-wrap: wrap;

  gap:
    4px
    9px;

  margin-top: 4px;
}


.ai-customer-contact span {
  max-width: 170px;

  display: inline-flex;
  align-items: center;

  gap: 4px;

  overflow: hidden;

  color: #8c8c8c;

  font-size: 9px;

  white-space: nowrap;

  text-overflow: ellipsis;
}


.ai-customer-contact svg {
  flex-shrink: 0;

  color: var(--ai-red);
}


.ai-row-property {
  min-width: 0;

  display: flex;
  align-items: center;

  gap: 9px;
}


.ai-property-icon {
  width: 37px;
  height: 37px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border: 1px solid #efd0d2;
  border-radius: 10px;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-row-property > div:last-child {
  min-width: 0;
}


.ai-row-label {
  display: block;

  color: #979797;

  font-size: 8.5px;
  font-weight: 700;
}


.ai-row-property strong,
.ai-row-time strong {
  display: block;

  overflow: hidden;

  margin-top: 3px;

  color: #454545;

  font-size: 10.5px;
  font-weight: 800;

  white-space: nowrap;

  text-overflow: ellipsis;
}


.ai-row-property small,
.ai-row-time small {
  display: block;

  margin-top: 3px;

  color: #989898;

  font-size: 8.5px;
}


.ai-agent-inline {
  display: flex;
  align-items: center;

  gap: 6px;

  margin-top: 4px;
}


.ai-agent-inline > div {
  width: 25px;
  height: 25px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border: 1px solid #efd0d2;
  border-radius: 7px;

  background: var(--ai-red-soft);

  color: var(--ai-red);

  font-size: 7.5px;
  font-weight: 900;
}


.ai-agent-inline strong {
  overflow: hidden;

  color: #555555;

  font-size: 9.5px;
  font-weight: 800;

  white-space: nowrap;

  text-overflow: ellipsis;
}


.ai-no-agent {
  display: inline-block;

  margin-top: 4px;

  color: #98545a;

  font-size: 9px;
  font-weight: 750;
}


.ai-row-open {
  width: 31px;
  height: 31px;

  display: grid;
  place-items: center;

  border: 1px solid #eeeeee;
  border-radius: 8px;

  background: #ffffff;

  color: #999999;

  cursor: pointer;

  transition:
    transform .18s ease,
    background .18s ease,
    border-color .18s ease,
    color .18s ease;
}


.ai-inquiry-row:hover
.ai-row-open {
  transform: translateX(2px);

  border-color: #e7bfc2;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


/* =========================================================
   STATUS
========================================================= */

.ai-status {
  width: fit-content;

  display: inline-flex;
  align-items: center;

  gap: 6px;

  padding:
    5px
    8px;

  border: 1px solid;
  border-radius: 999px;

  font-size: 9px;
  font-weight: 850;

  white-space: nowrap;
}


.ai-status.large {
  padding:
    7px
    10px;

  font-size: 9.5px;
}


.ai-status > span {
  width: 6px;
  height: 6px;

  flex-shrink: 0;

  border-radius: 50%;
}


/* =========================================================
   STATE
========================================================= */

.ai-state {
  min-height: 290px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  padding: 35px;

  text-align: center;
}


.ai-state > div {
  width: 57px;
  height: 57px;

  display: grid;
  place-items: center;

  border: 1px solid #efd0d2;
  border-radius: 15px;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-state strong {
  margin-top: 12px;

  color: #3d3d3d;

  font-size: 13px;
  font-weight: 850;
}


.ai-state > span {
  margin-top: 5px;

  color: #999999;

  font-size: 9.5px;
}


/* =========================================================
   ALERT
========================================================= */

.ai-alert {
  display: flex;
  align-items: flex-start;

  gap: 8px;

  margin:
    14px
    18px;

  padding:
    11px
    13px;

  border: 1px solid;
  border-radius: 9px;

  font-size: 10px;
  line-height: 1.6;
}


.ai-alert svg {
  flex-shrink: 0;

  margin-top: 1px;
}


.ai-alert-error {
  border-color: #efbfc3;

  background: #fff4f5;

  color: #a91920;
}


.ai-alert-success {
  border-color: #edc9cc;

  background: #fffafa;

  color: #94141b;
}


.ai-alert.modal-alert {
  margin:
    0
    0
    14px;
}


/* =========================================================
   OVERLAY
========================================================= */

.ai-overlay {
  position: fixed;

  inset: 0;

  z-index: 9999;

  display: flex;
  align-items: center;
  justify-content: center;

  padding: 20px;

  background:
    rgba(
      29,
      17,
      18,
      .64
    );

  backdrop-filter:
    blur(
      6px
    );
}


/* =========================================================
   MODAL LOADER
========================================================= */

.ai-modal-loader {
  display: flex;
  align-items: center;

  gap: 12px;

  padding:
    19px
    22px;

  border: 1px solid #ead9da;
  border-radius: 12px;

  background: #ffffff;

  box-shadow:
    0 20px 50px
    rgba(
      30,
      18,
      19,
      .18
    );
}


.ai-modal-loader > svg {
  color: var(--ai-red);
}


.ai-modal-loader strong,
.ai-modal-loader span {
  display: block;
}


.ai-modal-loader strong {
  margin-bottom: 2px;

  color: #3d3d3d;

  font-size: 12px;
}


.ai-modal-loader span {
  color: #999999;

  font-size: 10px;
}


/* =========================================================
   DETAIL MODAL
========================================================= */

.ai-detail-modal {
  width:
    min(
      940px,
      100%
    );

  max-height:
    calc(
      100vh - 40px
    );

  display: flex;
  flex-direction: column;

  overflow: hidden;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .45
    );

  border-radius: 17px;

  background: #fafafa;

  box-shadow:
    0 34px 100px
    rgba(
      0,
      0,
      0,
      .30
    );

  animation:
    ai-modal-in
    .2s
    ease-out;
}


@keyframes ai-modal-in {

  from {
    opacity: 0;

    transform:
      translateY(
        10px
      )
      scale(
        .985
      );
  }


  to {
    opacity: 1;

    transform:
      translateY(
        0
      )
      scale(
        1
      );
  }
}


.ai-modal-header {
  position: relative;

  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 18px;

  padding:
    17px
    20px;

  border-bottom: 1px solid #eadcdd;

  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fff8f8
    );
}


.ai-modal-header::before {
  content: "";

  position: absolute;

  left: 0;
  top: 0;
  right: 0;

  height: 3px;

  background:
    linear-gradient(
      90deg,
      var(--ai-red-dark),
      var(--ai-red),
      #ef5057
    );
}


.ai-modal-heading {
  display: flex;
  align-items: center;

  gap: 10px;
}


.ai-modal-heading-icon {
  width: 41px;
  height: 41px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border-radius: 10px;

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red-dark)
    );

  color: #ffffff;

  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.ai-modal-heading span {
  display: block;

  margin-bottom: 2px;

  color: var(--ai-red);

  font-size: 8px;
  font-weight: 900;

  letter-spacing: .09em;
}


.ai-modal-heading h2 {
  margin: 0;

  color: #333333;

  font-size: 17px;
  font-weight: 900;
}


.ai-close {
  width: 37px;
  height: 37px;

  display: grid;
  place-items: center;

  border: 1px solid #e5e5e5;
  border-radius: 9px;

  background: #ffffff;

  color: #777777;

  cursor: pointer;

  transition:
    transform .18s ease,
    border-color .18s ease,
    background .18s ease,
    color .18s ease;
}


.ai-close:hover:not(:disabled) {
  transform:
    rotate(
      3deg
    );

  border-color: #efc4c7;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-close:disabled {
  opacity: .5;

  cursor: not-allowed;
}


.ai-modal-body {
  padding:
    18px
    20px;

  overflow-y: auto;

  scrollbar-width: thin;
  scrollbar-color:
    #d5d5d5
    #fafafa;
}


/* =========================================================
   STATUS OWNER
========================================================= */

.ai-status-owner {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;

  margin-bottom: 15px;
}


.ai-owner {
  display: flex;
  align-items: center;

  gap: 8px;
}


.ai-owner-avatar {
  width: 30px;
  height: 30px;

  display: grid;
  place-items: center;

  border: 1px solid #efd0d2;
  border-radius: 8px;

  background: var(--ai-red-soft);

  color: var(--ai-red);

  font-size: 8px;
  font-weight: 900;
}


.ai-owner span,
.ai-owner strong {
  display: block;
}


.ai-owner span {
  margin-bottom: 1px;

  color: #999999;

  font-size: 8px;
}


.ai-owner strong {
  color: #4b4b4b;

  font-size: 10px;
}


.ai-unassigned {
  display: inline-flex;
  align-items: center;

  gap: 6px;

  padding:
    7px
    9px;

  border: 1px solid #efcfd2;
  border-radius: 8px;

  background: #fffafa;

  color: #9f555a;

  font-size: 9px;
  font-weight: 750;
}


/* =========================================================
   WORKFLOW
========================================================= */

.ai-workflow {
  display: grid;

  grid-template-columns:
    repeat(
      4,
      minmax(
        0,
        1fr
      )
    );

  margin-bottom: 15px;
  padding:
    14px
    16px;

  border: 1px solid var(--ai-border);
  border-radius: 12px;

  background: #ffffff;

  box-shadow:
    0 3px 12px
    rgba(
      45,
      28,
      29,
      .025
    );
}


.ai-workflow-step {
  position: relative;

  display: flex;
  flex-direction: column;
  align-items: center;

  color: #c4c4c4;
}


.ai-workflow-circle {
  position: relative;

  z-index: 2;

  width: 30px;
  height: 30px;

  display: grid;
  place-items: center;

  margin-bottom: 6px;

  border: 2px solid #e3e3e3;
  border-radius: 50%;

  background: #ffffff;
}


.ai-workflow-step > span {
  font-size: 8.5px;
  font-weight: 750;
}


.ai-workflow-step.active {
  color: var(--ai-red);
}


.ai-workflow-step.active
.ai-workflow-circle {
  border-color: var(--ai-red);

  background: var(--ai-red-soft);

  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .055
    );
}


.ai-workflow-line {
  position: absolute;

  z-index: 1;

  top: 14px;

  left:
    calc(
      50% + 15px
    );

  right:
    calc(
      -50% + 15px
    );

  height: 2px;

  background: #e5e5e5;
}


.ai-workflow-step.active
.ai-workflow-line {
  background: #edb8bc;
}


.ai-workflow-cancelled {
  display: flex;
  align-items: center;

  gap: 7px;

  margin-bottom: 15px;
  padding:
    11px
    13px;

  border: 1px solid #efc4c7;
  border-radius: 10px;

  background: #fff3f4;

  color: #ac171f;

  font-size: 10px;
  font-weight: 750;
}


/* =========================================================
   DETAIL SECTIONS
========================================================= */

.ai-detail-columns {
  display: grid;

  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );

  gap: 13px;

  margin-bottom: 13px;
}


.ai-detail-section {
  padding: 16px;

  border: 1px solid var(--ai-border);
  border-radius: 13px;

  background: #ffffff;

  box-shadow:
    0 4px 15px
    rgba(
      45,
      28,
      29,
      .025
    );
}


.ai-message {
  margin-bottom: 13px;
}


.ai-section-title {
  display: flex;
  align-items: center;

  gap: 8px;

  padding-bottom: 11px;
  margin-bottom: 12px;

  border-bottom: 1px solid #f0f0f0;
}


.ai-section-icon {
  width: 33px;
  height: 33px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border: 1px solid #efd0d2;
  border-radius: 9px;

  background: var(--ai-red-soft);

  color: var(--ai-red);
}


.ai-section-icon svg {
  width: 16px;
  height: 16px;
}


.ai-section-title span {
  display: block;

  margin-bottom: 2px;

  color: var(--ai-red);

  font-size: 7px;
  font-weight: 900;

  letter-spacing: .1em;
}


.ai-section-title h3 {
  margin: 0;

  color: #3a3a3a;

  font-size: 12px;
  font-weight: 900;
}


/* =========================================================
   CUSTOMER / PROPERTY
========================================================= */

.ai-customer-main,
.ai-property-main {
  display: flex;
  align-items: center;

  gap: 10px;

  margin-bottom: 12px;
  padding: 10px;

  border: 1px solid #eeeeee;
  border-radius: 10px;

  background: #fafafa;
}


.ai-customer-main strong,
.ai-property-main strong {
  display: block;

  margin-bottom: 2px;

  color: #444444;

  font-size: 11.5px;
  font-weight: 850;
}


.ai-customer-main span,
.ai-property-main span {
  display: block;

  color: #979797;

  font-size: 8.5px;
}


.ai-property-code {
  min-width: 43px;
  height: 37px;

  display: grid;
  place-items: center;

  padding: 0 7px;

  border: 1px solid #efd0d2;
  border-radius: 8px;

  background: var(--ai-red-soft);

  color: var(--ai-red);

  font-size: 7.5px;
  font-weight: 900;
}


.ai-price {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;

  margin-bottom: 10px;
  padding:
    10px
    11px;

  border: 1px solid var(--ai-red);
  border-radius: 9px;

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red-dark)
    );

  box-shadow:
    0 7px 17px
    rgba(
      215,
      25,
      32,
      .14
    );
}


.ai-price span {
  color:
    rgba(
      255,
      255,
      255,
      .75
    );

  font-size: 8px;
}


.ai-price strong {
  color: #ffffff;

  font-size: 12px;
  font-weight: 900;
}


/* =========================================================
   INFO ITEM
========================================================= */

.ai-info-item {
  display: flex;
  align-items: flex-start;

  gap: 8px;

  padding:
    8px
    0;

  border-bottom: 1px solid #f0f0f0;
}


.ai-info-item:last-of-type {
  border-bottom: 0;
}


.ai-info-icon {
  width: 27px;
  height: 27px;

  display: grid;
  place-items: center;

  flex-shrink: 0;

  border: 1px solid #f0d8da;
  border-radius: 7px;

  background: #fffafa;

  color: var(--ai-red);
}


.ai-info-icon svg {
  width: 13px;
  height: 13px;
}


.ai-info-item > a {
  min-width: 0;

  flex: 1;

  color: inherit;

  text-decoration: none;
}


.ai-info-content {
  min-width: 0;

  flex: 1;
}


.ai-info-content span,
.ai-info-content strong {
  display: block;
}


.ai-info-content span {
  margin-bottom: 2px;

  color: #999999;

  font-size: 8px;
}


.ai-info-content strong {
  color: #4d4d4d;

  font-size: 9.5px;
  font-weight: 750;

  line-height: 1.5;

  word-break: break-word;
}


.ai-property-link {
  display: inline-flex;
  align-items: center;

  gap: 5px;

  margin-top: 9px;

  color: var(--ai-red);

  font-size: 9px;
  font-weight: 850;

  text-decoration: none;
}


.ai-property-link:hover {
  text-decoration: underline;
}


/* =========================================================
   MESSAGE
========================================================= */

.ai-message blockquote {
  margin: 0;
  padding:
    13px
    15px;

  border-left: 3px solid var(--ai-red);

  border-radius:
    0
    9px
    9px
    0;

  background: #fffafa;

  color: #5f5f5f;

  font-size: 10px;
  line-height: 1.75;

  white-space: pre-wrap;
}


/* =========================================================
   PROCESS
========================================================= */

.ai-process-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 9px;
}


.ai-mini-info {
  padding: 10px;

  border: 1px solid #eeeeee;
  border-radius: 9px;

  background: #fafafa;
}


.ai-mini-info span,
.ai-mini-info strong {
  display: block;
}


.ai-mini-info span {
  margin-bottom: 4px;

  color: #999999;

  font-size: 7.5px;
}


.ai-mini-info strong {
  color: #4c4c4c;

  font-size: 9.5px;
  font-weight: 800;
}


/* =========================================================
   ACTION FOOTER
========================================================= */

.ai-action-footer {
  flex-shrink: 0;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 16px;

  padding:
    14px
    20px;

  border-top: 1px solid #eadfe0;

  background: #ffffff;
}


.ai-action-description strong,
.ai-action-description span,
.ai-action-footer.completed strong,
.ai-action-footer.completed span,
.ai-action-footer.cancelled strong,
.ai-action-footer.cancelled span,
.ai-action-footer.locked strong,
.ai-action-footer.locked span {
  display: block;
}


.ai-action-description strong,
.ai-action-footer strong {
  margin-bottom: 2px;

  color: #414141;

  font-size: 10px;
  font-weight: 850;
}


.ai-action-description span,
.ai-action-footer span {
  color: #999999;

  font-size: 8.5px;
}


.ai-action-buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;

  gap: 7px;
}


.ai-btn {
  min-height: 38px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  gap: 6px;

  padding:
    0
    12px;

  border: 1px solid transparent;
  border-radius: 9px;

  font-family: inherit;
  font-size: 9px;
  font-weight: 850;

  cursor: pointer;

  transition:
    transform .16s ease,
    box-shadow .16s ease,
    background .16s ease,
    border-color .16s ease,
    color .16s ease;
}


.ai-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}


.ai-btn:disabled {
  opacity: .5;

  cursor: not-allowed;
}


.ai-btn-primary {
  border-color: var(--ai-red);

  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ai-red-dark)
    );

  color: #ffffff;

  box-shadow:
    0 7px 16px
    rgba(
      215,
      25,
      32,
      .17
    );
}


.ai-btn-primary:hover:not(:disabled) {
  background: var(--ai-red-dark);
}


.ai-btn-secondary {
  border-color: #e6bfc2;

  background: #ffffff;

  color: var(--ai-red);
}


.ai-btn-secondary:hover:not(:disabled) {
  background: var(--ai-red-soft);
}


.ai-btn-outline-danger {
  border-color: #efc4c7;

  background: #fff7f7;

  color: #b8151d;
}


.ai-btn-outline-danger:hover:not(:disabled) {
  border-color: var(--ai-red);

  background: var(--ai-red-soft);
}


.ai-action-footer.completed,
.ai-action-footer.cancelled,
.ai-action-footer.locked {
  justify-content: flex-start;
}


.ai-action-footer.completed {
  color: var(--ai-red);
}


.ai-action-footer.cancelled {
  color: #b8151d;
}


.ai-action-footer.locked {
  color: #99565b;
}


/* =========================================================
   SPINNER
========================================================= */

.ai-spin {
  animation:
    ai-spin
    .8s
    linear
    infinite;
}


@keyframes ai-spin {

  to {
    transform:
      rotate(
        360deg
      );
  }
}


/* =========================================================
   RESPONSIVE
========================================================= */

@media (
  max-width: 1250px
) {

  .ai-stats {
    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .ai-row-content {
    grid-template-columns:
      minmax(
        210px,
        1.2fr
      )
      minmax(
        210px,
        1.2fr
      )
      90px
      120px
      115px
      32px;
  }
}


@media (
  max-width: 1050px
) {

  .ai-row-content {
    grid-template-columns:
      minmax(
        220px,
        1fr
      )
      minmax(
        220px,
        1fr
      )
      115px
      32px;
  }


  .ai-row-time,
  .ai-row-agent {
    display: none;
  }
}


@media (
  max-width: 820px
) {

  .ai-header {
    min-height: auto;

    flex-direction: column;
    align-items: stretch;

    padding:
      26px
      24px;
  }


  .ai-header-side {
    width: 100%;
  }


  .ai-stats {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .ai-control-card {
    align-items: stretch;

    flex-direction: column;
  }


  .ai-result-counter {
    justify-content: flex-start;

    min-width: 0;
  }


  .ai-row-content {
    grid-template-columns:
      minmax(
        0,
        1fr
      )
      105px
      31px;
  }


  .ai-row-property {
    display: none;
  }


  .ai-detail-columns {
    grid-template-columns:
      1fr;
  }


  .ai-process-grid {
    grid-template-columns:
      1fr;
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


@media (
  max-width: 560px
) {

  .ai-page {
    gap: 16px;
  }


  .ai-header {
    padding:
      22px
      18px;

    border-radius: 15px;
  }


  .ai-header::before {
    top: 18px;
    bottom: 18px;
  }


  .ai-header h1 {
    font-size: 27px;
  }


  .ai-header p {
    font-size: 11px;
  }


  .ai-stats {
    grid-template-columns:
      1fr
      1fr;

    gap: 9px;
  }


  .ai-stat-card {
    min-height: 105px;

    padding: 14px;

    border-radius: 12px;
  }


  .ai-stat-top strong {
    font-size: 23px;
  }


  .ai-filter-card {
    border-radius: 10px;
  }


  .ai-list-card {
    border-radius: 13px;
  }


  .ai-list-header {
    padding:
      16px
      17px;
  }


  .ai-system-status {
    display: none;
  }


  .ai-row-content {
    grid-template-columns:
      minmax(
        0,
        1fr
      )
      30px;

    padding:
      14px
      12px
      14px
      18px;
  }


  .ai-row-status {
    display: none;
  }


  .ai-overlay {
    padding: 8px;
  }


  .ai-detail-modal {
    max-height:
      calc(
        100vh - 16px
      );

    border-radius: 13px;
  }


  .ai-modal-header {
    padding:
      15px
      14px;
  }


  .ai-modal-heading h2 {
    font-size: 15px;
  }


  .ai-modal-body {
    padding: 13px;
  }


  .ai-status-owner {
    align-items: flex-start;

    flex-direction: column;
  }


  .ai-workflow {
    padding:
      13px
      6px;
  }


  .ai-workflow-step > span {
    font-size: 7px;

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