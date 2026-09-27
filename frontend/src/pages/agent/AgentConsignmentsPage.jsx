import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  ImageIcon,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  UserRound,
  UserRoundCheck,
  X,
  XCircle,
} from "lucide-react";

import {
  agentConsignmentApi,
} from "../../api/agentConsignmentApi";

import PropertyGoogleMap
  from "../../components/map/PropertyGoogleMap";

  import {
  resolveImageUrl,
} from "../../utils/imageUrl";

import "./AgentConsignmentsPage.css";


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
    key: "VERIFIED",
    label: "Đã xác minh",
  },
  {
    key: "CONVERTED",
    label: "Đã đăng BĐS",
  },
  {
    key: "REJECTED",
    label: "Không phù hợp",
  },
];


export default function AgentConsignmentsPage() {

  const [
    consignments,
    setConsignments,
  ] =
    useState([]);


  const [
    activeFilter,
    setActiveFilter,
  ] =
    useState("");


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
    selected,
    setSelected,
  ] =
    useState(null);


  const [
    selectedImageIndex,
    setSelectedImageIndex,
  ] =
    useState(0);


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


  // =====================================================
  // LOAD DANH SÁCH
  // =====================================================

  const loadConsignments =
    async () => {

      try {

        setLoading(
          true
        );

        setError(
          ""
        );


        const response =
          await agentConsignmentApi
            .getAll(
              activeFilter
            );


        const data =
          Array.isArray(
            response.data
          )
            ? response.data
            : [];


        setConsignments(
          data
        );


      } catch (loadError) {

        console.error(
          "Không tải được hồ sơ ký gửi:",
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

    loadConsignments();

  }, [activeFilter]);


  // =====================================================
  // THỐNG KÊ
  // =====================================================

  const stats =
    useMemo(
      () => ({

        new:
          consignments.filter(
            (item) =>
              item.status === "NEW"
          ).length,

        contacted:
          consignments.filter(
            (item) =>
              item.status === "CONTACTED"
          ).length,

        converted:
          consignments.filter(
            (item) =>
              item.status === "CONVERTED"
          ).length,

        rejected:
          consignments.filter(
            (item) =>
              item.status === "REJECTED"
          ).length,
      }),
      [consignments]
    );


  // =====================================================
  // OPEN DETAIL
  // =====================================================

  const openDetail =
    async (item) => {

      try {

        setError(
          ""
        );

        setActionError(
          ""
        );


        const response =
          await agentConsignmentApi
            .getById(
              item.id
            );


        setSelected(
          response.data
        );


        setSelectedImageIndex(
          0
        );


      } catch (detailError) {

        console.error(
          "Không tải được chi tiết hồ sơ:",
          detailError
        );


        setError(
          getErrorMessage(
            detailError
          )
        );
      }
    };


  // =====================================================
  // CLOSE DETAIL
  // =====================================================

  const closeDetail =
    () => {

      setSelected(
        null
      );


      setSelectedImageIndex(
        0
      );


      setActionError(
        ""
      );
    };


  // =====================================================
  // WORKFLOW ACTION
  // =====================================================

  const handleWorkflowAction =
    async (action) => {

      if (
        !selected?.id
      ) {

        return;
      }


      try {

        setActionLoading(
          true
        );


        setActionError(
          ""
        );


        let response;


        switch (action) {

          case "claim":

            response =
              await agentConsignmentApi
                .claim(
                  selected.id
                );

            break;


          case "verify":

            response =
              await agentConsignmentApi
                .verify(
                  selected.id
                );

            break;


          case "publish":

            response =
              await agentConsignmentApi
                .publish(
                  selected.id
                );

            break;


          case "reject":

            response =
              await agentConsignmentApi
                .reject(
                  selected.id
                );

            break;


          default:

            return;
        }


        // =============================================
        // CẬP NHẬT POPUP
        // =============================================

        setSelected(
          response.data
        );


        // =============================================
        // LOAD LẠI DANH SÁCH
        // =============================================

        await loadConsignments();


      } catch (actionException) {

        console.error(
          "Lỗi xử lý hồ sơ:",
          actionException
        );


        setActionError(
          getErrorMessage(
            actionException
          )
        );


      } finally {

        setActionLoading(
          false
        );
      }
    };


  // =====================================================
  // RENDER
  // =====================================================

  return (

    <div className="agent-consignment-page">

      {/* ===============================================
          HEADER
      =============================================== */}

      <div className="agent-consignment-heading">

        <div>

          <span>
            KÝ GỬI KHÁCH HÀNG
          </span>


          <h1>
            Quản lý ký gửi bất động sản
          </h1>


          <p>
            Theo dõi đầy đủ hồ sơ bất động sản do khách hàng
            gửi lên, bao gồm thông số, pháp lý, tiện ích,
            hình ảnh, vị trí và thông tin liên hệ.
          </p>

        </div>


        <button
          type="button"
          className="agent-consignment-refresh"
          onClick={
            loadConsignments
          }
          disabled={
            loading
          }
        >

          <RefreshCw
            size={17}
            className={
              loading
                ? "agent-consignment-spinner"
                : ""
            }
          />

          Làm mới

        </button>

      </div>


      {/* ===============================================
          STATUS CARDS
      =============================================== */}

      <div className="agent-consignment-stats">

        <StatusCard
          icon={
            <ClipboardList />
          }
          label="Chờ tiếp nhận"
          value={
            stats.new
          }
          className="new"
        />


        <StatusCard
          icon={
            <UserRoundCheck />
          }
          label="Đang tư vấn"
          value={
            stats.contacted
          }
          className="contacted"
        />


        <StatusCard
          icon={
            <CheckCircle2 />
          }
          label="Đã đăng BĐS"
          value={
            stats.converted
          }
          className="success"
        />


        <StatusCard
          icon={
            <XCircle />
          }
          label="Không phù hợp"
          value={
            stats.rejected
          }
          className="rejected"
        />

      </div>


      {/* ===============================================
          FILTER
      =============================================== */}

      <div className="agent-consignment-tabs">

        {FILTERS.map(
          (filter) => (

            <button
              key={
                filter.key
                ||
                "ALL"
              }
              type="button"
              className={
                activeFilter
                  === filter.key
                  ? "active"
                  : ""
              }
              onClick={
                () =>
                  setActiveFilter(
                    filter.key
                  )
              }
            >

              {filter.label}

            </button>
          )
        )}

      </div>


      {/* ===============================================
          ERROR
      =============================================== */}

      {error && (

        <div className="agent-consignment-error">
          {error}
        </div>
      )}


      {/* ===============================================
          LOADING
      =============================================== */}

      {loading && (

        <div className="agent-consignment-loading">

          <LoaderCircle
            size={34}
            className="agent-consignment-spinner"
          />

          <span>
            Đang tải hồ sơ ký gửi...
          </span>

        </div>
      )}


      {/* ===============================================
          EMPTY
      =============================================== */}

      {
        !loading
        &&
        consignments.length === 0
        && (

          <div className="agent-empty-queue">

            <div className="agent-empty-queue-icon">

              <Clock3
                size={36}
              />

            </div>


            <h2>
              Chưa có hồ sơ ký gửi
            </h2>


            <p>
              Khi khách hàng gửi hồ sơ ký gửi,
              thông tin và hình ảnh sẽ xuất hiện
              tại đây.
            </p>

          </div>
        )
      }


      {/* ===============================================
          LIST
      =============================================== */}

      {
        !loading
        &&
        consignments.length > 0
        && (

          <div className="agent-consignment-list">

            {consignments.map(
              (item) => (

                <ConsignmentCard
                  key={
                    item.id
                  }
                  item={
                    item
                  }
                  onView={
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


      {/* ===============================================
          DETAIL MODAL
      =============================================== */}

      {selected && (

        <ConsignmentDetailModal
          item={
            selected
          }
          selectedImageIndex={
            selectedImageIndex
          }
          setSelectedImageIndex={
            setSelectedImageIndex
          }
          actionLoading={
            actionLoading
          }
          actionError={
            actionError
          }
          onAction={
            handleWorkflowAction
          }
          onClose={
            closeDetail
          }
        />
      )}

    </div>
  );
}


/* =====================================================
   STATUS CARD
===================================================== */

function StatusCard({
  icon,
  label,
  value,
  className,
}) {

  return (

    <div
      className={
        `agent-consignment-stat ${className}`
      }
    >

      <div className="agent-consignment-stat-icon">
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

    </div>
  );
}


/* =====================================================
   CONSIGNMENT CARD
===================================================== */

function ConsignmentCard({
  item,
  onView,
}) {

  const imageUrls =
    Array.isArray(
      item.imageUrls
    )
      ? item.imageUrls
      : [];


  const coverImage =
    imageUrls[0];


  return (

    <article className="agent-consignment-card">

      <div className="agent-consignment-card-body">

        {/* =============================================
            IMAGE
        ============================================= */}

        <div className="agent-consignment-cover">

          {
            coverImage
              ? (

                <img
                  src={
                    resolveImageUrl(
                      coverImage
                    )
                  }
                  alt={
                    item.title
                    ||
                    `Hồ sơ #${item.id}`
                  }
                />
              )
              : (

                <div className="agent-consignment-no-image">

                  <ImageIcon
                    size={34}
                  />

                  <span>
                    Chưa có ảnh
                  </span>

                </div>
              )
          }


          {imageUrls.length > 0 && (

            <div className="agent-consignment-image-count">

              {imageUrls.length}
              {" "}
              ảnh

            </div>
          )}

        </div>


        {/* =============================================
            CONTENT
        ============================================= */}

        <div className="agent-consignment-content">

          <div className="agent-consignment-card-top">

            <div>

              <span className="agent-consignment-code">
                HỒ SƠ #{item.id}
              </span>


              <h2 className="agent-consignment-title">

                {
                  item.title
                  ||
                  "Hồ sơ ký gửi bất động sản"
                }

              </h2>

            </div>


            <StatusBadge
              status={
                item.status
              }
            />

          </div>


          {/* ===========================================
              USER META
          =========================================== */}

          <div className="agent-consignment-meta-grid">

            <Meta
              icon={
                <UserRound size={16} />
              }
              value={
                item.fullName
                ||
                "Chưa cập nhật"
              }
            />


            <Meta
              icon={
                <Phone size={16} />
              }
              value={
                item.phone
                ||
                "Chưa cập nhật"
              }
            />


            <Meta
              icon={
                <Mail size={16} />
              }
              value={
                item.email
                ||
                "Chưa cập nhật"
              }
            />


            <Meta
              icon={
                <MapPin size={16} />
              }
              value={
                item.address
                ||
                "Chưa cập nhật địa chỉ"
              }
            />

          </div>


          {/* ===========================================
              SPECS
          =========================================== */}

          <div className="agent-consignment-specs">

            <div className="agent-consignment-spec">

              {translateTransaction(
                item.transactionType
              )}

            </div>


            <div className="agent-consignment-spec">

              {formatPrice(
                item.expectedPrice
              )}

            </div>


            <div className="agent-consignment-spec">

              {formatArea(
                item.area
              )}

            </div>


            <div className="agent-consignment-spec">

              {item.bedrooms != null
                ? `${item.bedrooms} phòng ngủ`
                : "Chưa có phòng ngủ"
              }

            </div>


            <div className="agent-consignment-spec">

              {item.bathrooms != null
                ? `${item.bathrooms} phòng tắm`
                : "Chưa có phòng tắm"
              }

            </div>


            <div className="agent-consignment-spec">

              {item.floor != null
                ? `Tầng ${item.floor}`
                : "Chưa có tầng"
              }

            </div>


            {item.propertyTypeName && (

              <div className="agent-consignment-spec">

                {item.propertyTypeName}

              </div>
            )}


            {item.priceNegotiable === true && (

              <div className="agent-consignment-spec">

                Có thương lượng

              </div>
            )}

          </div>


          {/* ===========================================
              FOOTER
          =========================================== */}

          <div className="agent-consignment-card-footer">

            <span className="agent-consignment-created">

              Gửi lúc:
              {" "}

              {formatDateTime(
                item.createdAt
              )}

            </span>


            <button
              type="button"
              className="agent-consignment-view-button"
              onClick={
                onView
              }
            >

              <Eye
                size={16}
              />

              Xem chi tiết

            </button>

          </div>

        </div>

      </div>

    </article>
  );
}


/* =====================================================
   DETAIL MODAL
===================================================== */

function ConsignmentDetailModal({

  item,

  selectedImageIndex,

  setSelectedImageIndex,

  actionLoading,

  actionError,

  onAction,

  onClose,

}) {

  const imageUrls =
    Array.isArray(
      item.imageUrls
    )
      ? item.imageUrls
      : [];


  const amenities =
    Array.isArray(
      item.amenities
    )
      ? item.amenities
      : [];


  const currentImage =
    imageUrls[
      selectedImageIndex
    ]
    ||
    imageUrls[0];


  return (

    <div
      className="agent-consignment-modal-backdrop"
      onMouseDown={
        (event) => {

          if (
            event.target
            === event.currentTarget
          ) {

            onClose();
          }
        }
      }
    >

      <div className="agent-consignment-modal">

        {/* =============================================
            HEADER
        ============================================= */}

        <div className="agent-consignment-modal-header">

          <div>

            <span>
              HỒ SƠ #{item.id}
            </span>


            <h2>

              {
                item.title
                ||
                "Chi tiết hồ sơ ký gửi"
              }

            </h2>

          </div>


          <button
            type="button"
            className="agent-consignment-modal-close"
            onClick={
              onClose
            }
          >

            <X
              size={20}
            />

          </button>

        </div>


        {/* =============================================
            GALLERY
        ============================================= */}

        {currentImage && (

          <div className="agent-consignment-detail-gallery">

            <img
              className="agent-consignment-detail-main-image"
              src={
                resolveImageUrl(
                  currentImage
                )
              }
              alt={
                item.title
                ||
                "Ảnh bất động sản"
              }
            />


            {imageUrls.length > 1 && (

              <div className="agent-consignment-thumbnails">

                {imageUrls.map(
                  (
                    imageUrl,
                    index
                  ) => (

                    <button
                      key={
                        `${imageUrl}-${index}`
                      }
                      type="button"
                      className={
                        `agent-consignment-thumbnail ${
                          selectedImageIndex
                            === index
                            ? "active"
                            : ""
                        }`
                      }
                      onClick={
                        () =>
                          setSelectedImageIndex(
                            index
                          )
                      }
                    >

                      <img
                       src={
                          resolveImageUrl(
                            imageUrl
                          )
                        }
                        alt={
                          `Ảnh ${index + 1}`
                        }
                      />

                    </button>
                  )
                )}

              </div>
            )}

          </div>
        )}


        {/* =============================================
            DETAIL CONTENT
        ============================================= */}

        <div className="agent-consignment-detail-content">

          <div>

            <StatusBadge
              status={
                item.status
              }
            />

          </div>


          {/* ===========================================
              CUSTOMER
          =========================================== */}

          <DetailSection
            title="Thông tin khách hàng"
          >

            <div className="agent-consignment-detail-grid">

              <DetailItem
                label="Họ và tên"
                value={
                  item.fullName
                }
              />


              <DetailItem
                label="Số điện thoại"
                value={
                  item.phone
                }
              />


              <DetailItem
                label="Email"
                value={
                  item.email
                }
              />


              <DetailItem
                label="Ngày gửi"
                value={
                  formatDateTime(
                    item.createdAt
                  )
                }
              />

            </div>

          </DetailSection>


          {/* ===========================================
              PROPERTY BASIC
          =========================================== */}

          <DetailSection
            title="Thông tin bất động sản"
          >

            <div className="agent-consignment-detail-grid">

              <DetailItem
                label="Nhu cầu"
                value={
                  translateTransaction(
                    item.transactionType
                  )
                }
              />


              <DetailItem
                label="Loại bất động sản"
                value={
                  item.propertyTypeName
                }
              />


              <DetailItem
                label="Dự án"
                value={
                  item.projectName
                  ||
                  "Không thuộc dự án"
                }
              />


              <DetailItem
                label="Trạng thái BĐS"
                value={
                  translatePropertyStatus(
                    item.propertyStatus
                  )
                }
              />


              <DetailItem
                label="Giá"
                value={
                  formatPrice(
                    item.expectedPrice
                  )
                }
              />


              <DetailItem
                label="Khả năng thương lượng"
                value={
                  translateNegotiable(
                    item.priceNegotiable
                  )
                }
              />


              <DetailItem
                label="Diện tích"
                value={
                  formatArea(
                    item.area
                  )
                }
              />


              <DetailItem
                label="Phòng ngủ"
                value={
                  item.bedrooms != null
                    ? `${item.bedrooms} phòng`
                    : null
                }
              />


              <DetailItem
                label="Phòng tắm"
                value={
                  item.bathrooms != null
                    ? `${item.bathrooms} phòng`
                    : null
                }
              />


              <DetailItem
                label="Tầng"
                value={
                  item.floor != null
                    ? `${item.floor}`
                    : null
                }
              />


              <DetailItem
                label="Hướng"
                value={
                  translateDirection(
                    item.direction
                  )
                }
              />


              <DetailItem
                label="Hướng ban công"
                value={
                  translateDirection(
                    item.balconyDirection
                  )
                }
              />


              <DetailItem
                label="Nội thất"
                value={
                  translateFurniture(
                    item.furnitureStatus
                  )
                }
              />


              <DetailItem
                label="Pháp lý"
                value={
                  translateLegal(
                    item.legalStatus
                  )
                }
              />


              <DetailItem
                label="View"
                value={
                  item.propertyView
                }
              />


              <DetailItem
                label="Địa chỉ"
                value={
                  item.address
                }
              />

            </div>

          </DetailSection>


          {/* ===========================================
              AMENITIES
          =========================================== */}

          <DetailSection
            title="Tiện ích"
          >

            {
              amenities.length > 0
                ? (

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >

                    {amenities.map(
                      (
                        amenity,
                        index
                      ) => (

                        <div
                          key={
                            amenity?.id
                            ??
                            `${amenity?.name}-${index}`
                          }
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "7px",
                            minHeight: "38px",
                            padding: "8px 12px",
                            border: "1px solid #dbeafe",
                            borderRadius: "999px",
                            background: "#eff6ff",
                            color: "#1d4ed8",
                            fontSize: "14px",
                            fontWeight: "700",
                          }}
                        >

                          <CheckCircle2
                            size={16}
                          />

                          {
                            amenity?.name
                            ||
                            "Tiện ích"
                          }

                        </div>
                      )
                    )}

                  </div>
                )
                : (

                  <p className="agent-consignment-description">
                    Chưa cập nhật tiện ích.
                  </p>
                )
            }

          </DetailSection>


          {/* ===========================================
              LOCATION
          =========================================== */}

          <DetailSection
            title="Vị trí bất động sản"
          >

            <div
              className="agent-consignment-detail-grid"
              style={{
                marginBottom: "18px",
              }}
            >

              <DetailItem
                label="Địa chỉ"
                value={
                  item.address
                }
              />


              <DetailItem
                label="Vĩ độ (Latitude)"
                value={
                  formatCoordinate(
                    item.latitude
                  )
                }
              />


              <DetailItem
                label="Kinh độ (Longitude)"
                value={
                  formatCoordinate(
                    item.longitude
                  )
                }
              />

            </div>


            <PropertyGoogleMap
              address={
                item.address
              }
              latitude={
                item.latitude
              }
              longitude={
                item.longitude
              }
            />

          </DetailSection>


          {/* ===========================================
              DESCRIPTION
          =========================================== */}

          <DetailSection
            title="Mô tả của khách hàng"
          >

            <p className="agent-consignment-description">

              {
                item.description
                ||
                "Khách hàng chưa nhập mô tả chi tiết."
              }

            </p>

          </DetailSection>


          {/* ===========================================
              ASSIGNMENT
          =========================================== */}

          <DetailSection
            title="Xử lý hồ sơ"
          >

            <div className="agent-consignment-detail-grid">

              <DetailItem
                label="Agent phụ trách"
                value={
                  item.assignedAgentName
                  ||
                  "Chưa có Agent tiếp nhận"
                }
              />


              <DetailItem
                label="Thời gian tiếp nhận"
                value={
                  item.claimedAt
                    ? formatDateTime(
                        item.claimedAt
                      )
                    : "Chưa tiếp nhận"
                }
              />


              <DetailItem
                label="Trạng thái hồ sơ"
                value={
                  translateStatus(
                    item.status
                  )
                }
              />


              <DetailItem
                label="Hoàn tất lúc"
                value={
                  item.completedAt
                    ? formatDateTime(
                        item.completedAt
                      )
                    : "Chưa hoàn tất"
                }
              />

            </div>


            {/* =========================================
                ACTION ERROR
            ========================================= */}

            {actionError && (

              <div className="agent-consignment-action-error">
                {actionError}
              </div>
            )}


            {/* =========================================
                NEW
            ========================================= */}

            {item.status === "NEW" && (

              <div className="agent-consignment-actions">

                <button
                  type="button"
                  className="agent-consignment-action primary"
                  disabled={
                    actionLoading
                  }
                  onClick={
                    () =>
                      onAction(
                        "claim"
                      )
                  }
                >

                  {
                    actionLoading
                      ? "Đang xử lý..."
                      : "Tiếp nhận hồ sơ"
                  }

                </button>


                <button
                  type="button"
                  className="agent-consignment-action danger"
                  disabled={
                    actionLoading
                  }
                  onClick={
                    () => {

                      const confirmed =
                        window.confirm(
                          "Bạn chắc chắn muốn đánh dấu hồ sơ này là không phù hợp?"
                        );


                      if (confirmed) {

                        onAction(
                          "reject"
                        );
                      }
                    }
                  }
                >

                  Không phù hợp

                </button>

              </div>
            )}


            {/* =========================================
                CONTACTED
            ========================================= */}

            {item.status === "CONTACTED" && (

              <div className="agent-consignment-actions">

                <button
                  type="button"
                  className="agent-consignment-action success"
                  disabled={
                    actionLoading
                  }
                  onClick={
                    () =>
                      onAction(
                        "verify"
                      )
                  }
                >

                  {
                    actionLoading
                      ? "Đang xử lý..."
                      : "Đã xác minh"
                  }

                </button>


                <button
                  type="button"
                  className="agent-consignment-action danger"
                  disabled={
                    actionLoading
                  }
                  onClick={
                    () => {

                      const confirmed =
                        window.confirm(
                          "Bạn chắc chắn hồ sơ này không phù hợp?"
                        );


                      if (confirmed) {

                        onAction(
                          "reject"
                        );
                      }
                    }
                  }
                >

                  Không phù hợp

                </button>

              </div>
            )}


            {/* =========================================
                VERIFIED
            ========================================= */}

            {item.status === "VERIFIED" && (

              <>

                <div className="agent-consignment-verified-note">

                  Hồ sơ đã được xác minh.

                  {" "}

                  Toàn bộ thông tin khách hàng cung cấp
                  sẽ được chuyển sang bất động sản khi đăng.

                </div>


                <div className="agent-consignment-actions">

                  <button
                    type="button"
                    className="agent-consignment-action publish"
                    disabled={
                      actionLoading
                    }
                    onClick={
                      () => {

                        const confirmed =
                          window.confirm(
                            "Bạn chắc chắn muốn đăng hồ sơ này thành bất động sản công khai trên website?"
                          );


                        if (confirmed) {

                          onAction(
                            "publish"
                          );
                        }
                      }
                    }
                  >

                    {
                      actionLoading
                        ? "Đang đăng..."
                        : "Đăng bất động sản"
                    }

                  </button>


                  <button
                    type="button"
                    className="agent-consignment-action danger"
                    disabled={
                      actionLoading
                    }
                    onClick={
                      () => {

                        const confirmed =
                          window.confirm(
                            "Bạn chắc chắn muốn đánh dấu hồ sơ này là không phù hợp?"
                          );


                        if (confirmed) {

                          onAction(
                            "reject"
                          );
                        }
                      }
                    }
                  >

                    Không phù hợp

                  </button>

                </div>

              </>
            )}


            {/* =========================================
                CONVERTED
            ========================================= */}

            {item.status === "CONVERTED" && (

              <div className="agent-consignment-finished success">

                Hồ sơ đã được chuyển thành bất động sản
                và đăng lên website.

              </div>
            )}


            {/* =========================================
                REJECTED
            ========================================= */}

            {item.status === "REJECTED" && (

              <div className="agent-consignment-finished rejected">

                Hồ sơ đã được đánh dấu không phù hợp
                và kết thúc xử lý.

              </div>
            )}

          </DetailSection>

        </div>

      </div>

    </div>
  );
}


/* =====================================================
   DETAIL SECTION
===================================================== */

function DetailSection({
  title,
  children,
}) {

  return (

    <section className="agent-consignment-detail-section">

      <h3>
        {title}
      </h3>

      {children}

    </section>
  );
}


/* =====================================================
   DETAIL ITEM
===================================================== */

function DetailItem({
  label,
  value,
}) {

  const hasValue =
    value !== null
    &&
    value !== undefined
    &&
    value !== "";


  return (

    <div className="agent-consignment-detail-item">

      <span>
        {label}
      </span>


      <strong>
        {
          hasValue
            ? value
            : "Chưa cập nhật"
        }
      </strong>

    </div>
  );
}


/* =====================================================
   META
===================================================== */

function Meta({
  icon,
  value,
}) {

  return (

    <div className="agent-consignment-meta">

      {icon}

      <span>
        {value}
      </span>

    </div>
  );
}


/* =====================================================
   STATUS BADGE
===================================================== */

function StatusBadge({
  status,
}) {

  return (

    <span
      className={
        `agent-consignment-status ${status || "NEW"}`
      }
    >

      {translateStatus(
        status
      )}

    </span>
  );
}


/* =====================================================
   TRANSACTION
===================================================== */

function translateTransaction(
  value
) {

  switch (value) {

    case "SALE":
      return "Bán";

    case "RENT":
      return "Cho thuê";

    default:
      return "Chưa cập nhật";
  }
}


/* =====================================================
   CONSIGNMENT STATUS
===================================================== */

function translateStatus(
  value
) {

  switch (value) {

    case "NEW":
      return "Chờ tiếp nhận";

    case "CONTACTED":
      return "Đang tư vấn";

    case "VERIFIED":
      return "Đã xác minh";

    case "CONVERTED":
      return "Đã đăng BĐS";

    case "REJECTED":
      return "Không phù hợp";

    default:
      return value || "Chưa xác định";
  }
}


/* =====================================================
   PROPERTY STATUS
===================================================== */

function translatePropertyStatus(
  value
) {

  switch (value) {

    case "AVAILABLE":
      return "Đang có sẵn";

    case "RESERVED":
      return "Đã giữ chỗ";

    case "SOLD":
      return "Đã bán";

    case "RENTED":
      return "Đã cho thuê";

    case "HIDDEN":
      return "Tạm ẩn";

    default:
      return value || "Chưa cập nhật";
  }
}


/* =====================================================
   DIRECTION
===================================================== */

function translateDirection(
  value
) {

  switch (value) {

    case "NORTH":
      return "Bắc";

    case "NORTHEAST":
      return "Đông Bắc";

    case "EAST":
      return "Đông";

    case "SOUTHEAST":
      return "Đông Nam";

    case "SOUTH":
      return "Nam";

    case "SOUTHWEST":
      return "Tây Nam";

    case "WEST":
      return "Tây";

    case "NORTHWEST":
      return "Tây Bắc";

    default:
      return value || "Chưa cập nhật";
  }
}


/* =====================================================
   FURNITURE
===================================================== */

function translateFurniture(
  value
) {

  switch (value) {

    case "NONE":
      return "Không nội thất";

    case "BASIC":
      return "Nội thất cơ bản";

    case "FULL":
      return "Full nội thất";

    default:
      return value || "Chưa cập nhật";
  }
}


/* =====================================================
   LEGAL
===================================================== */

function translateLegal(
  value
) {

  switch (value) {

    case "PINK_BOOK":
      return "Sổ hồng";

    case "SALE_CONTRACT":
      return "Hợp đồng mua bán";

    case "WAITING_BOOK":
      return "Đang chờ sổ";

    case "OTHER":
      return "Khác";

    default:
      return value || "Chưa cập nhật";
  }
}


/* =====================================================
   NEGOTIABLE
===================================================== */

function translateNegotiable(
  value
) {

  if (
    value === true
  ) {

    return "Có thương lượng";
  }


  if (
    value === false
  ) {

    return "Không thương lượng";
  }


  return "Chưa cập nhật";
}


/* =====================================================
   PRICE
===================================================== */

function formatPrice(
  value
) {

  if (
    value == null
    ||
    value === ""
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
    price >= 1_000_000_000
  ) {

    const billions =
      price
      /
      1_000_000_000;


    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          billions
        )
      +
      " tỷ"
    );
  }


  if (
    price >= 1_000_000
  ) {

    const millions =
      price
      /
      1_000_000;


    return (
      new Intl.NumberFormat(
        "vi-VN",
        {
          maximumFractionDigits:
            2,
        }
      )
        .format(
          millions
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
    " VND"
  );
}


/* =====================================================
   AREA
===================================================== */

function formatArea(
  value
) {

  if (
    value == null
    ||
    value === ""
  ) {

    return "Chưa cập nhật";
  }


  const area =
    Number(
      value
    );


  if (
    !Number.isFinite(
      area
    )
  ) {

    return "Chưa cập nhật";
  }


  return (
    new Intl.NumberFormat(
      "vi-VN",
      {
        maximumFractionDigits:
          2,
      }
    )
      .format(
        area
      )
    +
    " m²"
  );
}


/* =====================================================
   COORDINATE
===================================================== */

function formatCoordinate(
  value
) {

  if (
    value == null
    ||
    value === ""
  ) {

    return "Chưa cập nhật";
  }


  const number =
    Number(
      value
    );


  if (
    !Number.isFinite(
      number
    )
  ) {

    return "Chưa cập nhật";
  }


  return number
    .toFixed(
      7
    );
}


/* =====================================================
   DATE
===================================================== */

function formatDateTime(
  value
) {

  if (!value) {

    return "Chưa cập nhật";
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


/* =====================================================
   ERROR
===================================================== */

function getErrorMessage(
  error
) {

  const status =
    error?.response?.status;


  if (
    status === 401
  ) {

    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }


  if (
    status === 403
  ) {

    return "Tài khoản hiện tại không có quyền Agent.";
  }


  const data =
    error?.response?.data;


  if (
    typeof data?.message
    === "string"
  ) {

    return data.message;
  }


  if (
    typeof data?.error
    === "string"
  ) {

    return data.error;
  }


  if (
    data?.errors
    &&
    typeof data.errors
      === "object"
  ) {

    const firstError =
      Object.values(
        data.errors
      )[0];


    if (firstError) {

      return String(
        firstError
      );
    }
  }


  return (
    error?.message
    ||
    "Không thể tải danh sách hồ sơ ký gửi."
  );
}