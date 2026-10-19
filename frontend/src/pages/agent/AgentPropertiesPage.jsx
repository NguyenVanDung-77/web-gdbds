
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Eye,
  House,
  ImageIcon,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { agentPropertyApi } from "../../api/agentPropertyApi";
import { agentPropertyImageApi } from "../../api/agentPropertyImageApi";
import { agentProjectApi } from "../../api/agentProjectApi";
import { propertyTypeApi } from "../../api/propertyTypeApi";
import { resolveImageUrl } from "../../utils/imageUrl";

// =====================================================
// FORM MẶC ĐỊNH
// =====================================================

const EMPTY_FORM = {
  code: "",
  title: "",
  slug: "",
  projectId: "",
  propertyTypeId: "",
  transactionType: "SALE",
  address: "",
  latitude: "",
  longitude: "",
  price: "",
  priceNoteText: "",
  currency: "VND",
  priceNegotiable: false,
  area: "",
  bedrooms: "",
  bathrooms: "",
  floor: "",
  direction: "",
  balconyDirection: "",
  propertyView: "",
  furnitureStatus: "NONE",
  interiorDescription: "",
  buildingAmenitiesText: "",
  externalAmenitiesText: "",
  depositMonths: "",
  paymentCycleMonths: "",
  monthlyCostsText: "",
  saleTransferType: "",
  transferFeeDescription: "",
  transferFeeBuyerText: "",
  transferFeeSellerText: "",
  occupancyStatus: "",
  legalStatus: "OTHER",
  status: "AVAILABLE",
  propertyConditionText: "",
  description: "",
  featured: false,
  amenityIds: [],
};

// =====================================================
// 7 LOẠI BẤT ĐỘNG SẢN CỐ ĐỊNH
// =====================================================

const FIXED_PROPERTY_TYPES = [
  {
    label: "Biệt thự",
    aliases: ["biet-thu", "villa"],
  },
  {
    label: "Nhà phố",
    aliases: [
      "nha-pho",
      "nha-mat-pho",
      "townhouse",
    ],
  },
  {
    label: "Penthouse",
    aliases: ["penthouse"],
  },
  {
    label: "Shophouse",
    aliases: [
      "shophouse",
      "nha-pho-thuong-mai",
    ],
  },
  {
    label: "Căn hộ",
    aliases: [
      "studio",
      "can-ho",
      "can-ho-chung-cu",
      "chung-cu",
      "apartment",
      "condo",
    ],
  },
  {
    label: "Đất nền",
    aliases: ["dat-nen", "land"],
  },
  {
    label: "Officetel",
    aliases: [
      "officetel",
      "office-tel",
      "can-ho-van-phong",
    ],
  },
];

const DIRECTION_OPTIONS = [
  ["", "Không xác định"],
  ["NORTH", "Bắc"],
  ["SOUTH", "Nam"],
  ["EAST", "Đông"],
  ["WEST", "Tây"],
  ["NORTHEAST", "Đông Bắc"],
  ["NORTHWEST", "Tây Bắc"],
  ["SOUTHEAST", "Đông Nam"],
  ["SOUTHWEST", "Tây Nam"],
];

const STATUS_OPTIONS = [
  ["AVAILABLE", "Đang bán / cho thuê"],
  ["RESERVED", "Đã đặt chỗ"],
  ["SOLD", "Đã bán"],
  ["RENTED", "Đã cho thuê"],
  ["HIDDEN", "Đang ẩn"],
];

// =====================================================
// HÀM TIỆN ÍCH
// =====================================================

function normalizeType(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function displayTypeName(name) {
  return normalizeType(name) === "studio"
    ? "Căn hộ"
    : name || "Bất động sản";
}

function getItems(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.content)) {
    return data.content;
  }

  if (Array.isArray(data?.data?.content)) {
    return data.data.content;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

function emptyToNull(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const text = String(value).trim();
  return text || null;
}

function toNullableNumber(value) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result)
    ? result
    : null;
}

function toNullableInteger(value) {
  const number = toNullableNumber(value);

  return number === null
    ? null
    : Math.trunc(number);
}

function slugify(value) {
  return normalizeType(value);
}

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.error) {
    return data.error;
  }

  if (
    Array.isArray(data?.errors) &&
    data.errors.length
  ) {
    const first = data.errors[0];

    return typeof first === "string"
      ? first
      : first?.defaultMessage ||
          "Dữ liệu không hợp lệ.";
  }

  return (
    error?.message ||
    "Đã xảy ra lỗi. Vui lòng thử lại."
  );
}

function formatPrice(price, currency = "VND") {
  if (
    price === null ||
    price === undefined
  ) {
    return "—";
  }

  const number = Number(price);

  if (!Number.isFinite(number)) {
    return `${price} ${currency}`;
  }

  if (currency === "VND") {
    if (number >= 1_000_000_000) {
      return (
        new Intl.NumberFormat("vi-VN", {
          maximumFractionDigits: 2,
        }).format(number / 1_000_000_000) +
        " tỷ"
      );
    }

    if (number >= 1_000_000) {
      return (
        new Intl.NumberFormat("vi-VN", {
          maximumFractionDigits: 2,
        }).format(number / 1_000_000) +
        " triệu"
      );
    }
  }

  return (
    `${new Intl.NumberFormat("vi-VN").format(number)}` +
    ` ${currency}`
  );
}

// =====================================================
// DỮ LIỆU GỬI BACKEND
// =====================================================

function buildPayload(form) {
  const isSale = form.transactionType === "SALE";
  const isRent = form.transactionType === "RENT";

  return {
    code: form.code.trim(),
    title: form.title.trim(),
    slug: form.slug.trim(),

    projectId: form.projectId
      ? Number(form.projectId)
      : null,

    propertyTypeId: Number(form.propertyTypeId),

    transactionType: form.transactionType,

    address: emptyToNull(form.address),
    latitude: toNullableNumber(form.latitude),
    longitude: toNullableNumber(form.longitude),

    price: Number(form.price),
    currency: form.currency || "VND",
    priceNegotiable: false,

    // CHỈ LƯU ĐIỀU KIỆN HỢP ĐỒNG CHO BĐS THUÊ.
    // BĐS BÁN LUÔN GỬI NULL.
    priceNoteText: isRent
      ? emptyToNull(form.priceNoteText)
      : null,

    area: toNullableNumber(form.area),

    bedrooms: toNullableInteger(form.bedrooms),

    bathrooms: toNullableInteger(form.bathrooms),

    floor: emptyToNull(form.floor),

    direction: emptyToNull(form.direction),

    balconyDirection: emptyToNull(
      form.balconyDirection
    ),

    propertyView: emptyToNull(form.propertyView),

    furnitureStatus:
      form.furnitureStatus || "NONE",

    interiorDescription: emptyToNull(
      form.interiorDescription
    ),

    buildingAmenitiesText: emptyToNull(
      form.buildingAmenitiesText
    ),

    externalAmenitiesText: emptyToNull(
      form.externalAmenitiesText
    ),

    // CHỈ DÀNH CHO THUÊ.
    depositMonths: isRent
      ? toNullableInteger(form.depositMonths)
      : null,

    paymentCycleMonths: isRent
      ? toNullableInteger(form.paymentCycleMonths)
      : null,

    monthlyCostsText: isRent
      ? emptyToNull(form.monthlyCostsText)
      : null,

    // CHỈ DÀNH CHO BÁN.
    saleTransferType: isSale
      ? emptyToNull(form.saleTransferType)
      : null,

    transferFeeDescription: isSale
      ? emptyToNull(form.transferFeeDescription)
      : null,

    transferFeeBuyerText: isSale
      ? emptyToNull(form.transferFeeBuyerText)
      : null,

    transferFeeSellerText: isSale
      ? emptyToNull(form.transferFeeSellerText)
      : null,

    occupancyStatus: isSale
      ? emptyToNull(form.occupancyStatus)
      : null,

    legalStatus: form.legalStatus || "OTHER",

    status: form.status || "AVAILABLE",

    propertyConditionText: emptyToNull(
      form.propertyConditionText
    ),

    description: emptyToNull(
      form.description
    ),

    featured: Boolean(form.featured),

    amenityIds: Array.isArray(form.amenityIds)
      ? form.amenityIds
      : [],
  };
}

// =====================================================
// TRANG QUẢN LÝ BẤT ĐỘNG SẢN AGENT
// =====================================================

export default function AgentPropertiesPage() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [projects, setProjects] = useState([]);
  const [propertyTypes, setPropertyTypes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [keyword, setKeyword] = useState("");
  const [projectFilter, setProjectFilter] = useState("");
  const [transactionFilter, setTransactionFilter] =
    useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingProperty, setEditingProperty] =
    useState(null);

  const [form, setForm] = useState({
    ...EMPTY_FORM,
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [slugTouched, setSlugTouched] = useState(false);

  // ===================================================
  // TẢI DỮ LIỆU
  // ===================================================

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        propertyResponse,
        projectResponse,
        typeResponse,
      ] = await Promise.all([
        agentPropertyApi.getAll(),
        agentProjectApi.getAll(),
        propertyTypeApi.getAll(),
      ]);

      setProperties(
        getItems(propertyResponse.data)
      );

      setProjects(
        getItems(projectResponse.data)
      );

      setPropertyTypes(
        getItems(typeResponse.data)
      );
    } catch (err) {
      console.error(
        "Không tải được dữ liệu BĐS:",
        err
      );

      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ===================================================
  // 7 LOẠI BẤT ĐỘNG SẢN CỐ ĐỊNH
  // ===================================================

  const fixedTypeOptions = useMemo(() => {
    return FIXED_PROPERTY_TYPES.map((option) => {
      const record = propertyTypes.find(
        (type) =>
          option.aliases.includes(
            normalizeType(type.slug)
          ) ||
          option.aliases.includes(
            normalizeType(type.name)
          )
      );

      return {
        label: option.label,
        id:
          record?.id != null
            ? String(record.id)
            : null,
      };
    });
  }, [propertyTypes]);

  // ===================================================
  // TÌM KIẾM VÀ LỌC DANH SÁCH
  // ===================================================

  const filteredProperties = useMemo(() => {
    const word = keyword
      .trim()
      .toLowerCase();

    return properties.filter((property) => {
      const matchesKeyword =
        !word ||
        [
          property.code,
          property.title,
          property.project?.name,
          property.propertyType?.name,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value)
              .toLowerCase()
              .includes(word)
          );

      const matchesProject =
        !projectFilter ||
        (projectFilter === "NONE"
          ? !property.project
          : String(
              property.project?.id ?? ""
            ) === projectFilter);

      const matchesTransaction =
        !transactionFilter ||
        property.transactionType ===
          transactionFilter;

      const matchesStatus =
        !statusFilter ||
        property.status === statusFilter;

      return (
        matchesKeyword &&
        matchesProject &&
        matchesTransaction &&
        matchesStatus
      );
    });
  }, [
    properties,
    keyword,
    projectFilter,
    transactionFilter,
    statusFilter,
  ]);

  // ===================================================
  // THỐNG KÊ
  // ===================================================

  const stats = useMemo(
    () => ({
      total: properties.length,

      available: properties.filter(
        (item) =>
          item.status === "AVAILABLE"
      ).length,

      sale: properties.filter(
        (item) =>
          item.transactionType === "SALE"
      ).length,

      rent: properties.filter(
        (item) =>
          item.transactionType === "RENT"
      ).length,

      withProject: properties.filter(
        (item) => Boolean(item.project)
      ).length,
    }),
    [properties]
  );

  // ===================================================
  // MỞ FORM THÊM
  // ===================================================

  const openCreate = () => {
    setEditingProperty(null);

    setForm({
      ...EMPTY_FORM,
      amenityIds: [],
    });

    setSlugTouched(false);
    setFormError("");
    setFormOpen(true);
  };

  // ===================================================
  // MỞ FORM SỬA
  // ===================================================

  const openEdit = (property) => {
    const next = {
      ...EMPTY_FORM,
    };

    Object.keys(EMPTY_FORM).forEach((key) => {
      if (
        property[key] !== undefined &&
        property[key] !== null
      ) {
        next[key] = property[key];
      }
    });

    next.projectId =
      property.project?.id != null
        ? String(property.project.id)
        : "";

    next.propertyTypeId =
      property.propertyType?.id != null
        ? String(property.propertyType.id)
        : "";

    // CHỈ NẠP LẠI ĐIỀU KIỆN THUÊ CHO BĐS THUÊ.
    next.priceNoteText =
      property.transactionType === "RENT"
        ? property.priceNoteText || ""
        : "";

    next.amenityIds =
      Array.isArray(property.amenities)
        ? property.amenities.map(
            (item) => Number(item.id)
          )
        : [];

    setEditingProperty(property);
    setForm(next);
    setSlugTouched(true);
    setFormError("");
    setFormOpen(true);
  };

  // ===================================================
  // ĐÓNG FORM
  // ===================================================

  const closeForm = () => {
    if (submitting) {
      return;
    }

    setFormOpen(false);
    setEditingProperty(null);
    setFormError("");
  };

  // ===================================================
  // XỬ LÝ NHẬP LIỆU
  // ===================================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    if (name === "slug") {
      setSlugTouched(true);
    }

    setForm((current) => {
      const next = {
        ...current,
        [name]:
          type === "checkbox"
            ? checked
            : value,
      };

      if (
        name === "title" &&
        !slugTouched
      ) {
        next.slug = slugify(value);
      }

      if (name === "transactionType") {
        if (value === "RENT") {
          // Chuyển sang THUÊ:
          // Xóa các trường dành riêng cho BÁN.
          next.saleTransferType = "";
          next.priceNegotiable = false;
          next.transferFeeDescription = "";
          next.transferFeeBuyerText = "";
          next.transferFeeSellerText = "";
          next.occupancyStatus = "";
        } else if (value === "SALE") {
          // Chuyển sang BÁN:
          // Xóa các trường dành riêng cho THUÊ.
          next.depositMonths = "";
          next.paymentCycleMonths = "";
          next.monthlyCostsText = "";

          // QUAN TRỌNG:
          // Không giữ điều kiện hợp đồng thuê.
          next.priceNoteText = "";
        }
      }

      return next;
    });
  };

  // ===================================================
  // TẠO SLUG
  // ===================================================

  const generateSlug = () => {
    setForm((current) => ({
      ...current,
      slug: slugify(current.title),
    }));

    setSlugTouched(true);
  };

  // ===================================================
  // LƯU BẤT ĐỘNG SẢN
  // ===================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.code.trim()) {
      setFormError(
        "Vui lòng nhập mã bất động sản."
      );
      return;
    }

    if (!form.title.trim()) {
      setFormError(
        "Vui lòng nhập tiêu đề bất động sản."
      );
      return;
    }

    if (!form.slug.trim()) {
      setFormError(
        "Vui lòng nhập slug."
      );
      return;
    }

    if (!form.propertyTypeId) {
      setFormError(
        "Vui lòng chọn loại bất động sản."
      );
      return;
    }

    if (
      !form.price ||
      Number(form.price) <= 0
    ) {
      setFormError(
        "Giá bất động sản phải lớn hơn 0."
      );
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      const payload = buildPayload(form);

      const isCreating =
        !editingProperty?.id;

      let savedProperty = null;

      if (editingProperty?.id) {
        const response =
          await agentPropertyApi.update(
            editingProperty.id,
            payload
          );

        savedProperty =
          response?.data ||
          {
            ...editingProperty,
            ...payload,
          };
      } else {
        const response =
          await agentPropertyApi.create(
            payload
          );

        savedProperty =
          response?.data || null;
      }

      await loadData();

      setFormOpen(false);
      setEditingProperty(null);

      if (
        isCreating &&
        savedProperty?.id
      ) {
        navigate(
          `/agent/properties/${savedProperty.id}/images`
        );
      }
    } catch (err) {
      console.error(
        "Không lưu được bất động sản:",
        err
      );

      setFormError(
        getErrorMessage(err)
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ===================================================
  // ẨN BẤT ĐỘNG SẢN
  // ===================================================

  const deleteProperty = async (property) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn ẩn bất động sản "${property.title}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(property.id);
      setError("");

      await agentPropertyApi.remove(
        property.id
      );

      await loadData();
    } catch (err) {
      console.error(
        "Không ẩn được bất động sản:",
        err
      );

      setError(
        getErrorMessage(err)
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ===================================================
  // QUẢN LÝ HÌNH ẢNH
  // ===================================================

  const openImages = (property) => {
    navigate(
      `/agent/properties/${property.id}/images`
    );
  };

  // ===================================================
  // XEM TRANG KHÁCH HÀNG
  // ===================================================

  const viewPublic = (property) => {
    if (!property?.slug) {
      return;
    }

    window.open(
      `/properties/${property.slug}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ===================================================
  // GIAO DIỆN
  // ===================================================

  return (
    <>
      <style>{PROPERTY_STYLES}</style>

      <div className="agent-property-page">

        {/* TIÊU ĐỀ */}
        <section className="agent-property-header">
          <div>
            <span className="agent-property-eyebrow">
              QUẢN LÝ NỘI DUNG
            </span>

            <h1>Bất động sản</h1>

            <p>
              Quản lý thông tin, dự án, trạng thái
              và hình ảnh bất động sản trên website.
            </p>
          </div>

          <button
            type="button"
            className="agent-property-primary-button"
            onClick={openCreate}
          >
            <Plus size={19} />
            Thêm bất động sản
          </button>
        </section>

        {/* THỐNG KÊ */}
        <section className="agent-property-stats">
          <StatCard
            label="Tổng BĐS"
            value={stats.total}
          />

          <StatCard
            label="Đang giao dịch"
            value={stats.available}
          />

          <StatCard
            label="BĐS bán"
            value={stats.sale}
          />

          <StatCard
            label="BĐS cho thuê"
            value={stats.rent}
          />

          <StatCard
            label="Thuộc dự án"
            value={stats.withProject}
          />
        </section>

        {/* BỘ LỌC */}
        <section className="agent-property-toolbar">

          <div className="agent-property-search">
            <Search size={18} />

            <input
              type="text"
              value={keyword}
              onChange={(event) =>
                setKeyword(event.target.value)
              }
              placeholder="Tìm mã, tiêu đề, dự án..."
            />
          </div>

          <select
            value={projectFilter}
            onChange={(event) =>
              setProjectFilter(
                event.target.value
              )
            }
          >
            <option value="">
              Tất cả dự án
            </option>

            <option value="NONE">
              Không thuộc dự án
            </option>

            {projects.map((project) => (
              <option
                key={project.id}
                value={String(project.id)}
              >
                {project.name}
              </option>
            ))}
          </select>

          <select
            value={transactionFilter}
            onChange={(event) =>
              setTransactionFilter(
                event.target.value
              )
            }
          >
            <option value="">
              Mọi giao dịch
            </option>

            <option value="SALE">
              Bán
            </option>

            <option value="RENT">
              Cho thuê
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value
              )
            }
          >
            <option value="">
              Mọi trạng thái
            </option>

            {STATUS_OPTIONS.map(
              ([value, label]) => (
                <option
                  key={value}
                  value={value}
                >
                  {label}
                </option>
              )
            )}
          </select>

          <button
            type="button"
            className="agent-property-refresh"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "agent-property-spin"
                  : ""
              }
            />
            Làm mới
          </button>
        </section>

        {error && (
          <div
            className="agent-property-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* DANH SÁCH BẤT ĐỘNG SẢN */}
        <section className="agent-property-list-card">
          <div className="agent-property-list-heading">
            <div>
              <h2>
                Danh sách bất động sản
              </h2>

              <span>
                {filteredProperties.length}
                {" "}bất động sản
              </span>
            </div>
          </div>

          {loading ? (
            <LoadingState />
          ) : filteredProperties.length === 0 ? (
            <EmptyState
              onCreate={openCreate}
            />
          ) : (
            <div className="agent-property-table-wrap">
              <table className="agent-property-table">
                <thead>
                  <tr>
                    <th>Ảnh đại diện</th>
                    <th>Bất động sản</th>
                    <th>Dự án</th>
                    <th>Giao dịch</th>
                    <th>Giá</th>
                    <th>Diện tích</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProperties.map(
                    (property) => (
                      <tr key={property.id}>

                        {/* ẢNH */}
                        <td>
                          <PropertyCoverImage
                            propertyId={property.id}
                            title={property.title}
                          />
                        </td>

                        {/* THÔNG TIN */}
                        <td>
                          <div className="agent-property-name-cell">
                            <span className="agent-property-icon">
                              <House size={21} />
                            </span>

                            <div>
                              <strong>
                                {property.title}
                              </strong>

                              <span>
                                Mã:{" "}
                                {property.code || "—"}
                              </span>

                              {property.propertyType?.name && (
                                <em>
                                  {displayTypeName(
                                    property.propertyType.name
                                  )}
                                </em>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* DỰ ÁN */}
                        <td>
                          {property.project ? (
                            <div className="agent-property-project">
                              <Building2 size={16} />

                              {property.project.name}
                            </div>
                          ) : (
                            <span className="agent-property-no-project">
                              Không thuộc dự án
                            </span>
                          )}
                        </td>

                        {/* GIAO DỊCH */}
                        <td>
                          <TransactionBadge
                            value={
                              property.transactionType
                            }
                          />
                        </td>

                        {/* GIÁ */}
                        <td>
                          <strong className="agent-property-price">
                            {formatPrice(
                              property.price,
                              property.currency
                            )}
                          </strong>

                          {/* CHỈ HIỂN THỊ CHO BĐS THUÊ */}
                          {property.transactionType === "RENT" &&
                            property.priceNoteText && (
                              <small className="agent-property-price-note">
                                {property.priceNoteText}
                              </small>
                            )}
                        </td>

                        {/* DIỆN TÍCH */}
                        <td>
                          <span className="agent-property-area">
                            {property.area != null
                              ? `${property.area} m²`
                              : "—"}
                          </span>

                          {property.bedrooms != null && (
                            <small className="agent-property-room">
                              {property.bedrooms}
                              {" "}phòng ngủ
                            </small>
                          )}
                        </td>

                        {/* TRẠNG THÁI */}
                        <td>
                          <PropertyStatusBadge
                            status={property.status}
                          />
                        </td>

                        {/* THAO TÁC */}
                        <td>
                          <div className="agent-property-actions">
                            <button
                              type="button"
                              className="edit"
                              onClick={() =>
                                openEdit(property)
                              }
                            >
                              <Pencil size={16} />
                              Sửa
                            </button>

                            <button
                              type="button"
                              className="images"
                              onClick={() =>
                                openImages(property)
                              }
                            >
                              <ImageIcon size={16} />
                              Quản lý ảnh
                            </button>

                            <button
                              type="button"
                              className="view"
                              onClick={() =>
                                viewPublic(property)
                              }
                            >
                              <Eye size={16} />
                              Xem website
                            </button>

                            <button
                              type="button"
                              className="danger"
                              disabled={
                                deletingId === property.id
                              }
                              onClick={() =>
                                deleteProperty(property)
                              }
                            >
                              {deletingId === property.id ? (
                                <LoaderCircle
                                  size={16}
                                  className="agent-property-spin"
                                />
                              ) : (
                                <Trash2 size={16} />
                              )}
                              Ẩn
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* MODAL THÊM / CHỈNH SỬA */}
      {formOpen && (
        <div
          className="agent-property-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeForm();
            }
          }}
        >
          <div
            className="agent-property-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Biểu mẫu bất động sản"
          >
            <div className="agent-property-modal-header">
              <div>
                <span>
                  {editingProperty
                    ? "CHỈNH SỬA BẤT ĐỘNG SẢN"
                    : "THÊM BẤT ĐỘNG SẢN"}
                </span>

                <h2>
                  {editingProperty
                    ? editingProperty.title
                    : "Tạo bất động sản mới"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Đóng"
              >
                <X size={22} />
              </button>
            </div>

            <form
              className="agent-property-form"
              onSubmit={handleSubmit}
            >

              {/* THÔNG TIN CƠ BẢN */}
              <FormSection
                title="Thông tin cơ bản"
                description="Thông tin nhận diện chính của bất động sản."
              >
                <div className="agent-property-form-grid">
                  <Field
                    label="Mã BĐS"
                    required
                  >
                    <input
                      name="code"
                      type="text"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="Ví dụ: BDS001"
                      required
                    />
                  </Field>

                  <Field
                    label="Loại bất động sản"
                    required
                  >
                    <select
                      name="propertyTypeId"
                      value={form.propertyTypeId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">
                        Chọn loại BĐS
                      </option>

                      {fixedTypeOptions.map(
                        (type) => (
                          <option
                            key={type.label}
                            value={type.id ?? ""}
                            disabled={!type.id}
                          >
                            {type.label}
                            {!type.id
                              ? " (chưa có trong dữ liệu)"
                              : ""}
                          </option>
                        )
                      )}

                      {form.propertyTypeId &&
                        !fixedTypeOptions.some(
                          (item) =>
                            item.id === String(
                              form.propertyTypeId
                            )
                        ) && (
                          <option
                            value={
                              form.propertyTypeId
                            }
                            disabled
                          >
                            Loại BĐS cũ đang sử dụng
                          </option>
                        )}
                    </select>
                  </Field>

                  <Field
                    label="Tiêu đề"
                    required
                    full
                  >
                    <input
                      name="title"
                      type="text"
                      value={form.title}
                      onChange={handleChange}
                      placeholder="Ví dụ: Căn hộ 2PN Vinhomes Grand Park"
                      required
                    />
                  </Field>

                  <Field
                    label="Slug"
                    required
                    full
                  >
                    <div className="agent-property-slug">
                      <input
                        name="slug"
                        type="text"
                        value={form.slug}
                        onChange={handleChange}
                        placeholder="can-ho-2pn-vinhomes-grand-park"
                        required
                      />

                      <button
                        type="button"
                        onClick={generateSlug}
                      >
                        Tạo từ tiêu đề
                      </button>
                    </div>
                  </Field>
                </div>
              </FormSection>

              {/* HÌNH ẢNH */}
              <FormSection
                title="Hình ảnh bất động sản"
                description="Quản lý ảnh đại diện và thư viện ảnh."
              >
                <div className="agent-property-image-guide">
                  <div className="agent-property-image-guide-icon">
                    <ImageIcon size={27} />
                  </div>

                  <div className="agent-property-image-guide-content">
                    <strong>
                      Ảnh đại diện & thư viện ảnh
                    </strong>

                    <p>
                      Agent có thể tải nhiều ảnh,
                      thay ảnh đại diện, chỉnh mô tả,
                      điều chỉnh thứ tự và xóa ảnh.
                    </p>
                  </div>

                  {editingProperty?.id ? (
                    <button
                      type="button"
                      className="agent-property-manage-images-button"
                      onClick={() =>
                        openImages(editingProperty)
                      }
                    >
                      <ImageIcon size={18} />
                      Quản lý ảnh
                    </button>
                  ) : (
                    <span className="agent-property-image-note">
                      Sau khi tạo BĐS, hệ thống sẽ
                      chuyển sang trang quản lý ảnh.
                    </span>
                  )}
                </div>
              </FormSection>

              {/* DỰ ÁN */}
              <FormSection
                title="Dự án"
                description="Chọn dự án hoặc để trống nếu là BĐS riêng lẻ."
              >
                <div className="agent-property-form-grid">
                  <Field
                    label="Thuộc dự án"
                    full
                  >
                    <select
                      name="projectId"
                      value={form.projectId}
                      onChange={handleChange}
                    >
                      <option value="">
                        Không thuộc dự án
                      </option>

                      {projects.map((project) => (
                        <option
                          key={project.id}
                          value={
                            String(project.id)
                          }
                        >
                          {project.name}

                          {project.status === "INACTIVE"
                            ? " — Đang ẩn"
                            : ""}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </FormSection>

              {/* GIAO DỊCH VÀ GIÁ */}
              <FormSection
                title="Giao dịch & Giá"
                description="Thiết lập hình thức giao dịch, điều kiện hợp đồng thuê, giá và tình trạng bất động sản."
              >
                <div className="agent-property-form-grid">

                  <Field
                    label="Loại giao dịch"
                    required
                  >
                    <select
                      name="transactionType"
                      value={form.transactionType}
                      onChange={handleChange}
                    >
                      <option value="SALE">
                        Bán
                      </option>

                      <option value="RENT">
                        Cho thuê
                      </option>
                    </select>
                  </Field>

                  <Field
                    label="Tình trạng bất động sản"
                    full
                  >
                    <textarea
                      name="propertyConditionText"
                      value={
                        form.propertyConditionText
                      }
                      onChange={handleChange}
                      maxLength={10000}
                      rows={4}
                      placeholder="Ví dụ: Căn hộ mới hoàn thiện, chưa qua sử dụng..."
                    />
                  </Field>

                  {/* ====================================
                      CHỈ BĐS THUÊ MỚI ĐƯỢC NHẬP
                      ĐIỀU KIỆN HỢP ĐỒNG THUÊ
                     ==================================== */}

                  {form.transactionType === "RENT" && (
                    <Field
                      label="Điều kiện hợp đồng thuê"
                      full
                    >
                      <textarea
                        name="priceNoteText"
                        value={form.priceNoteText}
                        onChange={handleChange}
                        maxLength={1000}
                        rows={3}
                        placeholder="Ví dụ: Hợp đồng tối thiểu 6 tháng hoặc 1 năm, tùy thỏa thuận..."
                      />

                      <small className="agent-property-field-hint">
                        Agent được nhập nội dung tự do.
                        Điều kiện này sẽ hiển thị
                        ngay phía trên giá thuê
                        trên trang chi tiết bất động sản.
                      </small>
                    </Field>
                  )}

                  {/* GIÁ */}
                  <Field
                    label="Giá"
                    required
                  >
                    <input
                      type="number"
                      min="0"
                      step="any"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      placeholder="3500000000"
                      required
                    />
                  </Field>

                  {/* TIỀN TỆ */}
                  <Field label="Tiền tệ">
                    <select
                      name="currency"
                      value={form.currency}
                      onChange={handleChange}
                    >
                      <option value="VND">
                        VND
                      </option>

                      <option value="USD">
                        USD
                      </option>
                    </select>
                  </Field>

                </div>
              </FormSection>

              {/* HÌNH THỨC MUA BÁN */}
              {form.transactionType === "SALE" && (
                <FormSection
                  title="Hình thức mua bán"
                  description="Thông tin pháp lý và phí sang nhượng."
                >
                  <div className="agent-property-form-grid">
                    <Field label="Pháp lý sang nhượng">
                      <select
                        name="saleTransferType"
                        value={form.saleTransferType}
                        onChange={handleChange}
                      >
                        <option value="">
                          Chọn hình thức sang nhượng
                        </option>

                        <option value="SALE_CONTRACT_TRANSFER">
                          Sang HĐMB
                        </option>

                        <option value="BOOK_TRANSFER">
                          Sang sổ
                        </option>

                        <option value="PINK_BOOK_TRANSFER">
                          Sang sổ hồng
                        </option>
                      </select>
                    </Field>

                    <Field label="Phí sang nhượng - Bên mua">
                      <textarea
                        name="transferFeeBuyerText"
                        value={form.transferFeeBuyerText}
                        onChange={handleChange}
                        maxLength={10000}
                        rows={6}
                        placeholder="Các khoản phí bên mua chịu..."
                      />
                    </Field>

                    <Field label="Phí sang nhượng - Bên bán">
                      <textarea
                        name="transferFeeSellerText"
                        value={form.transferFeeSellerText}
                        onChange={handleChange}
                        maxLength={10000}
                        rows={6}
                        placeholder="Các khoản phí bên bán chịu..."
                      />
                    </Field>
                  </div>
                </FormSection>
              )}

              {/* ĐIỀU KIỆN THUÊ VÀ CHI PHÍ */}
              {form.transactionType === "RENT" && (
                <FormSection
                  title="Điều kiện thuê & Chi phí"
                  description="Tiền cọc, chu kỳ thanh toán và các khoản chi phí."
                >
                  <div className="agent-property-form-grid">

                    <Field label="Tiền cọc (tháng)">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        name="depositMonths"
                        value={form.depositMonths}
                        onChange={handleChange}
                        placeholder="Ví dụ: 2"
                      />
                    </Field>

                    <Field label="Thanh toán mỗi (tháng)">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        name="paymentCycleMonths"
                        value={form.paymentCycleMonths}
                        onChange={handleChange}
                        placeholder="Ví dụ: 2"
                      />
                    </Field>

                    <Field
                      label="Chi phí hàng tháng / Chi phí phát sinh"
                      full
                    >
                      <textarea
                        name="monthlyCostsText"
                        value={form.monthlyCostsText}
                        onChange={handleChange}
                        rows={7}
                        placeholder={
                          "Ví dụ:\nPhí quản lý: 15.000đ/m²/tháng\nĐiện: 4.000đ/kWh\nNước: theo giá nhà nước\nWi-Fi: 200.000đ/tháng"
                        }
                      />
                    </Field>
                  </div>
                </FormSection>
              )}

              {/* THÔNG SỐ BĐS */}
              <FormSection
                title="Thông số BĐS"
                description="Diện tích, phòng ngủ, phòng WC, tầng và hướng."
              >
                <div className="agent-property-form-grid three">

                  <Field label="Diện tích (m²)">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      name="area"
                      value={form.area}
                      onChange={handleChange}
                      placeholder="72.5"
                    />
                  </Field>

                  <Field label="Phòng ngủ">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      name="bedrooms"
                      value={form.bedrooms}
                      onChange={handleChange}
                      placeholder="2"
                    />
                  </Field>

                  <Field label="Phòng WC">
                    <input
                      type="number"
                      min="0"
                      step="1"
                      name="bathrooms"
                      value={form.bathrooms}
                      onChange={handleChange}
                      placeholder="2"
                    />
                  </Field>

                  <Field label="Tầng">
                    <input
                      type="text"
                      name="floor"
                      value={form.floor}
                      onChange={handleChange}
                      maxLength={100}
                      placeholder="Tầng trệt, tầng lửng, 15..."
                    />
                  </Field>

                  <Field label="Hướng">
                    <select
                      name="direction"
                      value={form.direction}
                      onChange={handleChange}
                    >
                      {DIRECTION_OPTIONS.map(
                        ([value, label]) => (
                          <option
                            key={value || "NONE"}
                            value={value}
                          >
                            {label}
                          </option>
                        )
                      )}
                    </select>
                  </Field>

                </div>
              </FormSection>

              {/* THÔNG TIN BỔ SUNG */}
              <FormSection
                title="Thông tin bổ sung"
                description={
                  form.transactionType === "SALE"
                    ? "Nội thất, pháp lý và bất động sản nổi bật."
                    : "Nội thất và bất động sản nổi bật."
                }
              >
                <div className="agent-property-form-grid">

                  <Field label="Nội thất">
                    <select
                      name="furnitureStatus"
                      value={form.furnitureStatus}
                      onChange={handleChange}
                    >
                      <option value="NONE">
                        Không nội thất
                      </option>

                      <option value="BASIC">
                        Nội thất cơ bản
                      </option>

                      <option value="FULL">
                        Full nội thất
                      </option>
                    </select>
                  </Field>

                  {form.transactionType === "SALE" && (
                    <Field label="Pháp lý">
                      <select
                        name="legalStatus"
                        value={form.legalStatus}
                        onChange={handleChange}
                      >
                        <option value="PINK_BOOK">
                          Sổ hồng
                        </option>

                        <option value="SALE_CONTRACT">
                          Hợp đồng mua bán
                        </option>

                        <option value="WAITING_BOOK">
                          Đang chờ sổ
                        </option>

                        <option value="OTHER">
                          Khác
                        </option>
                      </select>
                    </Field>
                  )}

                  <label className="agent-property-checkbox full">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={form.featured}
                      onChange={handleChange}
                    />

                    <span className="agent-property-checkbox-box">
                      {form.featured && (
                        <Check size={15} />
                      )}
                    </span>

                    <div>
                      <strong>
                        Bất động sản nổi bật
                      </strong>

                      <small>
                        Đánh dấu để ưu tiên
                        hiển thị trên website.
                      </small>
                    </div>
                  </label>

                </div>
              </FormSection>

              {/* NỘI THẤT BÀN GIAO */}
              <FormSection
                title="Nội thất bàn giao"
                description="Thông tin nội thất bàn giao cho khách mua hoặc thuê."
              >
                <Field
                  label="Nội thất bàn giao"
                  full
                >
                  <textarea
                    name="interiorDescription"
                    value={form.interiorDescription}
                    onChange={handleChange}
                    rows={6}
                    placeholder="Sofa, bàn ăn, giường, tủ quần áo, máy lạnh, tủ lạnh..."
                  />
                </Field>
              </FormSection>

              {/* TIỆN ÍCH */}
              <FormSection
                title="Tiện ích"
                description="Nhập tiện ích nội khu và ngoại khu."
              >
                <div className="agent-property-form-grid">

                  <Field label="Tiện ích nội khu">
                    <textarea
                      name="buildingAmenitiesText"
                      value={form.buildingAmenitiesText}
                      onChange={handleChange}
                      rows={7}
                      placeholder="Hồ bơi, phòng gym, bảo vệ 24/7..."
                    />
                  </Field>

                  <Field label="Tiện ích ngoại khu">
                    <textarea
                      name="externalAmenitiesText"
                      value={form.externalAmenitiesText}
                      onChange={handleChange}
                      rows={7}
                      placeholder="Trường học, bệnh viện, công viên..."
                    />
                  </Field>

                </div>
              </FormSection>

              {/* MÔ TẢ */}
              <FormSection
                title="Mô tả"
                description="Thông tin chi tiết về bất động sản."
              >
                <Field
                  label="Nội dung mô tả"
                  full
                >
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={8}
                    placeholder="Nhập mô tả chi tiết bất động sản..."
                  />
                </Field>
              </FormSection>

              {/* THÔNG BÁO LỖI */}
              {formError && (
                <div
                  className="agent-property-form-error"
                  role="alert"
                >
                  {formError}
                </div>
              )}

              {/* NÚT LƯU */}
              <div className="agent-property-form-actions">

                <button
                  type="button"
                  className="agent-property-cancel-button"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  className="agent-property-save-button"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="agent-property-spin"
                      />
                      Đang lưu...
                    </>
                  ) : (
                    <>
                      <Check size={18} />

                      {editingProperty
                        ? "Lưu thay đổi"
                        : "Tạo BĐS và thêm ảnh"}
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}
    </>
  );
}

// =====================================================
// ẢNH ĐẠI DIỆN
// =====================================================

function PropertyCoverImage({
  propertyId,
  title,
}) {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setBroken(false);

        const response =
          await agentPropertyImageApi.getAll(
            propertyId
          );

        if (cancelled) {
          return;
        }

        const list = getItems(response.data);

        const primary =
          list.find(
            (item) => item.primary === true
          ) ||
          list[0] ||
          null;

        setImage(primary);
      } catch (err) {
        if (!cancelled) {
          console.error(
            `Không tải được ảnh BĐS #${propertyId}:`,
            err
          );

          setImage(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (propertyId) {
      load();
    } else {
      setImage(null);
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [propertyId]);

  const imageUrl = resolveImageUrl(
    image?.imageUrl
  );

  if (imageUrl && !broken) {
    return (
      <div className="agent-property-cover">
        <img
          src={imageUrl}
          alt={
            image?.altText ||
            title ||
            "Ảnh bất động sản"
          }
          loading="lazy"
          onError={() =>
            setBroken(true)
          }
        />

        <span>
          Đại diện
        </span>
      </div>
    );
  }

  return (
    <div className="agent-property-cover agent-property-cover-empty">
      {loading ? (
        <LoaderCircle
          size={23}
          className="agent-property-spin"
        />
      ) : (
        <ImageIcon size={28} />
      )}

      <span>
        {loading
          ? "Đang tải"
          : "Chưa có ảnh"}
      </span>
    </div>
  );
}

// =====================================================
// THẺ THỐNG KÊ
// =====================================================

function StatCard({
  label,
  value,
}) {
  return (
    <div className="agent-property-stat">
      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>
    </div>
  );
}

// =====================================================
// NHÓM FORM
// =====================================================

function FormSection({
  title,
  description,
  children,
}) {
  return (
    <section className="agent-property-form-section">
      <div className="agent-property-form-section-title">
        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>
      </div>

      <div className="agent-property-form-section-content">
        {children}
      </div>
    </section>
  );
}

// =====================================================
// FIELD
// =====================================================

function Field({
  label,
  required = false,
  full = false,
  children,
}) {
  return (
    <label
      className={
        full
          ? "agent-property-field full"
          : "agent-property-field"
      }
    >
      <span>
        {label}

        {required && (
          <em>
            *
          </em>
        )}
      </span>

      {children}
    </label>
  );
}

// =====================================================
// NHÃN GIAO DỊCH
// =====================================================

function TransactionBadge({
  value,
}) {
  const sale =
    value === "SALE";

  return (
    <span
      className={
        sale
          ? "agent-property-transaction sale"
          : "agent-property-transaction rent"
      }
    >
      {sale ? "Bán" : "Cho thuê"}
    </span>
  );
}

// =====================================================
// NHÃN TRẠNG THÁI
// =====================================================

function PropertyStatusBadge({
  status,
}) {
  const config = {
    AVAILABLE: [
      "Đang giao dịch",
      "available",
    ],
    RESERVED: [
      "Đã đặt chỗ",
      "reserved",
    ],
    SOLD: [
      "Đã bán",
      "sold",
    ],
    RENTED: [
      "Đã cho thuê",
      "rented",
    ],
    HIDDEN: [
      "Đang ẩn",
      "hidden",
    ],
  };

  const [label, className] =
    config[status] ||
    config.AVAILABLE;

  return (
    <span
      className={
        `agent-property-status ${className}`
      }
    >
      <span />
      {label}
    </span>
  );
}

// =====================================================
// TRẠNG THÁI TẢI DỮ LIỆU
// =====================================================

function LoadingState() {
  return (
    <div className="agent-property-state">
      <LoaderCircle
        size={31}
        className="agent-property-spin"
      />

      <strong>
        Đang tải bất động sản...
      </strong>
    </div>
  );
}

// =====================================================
// KHÔNG CÓ BẤT ĐỘNG SẢN
// =====================================================

function EmptyState({
  onCreate,
}) {
  return (
    <div className="agent-property-state">
      <House size={31} />

      <strong>
        Chưa có bất động sản phù hợp
      </strong>

      <p>
        Thêm bất động sản mới
        hoặc thay đổi bộ lọc.
      </p>

      <button
        type="button"
        onClick={onCreate}
      >
        <Plus size={17} />
        Thêm bất động sản
      </button>
    </div>
  );
}

// =====================================================
// CSS
// =====================================================

const PROPERTY_STYLES = `
.agent-property-page {
  --ap-red: #d71920;
  --ap-dark: #253041;
  --ap-line: #e8eaf0;
  --ap-muted: #707b89;
  padding: 24px;
  min-height: 100vh;
  background: #f8f9fb;
  color: var(--ap-dark);
  font-family: inherit;
}

.agent-property-page *,
.agent-property-modal-backdrop *,
.agent-property-page *::before,
.agent-property-modal-backdrop *::before {
  box-sizing: border-box;
}

.agent-property-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 22px;
}

.agent-property-eyebrow {
  color: var(--ap-red);
  font-size: 11px;
  letter-spacing: .08em;
  font-weight: 850;
}

.agent-property-header h1 {
  margin: 5px 0;
  font-size: 30px;
  font-weight: 850;
}

.agent-property-header p {
  margin: 0;
  color: #78828e;
  font-size: 13px;
  line-height: 1.7;
}

.agent-property-primary-button,
.agent-property-save-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 17px;
  border: 0;
  border-radius: 11px;
  color: #fff;
  background: var(--ap-red);
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

.agent-property-primary-button:hover,
.agent-property-save-button:hover {
  background: #af121a;
}

.agent-property-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 13px;
  margin-bottom: 20px;
}

.agent-property-stat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px;
  border: 1px solid var(--ap-line);
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 5px 19px rgba(15,23,42,.035);
}

.agent-property-stat span {
  color: #737e8d;
  font-size: 12px;
  font-weight: 700;
}

.agent-property-stat strong {
  font-size: 26px;
  font-weight: 900;
  color: #253041;
}

.agent-property-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px;
  margin-bottom: 16px;
  border: 1px solid var(--ap-line);
  border-radius: 13px;
  background: #fff;
}

.agent-property-toolbar select,
.agent-property-toolbar input {
  height: 41px;
  padding: 0 11px;
  border: 1px solid #e0e3e9;
  border-radius: 9px;
  background: white;
  color: #344255;
  outline: none;
  font-family: inherit;
  font-size: 12px;
}

.agent-property-toolbar select:focus,
.agent-property-toolbar input:focus {
  border-color: var(--ap-red);
}

.agent-property-search {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 210px;
  padding-left: 11px;
  border: 1px solid #e0e3e9;
  border-radius: 9px;
  color: var(--ap-red);
}

.agent-property-search input {
  width: 100%;
  border: 0;
  padding-left: 0;
}

.agent-property-refresh {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 41px;
  padding: 0 13px;
  border: 1px solid #efd0d2;
  border-radius: 9px;
  background: #fff6f6;
  color: #b71b24;
  font-weight: 800;
  font-size: 12px;
  cursor: pointer;
}

.agent-property-error,
.agent-property-form-error {
  padding: 13px 15px;
  margin: 12px 0;
  border: 1px solid #f2bfc4;
  border-radius: 10px;
  background: #fff1f2;
  color: #a51625;
  font-size: 13px;
  font-weight: 700;
}

.agent-property-list-card {
  overflow: hidden;
  border: 1px solid var(--ap-line);
  border-radius: 14px;
  background: #fff;
}

.agent-property-list-heading {
  padding: 19px;
  border-bottom: 1px solid var(--ap-line);
}

.agent-property-list-heading h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.agent-property-list-heading span {
  color: #77818d;
  font-size: 12px;
}

.agent-property-table-wrap {
  width: 100%;
  overflow-x: auto;
}

.agent-property-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1040px;
  text-align: left;
}

.agent-property-table th {
  padding: 13px 12px;
  color: #666f7d;
  background: #f8f9fb;
  border-bottom: 1px solid #e9ebf0;
  font-size: 11px;
  font-weight: 850;
  white-space: nowrap;
}

.agent-property-table td {
  padding: 13px 12px;
  border-bottom: 1px solid #eff0f3;
  vertical-align: middle;
  font-size: 13px;
}

.agent-property-table tbody tr:hover {
  background: #fffafa;
}

.agent-property-cover {
  position: relative;
  width: 83px;
  height: 67px;
  overflow: hidden;
  border-radius: 9px;
  background: #f2f3f6;
}

.agent-property-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.agent-property-cover > span {
  position: absolute;
  bottom: 3px;
  left: 4px;
  padding: 2px 5px;
  border-radius: 4px;
  background: rgba(0,0,0,.55);
  color: #fff;
  font-size: 9px;
}

.agent-property-cover-empty {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 3px;
  color: #9aa3ad;
}

.agent-property-cover-empty > span {
  position: static;
  background: transparent;
  color: #8b939f;
}

.agent-property-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 210px;
}

.agent-property-icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #fff0f1;
  color: var(--ap-red);
}

.agent-property-name-cell > div {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.agent-property-name-cell strong {
  font-size: 13px;
  line-height: 1.5;
  color: #303b49;
}

.agent-property-name-cell span:not(.agent-property-icon) {
  font-size: 11px;
  color: #808a96;
}

.agent-property-name-cell em {
  font-size: 10px;
  padding: 3px 7px;
  border-radius: 5px;
  background: #f2f4f8;
  color: #617080;
  font-style: normal;
  font-weight: 750;
}

.agent-property-project {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #4d5969;
  font-size: 12px;
}

.agent-property-no-project {
  color: #99a0aa;
  font-size: 12px;
}

.agent-property-price {
  display: block;
  color: #c31e2a;
  font-weight: 850;
  font-size: 14px;
}

.agent-property-price-note {
  display: block;
  margin-top: 5px;
  max-width: 175px;
  color: #687480;
  white-space: pre-line;
  overflow-wrap: anywhere;
  font-size: 11px;
}

.agent-property-area {
  display: block;
  font-weight: 800;
}

.agent-property-room {
  display: block;
  margin-top: 4px;
  color: #9299a5;
  font-size: 11px;
}

.agent-property-transaction,
.agent-property-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 7px;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 800;
}

.agent-property-transaction.sale {
  background: #fff0f1;
  color: #b51929;
}

.agent-property-transaction.rent {
  background: #edf7ff;
  color: #236aab;
}

.agent-property-status.available {
  background: #e8f8ee;
  color: #16804c;
}

.agent-property-status.reserved {
  background: #fff4df;
  color: #9c6612;
}

.agent-property-status.sold,
.agent-property-status.rented {
  background: #edf0f6;
  color: #536071;
}

.agent-property-status.hidden {
  background: #f2f2f2;
  color: #777;
}

.agent-property-status > span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.agent-property-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 215px;
}

.agent-property-actions button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 9px;
  border: 1px solid #e6e7eb;
  border-radius: 7px;
  background: #fff;
  color: #4f5c6a;
  font-size: 11px;
  font-weight: 750;
  cursor: pointer;
}

.agent-property-actions .edit {
  background: #fff7e9;
  color: #a66c12;
}

.agent-property-actions .images {
  background: #edf5ff;
  color: #2766a4;
}

.agent-property-actions .view {
  background: #effbf2;
  color: #26754a;
}

.agent-property-actions .danger {
  color: #c32637;
  background: #fff1f3;
}

.agent-property-actions button:hover {
  filter: brightness(.97);
}

.agent-property-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 11px;
  min-height: 300px;
  color: #768292;
}

.agent-property-state strong {
  color: #3e4958;
  font-size: 15px;
}

.agent-property-state p {
  margin: 0;
  font-size: 12px;
}

.agent-property-state button {
  display: flex;
  align-items: center;
  gap: 7px;
  border: 0;
  border-radius: 8px;
  padding: 10px 14px;
  background: var(--ap-red);
  color: white;
  font-weight: 800;
  cursor: pointer;
}

.agent-property-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: rgba(19,28,42,.62);
}

.agent-property-modal {
  width: min(900px,100%);
  max-height: calc(100dvh - 40px);
  display: flex;
  flex-direction: column;
  border-radius: 17px;
  overflow: hidden;
  background: #f8f9fb;
  box-shadow: 0 24px 70px rgba(0,0,0,.25);
}

.agent-property-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 23px;
  background: white;
  border-bottom: 1px solid #eaebef;
}

.agent-property-modal-header span {
  color: #cb1e29;
  font-weight: 850;
  letter-spacing: .07em;
  font-size: 10px;
}

.agent-property-modal-header h2 {
  margin: 4px 0 0;
  font-size: 20px;
  color: #263342;
}

.agent-property-modal-header button {
  border: 0;
  border-radius: 8px;
  background: #f4f5f7;
  padding: 7px;
  cursor: pointer;
  color: #647080;
}

.agent-property-form {
  overflow-y: auto;
  padding: 20px;
  scrollbar-width: thin;
}

.agent-property-form-section {
  margin-bottom: 17px;
  padding: 18px;
  border: 1px solid #e8eaf0;
  border-radius: 13px;
  background: white;
}

.agent-property-form-section-title {
  margin-bottom: 17px;
  padding-bottom: 13px;
  border-bottom: 1px solid #f0f1f4;
}

.agent-property-form-section-title h3 {
  margin: 0;
  color: #263342;
  font-size: 17px;
}

.agent-property-form-section-title p {
  margin: 5px 0 0;
  color: #8992a0;
  font-size: 12px;
  line-height: 1.6;
}

.agent-property-form-grid {
  display: grid;
  grid-template-columns: repeat(2,minmax(0,1fr));
  gap: 15px;
}

.agent-property-form-grid.three {
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.agent-property-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.agent-property-field.full,
.agent-property-checkbox.full {
  grid-column: 1/-1;
}

.agent-property-field > span {
  color: #445163;
  font-size: 12px;
  font-weight: 800;
}

.agent-property-field em {
  padding-left: 3px;
  color: var(--ap-red);
  font-style: normal;
}

.agent-property-field input,
.agent-property-field textarea,
.agent-property-field select {
  width: 100%;
  min-height: 42px;
  padding: 10px 12px;
  border: 1px solid #dce0e8;
  border-radius: 9px;
  outline: 0;
  background: white;
  color: #293546;
  font-family: inherit;
  font-size: 13px;
  line-height: 1.5;
}

.agent-property-field textarea {
  resize: vertical;
  min-height: 82px;
}

.agent-property-field input:focus,
.agent-property-field textarea:focus,
.agent-property-field select:focus {
  border-color: #d71920;
  box-shadow: 0 0 0 3px rgba(215,25,32,.07);
}

.agent-property-field-hint {
  color: #7d8896;
  font-size: 11px;
  line-height: 1.6;
}

.agent-property-slug {
  display: flex;
  gap: 9px;
}

.agent-property-slug input {
  flex: 1;
  min-width: 0;
}

.agent-property-slug button {
  flex-shrink: 0;
  border: 1px solid #edc7cb;
  border-radius: 8px;
  background: #fff1f2;
  color: #b51c28;
  padding: 8px 12px;
  font-weight: 800;
  cursor: pointer;
}

.agent-property-checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border: 1px solid #e8eaf0;
  border-radius: 10px;
  cursor: pointer;
}

.agent-property-checkbox > input {
  position: absolute;
  opacity: 0;
}

.agent-property-checkbox-box {
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  flex-shrink: 0;
  border: 1px solid #b8c0cc;
  border-radius: 6px;
  color: #fff;
  background: #fff;
}

.agent-property-checkbox:has(input:checked)
.agent-property-checkbox-box {
  background: var(--ap-red);
  border-color: var(--ap-red);
}

.agent-property-checkbox > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.agent-property-checkbox strong {
  color: #344051;
  font-size: 13px;
}

.agent-property-checkbox small {
  color: #8c96a2;
  font-size: 11px;
}

.agent-property-image-guide {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 15px;
  border: 1px solid #f0d5da;
  border-radius: 11px;
  background: #fff9fa;
}

.agent-property-image-guide-icon {
  display: grid;
  place-items: center;
  width: 49px;
  height: 49px;
  flex-shrink: 0;
  border-radius: 12px;
  background: #ffe9eb;
  color: #c41c28;
}

.agent-property-image-guide-content {
  flex: 1;
}

.agent-property-image-guide-content strong {
  color: #334052;
  font-size: 13px;
}

.agent-property-image-guide-content p {
  color: #788392;
  font-size: 11px;
  line-height: 1.7;
  margin: 5px 0 0;
}

.agent-property-manage-images-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  border: 0;
  border-radius: 9px;
  padding: 10px 12px;
  color: white;
  background: #c82130;
  font-weight: 800;
  cursor: pointer;
}

.agent-property-image-note {
  max-width: 180px;
  color: #7e8998;
  font-size: 11px;
  line-height: 1.6;
}

.agent-property-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  position: sticky;
  bottom: -20px;
  z-index: 4;
  margin: 0 -20px -20px;
  padding: 15px 20px;
  border-top: 1px solid #e7e9ef;
  background: white;
}

.agent-property-cancel-button {
  padding: 11px 17px;
  border: 1px solid #dce0e7;
  border-radius: 9px;
  background: white;
  color: #647080;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

.agent-property-form-actions button:disabled {
  opacity: .65;
  cursor: not-allowed;
}

.agent-property-spin {
  animation: agent-property-spin 1s linear infinite;
}

@keyframes agent-property-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1200px) {
  .agent-property-stats {
    grid-template-columns: repeat(3,minmax(0,1fr));
  }
}

@media (max-width: 850px) {
  .agent-property-page {
    padding: 15px;
  }

  .agent-property-stats {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .agent-property-form-grid.three {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }

  .agent-property-modal-backdrop {
    padding: 10px;
  }

  .agent-property-modal {
    max-height: calc(100dvh - 20px);
  }
}

@media (max-width: 580px) {
  .agent-property-header {
    align-items: stretch;
  }

  .agent-property-primary-button {
    width: 100%;
  }

  .agent-property-toolbar > select,
  .agent-property-refresh {
    width: 100%;
  }

  .agent-property-search {
    width: 100%;
  }

  .agent-property-stats {
    gap: 9px;
  }

  .agent-property-stat {
    padding: 12px;
  }

  .agent-property-stat strong {
    font-size: 21px;
  }

  .agent-property-form {
    padding: 14px;
  }

  .agent-property-form-section {
    padding: 13px;
  }

  .agent-property-form-grid,
  .agent-property-form-grid.three {
    grid-template-columns: 1fr;
  }

  .agent-property-field.full,
  .agent-property-checkbox.full {
    grid-column: auto;
  }

  .agent-property-image-guide {
    flex-direction: column;
    align-items: stretch;
  }

  .agent-property-image-note {
    max-width: none;
  }

  .agent-property-slug {
    flex-direction: column;
  }

  .agent-property-form-actions {
    flex-direction: column-reverse;
    margin: 0 -14px -14px;
    padding: 13px 14px;
  }

  .agent-property-form-actions button {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .agent-property-spin {
    animation: none;
  }
}

/* SAVE BUTTON: ALWAYS VISIBLE */

.agent-property-modal
.agent-property-form-actions
button.agent-property-save-button {
  display: inline-flex !important;
  visibility: visible !important;
  opacity: 1 !important;
  background: #c51d31 !important;
  color: #ffffff !important;
  border: 1px solid #c51d31 !important;
  min-height: 43px;
  box-shadow: 0 3px 10px rgba(197,29,49,.16);
}

.agent-property-modal
.agent-property-form-actions
button.agent-property-save-button:hover:not(:disabled) {
  background: #a91626 !important;
  color: #ffffff !important;
}

.agent-property-modal
.agent-property-form-actions
button.agent-property-save-button:disabled {
  opacity: .65 !important;
}
`;
