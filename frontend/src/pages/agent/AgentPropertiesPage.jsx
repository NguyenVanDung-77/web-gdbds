import { useEffect, useMemo, useState, } from "react";
import { Building2, Check, Eye, House, ImageIcon, LoaderCircle, MapPin, Pencil, Plus, RefreshCw, Search, Trash2, X, } from "lucide-react";
import { useNavigate, } from "react-router-dom";
import { agentPropertyApi, } from "../../api/agentPropertyApi";
import { agentPropertyImageApi, } from "../../api/agentPropertyImageApi";
import { agentProjectApi, } from "../../api/agentProjectApi";
import { propertyTypeApi, } from "../../api/propertyTypeApi";
import http from "../../api/http";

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
    occupancyStatus: "",
    legalStatus: "OTHER",
    status: "AVAILABLE",
    description: "",
    featured: false,
    amenityIds: [],
};

const DIRECTION_OPTIONS = [
    {
        value: "",
        label: "Không xác định",
    },
    {
        value: "NORTH",
        label: "Bắc",
    },
    {
        value: "SOUTH",
        label: "Nam",
    },
    {
        value: "EAST",
        label: "Đông",
    },
    {
        value: "WEST",
        label: "Tây",
    },
    {
        value: "NORTHEAST",
        label: "Đông Bắc",
    },
    {
        value: "NORTHWEST",
        label: "Tây Bắc",
    },
    {
        value: "SOUTHEAST",
        label: "Đông Nam",
    },
    {
        value: "SOUTHWEST",
        label: "Tây Nam",
    },
];

const STATUS_OPTIONS = [
    {
        value: "AVAILABLE",
        label: "Đang bán / cho thuê",
    },
    {
        value: "RESERVED",
        label: "Đã đặt chỗ",
    },
    {
        value: "SOLD",
        label: "Đã bán",
    },
    {
        value: "RENTED",
        label: "Đã cho thuê",
    },
    {
        value: "HIDDEN",
        label: "Đang ẩn",
    },
];

export default function AgentPropertiesPage() {
    const navigate = useNavigate();

    const [properties, setProperties,] = useState([]);
    const [projects, setProjects,] = useState([]);
    const [propertyTypes, setPropertyTypes,] = useState([]);
    const [amenities, setAmenities,] = useState([]);
    const [loading, setLoading,] = useState(true);
    const [error, setError,] = useState("");
    const [keyword, setKeyword,] = useState("");
    const [projectFilter, setProjectFilter,] = useState("");
    const [transactionFilter, setTransactionFilter,] = useState("");
    const [statusFilter, setStatusFilter,] = useState("");
    const [formOpen, setFormOpen,] = useState(false);
    const [editingProperty, setEditingProperty,] = useState(null);

    const [form, setForm,] = useState({
        ...EMPTY_FORM,
    });

    const [submitting, setSubmitting,] = useState(false);
    const [formError, setFormError,] = useState("");
    const [deletingId, setDeletingId,] = useState(null);
    const [slugTouched, setSlugTouched,] = useState(false);

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [
                propertyResponse,
                projectResponse,
                propertyTypeResponse,
                amenityResponse,
            ] = await Promise.all([
                agentPropertyApi.getAll(),
                agentProjectApi.getAll(),
                propertyTypeApi.getAll(),
                http.get("/amenities"),
            ]);

            setProperties(
                Array.isArray(propertyResponse.data)
                    ? propertyResponse.data
                    : []
            );

            setProjects(
                Array.isArray(projectResponse.data)
                    ? projectResponse.data
                    : []
            );

            setPropertyTypes(
                Array.isArray(propertyTypeResponse.data)
                    ? propertyTypeResponse.data
                    : []
            );

            setAmenities(
                Array.isArray(amenityResponse.data)
                    ? amenityResponse.data
                    : []
            );
        }
        catch (loadError) {
            console.error(
                "Không tải được dữ liệu BĐS:",
                loadError
            );

            setError(
                getErrorMessage(
                    loadError
                )
            );
        }
        finally {
            setLoading(false);
        }
    };

    useEffect(
        () => {
            loadData();
        },
        []
    );

    const filteredProperties = useMemo(
        () => {
            const normalizedKeyword = keyword
                .trim()
                .toLowerCase();

            return properties.filter(
                (property) => {
                    const matchesKeyword =
                        !normalizedKeyword
                        ||
                        [
                            property.code,
                            property.title,
                            property.address,
                            property.project?.name,
                            property.propertyType?.name,
                        ]
                            .filter(Boolean)
                            .some(
                                (value) =>
                                    String(value)
                                        .toLowerCase()
                                        .includes(normalizedKeyword)
                            );

                    const matchesProject =
                        !projectFilter
                        ||
                        (
                            projectFilter === "NONE"
                                ? !property.project
                                : String(
                                    property.project?.id
                                    ||
                                    ""
                                ) === projectFilter
                        );

                    const matchesTransaction =
                        !transactionFilter
                        ||
                        property.transactionType === transactionFilter;

                    const matchesStatus =
                        !statusFilter
                        ||
                        property.status === statusFilter;

                    return (
                        matchesKeyword
                        &&
                        matchesProject
                        &&
                        matchesTransaction
                        &&
                        matchesStatus
                    );
                }
            );
        },
        [
            properties,
            keyword,
            projectFilter,
            transactionFilter,
            statusFilter,
        ]
    );

    const stats = useMemo(
        () => ({
            total:
                properties.length,

            available:
                properties.filter(
                    (item) =>
                        item.status === "AVAILABLE"
                ).length,

            sale:
                properties.filter(
                    (item) =>
                        item.transactionType === "SALE"
                ).length,

            rent:
                properties.filter(
                    (item) =>
                        item.transactionType === "RENT"
                ).length,

            withProject:
                properties.filter(
                    (item) =>
                        Boolean(item.project)
                ).length,
        }),
        [
            properties,
        ]
    );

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

    const openEdit = (property) => {
        setEditingProperty(property);

        setForm({
            code:
                property.code
                ||
                "",

            title:
                property.title
                ||
                "",

            slug:
                property.slug
                ||
                "",

            projectId:
                property.project?.id
                    ? String(property.project.id)
                    : "",

            propertyTypeId:
                property.propertyType?.id
                    ? String(property.propertyType.id)
                    : "",

            transactionType:
                property.transactionType
                ||
                "SALE",

            address:
                property.address
                ||
                "",

            latitude:
                property.latitude
                ??
                "",

            longitude:
                property.longitude
                ??
                "",

            price:
                property.price
                ??
                "",

            currency:
                property.currency
                ||
                "VND",

            priceNegotiable:
                Boolean(property.priceNegotiable),

            area:
                property.area
                ??
                "",

            bedrooms:
                property.bedrooms
                ??
                "",

            bathrooms:
                property.bathrooms
                ??
                "",

            floor:
                property.floor
                ??
                "",

            direction:
                property.direction
                ||
                "",

            balconyDirection:
                property.balconyDirection
                ||
                "",

            propertyView:
                property.propertyView
                ||
                "",

            furnitureStatus:
                property.furnitureStatus
                ||
                "NONE",

            interiorDescription:
                property.interiorDescription
                ||
                "",

            buildingAmenitiesText:
                property.buildingAmenitiesText
                ||
                "",

            externalAmenitiesText:
                property.externalAmenitiesText
                ||
                "",

            depositMonths:
                property.depositMonths
                ??
                "",

            paymentCycleMonths:
                property.paymentCycleMonths
                ??
                "",

            monthlyCostsText:
                property.monthlyCostsText
                ||
                "",

            saleTransferType:
                property.saleTransferType
                ||
                "",

            transferFeeDescription:
                property.transferFeeDescription
                ||
                "",

            occupancyStatus:
                property.occupancyStatus
                ||
                "",

            legalStatus:
                property.legalStatus
                ||
                "OTHER",

            status:
                property.status
                ||
                "AVAILABLE",

            description:
                property.description
                ||
                "",

            featured:
                Boolean(property.featured),

            amenityIds:
                Array.isArray(property.amenities)
                    ? property.amenities.map(
                        (item) =>
                            Number(item.id)
                    )
                    : [],
        });

        setSlugTouched(true);
        setFormError("");
        setFormOpen(true);
    };

    const closeForm = () => {
        if (submitting) {
            return;
        }

        setFormOpen(false);
        setEditingProperty(null);
        setFormError("");
    };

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

        setForm(
            (current) => {
                const nextValue =
                    type === "checkbox"
                        ? checked
                        : value;

                const next = {
                    ...current,
                    [name]: nextValue,
                };

                if (
                    name === "title"
                    &&
                    !slugTouched
                ) {
                    next.slug =
                        slugify(value);
                }

                if (
                    name === "transactionType"
                ) {
                    if (
                        value === "RENT"
                    ) {
                        next.saleTransferType = "";
                        next.transferFeeDescription = "";
                        next.occupancyStatus = "";
                    }
                    else if (
                        value === "SALE"
                    ) {
                        next.depositMonths = "";
                        next.paymentCycleMonths = "";
                        next.monthlyCostsText = "";
                    }
                }

                return next;
            }
        );
    };

    const generateSlug = () => {
        setForm(
            (current) => ({
                ...current,
                slug:
                    slugify(current.title),
            })
        );

        setSlugTouched(true);
    };

    const toggleAmenity = (amenityId) => {
        const id =
            Number(amenityId);

        setForm(
            (current) => {
                const exists =
                    current.amenityIds
                        .includes(id);

                return {
                    ...current,

                    amenityIds:
                        exists
                            ? current
                                .amenityIds
                                .filter(
                                    (item) =>
                                        item !== id
                                )
                            : [
                                ...current.amenityIds,
                                id,
                            ],
                };
            }
        );
    };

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
            !form.price
            ||
            Number(form.price) <= 0
        ) {
            setFormError(
                "Giá bất động sản phải lớn hơn 0."
            );
            return;
        }

        const isCreating =
            !editingProperty?.id;

        try {
            setSubmitting(true);
            setFormError("");

            const payload =
                buildPayload(form);

            let savedProperty =
                null;

            if (editingProperty?.id) {
                const response =
                    await agentPropertyApi.update(
                        editingProperty.id,
                        payload
                    );

                savedProperty =
                    response?.data
                    ||
                    {
                        ...editingProperty,
                        ...payload,
                    };
            }
            else {
                const response =
                    await agentPropertyApi.create(
                        payload
                    );

                savedProperty =
                    response?.data
                    ||
                    null;
            }

            await loadData();

            setFormOpen(false);
            setEditingProperty(null);

            if (
                isCreating
                &&
                savedProperty?.id
            ) {
                navigate(
                    `/agent/properties/${savedProperty.id}/images`
                );
            }
        }
        catch (submitError) {
            console.error(
                "Không lưu được bất động sản:",
                submitError
            );

            setFormError(
                getErrorMessage(
                    submitError
                )
            );
        }
        finally {
            setSubmitting(false);
        }
    };

    const deleteProperty = async (property) => {
        const confirmed =
            window.confirm(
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
        }
        catch (deleteError) {
            console.error(
                "Không ẩn được BĐS:",
                deleteError
            );

            setError(
                getErrorMessage(
                    deleteError
                )
            );
        }
        finally {
            setDeletingId(null);
        }
    };

    const openImages = (property) => {
        navigate(
            `/agent/properties/${property.id}/images`
        );
    };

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

    return (
        <>
            <style>
                {PROPERTY_STYLES}
            </style>

            <div className="agent-property-page">
                <section className="agent-property-header">
                    <div>
                        <span className="agent-property-eyebrow">
                            QUẢN LÝ NỘI DUNG
                        </span>

                        <h1>
                            Bất động sản
                        </h1>

                        <p>
                            Quản lý thông tin, dự án,
                            trạng thái và toàn bộ hình ảnh
                            của các bất động sản đang hiển thị
                            trên website.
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

                <section className="agent-property-toolbar">
                    <div className="agent-property-search">
                        <Search size={18} />

                        <input
                            type="text"
                            value={keyword}
                            onChange={
                                (event) =>
                                    setKeyword(
                                        event.target.value
                                    )
                            }
                            placeholder="Tìm mã, tiêu đề, địa chỉ, dự án..."
                        />
                    </div>

                    <select
                        value={projectFilter}
                        onChange={
                            (event) =>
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

                        {projects.map(
                            (project) => (
                                <option
                                    key={project.id}
                                    value={
                                        String(project.id)
                                    }
                                >
                                    {project.name}
                                </option>
                            )
                        )}
                    </select>

                    <select
                        value={transactionFilter}
                        onChange={
                            (event) =>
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
                        onChange={
                            (event) =>
                                setStatusFilter(
                                    event.target.value
                                )
                        }
                    >
                        <option value="">
                            Mọi trạng thái
                        </option>

                        {STATUS_OPTIONS.map(
                            (item) => (
                                <option
                                    key={item.value}
                                    value={item.value}
                                >
                                    {item.label}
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
                    <div className="agent-property-error">
                        {error}
                    </div>
                )}

                <section className="agent-property-list-card">
                    <div className="agent-property-list-heading">
                        <div>
                            <h2>
                                Danh sách bất động sản
                            </h2>

                            <span>
                                {filteredProperties.length}
                                {" "}
                                bất động sản
                            </span>
                        </div>
                    </div>

                    {loading
                        ? (
                            <LoadingState />
                        )
                        : filteredProperties.length === 0
                            ? (
                                <EmptyState
                                    onCreate={openCreate}
                                />
                            )
                            : (
                                <div className="agent-property-table-wrap">
                                    <table className="agent-property-table">
                                        <thead>
                                            <tr>
                                                <th>
                                                    Ảnh đại diện
                                                </th>

                                                <th>
                                                    Bất động sản
                                                </th>

                                                <th>
                                                    Dự án
                                                </th>

                                                <th>
                                                    Giao dịch
                                                </th>

                                                <th>
                                                    Giá
                                                </th>

                                                <th>
                                                    Diện tích
                                                </th>

                                                <th>
                                                    Trạng thái
                                                </th>

                                                <th>
                                                    Thao tác
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {filteredProperties.map(
                                                (property) => (
                                                    <tr
                                                        key={property.id}
                                                    >
                                                        <td>
                                                            <PropertyCoverImage
                                                                propertyId={
                                                                    property.id
                                                                }
                                                                title={
                                                                    property.title
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <div className="agent-property-name-cell">
                                                                <div className="agent-property-icon">
                                                                    <House
                                                                        size={22}
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <strong>
                                                                        {
                                                                            property.title
                                                                        }
                                                                    </strong>

                                                                    <span>
                                                                        Mã:{" "}
                                                                        {
                                                                            property.code
                                                                            ||
                                                                            "-"
                                                                        }
                                                                    </span>

                                                                    {property.address && (
                                                                        <small>
                                                                            <MapPin
                                                                                size={14}
                                                                            />

                                                                            {
                                                                                property.address
                                                                            }
                                                                        </small>
                                                                    )}

                                                                    {property.propertyType?.name && (
                                                                        <em>
                                                                            {
                                                                                property.propertyType.name
                                                                            }
                                                                        </em>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td>
                                                            {property.project
                                                                ? (
                                                                    <div className="agent-property-project">
                                                                        <Building2
                                                                            size={16}
                                                                        />

                                                                        <span>
                                                                            {
                                                                                property.project.name
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                )
                                                                : (
                                                                    <span className="agent-property-no-project">
                                                                        Không thuộc dự án
                                                                    </span>
                                                                )
                                                            }
                                                        </td>

                                                        <td>
                                                            <TransactionBadge
                                                                value={
                                                                    property.transactionType
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <strong className="agent-property-price">
                                                                {
                                                                    formatPrice(
                                                                        property.price,
                                                                        property.currency
                                                                    )
                                                                }
                                                            </strong>

                                                            {property.priceNegotiable && (
                                                                <small className="agent-property-negotiable">
                                                                    Có thương lượng
                                                                </small>
                                                            )}
                                                        </td>

                                                        <td>
                                                            <span className="agent-property-area">
                                                                {
                                                                    property.area
                                                                        ? `${property.area} m²`
                                                                        : "-"
                                                                }
                                                            </span>

                                                            {(
                                                                property.bedrooms !== null
                                                                &&
                                                                property.bedrooms !== undefined
                                                            ) && (
                                                                <small className="agent-property-room">
                                                                    {
                                                                        property.bedrooms
                                                                    }
                                                                    {" "}
                                                                    phòng ngủ
                                                                </small>
                                                            )}
                                                        </td>

                                                        <td>
                                                            <PropertyStatusBadge
                                                                status={
                                                                    property.status
                                                                }
                                                            />
                                                        </td>

                                                        <td>
                                                            <div className="agent-property-actions">
                                                                <button
                                                                    type="button"
                                                                    className="edit"
                                                                    onClick={
                                                                        () =>
                                                                            openEdit(
                                                                                property
                                                                            )
                                                                    }
                                                                >
                                                                    <Pencil
                                                                        size={16}
                                                                    />
                                                                    Sửa
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="images"
                                                                    onClick={
                                                                        () =>
                                                                            openImages(
                                                                                property
                                                                            )
                                                                    }
                                                                >
                                                                    <ImageIcon
                                                                        size={17}
                                                                    />
                                                                    Quản lý ảnh
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="view"
                                                                    onClick={
                                                                        () =>
                                                                            viewPublic(
                                                                                property
                                                                            )
                                                                    }
                                                                >
                                                                    <Eye
                                                                        size={16}
                                                                    />
                                                                    Xem website
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="danger"
                                                                    disabled={
                                                                        deletingId === property.id
                                                                    }
                                                                    onClick={
                                                                        () =>
                                                                            deleteProperty(
                                                                                property
                                                                            )
                                                                    }
                                                                >
                                                                    {deletingId === property.id
                                                                        ? (
                                                                            <LoaderCircle
                                                                                size={16}
                                                                                className="agent-property-spin"
                                                                            />
                                                                        )
                                                                        : (
                                                                            <Trash2
                                                                                size={16}
                                                                            />
                                                                        )
                                                                    }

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
                            )
                    }
                </section>
            </div>

            {formOpen && (
                <div
                    className="agent-property-modal-backdrop"
                    onMouseDown={
                        (event) => {
                            if (
                                event.target === event.currentTarget
                            ) {
                                closeForm();
                            }
                        }
                    }
                >
                    <div className="agent-property-modal">
                        <div className="agent-property-modal-header">
                            <div>
                                <span>
                                    {
                                        editingProperty
                                            ? "CHỈNH SỬA BẤT ĐỘNG SẢN"
                                            : "THÊM BẤT ĐỘNG SẢN"
                                    }
                                </span>

                                <h2>
                                    {
                                        editingProperty
                                            ? editingProperty.title
                                            : "Tạo bất động sản mới"
                                    }
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeForm}
                                disabled={submitting}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form
                            className="agent-property-form"
                            onSubmit={handleSubmit}
                        >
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
                                            type="text"
                                            name="code"
                                            value={form.code}
                                            onChange={handleChange}
                                            placeholder="Ví dụ: BDS001"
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
                                        >
                                            <option value="">
                                                Chọn loại BĐS
                                            </option>

                                            {propertyTypes.map(
                                                (type) => (
                                                    <option
                                                        key={type.id}
                                                        value={
                                                            String(type.id)
                                                        }
                                                    >
                                                        {type.name}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </Field>

                                    <Field
                                        label="Tiêu đề"
                                        required
                                        full
                                    >
                                        <input
                                            type="text"
                                            name="title"
                                            value={form.title}
                                            onChange={handleChange}
                                            placeholder="Ví dụ: Căn hộ 2PN Vinhomes Grand Park"
                                        />
                                    </Field>

                                    <Field
                                        label="Slug"
                                        required
                                        full
                                    >
                                        <div className="agent-property-slug">
                                            <input
                                                type="text"
                                                name="slug"
                                                value={form.slug}
                                                onChange={handleChange}
                                                placeholder="can-ho-2pn-vinhomes-grand-park"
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

                            <FormSection
                                title="Hình ảnh bất động sản"
                                description="Quản lý ảnh đại diện và toàn bộ thư viện ảnh của bất động sản."
                            >
                                <div className="agent-property-image-guide">
                                    <div className="agent-property-image-guide-icon">
                                        <ImageIcon size={28} />
                                    </div>

                                    <div className="agent-property-image-guide-content">
                                        <strong>
                                            Ảnh đại diện & thư viện ảnh
                                        </strong>

                                        <p>
                                            Agent có thể tải nhiều ảnh,
                                            thay ảnh đại diện, chỉnh mô tả,
                                            điều chỉnh thứ tự và xóa ảnh.
                                            Ảnh đại diện sẽ xuất hiện trong
                                            danh sách quản lý và phía khách hàng.
                                        </p>
                                    </div>

                                    {editingProperty?.id
                                        ? (
                                            <button
                                                type="button"
                                                className="agent-property-manage-images-button"
                                                onClick={
                                                    () =>
                                                        openImages(
                                                            editingProperty
                                                        )
                                                }
                                            >
                                                <ImageIcon size={18} />
                                                Quản lý ảnh
                                            </button>
                                        )
                                        : (
                                            <div className="agent-property-image-note">
                                                Sau khi bấm{" "}

                                                <strong>
                                                    Tạo BĐS và thêm ảnh
                                                </strong>

                                                , hệ thống sẽ chuyển
                                                sang trang quản lý ảnh.
                                            </div>
                                        )
                                    }
                                </div>
                            </FormSection>

                            <FormSection
                                title="Dự án"
                                description="Chọn dự án mà bất động sản này thuộc về. Áp dụng cho cả BĐS bán và cho thuê; BĐS riêng lẻ có thể không thuộc dự án."
                            >
                                <div className="agent-property-project-select-box">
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

                                            {projects.map(
                                                (project) => (
                                                    <option
                                                        key={project.id}
                                                        value={
                                                            String(
                                                                project.id
                                                            )
                                                        }
                                                    >
                                                        {
                                                            project.name
                                                        }

                                                        {
                                                            project.status === "INACTIVE"
                                                                ? " — Đang ẩn"
                                                                : ""
                                                        }
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </Field>

                                    <div className="agent-property-project-help">
                                        <Building2 size={20} />

                                        <div>
                                            <strong>
                                                Quan hệ BĐS → Dự án
                                            </strong>

                                            <span>
                                                Nếu chọn một dự án,
                                                BĐS này sẽ xuất hiện trong
                                                danh sách bất động sản thuộc
                                                dự án đó ở phía khách hàng,
                                                dù là bán hay cho thuê.
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </FormSection>

                            <FormSection
                                title="Giao dịch & Giá"
                                description="Thiết lập hình thức giao dịch, giá và trạng thái bất động sản."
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

                                    <Field label="Trạng thái">
                                        <select
                                            name="status"
                                            value={form.status}
                                            onChange={handleChange}
                                        >
                                            {STATUS_OPTIONS.map(
                                                (item) => (
                                                    <option
                                                        key={item.value}
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </Field>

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
                                        />
                                    </Field>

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

                                    <label className="agent-property-checkbox full">
                                        <input
                                            type="checkbox"
                                            name="priceNegotiable"
                                            checked={form.priceNegotiable}
                                            onChange={handleChange}
                                        />

                                        <span className="agent-property-checkbox-box">
                                            {form.priceNegotiable && (
                                                <Check size={15} />
                                            )}
                                        </span>

                                        <div>
                                            <strong>
                                                Giá có thể thương lượng
                                            </strong>

                                            <small>
                                                Hiển thị cho khách hàng biết
                                                mức giá có thể trao đổi thêm.
                                            </small>
                                        </div>
                                    </label>
                                </div>
                            </FormSection>

                            {form.transactionType === "SALE" && (
                                <FormSection
                                    title="Hình thức mua bán"
                                    description="Thông tin pháp lý sang nhượng, phí sang nhượng và tình trạng sử dụng của căn."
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

                                                <option value="BOOK_TRANSFER">
                                                    Sang sổ
                                                </option>

                                                <option value="SALE_CONTRACT_TRANSFER">
                                                    Sang HĐMB
                                                </option>
                                            </select>
                                        </Field>

                                        <Field label="Tình trạng căn">
                                            <select
                                                name="occupancyStatus"
                                                value={form.occupancyStatus}
                                                onChange={handleChange}
                                            >
                                                <option value="">
                                                    Chọn tình trạng
                                                </option>

                                                <option value="VACANT">
                                                    Đang để trống
                                                </option>

                                                <option value="LONG_TERM_CONTRACT">
                                                    HĐ dài hạn
                                                </option>

                                                <option value="BUSINESS">
                                                    Kinh doanh
                                                </option>

                                                <option value="OCCUPIED">
                                                    Đang ở
                                                </option>
                                            </select>
                                        </Field>

                                        <Field
                                            label="Phí sang nhượng"
                                            full
                                        >
                                            <textarea
                                                name="transferFeeDescription"
                                                value={
                                                    form.transferFeeDescription
                                                }
                                                onChange={handleChange}
                                                rows={6}
                                                placeholder={
                                                    "Ví dụ:\nBên mua: Lệ phí trước bạ.\nBên bán: Thuế thu nhập cá nhân.\nPhí công chứng: Hai bên thỏa thuận."
                                                }
                                            />
                                        </Field>
                                    </div>
                                </FormSection>
                            )}

                            {form.transactionType === "RENT" && (
                                <FormSection
                                    title="Điều kiện thuê & Chi phí"
                                    description="Thiết lập tiền cọc, chu kỳ thanh toán và các khoản chi phí phát sinh để hiển thị cho khách thuê."
                                >
                                    <div className="agent-property-form-grid">
                                        <Field label="Tiền cọc (tháng)">
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                name="depositMonths"
                                                value={
                                                    form.depositMonths
                                                }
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
                                                value={
                                                    form.paymentCycleMonths
                                                }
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
                                                value={
                                                    form.monthlyCostsText
                                                }
                                                onChange={handleChange}
                                                rows={7}
                                                placeholder={
                                                    "Agent nhập nội dung tự do.\nVí dụ:\nPhí quản lý: 15.000đ/m²/tháng\nĐiện: 4.000đ/kWh\nNước: theo giá nhà nước\nWi-Fi: 200.000đ/tháng\nGiữ xe: 150.000đ/tháng"
                                                }
                                            />
                                        </Field>
                                    </div>
                                </FormSection>
                            )}

                            <FormSection
                                title="Địa chỉ & Vị trí"
                                description="Địa chỉ và tọa độ riêng của bất động sản."
                            >
                                <div className="agent-property-form-grid">
                                    <Field
                                        label="Địa chỉ"
                                        full
                                    >
                                        <input
                                            type="text"
                                            name="address"
                                            value={form.address}
                                            onChange={handleChange}
                                            placeholder="Địa chỉ bất động sản"
                                        />
                                    </Field>

                                    <Field label="Latitude">
                                        <input
                                            type="number"
                                            step="any"
                                            name="latitude"
                                            value={form.latitude}
                                            onChange={handleChange}
                                            placeholder="10.842000"
                                        />
                                    </Field>

                                    <Field label="Longitude">
                                        <input
                                            type="number"
                                            step="any"
                                            name="longitude"
                                            value={form.longitude}
                                            onChange={handleChange}
                                            placeholder="106.837000"
                                        />
                                    </Field>
                                </div>
                            </FormSection>

                            <FormSection
                                title="Thông số BĐS"
                                description="Diện tích, phòng ngủ, phòng tắm, tầng và hướng."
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
                                            name="bathrooms"
                                            value={form.bathrooms}
                                            onChange={handleChange}
                                            placeholder="2"
                                        />
                                    </Field>

                                    <Field label="Tầng">
                                        <input
                                            type="number"
                                            name="floor"
                                            value={form.floor}
                                            onChange={handleChange}
                                            placeholder="15"
                                        />
                                    </Field>

                                    <Field label="Hướng nhà">
                                        <select
                                            name="direction"
                                            value={form.direction}
                                            onChange={handleChange}
                                        >
                                            {DIRECTION_OPTIONS.map(
                                                (item) => (
                                                    <option
                                                        key={
                                                            item.value
                                                            ||
                                                            "NONE"
                                                        }
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </Field>

                                    <Field label="Hướng ban công">
                                        <select
                                            name="balconyDirection"
                                            value={form.balconyDirection}
                                            onChange={handleChange}
                                        >
                                            {DIRECTION_OPTIONS.map(
                                                (item) => (
                                                    <option
                                                        key={
                                                            item.value
                                                            ||
                                                            "NONE"
                                                        }
                                                        value={item.value}
                                                    >
                                                        {item.label}
                                                    </option>
                                                )
                                            )}
                                        </select>
                                    </Field>
                                </div>
                            </FormSection>

                            <FormSection
                                title="Thông tin bổ sung"
                                description="View, nội thất, pháp lý và trạng thái nổi bật."
                            >
                                <div className="agent-property-form-grid">
                                    <Field
                                        label="View"
                                        full
                                    >
                                        <input
                                            type="text"
                                            name="propertyView"
                                            value={form.propertyView}
                                            onChange={handleChange}
                                            placeholder="Ví dụ: View công viên, view sông..."
                                        />
                                    </Field>

                                    <Field label="Nội thất">
                                        <select
                                            name="furnitureStatus"
                                            value={
                                                form.furnitureStatus
                                            }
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
                                                Đánh dấu để ưu tiên hiển thị
                                                ở các vị trí nổi bật trên website.
                                            </small>
                                        </div>
                                    </label>
                                </div>
                            </FormSection>

                            <FormSection
                                title="Nội thất & Tiện ích hiển thị"
                                description="Các nội dung bên dưới do Agent nhập tự do và sẽ hiển thị trực tiếp cho khách hàng."
                            >
                                <div className="agent-property-form-grid">
                                    <Field
                                        label="Danh mục nội thất"
                                        full
                                    >
                                        <textarea
                                            name="interiorDescription"
                                            value={
                                                form.interiorDescription
                                            }
                                            onChange={handleChange}
                                            rows={6}
                                            placeholder={
                                                "Nhập danh mục / mô tả nội thất.\nVí dụ:\nSofa, bàn ăn, giường, tủ quần áo, máy lạnh, tủ lạnh..."
                                            }
                                        />
                                    </Field>

                                    <Field
                                        label="Tiện ích trong tòa nhà"
                                        full
                                    >
                                        <textarea
                                            name="buildingAmenitiesText"
                                            value={
                                                form.buildingAmenitiesText
                                            }
                                            onChange={handleChange}
                                            rows={6}
                                            placeholder={
                                                "Nhập nội dung tự do.\nVí dụ:\nHồ bơi, phòng gym, bảo vệ 24/7, thang máy, sảnh lễ tân..."
                                            }
                                        />
                                    </Field>

                                    <Field
                                        label="Tiện ích ngoại khu"
                                        full
                                    >
                                        <textarea
                                            name="externalAmenitiesText"
                                            value={
                                                form.externalAmenitiesText
                                            }
                                            onChange={handleChange}
                                            rows={6}
                                            placeholder={
                                                "Nhập nội dung tự do.\nVí dụ:\nGần siêu thị, trường học, công viên, bệnh viện, bãi biển..."
                                            }
                                        />
                                    </Field>
                                </div>
                            </FormSection>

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

                            <FormSection
                                title="Tiện ích có sẵn"
                                description="Chọn từ danh sách tiện ích hệ thống. Phần mô tả tiện ích tự do ở phía trên vẫn được giữ riêng."
                            >
                                {amenities.length === 0
                                    ? (
                                        <div className="agent-property-no-amenity">
                                            Chưa có tiện ích để lựa chọn.
                                        </div>
                                    )
                                    : (
                                        <div className="agent-property-amenities">
                                            {amenities.map(
                                                (amenity) => {
                                                    const selected =
                                                        form.amenityIds.includes(
                                                            Number(
                                                                amenity.id
                                                            )
                                                        );

                                                    return (
                                                        <button
                                                            key={amenity.id}
                                                            type="button"
                                                            className={
                                                                selected
                                                                    ? "selected"
                                                                    : ""
                                                            }
                                                            onClick={
                                                                () =>
                                                                    toggleAmenity(
                                                                        amenity.id
                                                                    )
                                                            }
                                                        >
                                                            <span>
                                                                {selected && (
                                                                    <Check
                                                                        size={14}
                                                                    />
                                                                )}
                                                            </span>

                                                            {
                                                                amenity.name
                                                            }
                                                        </button>
                                                    );
                                                }
                                            )}
                                        </div>
                                    )
                                }
                            </FormSection>

                            {formError && (
                                <div className="agent-property-form-error">
                                    {formError}
                                </div>
                            )}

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
                                    {submitting
                                        ? (
                                            <>
                                                <LoaderCircle
                                                    size={18}
                                                    className="agent-property-spin"
                                                />

                                                Đang lưu...
                                            </>
                                        )
                                        : (
                                            <>
                                                <Check size={18} />

                                                {
                                                    editingProperty
                                                        ? "Lưu thay đổi"
                                                        : "Tạo BĐS và thêm ảnh"
                                                }
                                            </>
                                        )
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

function PropertyCoverImage({
    propertyId,
    title,
}) {
    const [
        image,
        setImage,
    ] = useState(null);

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        broken,
        setBroken,
    ] = useState(false);

    useEffect(
        () => {
            let cancelled =
                false;

            const load = async () => {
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

                    const list =
                        Array.isArray(response.data)
                            ? response.data
                            : [];

                    const primary =
                        list.find(
                            (item) =>
                                item.primary === true
                        )
                        ||
                        list[0]
                        ||
                        null;

                    setImage(primary);
                }
                catch (imageError) {
                    if (!cancelled) {
                        console.error(
                            `Không tải được ảnh BĐS #${propertyId}:`,
                            imageError
                        );

                        setImage(null);
                    }
                }
                finally {
                    if (!cancelled) {
                        setLoading(false);
                    }
                }
            };

            if (propertyId) {
                load();
            }
            else {
                setImage(null);
                setLoading(false);
            }

            return () => {
                cancelled =
                    true;
            };
        },
        [
            propertyId,
        ]
    );

    const imageUrl =
        resolveImageUrl(
            image?.imageUrl
        );

    if (
        imageUrl
        &&
        !broken
    ) {
        return (
            <div className="agent-property-cover">
                <img
                    src={imageUrl}
                    alt={
                        image?.altText
                        ||
                        title
                        ||
                        "Ảnh bất động sản"
                    }
                    loading="lazy"
                    onError={
                        () =>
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
        <div
            className={
                `agent-property-cover agent-property-cover-empty ${
                    loading
                        ? "loading"
                        : ""
                }`
            }
        >
            {loading
                ? (
                    <LoaderCircle
                        size={23}
                        className="agent-property-spin"
                    />
                )
                : (
                    <ImageIcon
                        size={28}
                    />
                )
            }

            <span>
                {
                    loading
                        ? "Đang tải"
                        : "Chưa có ảnh"
                }
            </span>
        </div>
    );
}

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
            {
                sale
                    ? "Bán"
                    : "Cho thuê"
            }
        </span>
    );
}

function PropertyStatusBadge({
    status,
}) {
    const config = {
        AVAILABLE: {
            label:
                "Đang giao dịch",
            className:
                "available",
        },

        RESERVED: {
            label:
                "Đã đặt chỗ",
            className:
                "reserved",
        },

        SOLD: {
            label:
                "Đã bán",
            className:
                "sold",
        },

        RENTED: {
            label:
                "Đã cho thuê",
            className:
                "rented",
        },

        HIDDEN: {
            label:
                "Đang ẩn",
            className:
                "hidden",
        },
    };

    const current =
        config[status]
        ||
        config.AVAILABLE;

    return (
        <span
            className={
                `agent-property-status ${current.className}`
            }
        >
            <span />

            {current.label}
        </span>
    );
}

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

function EmptyState({
    onCreate,
}) {
    return (
        <div className="agent-property-state">
            <div className="agent-property-empty-icon">
                <House size={31} />
            </div>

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

function buildPayload(
    form
) {
    const isSale =
        form.transactionType === "SALE";

    const isRent =
        form.transactionType === "RENT";

    return {
        code:
            form.code.trim(),

        title:
            form.title.trim(),

        slug:
            form.slug.trim(),

        projectId:
            form.projectId
                ? Number(form.projectId)
                : null,

        propertyTypeId:
            Number(form.propertyTypeId),

        transactionType:
            form.transactionType,

        address:
            emptyToNull(form.address),

        latitude:
            toNullableNumber(form.latitude),

        longitude:
            toNullableNumber(form.longitude),

        price:
            Number(form.price),

        currency:
            form.currency
            ||
            "VND",

        priceNegotiable:
            Boolean(form.priceNegotiable),

        area:
            toNullableNumber(form.area),

        bedrooms:
            toNullableInteger(form.bedrooms),

        bathrooms:
            toNullableInteger(form.bathrooms),

        floor:
            toNullableInteger(form.floor),

        direction:
            emptyToNull(form.direction),

        balconyDirection:
            emptyToNull(form.balconyDirection),

        propertyView:
            emptyToNull(form.propertyView),

        furnitureStatus:
            form.furnitureStatus
            ||
            "NONE",

        interiorDescription:
            emptyToNull(
                form.interiorDescription
            ),

        buildingAmenitiesText:
            emptyToNull(
                form.buildingAmenitiesText
            ),

        externalAmenitiesText:
            emptyToNull(
                form.externalAmenitiesText
            ),

        depositMonths:
            isRent
                ? toNullableInteger(
                    form.depositMonths
                )
                : null,

        paymentCycleMonths:
            isRent
                ? toNullableInteger(
                    form.paymentCycleMonths
                )
                : null,

        monthlyCostsText:
            isRent
                ? emptyToNull(
                    form.monthlyCostsText
                )
                : null,

        saleTransferType:
            isSale
                ? emptyToNull(
                    form.saleTransferType
                )
                : null,

        transferFeeDescription:
            isSale
                ? emptyToNull(
                    form.transferFeeDescription
                )
                : null,

        occupancyStatus:
            isSale
                ? emptyToNull(
                    form.occupancyStatus
                )
                : null,

        legalStatus:
            form.legalStatus
            ||
            "OTHER",

        status:
            form.status
            ||
            "AVAILABLE",

        description:
            emptyToNull(
                form.description
            ),

        featured:
            Boolean(
                form.featured
            ),

        amenityIds:
            Array.isArray(
                form.amenityIds
            )
                ? form.amenityIds
                : [],
    };
}

function formatPrice(
    price,
    currency = "VND"
) {
    if (
        price === null
        ||
        price === undefined
    ) {
        return "-";
    }

    const number =
        Number(price);

    if (!Number.isFinite(number)) {
        return (
            `${price} ${currency}`
        );
    }

    if (
        currency === "VND"
    ) {
        if (
            number >= 1000000000
        ) {
            const billions =
                number / 1000000000;

            return (
                `${formatCompactNumber(billions)} tỷ`
            );
        }

        if (
            number >= 1000000
        ) {
            const millions =
                number / 1000000;

            return (
                `${formatCompactNumber(millions)} triệu`
            );
        }
    }

    return (
        `${new Intl.NumberFormat("vi-VN").format(number)} ${currency}`
    );
}

function formatCompactNumber(
    number
) {
    return new Intl.NumberFormat(
        "vi-VN",
        {
            maximumFractionDigits: 2,
        }
    ).format(number);
}

function emptyToNull(
    value
) {
    if (
        value === null
        ||
        value === undefined
    ) {
        return null;
    }

    const normalized =
        String(value)
            .trim();

    return normalized
        ? normalized
        : null;
}

function toNullableNumber(
    value
) {
    if (
        value === ""
        ||
        value === null
        ||
        value === undefined
    ) {
        return null;
    }

    const number =
        Number(value);

    return Number.isFinite(number)
        ? number
        : null;
}

function toNullableInteger(
    value
) {
    if (
        value === ""
        ||
        value === null
        ||
        value === undefined
    ) {
        return null;
    }

    const number =
        Number.parseInt(
            value,
            10
        );

    return Number.isFinite(number)
        ? number
        : null;
}

function slugify(
    value
) {
    return String(
        value
        ||
        ""
    )
        .normalize("NFD")
        .replace(
            /[\u0300-\u036f]/g,
            ""
        )
        .replace(
            /đ/g,
            "d"
        )
        .replace(
            /Đ/g,
            "D"
        )
        .toLowerCase()
        .trim()
        .replace(
            /[^a-z0-9]+/g,
            "-"
        )
        .replace(
            /^-+|-+$/g,
            ""
        );
}

function resolveImageUrl(
    imageUrl
) {
    if (!imageUrl) {
        return "";
    }

    if (
        imageUrl.startsWith("http://")
        ||
        imageUrl.startsWith("https://")
        ||
        imageUrl.startsWith("data:")
        ||
        imageUrl.startsWith("blob:")
    ) {
        return imageUrl;
    }

    const normalized =
        imageUrl.startsWith("/")
            ? imageUrl
            : `/${imageUrl}`;

    const apiBase =
        import.meta.env
            .VITE_API_BASE_URL
        ||
        "";

    if (apiBase) {
        try {
            const url =
                new URL(
                    apiBase,
                    window.location.origin
                );

            return (
                `${url.origin}${normalized}`
            );
        }
        catch {
        }
    }

    return normalized;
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

    if (data?.message) {
        return data.message;
    }

    if (data?.error) {
        return data.error;
    }

    if (
        data?.errors
        &&
        typeof data.errors === "object"
    ) {
        const firstError =
            Object.values(
                data.errors
            )[0];

        if (firstError) {
            return String(firstError);
        }
    }

    return (
        error?.message
        ||
        "Đã xảy ra lỗi. Vui lòng thử lại."
    );
}

const PROPERTY_STYLES = `

.agent-property-page {

  --ap-red:
    #d71920;

  --ap-red-dark:
    #b10e15;

  --ap-red-deep:
    #8f0c12;

  --ap-red-soft:
    #fff1f2;

  --ap-red-softer:
    #fff8f8;

  --ap-red-border:
    #f0cfd2;


  --ap-dark:
    #242424;

  --ap-text:
    #4f4f4f;

  --ap-muted:
    #858585;

  --ap-light:
    #a3a3a3;


  --ap-border:
    #e8e8e8;

  --ap-border-soft:
    #f0f0f0;

  --ap-surface:
    #ffffff;

  --ap-surface-soft:
    #fafafa;


  width:
    100%;


  display:
    flex;


  flex-direction:
    column;


  gap:
    22px;


  color:
    var(--ap-text);


  font-size:
    14px;
}


.agent-property-header {

  position:
    relative;


  isolation:
    isolate;


  overflow:
    hidden;


  display:
    flex;


  align-items:
    flex-start;


  justify-content:
    space-between;


  gap:
    28px;


  padding:
    30px 32px;


  border:
    1px solid
    #ead9da;


  border-radius:
    18px;


  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 67%,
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


.agent-property-header::before {

  content:
    "";


  position:
    absolute;


  z-index:
    -1;


  top:
    -130px;


  right:
    -85px;


  width:
    300px;


  height:
    300px;


  border:
    45px solid
    rgba(
      215,
      25,
      32,
      .032
    );


  border-radius:
    50%;
}


.agent-property-header::after {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    24px;


  bottom:
    24px;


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
      var(--ap-red),
      var(--ap-red-dark)
    );
}


.agent-property-eyebrow {

  display:
    inline-flex;


  align-items:
    center;


  min-height:
    27px;


  padding:
    0 10px;


  border:
    1px solid
    var(--ap-red-border);


  border-radius:
    999px;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);


  font-size:
    9px;


  font-weight:
    900;


  letter-spacing:
    .14em;
}


.agent-property-header h1 {

  margin:
    11px
    0
    9px;


  color:
    var(--ap-dark);


  font-size:
    31px;


  font-weight:
    900;


  line-height:
    1.18;


  letter-spacing:
    -.032em;
}


.agent-property-header p {

  max-width:
    720px;


  margin:
    0;


  color:
    #777777;


  font-size:
    12px;


  line-height:
    1.75;
}


.agent-property-primary-button {

  min-height:
    49px;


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
    0 20px;


  border:
    1px solid
    var(--ap-red);


  border-radius:
    11px;


  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ap-red)
    );


  color:
    #ffffff;


  font-size:
    12px;


  font-weight:
    850;


  cursor:
    pointer;


  box-shadow:
    0 9px 22px
    rgba(
      215,
      25,
      32,
      .18
    );


  transition:
    transform .2s ease,
    background .2s ease,
    box-shadow .2s ease;
}


.agent-property-primary-button:hover {

  transform:
    translateY(-2px);


  background:
    var(--ap-red-dark);


  box-shadow:
    0 13px 26px
    rgba(
      215,
      25,
      32,
      .24
    );
}


.agent-property-stats {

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
}


.agent-property-stat {

  position:
    relative;


  overflow:
    hidden;


  min-width:
    0;


  padding:
    18px
    19px
    17px;


  border:
    1px solid
    var(--ap-border);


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
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.agent-property-stat::before {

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
    var(--ap-red);
}


.agent-property-stat::after {

  content:
    "";


  position:
    absolute;


  width:
    86px;


  height:
    86px;


  right:
    -42px;


  top:
    -42px;


  border-radius:
    50%;


  background:
    rgba(
      215,
      25,
      32,
      .038
    );
}


.agent-property-stat:hover {

  transform:
    translateY(-2px);


  border-color:
    #e9c6c9;


  box-shadow:
    0 10px 25px
    rgba(
      75,
      25,
      28,
      .07
    );
}


.agent-property-stat span {

  position:
    relative;


  z-index:
    1;


  display:
    block;


  color:
    #888888;


  font-size:
    9px;


  font-weight:
    800;


  letter-spacing:
    .035em;
}


.agent-property-stat strong {

  position:
    relative;


  z-index:
    1;


  display:
    block;


  margin-top:
    8px;


  color:
    var(--ap-dark);


  font-size:
    27px;


  font-weight:
    900;


  line-height:
    1;


  letter-spacing:
    -.035em;
}


.agent-property-toolbar {

  display:
    flex;


  align-items:
    center;


  gap:
    10px;


  padding:
    12px;


  border:
    1px solid
    var(--ap-border);


  border-radius:
    14px;


  background:
    #ffffff;


  box-shadow:
    0 4px 16px
    rgba(
      30,
      30,
      30,
      .025
    );
}


.agent-property-search {

  min-height:
    44px;


  flex:
    1;


  display:
    flex;


  align-items:
    center;


  gap:
    9px;


  padding:
    0 13px;


  border:
    1px solid
    #e2e2e2;


  border-radius:
    10px;


  background:
    #fafafa;


  color:
    #9b9b9b;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-property-search svg {

  flex-shrink:
    0;


  color:
    var(--ap-red);
}


.agent-property-search:focus-within {

  border-color:
    #e5aeb2;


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


.agent-property-search input {

  width:
    100%;


  border:
    0;


  outline:
    0;


  background:
    transparent;


  color:
    #3f3f3f;


  font-family:
    inherit;


  font-size:
    12px;
}


.agent-property-search input::placeholder {

  color:
    #aaaaaa;
}


.agent-property-toolbar select,
.agent-property-refresh {

  min-height:
    44px;


  border:
    1px solid
    #e2e2e2;


  border-radius:
    10px;


  background:
    #fafafa;


  color:
    #555555;


  font-family:
    inherit;


  font-size:
    10.5px;


  font-weight:
    750;


  transition:
    border-color .18s ease,
    color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-property-toolbar select {

  max-width:
    190px;


  padding:
    0 31px 0 12px;


  outline:
    none;


  cursor:
    pointer;
}


.agent-property-toolbar select:focus {

  border-color:
    #e5aeb2;


  background:
    #ffffff;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .05
    );
}


.agent-property-refresh {

  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  padding:
    0 13px;


  background:
    #ffffff;


  cursor:
    pointer;
}


.agent-property-refresh svg {

  color:
    var(--ap-red);
}


.agent-property-refresh:hover {

  border-color:
    #e6b5b8;


  background:
    var(--ap-red-softer);


  color:
    var(--ap-red);
}


.agent-property-error,
.agent-property-form-error {

  padding:
    13px 15px;


  border:
    1px solid
    #f3c1c5;


  border-radius:
    10px;


  background:
    #fff5f5;


  color:
    #b42318;


  font-size:
    11px;


  font-weight:
    650;


  line-height:
    1.6;
}


.agent-property-list-card {

  overflow:
    hidden;


  border:
    1px solid
    var(--ap-border);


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


.agent-property-list-heading {

  position:
    relative;


  padding:
    19px 22px;


  border-bottom:
    1px solid
    var(--ap-border-soft);


  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fffafa
    );
}


.agent-property-list-heading::before {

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
    var(--ap-red);
}


.agent-property-list-heading h2 {

  margin:
    0;


  color:
    var(--ap-dark);


  font-size:
    17px;


  font-weight:
    900;


  letter-spacing:
    -.018em;
}


.agent-property-list-heading span {

  display:
    block;


  margin-top:
    5px;


  color:
    #909090;


  font-size:
    10px;
}


.agent-property-table-wrap {

  overflow-x:
    auto;


  scrollbar-color:
    #d8d8d8
    #f6f6f6;


  scrollbar-width:
    thin;
}


.agent-property-table-wrap::-webkit-scrollbar {

  height:
    9px;
}


.agent-property-table-wrap::-webkit-scrollbar-track {

  background:
    #f7f7f7;
}


.agent-property-table-wrap::-webkit-scrollbar-thumb {

  border:
    2px solid
    #f7f7f7;


  border-radius:
    999px;


  background:
    #d7d7d7;
}


.agent-property-table {

  width:
    100%;


  min-width:
    1460px;


  border-collapse:
    collapse;
}


.agent-property-table th {

  padding:
    13px 15px;


  border-bottom:
    1px solid
    #ecdfe0;


  background:
    #fff7f7;


  color:
    #7b6668;


  font-size:
    9px;


  font-weight:
    900;


  letter-spacing:
    .055em;


  text-align:
    left;


  text-transform:
    uppercase;


  white-space:
    nowrap;
}


.agent-property-table td {

  padding:
    15px;


  border-bottom:
    1px solid
    #f0f0f0;


  color:
    #555555;


  vertical-align:
    middle;


  transition:
    background .16s ease;
}


.agent-property-table tbody tr:last-child td {

  border-bottom:
    0;
}


.agent-property-table tbody tr:hover td {

  background:
    #fffafa;
}


.agent-property-cover {

  position:
    relative;


  width:
    130px;


  height:
    88px;


  overflow:
    hidden;


  border:
    1px solid
    #e5d7d8;


  border-radius:
    11px;


  background:
    #f7f2f2;


  box-shadow:
    0 4px 12px
    rgba(
      35,
      25,
      25,
      .05
    );
}


.agent-property-cover img {

  width:
    100%;


  height:
    100%;


  display:
    block;


  object-fit:
    cover;


  transition:
    transform .3s ease;
}


.agent-property-table tbody tr:hover
.agent-property-cover img {

  transform:
    scale(1.035);
}


.agent-property-cover > span {

  position:
    absolute;


  left:
    7px;


  bottom:
    7px;


  padding:
    4px 7px;


  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .24
    );


  border-radius:
    999px;


  background:
    rgba(
      44,
      27,
      28,
      .78
    );


  color:
    #ffffff;


  font-size:
    8px;


  font-weight:
    800;


  backdrop-filter:
    blur(6px);
}


.agent-property-cover-empty {

  display:
    flex;


  flex-direction:
    column;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  border-style:
    dashed;


  background:
    #fffafa;


  color:
    #a98285;
}


.agent-property-cover-empty > span {

  position:
    static;


  padding:
    0;


  border:
    0;


  background:
    transparent;


  color:
    #a98285;


  font-size:
    9px;


  backdrop-filter:
    none;
}


.agent-property-cover-empty.loading {

  background:
    #fffafa;
}


.agent-property-name-cell {

  min-width:
    300px;


  display:
    flex;


  align-items:
    center;


  gap:
    11px;
}


.agent-property-icon {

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


  border:
    1px solid
    #f0cfd2;


  border-radius:
    10px;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);
}


.agent-property-name-cell strong {

  display:
    block;


  color:
    #303030;


  font-size:
    12.5px;


  font-weight:
    850;


  line-height:
    1.45;
}


.agent-property-name-cell span {

  display:
    block;


  margin-top:
    4px;


  color:
    #929292;


  font-size:
    9.5px;
}


.agent-property-name-cell small {

  max-width:
    310px;


  display:
    flex;


  align-items:
    flex-start;


  gap:
    5px;


  margin-top:
    6px;


  color:
    #7e7e7e;


  font-size:
    9.5px;


  line-height:
    1.5;
}


.agent-property-name-cell small svg {

  flex-shrink:
    0;


  margin-top:
    1px;


  color:
    var(--ap-red);
}


.agent-property-name-cell em {

  display:
    inline-block;


  margin-top:
    6px;


  padding:
    4px 7px;


  border:
    1px solid
    #eeeeee;


  border-radius:
    999px;


  background:
    #fafafa;


  color:
    #696969;


  font-size:
    8.5px;


  font-style:
    normal;


  font-weight:
    750;
}


.agent-property-project {

  max-width:
    220px;


  display:
    flex;


  align-items:
    flex-start;


  gap:
    7px;


  color:
    var(--ap-red);


  font-size:
    10.5px;


  font-weight:
    800;


  line-height:
    1.5;
}


.agent-property-project svg {

  flex-shrink:
    0;


  margin-top:
    1px;
}


.agent-property-no-project {

  color:
    #9a9a9a;


  font-size:
    9.5px;
}


.agent-property-transaction {

  min-height:
    29px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  padding:
    0 10px;


  border:
    1px solid
    transparent;


  border-radius:
    999px;


  font-size:
    9.5px;


  font-weight:
    850;


  white-space:
    nowrap;
}


.agent-property-transaction.sale {

  border-color:
    #efc4c7;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);
}


.agent-property-transaction.rent {

  border-color:
    #e3d8d9;


  background:
    #ffffff;


  color:
    #765f61;
}


.agent-property-price {

  display:
    block;


  color:
    var(--ap-red);


  font-size:
    12px;


  font-weight:
    900;


  white-space:
    nowrap;
}


.agent-property-negotiable {

  display:
    block;


  margin-top:
    4px;


  color:
    #8a7778;


  font-size:
    8.5px;
}


.agent-property-area {

  display:
    block;


  color:
    #494949;


  font-size:
    10.5px;


  font-weight:
    800;
}


.agent-property-room {

  display:
    block;


  margin-top:
    4px;


  color:
    #929292;


  font-size:
    8.5px;
}


.agent-property-status {

  display:
    inline-flex;


  align-items:
    center;


  gap:
    6px;


  min-height:
    28px;


  padding:
    0 9px;


  border:
    1px solid
    #ececec;


  border-radius:
    999px;


  background:
    #ffffff;


  font-size:
    9px;


  font-weight:
    800;


  white-space:
    nowrap;
}


.agent-property-status > span {

  width:
    7px;


  height:
    7px;


  flex-shrink:
    0;


  border-radius:
    50%;
}


.agent-property-status.available {

  border-color:
    #efc4c7;


  background:
    #fff7f7;


  color:
    var(--ap-red);
}


.agent-property-status.available > span {

  background:
    var(--ap-red);


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.agent-property-status.reserved {

  color:
    #a26713;
}


.agent-property-status.reserved > span {

  background:
    #d88a1c;
}


.agent-property-status.sold {

  color:
    #666666;
}


.agent-property-status.sold > span {

  background:
    #858585;
}


.agent-property-status.rented {

  color:
    #71565a;
}


.agent-property-status.rented > span {

  background:
    #9d7479;
}


.agent-property-status.hidden {

  color:
    #9b585e;
}


.agent-property-status.hidden > span {

  background:
    #bf6d74;
}


.agent-property-actions {

  min-width:
    335px;


  display:
    flex;


  align-items:
    center;


  flex-wrap:
    wrap;


  gap:
    6px;
}


.agent-property-actions button {

  min-height:
    34px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    5px;


  padding:
    0 9px;


  border:
    1px solid
    #e3e3e3;


  border-radius:
    8px;


  background:
    #ffffff;


  color:
    #606060;


  font-family:
    inherit;


  font-size:
    9px;


  font-weight:
    800;


  cursor:
    pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    transform .18s ease;
}


.agent-property-actions button:hover {

  transform:
    translateY(-1px);


  border-color:
    #e5adb1;


  background:
    var(--ap-red-softer);


  color:
    var(--ap-red);
}


.agent-property-actions button.edit {

  border-color:
    #edc9cc;


  background:
    #fffafa;


  color:
    var(--ap-red);
}


.agent-property-actions button.images {

  border-color:
    #efcfd2;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);
}


.agent-property-actions button.view {

  border-color:
    #dddddd;


  background:
    #ffffff;


  color:
    #555555;
}


.agent-property-actions button.view:hover {

  border-color:
    #e5adb1;


  background:
    #fffafa;


  color:
    var(--ap-red);
}


.agent-property-actions button.danger {

  border-color:
    #eeeeee;


  background:
    #ffffff;


  color:
    #a9434c;
}


.agent-property-actions button.danger:hover {

  border-color:
    #efb8bd;


  background:
    #fff1f2;


  color:
    #c81720;
}


.agent-property-state {

  min-height:
    290px;


  display:
    flex;


  flex-direction:
    column;


  align-items:
    center;


  justify-content:
    center;


  padding:
    32px;


  color:
    #8c8c8c;


  text-align:
    center;
}


.agent-property-state > strong {

  margin-top:
    11px;


  color:
    #3e3e3e;


  font-size:
    13px;


  font-weight:
    850;
}


.agent-property-state > p {

  margin:
    7px 0 0;


  font-size:
    10px;
}


.agent-property-state > button {

  min-height:
    40px;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    6px;


  margin-top:
    16px;


  padding:
    0 13px;


  border:
    1px solid
    var(--ap-red);


  border-radius:
    9px;


  background:
    var(--ap-red);


  color:
    #ffffff;


  font-size:
    10px;


  font-weight:
    850;


  cursor:
    pointer;


  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .14
    );
}


.agent-property-empty-icon {

  width:
    58px;


  height:
    58px;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    #efcfd2;


  border-radius:
    15px;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);
}


.agent-property-modal-backdrop {

  --ap-red: #d71920;
  --ap-red-dark: #b10e15;
  --ap-red-deep: #8f0c12;
  --ap-red-soft: #fff1f2;
  --ap-red-softer: #fff8f8;
  --ap-red-border: #f0cfd2;

  --ap-dark: #242424;
  --ap-text: #4f4f4f;
  --ap-muted: #858585;
  --ap-light: #a3a3a3;

  --ap-border: #e8e8e8;
  --ap-border-soft: #f0f0f0;
  --ap-surface: #ffffff;
  --ap-surface-soft: #fafafa;

  position:
    fixed;


  inset:
    0;


  z-index:
    1000;


  display:
    flex;


  align-items:
    center;


  justify-content:
    center;


  padding:
    22px;


  background:
    rgba(
      30,
      18,
      19,
      .62
    );


  backdrop-filter:
    blur(6px);
}


.agent-property-modal {

  width:
    min(
      1100px,
      100%
    );


  max-height:
    calc(
      100vh - 44px
    );


  overflow:
    hidden;


  display:
    flex;


  flex-direction:
    column;


  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .48
    );


  border-radius:
    18px;


  background:
    #ffffff;


  box-shadow:
    0 30px 90px
    rgba(
      0,
      0,
      0,
      .30
    );
}


.agent-property-modal-header {

  position:
    relative;


  flex-shrink:
    0;


  display:
    flex;


  align-items:
    center;


  justify-content:
    space-between;


  gap:
    20px;


  padding:
    20px 24px;


  border-bottom:
    1px solid
    #ebdddd;


  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fff7f7
    );
}


.agent-property-modal-header::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    0;


  right:
    0;


  height:
    3px;


  background:
    linear-gradient(
      90deg,
      var(--ap-red-dark),
      var(--ap-red),
      #ef5057
    );
}


.agent-property-modal-header span {

  color:
    var(--ap-red);


  font-size:
    8.5px;


  font-weight:
    900;


  letter-spacing:
    .12em;
}


.agent-property-modal-header h2 {

  margin:
    5px 0 0;


  color:
    var(--ap-dark);


  font-size:
    20px;


  font-weight:
    900;


  letter-spacing:
    -.02em;
}


.agent-property-modal-header > button {

  width:
    39px;


  height:
    39px;


  display:
    grid;


  place-items:
    center;


  border:
    1px solid
    #e5e5e5;


  border-radius:
    9px;


  background:
    #ffffff;


  color:
    #777777;


  cursor:
    pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    transform .18s ease;
}


.agent-property-modal-header > button:hover {

  transform:
    rotate(3deg);


  border-color:
    #edc5c8;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);
}


.agent-property-form {

  overflow-y:
    auto;


  padding:
    0 24px 24px;


  scrollbar-color:
    #d5d5d5
    #f7f7f7;


  scrollbar-width:
    thin;
}


.agent-property-form::-webkit-scrollbar {

  width:
    9px;
}


.agent-property-form::-webkit-scrollbar-track {

  background:
    #fafafa;
}


.agent-property-form::-webkit-scrollbar-thumb {

  border:
    2px solid
    #fafafa;


  border-radius:
    999px;


  background:
    #d5d5d5;
}


.agent-property-form-section {

  display:
    grid;


  grid-template-columns:
    220px
    minmax(
      0,
      1fr
    );


  gap:
    28px;


  padding:
    25px 0;


  border-bottom:
    1px solid
    #eeeeee;
}


.agent-property-form-section:last-of-type {

  border-bottom:
    0;
}


.agent-property-form-section-title {

  position:
    relative;


  padding-left:
    13px;
}


.agent-property-form-section-title::before {

  content:
    "";


  position:
    absolute;


  left:
    0;


  top:
    1px;


  width:
    3px;


  height:
    34px;


  border-radius:
    999px;


  background:
    var(--ap-red);
}


.agent-property-form-section-title h3 {

  margin:
    0;


  color:
    #353535;


  font-size:
    13px;


  font-weight:
    900;


  letter-spacing:
    -.01em;
}


.agent-property-form-section-title p {

  margin:
    7px 0 0;


  color:
    #8c8c8c;


  font-size:
    9.5px;


  line-height:
    1.65;
}


.agent-property-form-grid {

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
    14px;
}


.agent-property-form-grid.three {

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );
}


.agent-property-field {

  min-width:
    0;


  display:
    flex;


  flex-direction:
    column;


  gap:
    7px;
}


.agent-property-field.full {

  grid-column:
    1 / -1;
}


.agent-property-field > span {

  color:
    #4f4f4f;


  font-size:
    10.5px;


  font-weight:
    800;
}


.agent-property-field > span em {

  margin-left:
    3px;


  color:
    var(--ap-red);


  font-style:
    normal;
}


.agent-property-field input,
.agent-property-field select,
.agent-property-field textarea {

  width:
    100%;


  box-sizing:
    border-box;


  border:
    1px solid
    #dedede;


  border-radius:
    9px;


  outline:
    none;


  background:
    #fbfbfb;


  color:
    #3d3d3d;


  font-family:
    inherit;


  font-size:
    11.5px;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-property-field input,
.agent-property-field select {

  min-height:
    44px;


  padding:
    0 12px;
}


.agent-property-field textarea {

  min-height:
    118px;


  padding:
    11px 12px;


  resize:
    vertical;


  line-height:
    1.7;
}


.agent-property-field input::placeholder,
.agent-property-field textarea::placeholder {

  color:
    #ababab;
}


.agent-property-field input:focus,
.agent-property-field select:focus,
.agent-property-field textarea:focus {

  border-color:
    #df9da2;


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


.agent-property-slug {

  display:
    flex;


  gap:
    8px;
}


.agent-property-slug input {

  flex:
    1;
}


.agent-property-slug button {

  flex-shrink:
    0;


  padding:
    0 13px;


  border:
    1px solid
    #e8bfc2;


  border-radius:
    9px;


  background:
    var(--ap-red-soft);


  color:
    var(--ap-red);


  font-family:
    inherit;


  font-size:
    9.5px;


  font-weight:
    850;


  cursor:
    pointer;


  transition:
    background .18s ease,
    color .18s ease,
    border-color .18s ease;
}


.agent-property-slug button:hover {

  border-color:
    var(--ap-red);


  background:
    var(--ap-red);


  color:
    #ffffff;
}


.agent-property-image-guide {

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
    15px;


  padding:
    17px;


  border:
    1px solid
    #edd6d8;


  border-radius:
    13px;


  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fff7f7
    );
}


.agent-property-image-guide-icon {

  width:
    53px;


  height:
    53px;


  display:
    grid;


  place-items:
    center;


  border-radius:
    12px;


  background:
    var(--ap-red);


  color:
    #ffffff;


  box-shadow:
    0 8px 18px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.agent-property-image-guide-content strong {

  display:
    block;


  color:
    #383838;


  font-size:
    12.5px;


  font-weight:
    850;
}


.agent-property-image-guide-content p {

  max-width:
    650px;


  margin:
    6px 0 0;


  color:
    #848484;


  font-size:
    9.5px;


  line-height:
    1.7;
}


.agent-property-manage-images-button {

  min-height:
    42px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  padding:
    0 13px;


  border:
    1px solid
    var(--ap-red);


  border-radius:
    9px;


  background:
    var(--ap-red);


  color:
    #ffffff;


  font-family:
    inherit;


  font-size:
    9.5px;


  font-weight:
    850;


  white-space:
    nowrap;


  cursor:
    pointer;


  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .14
    );


  transition:
    transform .18s ease,
    background .18s ease;
}


.agent-property-manage-images-button:hover {

  transform:
    translateY(-1px);


  background:
    var(--ap-red-dark);
}


.agent-property-image-note {

  max-width:
    220px;


  padding:
    10px 11px;


  border:
    1px dashed
    #e7bfc2;


  border-radius:
    9px;


  background:
    #ffffff;


  color:
    #796768;


  font-size:
    9px;


  line-height:
    1.6;
}


.agent-property-image-note strong {

  color:
    var(--ap-red);
}


.agent-property-project-select-box {

  display:
    flex;


  flex-direction:
    column;


  gap:
    12px;
}


.agent-property-project-help {

  display:
    flex;


  align-items:
    flex-start;


  gap:
    10px;


  padding:
    12px 13px;


  border:
    1px solid
    #ecd1d3;


  border-radius:
    9px;


  background:
    #fff8f8;


  color:
    var(--ap-red);
}


.agent-property-project-help svg {

  flex-shrink:
    0;
}


.agent-property-project-help strong {

  display:
    block;


  color:
    #5b4244;


  font-size:
    10.5px;


  font-weight:
    850;
}


.agent-property-project-help span {

  display:
    block;


  margin-top:
    4px;


  color:
    #857273;


  font-size:
    9.5px;


  line-height:
    1.6;
}


.agent-property-checkbox {

  min-height:
    62px;


  display:
    grid;


  grid-template-columns:
    auto
    auto
    1fr;


  align-items:
    center;


  gap:
    9px;


  padding:
    11px 12px;


  border:
    1px solid
    #dedede;


  border-radius:
    9px;


  background:
    #fafafa;


  cursor:
    pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-property-checkbox:hover {

  border-color:
    #df9fa4;


  background:
    #fff8f8;
}


.agent-property-checkbox:has(input:checked) {

  border-color:
    var(--ap-red);


  background:
    #fff1f2;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.agent-property-checkbox.full {

  grid-column:
    1 / -1;
}


.agent-property-checkbox > input {

  display:
    none;
}


.agent-property-checkbox-box {

  width:
    23px;


  height:
    23px;


  display:
    grid;


  place-items:
    center;


  flex-shrink:
    0;


  border:
    2px solid
    #bdbdbd;


  border-radius:
    6px;


  background:
    #ffffff;


  color:
    #ffffff;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease,
    transform .18s ease;
}


.agent-property-checkbox
input:checked
+
.agent-property-checkbox-box {

  border-color:
    var(--ap-red);


  background:
    var(--ap-red);


  box-shadow:
    0 0 0 4px
    rgba(
      215,
      25,
      32,
      .13
    );


  transform:
    scale(
      1.04
    );
}


.agent-property-checkbox-box svg {

  stroke-width:
    3;
}


.agent-property-checkbox:has(input:checked) strong {

  color:
    #a80f15;
}


.agent-property-checkbox:has(input:checked) small {

  color:
    #755f61;
}


.agent-property-checkbox strong {

  display:
    block;


  color:
    #4c4c4c;


  font-size:
    10.5px;


  font-weight:
    800;
}


.agent-property-checkbox small {

  display:
    block;


  margin-top:
    3px;


  color:
    #909090;


  font-size:
    9px;


  line-height:
    1.5;
}


.agent-property-amenities {

  display:
    flex;


  flex-wrap:
    wrap;


  gap:
    7px;
}


.agent-property-amenities button {

  min-height:
    39px;


  display:
    inline-flex;


  align-items:
    center;


  gap:
    8px;


  padding:
    0 12px;


  border:
    1px solid
    #dddddd;


  border-radius:
    8px;


  background:
    #ffffff;


  color:
    #5f5f5f;


  font-family:
    inherit;


  font-size:
    9.5px;


  font-weight:
    750;


  cursor:
    pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    box-shadow .18s ease,
    transform .18s ease;
}


.agent-property-amenities button:hover {

  border-color:
    #df9fa4;


  background:
    #fff8f8;


  color:
    var(--ap-red);
}


.agent-property-amenities button > span {

  width:
    19px;


  height:
    19px;


  flex-shrink:
    0;


  display:
    grid;


  place-items:
    center;


  border:
    2px solid
    #bdbdbd;


  border-radius:
    5px;


  background:
    #ffffff;


  color:
    #ffffff;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease,
    transform .18s ease;
}


.agent-property-amenities button > span svg {

  stroke-width:
    3;
}


.agent-property-amenities button.selected {

  border-color:
    var(--ap-red);


  background:
    #fff1f2;


  color:
    #ad1016;


  font-weight:
    850;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.agent-property-amenities
button.selected
>
span {

  border-color:
    var(--ap-red);


  background:
    var(--ap-red);


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .12
    );


  transform:
    scale(
      1.05
    );
}


.agent-property-amenities button.selected:hover {

  border-color:
    var(--ap-red-dark);


  background:
    #ffe9eb;


  color:
    var(--ap-red-dark);
}


.agent-property-no-amenity {

  padding:
    13px;


  border:
    1px dashed
    #dedede;


  border-radius:
    9px;


  background:
    #fafafa;


  color:
    #8c8c8c;


  font-size:
    9.5px;
}


.agent-property-form-actions {

  position:
    sticky;


  bottom:
    0;


  z-index:
    5;


  display:
    flex;


  align-items:
    center;


  justify-content:
    flex-end;


  gap:
    9px;


  margin:
    0 -24px -24px;


  padding:
    15px 24px;


  border-top:
    1px solid
    #ece1e2;


  background:
    rgba(
      255,
      255,
      255,
      .96
    );


  backdrop-filter:
    blur(10px);
}


.agent-property-cancel-button,
.agent-property-save-button {

  min-height:
    44px;


  display:
    inline-flex;


  align-items:
    center;


  justify-content:
    center;


  gap:
    7px;


  padding:
    0 18px;


  border-radius:
    9px;


  font-family:
    inherit;


  font-size:
    10px;


  font-weight:
    850;


  cursor:
    pointer;


  transition:
    transform .18s ease,
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    box-shadow .18s ease;
}


.agent-property-cancel-button {

  border:
    1px solid
    #dddddd;


  background:
    #ffffff;


  color:
    #666666;
}


.agent-property-cancel-button:hover {

  border-color:
    #d0d0d0;


  background:
    #f8f8f8;
}


.agent-property-save-button {

  border:
    1px solid
    var(--ap-red);


  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--ap-red)
    );


  color:
    #ffffff;


  box-shadow:
    0 7px 18px
    rgba(
      215,
      25,
      32,
      .17
    );
}


.agent-property-save-button:hover {

  transform:
    translateY(-1px);


  background:
    var(--ap-red-dark);


  box-shadow:
    0 10px 22px
    rgba(
      215,
      25,
      32,
      .22
    );
}


.agent-property-save-button:disabled,
.agent-property-cancel-button:disabled,
.agent-property-refresh:disabled,
.agent-property-actions button:disabled,
.agent-property-modal-header > button:disabled {

  opacity:
    .48;


  cursor:
    not-allowed;
}


.agent-property-spin {

  animation:
    agentPropertySpin
    .8s
    linear
    infinite;
}


@keyframes agentPropertySpin {

  to {

    transform:
      rotate(
        360deg
      );
  }
}


@media (
  max-width:
    1150px
) {

  .agent-property-stats {

    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .agent-property-toolbar {

    flex-wrap:
      wrap;
  }


  .agent-property-search {

    flex-basis:
      100%;
  }


  .agent-property-image-guide {

    grid-template-columns:
      auto
      minmax(
        0,
        1fr
      );
  }


  .agent-property-manage-images-button,
  .agent-property-image-note {

    grid-column:
      1 / -1;


    max-width:
      none;
  }
}


@media (
  max-width:
    820px
) {

  .agent-property-header {

    flex-direction:
      column;
  }


  .agent-property-stats {

    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .agent-property-form-section {

    grid-template-columns:
      1fr;


    gap:
      17px;
  }


  .agent-property-form-section-title {

    padding-left:
      11px;
  }


  .agent-property-form-grid.three {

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
    620px
) {

  .agent-property-page {

    gap:
      18px;
  }


  .agent-property-header {

    padding:
      22px 20px;
  }


  .agent-property-header h1 {

    font-size:
      26px;
  }


  .agent-property-primary-button {

    width:
      100%;
  }


  .agent-property-stats {

    grid-template-columns:
      1fr 1fr;


    gap:
      9px;
  }


  .agent-property-stat {

    padding:
      16px;
  }


  .agent-property-stat strong {

    font-size:
      24px;
  }


  .agent-property-toolbar {

    padding:
      10px;
  }


  .agent-property-toolbar select,
  .agent-property-refresh {

    width:
      100%;


    max-width:
      none;
  }


  .agent-property-form-grid,
  .agent-property-form-grid.three {

    grid-template-columns:
      1fr;
  }


  .agent-property-field.full,
  .agent-property-checkbox.full {

    grid-column:
      auto;
  }


  .agent-property-modal-backdrop {

    

    padding:
      8px;
  }


  .agent-property-modal {

    max-height:
      calc(
        100vh - 16px
      );


    border-radius:
      12px;
  }


  .agent-property-form {

    padding:
      0 15px 18px;
  }


  .agent-property-modal-header {

    padding:
      16px 15px;
  }


  .agent-property-modal-header h2 {

    font-size:
      17px;
  }


  .agent-property-slug {

    flex-direction:
      column;
  }


  .agent-property-slug button {

    min-height:
      40px;
  }


  .agent-property-image-guide {

    grid-template-columns:
      1fr;
  }


  .agent-property-form-actions {

    flex-direction:
      column-reverse;


    margin:
      0 -15px -18px;


    padding:
      13px 15px;
  }


  .agent-property-cancel-button,
  .agent-property-save-button {

    width:
      100%;
  }
}

`;