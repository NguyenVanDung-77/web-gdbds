
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  LoaderCircle,
  MapPin,
  Phone,
  RefreshCw,
  UserRound,
  UserRoundCheck,
  X,
  XCircle,
} from "lucide-react";

import { agentConsignmentApi } from "../../api/agentConsignmentApi";
import "./AgentConsignmentsPage.css";

const FILTERS = [
  { key: "", label: "Tất cả" },
  { key: "NEW", label: "Chờ tiếp nhận" },
  { key: "CONTACTED", label: "Đang tư vấn" },
  { key: "VERIFIED", label: "Đã xác minh" },
  { key: "CONVERTED", label: "Đã đăng BĐS" },
  { key: "REJECTED", label: "Không phù hợp" },
];

const STATUS_LABEL = {
  NEW: "Chờ tiếp nhận",
  CONTACTED: "Đang tư vấn",
  VERIFIED: "Đã xác minh",
  CONVERTED: "Đã đăng BĐS",
  REJECTED: "Không phù hợp",
};

const hasValue = (value) =>
  value !== null && value !== undefined && value !== "";

const display = (value) =>
  hasValue(value) ? String(value) : "Chưa cung cấp";

const transactionLabel = (value) => {
  if (value === "SALE") return "Bán";
  if (value === "RENT") return "Cho thuê";
  return "Ký gửi";
};

const fullType = (item) =>
  `${transactionLabel(item.transactionType)} ${item.propertyTypeName || "bất động sản"}`;

function formatPrice(value) {
  if (!hasValue(value)) return "Chưa cung cấp";

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "Chưa cung cấp";
  }

  return `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 0,
  }).format(number)} đ`;
}

function formatDate(value) {
  if (!value) return "Chưa cập nhật";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function getErrorMessage(error) {
  if (error?.response?.status === 401) {
    return "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
  }

  if (error?.response?.status === 403) {
    return "Bạn không có quyền thực hiện thao tác này.";
  }

  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (data?.errors && typeof data.errors === "object") {
    const message = Object.values(data.errors)[0];

    if (message) {
      return String(message);
    }
  }

  return "Có lỗi xảy ra. Vui lòng thử lại.";
}

// Không cho đăng hồ sơ ký gửi chưa đủ dữ liệu BĐS.
function canPublish(item) {
  if (!item) return false;

  const required = [
    item.title,
    item.transactionType,
    item.propertyTypeId,
    item.address,
    item.latitude,
    item.longitude,
    item.expectedPrice,
    item.priceNegotiable,
    item.area,
    item.bedrooms,
    item.bathrooms,
    item.floor,
    item.direction,
    item.balconyDirection,
    item.furnitureStatus,
    item.legalStatus,
    item.propertyStatus,
    item.propertyView,
    item.description,
  ];

  return (
    required.every(hasValue) &&
    String(item.title).trim() !== "" &&
    String(item.address).trim() !== "" &&
    String(item.propertyView).trim() !== "" &&
    String(item.description).trim() !== "" &&
    Array.isArray(item.amenities) &&
    item.amenities.length > 0
  );
}

export default function AgentConsignmentsPage() {
  const [consignments, setConsignments] = useState([]);
  const [activeFilter, setActiveFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");

  // Lấy danh sách ký gửi chung của tất cả Agent.
  const loadConsignments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await agentConsignmentApi.getAll();

      setConsignments(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsignments();
  }, []);

  // Lọc hồ sơ theo trạng thái.
  const visibleItems = useMemo(
    () =>
      activeFilter
        ? consignments.filter(
            (item) => item.status === activeFilter
          )
        : consignments,
    [activeFilter, consignments]
  );

  // Thống kê số lượng hồ sơ.
  const stats = useMemo(
    () => ({
      new: consignments.filter(
        (item) => item.status === "NEW"
      ).length,

      contacted: consignments.filter(
        (item) => item.status === "CONTACTED"
      ).length,

      converted: consignments.filter(
        (item) => item.status === "CONVERTED"
      ).length,

      rejected: consignments.filter(
        (item) => item.status === "REJECTED"
      ).length,
    }),
    [consignments]
  );

  // Mở chi tiết hồ sơ.
  const openDetail = async (item) => {
    try {
      setDetailLoading(true);
      setError("");
      setActionError("");

      const response = await agentConsignmentApi.getById(
        item.id
      );

      setSelected(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    if (actionLoading) return;

    setSelected(null);
    setActionError("");
  };

  // Xử lý hồ sơ: tiếp nhận, xác minh, đăng, từ chối.
  const handleAction = async (action) => {
    if (!selected?.id || actionLoading) return;

    if (action === "publish" && !canPublish(selected)) {
      setActionError(
        "Hồ sơ chưa đủ thông tin để đăng BĐS. Cần bổ sung dữ liệu đăng tin trước khi đăng."
      );
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      let response;

      switch (action) {
        case "claim":
          response = await agentConsignmentApi.claim(
            selected.id
          );
          break;

        case "verify":
          response = await agentConsignmentApi.verify(
            selected.id
          );
          break;

        case "publish":
          response = await agentConsignmentApi.publish(
            selected.id
          );
          break;

        case "reject":
          response = await agentConsignmentApi.reject(
            selected.id
          );
          break;

        default:
          return;
      }

      setSelected(response.data);
      await loadConsignments();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="agent-consignment-page">
      {/* Giao diện toàn chiều rộng, không còn cột ảnh */}
      <style>{`
        .agent-consignment-page .agent-consignment-card-body {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          min-height: 0;
        }

        .agent-consignment-page .agent-consignment-content {
          width: 100%;
          padding: 24px 27px;
        }

        .agent-consignment-page .agent-consignment-tabs {
          display: flex;
          flex-wrap: nowrap;
          gap: 6px;
          padding: 7px;
          overflow-x: auto;
          background: #fff;
          border: 1px solid #ece1e2;
          border-radius: 12px;
          margin-bottom: 18px;
        }

        .agent-consignment-page .agent-consignment-tabs button {
          flex: 0 0 auto;
          min-height: 37px;
          padding: 0 13px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #666;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
          cursor: pointer;
        }

        .agent-consignment-page .agent-consignment-tabs button.active,
        .agent-consignment-page .agent-consignment-tabs button.active:hover {
          background: #d71920;
          color: white;
        }

        .agent-consignment-page .agent-consignment-tabs button.active::after {
          display: none;
        }

        .agent-consignment-page .agent-consignment-tabs button:hover:not(.active) {
          color: #ba1830;
          background: #fff1f2;
        }

        .agent-consignment-description {
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .agent-consignment-phone-link {
          color: #b91c32;
          text-decoration: none;
        }

        .agent-consignment-phone-link:hover {
          text-decoration: underline;
        }

        .agent-consignment-brief-note {
          margin-top: 12px;
          padding: 13px 16px;
          border: 1px solid #f4d5da;
          border-radius: 11px;
          background: #fff8f9;
          color: #8c2639;
          font-size: 13px;
          line-height: 1.7;
        }

        .agent-consignment-simple-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 13px;
        }

        @media (max-width: 600px) {
          .agent-consignment-page .agent-consignment-content {
            padding: 19px;
          }

          .agent-consignment-page .agent-consignment-tabs button {
            font-size: 10px;
          }
        }
      `}</style>

      {/* TIÊU ĐỀ TRANG */}
      <div className="agent-consignment-heading">
        <div>
          <span>KÝ GỬI KHÁCH HÀNG</span>

          <h1>Quản lý ký gửi bất động sản</h1>

          <p>
            Tiếp nhận yêu cầu bán, cho thuê và tư vấn
            khách hàng. Tất cả Agent đều xem được
            danh sách hồ sơ chung.
          </p>
        </div>

        <button
          type="button"
          className="agent-consignment-refresh"
          disabled={loading}
          onClick={loadConsignments}
        >
          <RefreshCw
            size={17}
            className={
              loading ? "agent-consignment-spinner" : ""
            }
          />
          Làm mới
        </button>
      </div>

      {/* THỐNG KÊ */}
      <div className="agent-consignment-stats">
        <StatusCard
          icon={<ClipboardList />}
          label="Chờ tiếp nhận"
          value={stats.new}
          className="new"
        />

        <StatusCard
          icon={<UserRoundCheck />}
          label="Đang tư vấn"
          value={stats.contacted}
          className="contacted"
        />

        <StatusCard
          icon={<CheckCircle2 />}
          label="Đã đăng BĐS"
          value={stats.converted}
          className="success"
        />

        <StatusCard
          icon={<XCircle />}
          label="Không phù hợp"
          value={stats.rejected}
          className="rejected"
        />
      </div>

      {/* BỘ LỌC TRẠNG THÁI */}
      <div className="agent-consignment-tabs">
        {FILTERS.map((filter) => (
          <button
            type="button"
            key={filter.key || "ALL"}
            className={
              activeFilter === filter.key ? "active" : ""
            }
            onClick={() => setActiveFilter(filter.key)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* THÔNG BÁO LỖI */}
      {error && (
        <div
          className="agent-consignment-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* ĐANG TẢI */}
      {loading && (
        <div className="agent-consignment-loading">
          <LoaderCircle
            className="agent-consignment-spinner"
            size={25}
          />

          Đang tải hồ sơ...
        </div>
      )}

      {/* DANH SÁCH TRỐNG */}
      {!loading && !error && visibleItems.length === 0 && (
        <div className="agent-empty-queue">
          <div className="agent-empty-queue-icon">
            <Clock3 size={28} />
          </div>

          <h2>Chưa có hồ sơ trong mục này</h2>

          <p>
            Khi khách hàng gửi yêu cầu ký gửi,
            hồ sơ sẽ xuất hiện tại đây.
          </p>
        </div>
      )}

      {/* DANH SÁCH HỒ SƠ KHÔNG CÓ ẢNH */}
      {!loading && !error && visibleItems.length > 0 && (
        <div className="agent-consignment-list">
          {visibleItems.map((item) => (
            <ConsignmentCard
              key={item.id}
              item={item}
              onView={() => openDetail(item)}
            />
          ))}
        </div>
      )}

      {/* ĐANG MỞ CHI TIẾT */}
      {detailLoading && (
        <div className="agent-consignment-loading">
          <LoaderCircle
            className="agent-consignment-spinner"
            size={20}
          />

          Đang mở hồ sơ...
        </div>
      )}

      {/* CHI TIẾT HỒ SƠ */}
      {selected && (
        <ConsignmentDetailModal
          item={selected}
          actionLoading={actionLoading}
          actionError={actionError}
          onAction={handleAction}
          onClose={closeDetail}
        />
      )}
    </div>
  );
}

// THẺ THỐNG KÊ
function StatusCard({ icon, label, value, className }) {
  return (
    <div
      className={`agent-consignment-stat ${className}`}
    >
      <div className="agent-consignment-stat-icon">
        {icon}
      </div>

      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

// NHÃN TRẠNG THÁI
function StatusBadge({ status }) {
  return (
    <span
      className={`agent-consignment-status ${
        status || "NEW"
      }`}
    >
      {STATUS_LABEL[status] || "Chưa xác định"}
    </span>
  );
}

// THẺ HỒ SƠ KÝ GỬI - KHÔNG HIỂN THỊ ẢNH
function ConsignmentCard({ item, onView }) {
  return (
    <article className="agent-consignment-card">
      <div className="agent-consignment-card-body">
        <div className="agent-consignment-content">
          <div className="agent-consignment-card-top">
            <div>
              <span className="agent-consignment-code">
                HỒ SƠ #{item.id}
              </span>

              <h2 className="agent-consignment-title">
                {item.title || fullType(item)}
              </h2>
            </div>

            <StatusBadge status={item.status} />
          </div>

          {/* THÔNG TIN KHÁCH HÀNG */}
          <div className="agent-consignment-meta-grid">
            <Meta
              icon={<UserRound size={16} />}
              value={display(item.fullName)}
            />

            <Meta
              icon={<Phone size={16} />}
              value={display(item.phone)}
            />

            <Meta
              icon={<Building2 size={16} />}
              value={fullType(item)}
            />

            <Meta
              icon={<MapPin size={16} />}
              value={display(item.address)}
            />
          </div>

          {/* GIÁ MONG MUỐN */}
          <div className="agent-consignment-specs">
            <span className="agent-consignment-spec">
              Giá mong muốn: {formatPrice(item.expectedPrice)}
            </span>

            {item.assignedAgentName && (
              <span className="agent-consignment-spec">
                Agent phụ trách: {item.assignedAgentName}
              </span>
            )}
          </div>

          {/* MÔ TẢ THÊM */}
          <p
            className="agent-consignment-description"
            style={{
              margin: "14px 0",
              fontSize: 13,
              lineHeight: 1.7,
            }}
          >
            <strong>Mô tả thêm: </strong>

            {item.description?.trim() ||
              "Khách hàng không nhập mô tả thêm."}
          </p>

          {/* NGÀY GỬI VÀ XEM CHI TIẾT */}
          <div className="agent-consignment-card-footer">
            <span className="agent-consignment-created">
              Gửi lúc: {formatDate(item.createdAt)}
            </span>

            <button
              type="button"
              className="agent-consignment-view-button"
              onClick={onView}
            >
              <Eye size={16} />
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// DÒNG THÔNG TIN NGẮN
function Meta({ icon, value }) {
  return (
    <div className="agent-consignment-meta">
      {icon}
      <span title={String(value)}>{value}</span>
    </div>
  );
}

// NHÓM THÔNG TIN CHI TIẾT
function DetailSection({ title, children }) {
  return (
    <section className="agent-consignment-detail-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

// MỘT TRƯỜNG THÔNG TIN CHI TIẾT
function DetailItem({ label, value }) {
  return (
    <div className="agent-consignment-detail-item">
      <span>{label}</span>
      <strong>{display(value)}</strong>
    </div>
  );
}

// POPUP CHI TIẾT HỒ SƠ - KHÔNG HIỂN THỊ ẢNH
function ConsignmentDetailModal({
  item,
  actionLoading,
  actionError,
  onAction,
  onClose,
}) {
  // Thông tin bổ sung chỉ dành cho hồ sơ cũ.
  const oldDetails = [
    ["Dự án", item.projectName],

    [
      "Diện tích",
      item.area != null ? `${item.area} m²` : null,
    ],

    ["Phòng ngủ", item.bedrooms],
    ["Phòng tắm", item.bathrooms],
    ["Tầng", item.floor],
    ["Hướng", item.direction],
    ["Hướng ban công", item.balconyDirection],
    ["Nội thất", item.furnitureStatus],
    ["Pháp lý", item.legalStatus],
    ["Trạng thái BĐS", item.propertyStatus],
    ["View", item.propertyView],

    [
      "Thương lượng",
      item.priceNegotiable == null
        ? null
        : item.priceNegotiable
          ? "Có"
          : "Không",
    ],
  ].filter(([, value]) => hasValue(value));

  // ĐÁNH DẤU KHÔNG PHÙ HỢP
  const handleReject = () => {
    if (
      window.confirm(
        "Bạn chắc chắn muốn đánh dấu hồ sơ này là không phù hợp?"
      )
    ) {
      onAction("reject");
    }
  };

  // ĐĂNG BẤT ĐỘNG SẢN
  const handlePublish = () => {
    if (
      window.confirm(
        "Đăng hồ sơ đã xác minh thành bất động sản công khai trên website?"
      )
    ) {
      onAction("publish");
    }
  };

  return (
    <div
      className="agent-consignment-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="agent-consignment-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Chi tiết hồ sơ ${item.id}`}
      >
        {/* TIÊU ĐỀ POPUP */}
        <div className="agent-consignment-modal-header">
          <div>
            <span>HỒ SƠ #{item.id}</span>

            <h2>
              {item.title || fullType(item)}
            </h2>
          </div>

          <button
            type="button"
            className="agent-consignment-modal-close"
            onClick={onClose}
            aria-label="Đóng chi tiết"
          >
            <X size={20} />
          </button>
        </div>

        {/* NỘI DUNG CHI TIẾT - KHÔNG CÓ ẢNH */}
        <div className="agent-consignment-detail-content">
          <StatusBadge status={item.status} />

          {/* THÔNG TIN KHÁCH HÀNG */}
          <DetailSection title="Thông tin khách hàng">
            <div className="agent-consignment-detail-grid">
              <DetailItem
                label="1. Họ và tên"
                value={item.fullName}
              />

              <div className="agent-consignment-detail-item">
                <span>2. Số điện thoại</span>

                <strong>
                  {item.phone ? (
                    <a
                      className="agent-consignment-phone-link"
                      href={`tel:${String(item.phone).replace(
                        /[^+\d]/g,
                        ""
                      )}`}
                    >
                      {item.phone}
                    </a>
                  ) : (
                    "Chưa cung cấp"
                  )}
                </strong>
              </div>

              <DetailItem
                label="Ngày gửi"
                value={formatDate(item.createdAt)}
              />

              {item.email && (
                <DetailItem
                  label="Email"
                  value={item.email}
                />
              )}
            </div>
          </DetailSection>

          {/* THÔNG TIN BẤT ĐỘNG SẢN */}
          <DetailSection title="Thông tin bất động sản ký gửi">
            <div className="agent-consignment-detail-grid">
              <DetailItem
                label="3. Loại bất động sản"
                value={fullType(item)}
              />

              <DetailItem
                label="4. Giá mong muốn"
                value={formatPrice(item.expectedPrice)}
              />

              <DetailItem
                label="5. Địa chỉ"
                value={item.address}
              />
            </div>
          </DetailSection>

          {/* MÔ TẢ THÊM */}
          <DetailSection title="6. Mô tả thêm">
            <p className="agent-consignment-description">
              {item.description?.trim() ||
                "Khách hàng không nhập mô tả thêm."}
            </p>
          </DetailSection>

          {/* THÔNG TIN HỒ SƠ CŨ */}
          {oldDetails.length > 0 && (
            <DetailSection title="Thông tin bổ sung từ hồ sơ cũ">
              <div className="agent-consignment-detail-grid">
                {oldDetails.map(([label, value]) => (
                  <DetailItem
                    key={label}
                    label={label}
                    value={value}
                  />
                ))}
              </div>
            </DetailSection>
          )}

          {/* TIỆN ÍCH CỦA HỒ SƠ CŨ */}
          {Array.isArray(item.amenities) &&
            item.amenities.length > 0 && (
              <DetailSection title="Tiện ích từ hồ sơ cũ">
                <div className="agent-consignment-simple-meta">
                  {item.amenities.map((amenity, index) => (
                    <span
                      key={amenity.id ?? index}
                      className="agent-consignment-spec"
                    >
                      {amenity.name}
                    </span>
                  ))}
                </div>
              </DetailSection>
            )}

          {/* XỬ LÝ HỒ SƠ */}
          <DetailSection title="Xử lý hồ sơ">
            <div className="agent-consignment-detail-grid">
              <DetailItem
                label="Trạng thái"
                value={
                  STATUS_LABEL[item.status] || item.status
                }
              />

              <DetailItem
                label="Agent phụ trách"
                value={
                  item.assignedAgentName ||
                  "Chưa có Agent tiếp nhận"
                }
              />

              <DetailItem
                label="Thời gian tiếp nhận"
                value={
                  item.claimedAt
                    ? formatDate(item.claimedAt)
                    : "Chưa tiếp nhận"
                }
              />

              {item.completedAt && (
                <DetailItem
                  label="Hoàn tất"
                  value={formatDate(item.completedAt)}
                />
              )}
            </div>

            {/* HIỂN THỊ LỖI XỬ LÝ */}
            {actionError && (
              <div
                className="agent-consignment-action-error"
                role="alert"
              >
                {actionError}
              </div>
            )}

            {/* CHỜ TIẾP NHẬN */}
            {item.status === "NEW" && (
              <div className="agent-consignment-actions">
                <button
                  type="button"
                  className="agent-consignment-action primary"
                  disabled={actionLoading}
                  onClick={() => onAction("claim")}
                >
                  {actionLoading
                    ? "Đang xử lý..."
                    : "Tiếp nhận hồ sơ"}
                </button>

                <button
                  type="button"
                  className="agent-consignment-action danger"
                  disabled={actionLoading}
                  onClick={handleReject}
                >
                  Không phù hợp
                </button>
              </div>
            )}

            {/* ĐANG TƯ VẤN */}
            {item.status === "CONTACTED" && (
              <div className="agent-consignment-actions">
                <button
                  type="button"
                  className="agent-consignment-action success"
                  disabled={actionLoading}
                  onClick={() => onAction("verify")}
                >
                  {actionLoading
                    ? "Đang xử lý..."
                    : "Đã xác minh"}
                </button>

                <button
                  type="button"
                  className="agent-consignment-action danger"
                  disabled={actionLoading}
                  onClick={handleReject}
                >
                  Không phù hợp
                </button>
              </div>
            )}

            {/* ĐÃ XÁC MINH */}
            {item.status === "VERIFIED" && (
              <>
                {!canPublish(item) && (
                  <div className="agent-consignment-brief-note">
                    Hồ sơ đã xác minh nhưng chưa đủ
                    thông tin để đăng tin bất động sản.
                    Agent cần liên hệ khách hàng và
                    bổ sung dữ liệu đăng tin.
                  </div>
                )}

                <div className="agent-consignment-actions">
                  {canPublish(item) && (
                    <button
                      type="button"
                      className="agent-consignment-action publish"
                      disabled={actionLoading}
                      onClick={handlePublish}
                    >
                      {actionLoading
                        ? "Đang đăng..."
                        : "Đăng bất động sản"}
                    </button>
                  )}

                  <button
                    type="button"
                    className="agent-consignment-action danger"
                    disabled={actionLoading}
                    onClick={handleReject}
                  >
                    Không phù hợp
                  </button>
                </div>
              </>
            )}

            {/* ĐÃ ĐĂNG BẤT ĐỘNG SẢN */}
            {item.status === "CONVERTED" && (
              <div className="agent-consignment-finished success">
                Hồ sơ đã được đăng thành bất động sản
                trên website.
              </div>
            )}

            {/* KHÔNG PHÙ HỢP */}
            {item.status === "REJECTED" && (
              <div className="agent-consignment-finished rejected">
                Hồ sơ đã được đánh dấu không phù hợp.
              </div>
            )}
          </DetailSection>
        </div>
      </div>
    </div>
  );
}
