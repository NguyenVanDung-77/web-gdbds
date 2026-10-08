import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  ImageIcon,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  agentProjectApi,
} from "../../api/agentProjectApi";

import http
  from "../../api/http";

import {
  resolveImageUrl,
} from "../../utils/imageUrl";


/* =====================================================
   FORM MẶC ĐỊNH
===================================================== */

const EMPTY_FORM = {
  name: "",
  slug: "",
  projectCode: "",
  address: "",
  developer: "",
  latitude: "",
  longitude: "",
  description: "",
  floorPlanInfo: "",
  scaleInfo: "",
  priceInfo: "",
  handoverYear: "",
  saleStatus: "UPCOMING",
  status: "ACTIVE",
  amenityIds: [],
};


/* =====================================================
   TÌNH TRẠNG DỰ ÁN
===================================================== */

const SALE_STATUS_OPTIONS = [
  {
    value: "UPCOMING",
    label: "Sắp mở bán",
  },
  {
    value: "SELLING",
    label: "Đang mở bán",
  },
  {
    value: "HANDED_OVER",
    label: "Đã bàn giao",
  },
];


/* =====================================================
   MAIN
===================================================== */

export default function AgentProjectsPage() {

  const navigate =
    useNavigate();


  const [
    projects,
    setProjects,
  ] =
    useState([]);


  const [
    amenities,
    setAmenities,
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
    keyword,
    setKeyword,
  ] =
    useState("");


  const [
    saleFilter,
    setSaleFilter,
  ] =
    useState("");


  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState("");


  const [
    formOpen,
    setFormOpen,
  ] =
    useState(false);


  const [
    editingProject,
    setEditingProject,
  ] =
    useState(null);


  const [
    form,
    setForm,
  ] =
    useState({
      ...EMPTY_FORM,
    });


  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);


  const [
    formError,
    setFormError,
  ] =
    useState("");


  const [
    slugTouched,
    setSlugTouched,
  ] =
    useState(false);


  const [
    actionId,
    setActionId,
  ] =
    useState(null);


  /* =====================================================
     LOAD DATA
  ===================================================== */

  const loadData =
    async () => {

      try {

        setLoading(
          true
        );


        setError(
          ""
        );


        const [
          projectResponse,
          amenityResponse,
        ] =
          await Promise.all([

            agentProjectApi
              .getAll(),

            http.get(
              "/amenities"
            ),
          ]);


        setProjects(
          Array.isArray(
            projectResponse.data
          )
            ? projectResponse.data
            : []
        );


        setAmenities(
          Array.isArray(
            amenityResponse.data
          )
            ? amenityResponse.data
            : []
        );


      } catch (
        loadError
      ) {

        console.error(
          "Không tải được danh sách dự án:",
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

      loadData();

    },
    []
  );


  /* =====================================================
     FILTER
  ===================================================== */

  const filteredProjects =
    useMemo(
      () => {

        const normalizedKeyword =
          keyword
            .trim()
            .toLowerCase();


        return projects.filter(
          (project) => {

            const matchesKeyword =
              !normalizedKeyword
              ||
              [
                project.name,
                project.projectCode,
                project.address,
                project.developer,
              ]
                .filter(
                  Boolean
                )
                .some(
                  (value) =>
                    String(
                      value
                    )
                      .toLowerCase()
                      .includes(
                        normalizedKeyword
                      )
                );


            const matchesSale =
              !saleFilter
              ||
              project.saleStatus
              ===
              saleFilter;


            const matchesStatus =
              !statusFilter
              ||
              project.status
              ===
              statusFilter;


            return (
              matchesKeyword
              &&
              matchesSale
              &&
              matchesStatus
            );
          }
        );

      },
      [
        projects,
        keyword,
        saleFilter,
        statusFilter,
      ]
    );


  /* =====================================================
     STATS
  ===================================================== */

  const stats =
    useMemo(
      () => ({

        total:
          projects.length,

        active:
          projects.filter(
            (item) =>
              item.status
              ===
              "ACTIVE"
          ).length,

        upcoming:
          projects.filter(
            (item) =>
              item.saleStatus
              ===
              "UPCOMING"
          ).length,

        selling:
          projects.filter(
            (item) =>
              item.saleStatus
              ===
              "SELLING"
          ).length,

        handedOver:
          projects.filter(
            (item) =>
              item.saleStatus
              ===
              "HANDED_OVER"
          ).length,

      }),
      [
        projects,
      ]
    );


  /* =====================================================
     CREATE
  ===================================================== */

  const openCreate =
    () => {

      setEditingProject(
        null
      );


      setForm({
        ...EMPTY_FORM,
        amenityIds: [],
      });


      setSlugTouched(
        false
      );


      setFormError(
        ""
      );


      setFormOpen(
        true
      );
    };


  /* =====================================================
     EDIT
  ===================================================== */

  const openEdit =
    (project) => {

      setEditingProject(
        project
      );


      setForm({

        name:
          project.name
          ||
          "",

        slug:
          project.slug
          ||
          "",

        projectCode:
          project.projectCode
          ||
          "",

        address:
          project.address
          ||
          "",

        developer:
          project.developer
          ||
          "",

        latitude:
          project.latitude
          ??
          "",

        longitude:
          project.longitude
          ??
          "",

        description:
          project.description
          ||
          "",

        floorPlanInfo:
          project.floorPlanInfo
          ||
          "",

        scaleInfo:
          project.scaleInfo
          ||
          "",

        priceInfo:
          project.priceInfo
          ||
          "",

        handoverYear:
          project.handoverYear
          ??
          "",

        saleStatus:
          project.saleStatus
          ||
          "UPCOMING",

        status:
          project.status
          ||
          "ACTIVE",

        amenityIds:
          Array.isArray(
            project.amenities
          )
            ? project.amenities
                .map(
                  (item) =>
                    Number(
                      item.id
                    )
                )
            : [],
      });


      setSlugTouched(
        true
      );


      setFormError(
        ""
      );


      setFormOpen(
        true
      );
    };


  /* =====================================================
     CLOSE
  ===================================================== */

  const closeForm =
    () => {

      if (
        submitting
      ) {

        return;
      }


      setFormOpen(
        false
      );


      setEditingProject(
        null
      );


      setFormError(
        ""
      );
    };


  /* =====================================================
     CHANGE
  ===================================================== */

  const handleChange =
    (event) => {

      const {
        name,
        value,
      } =
        event.target;


      if (
        name
        ===
        "slug"
      ) {

        setSlugTouched(
          true
        );
      }


      setForm(
        (current) => {

          const next = {

            ...current,

            [name]:
              value,
          };


          if (
            name
            ===
            "name"
            &&
            !slugTouched
          ) {

            next.slug =
              slugify(
                value
              );
          }


          return next;
        }
      );
    };


  /* =====================================================
     SLUG
  ===================================================== */

  const generateSlug =
    () => {

      setForm(
        (current) => ({

          ...current,

          slug:
            slugify(
              current.name
            ),
        })
      );


      setSlugTouched(
        true
      );
    };


  /* =====================================================
     AMENITY
  ===================================================== */

  const toggleAmenity =
    (amenityId) => {

      const id =
        Number(
          amenityId
        );


      setForm(
        (current) => {

          const exists =
            current.amenityIds
              .includes(
                id
              );


          return {

            ...current,

            amenityIds:
              exists

                ? current.amenityIds
                    .filter(
                      (item) =>
                        item
                        !==
                        id
                    )

                : [
                    ...current.amenityIds,
                    id,
                  ],
          };
        }
      );
    };


  /* =====================================================
     SAVE
  ===================================================== */

  const handleSubmit =
    async (
      event
    ) => {

      event.preventDefault();


      if (
        !form.name.trim()
      ) {

        setFormError(
          "Vui lòng nhập tên dự án."
        );

        return;
      }


      if (
        !form.slug.trim()
      ) {

        setFormError(
          "Vui lòng nhập slug dự án."
        );

        return;
      }


      const isCreating =
        !editingProject?.id;


      try {

        setSubmitting(
          true
        );


        setFormError(
          ""
        );


        const payload =
          buildPayload(
            form
          );


        let savedProject =
          null;


        if (
          editingProject?.id
        ) {

          const response =
            await agentProjectApi
              .update(
                editingProject.id,
                payload
              );


          savedProject =
            response?.data
            ||
            {
              ...editingProject,
              ...payload,
            };


        } else {

          const response =
            await agentProjectApi
              .create(
                payload
              );


          savedProject =
            response?.data
            ||
            null;
        }


        await loadData();


        setFormOpen(
          false
        );


        setEditingProject(
          null
        );


        if (
          isCreating
          &&
          savedProject?.id
        ) {

          navigate(
            `/agent/projects/${savedProject.id}/images`
          );
        }


      } catch (
        submitError
      ) {

        console.error(
          "Không lưu được dự án:",
          submitError
        );


        setFormError(
          getErrorMessage(
            submitError
          )
        );


      } finally {

        setSubmitting(
          false
        );
      }
    };


  /* =====================================================
     VISIBILITY
  ===================================================== */

  const toggleProjectVisibility =
    async (
      project
    ) => {

      if (
        !project?.id
      ) {

        return;
      }


      const isActive =
        project.status
        ===
        "ACTIVE";


      if (
        isActive
      ) {

        const confirmed =
          window.confirm(
            `Bạn có chắc muốn ẩn dự án "${project.name}" khỏi website?`
          );


        if (
          !confirmed
        ) {

          return;
        }
      }


      try {

        setActionId(
          project.id
        );


        setError(
          ""
        );


        if (
          isActive
        ) {

          await agentProjectApi
            .deactivate(
              project.id
            );


        } else {

          await agentProjectApi
            .update(
              project.id,
              buildPayloadFromProject(
                project,
                "ACTIVE"
              )
            );
        }


        await loadData();


      } catch (
        actionError
      ) {

        console.error(
          "Không cập nhật được trạng thái dự án:",
          actionError
        );


        setError(
          getErrorMessage(
            actionError
          )
        );


      } finally {

        setActionId(
          null
        );
      }
    };


  /* =====================================================
     IMAGES
  ===================================================== */

  const openImages =
    (project) => {

      navigate(
        `/agent/projects/${project.id}/images`
      );
    };


  /* =====================================================
     PUBLIC
  ===================================================== */

  const openPublicProject =
    (project) => {

      if (
        !project?.slug
        ||
        project.status
        !==
        "ACTIVE"
      ) {

        return;
      }


      window.open(
        `/projects/${project.slug}`,
        "_blank",
        "noopener,noreferrer"
      );
    };


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <>

      <style>
        {PROJECT_STYLES}
      </style>


      <div className="agent-project-page">

        {/* =================================================
            HEADER
        ================================================= */}

        <section className="agent-project-header">

          <div>

            <span className="agent-project-eyebrow">

              QUẢN LÝ NỘI DUNG

            </span>


            <h1>

              Dự án bất động sản

            </h1>


            <p>

              Agent có thể tạo, chỉnh sửa,
              quản lý trạng thái, tiện ích,
              thông tin Tổng quan, Mặt bằng,
              Quy mô, Giá và toàn bộ hình ảnh
              của dự án.

            </p>

          </div>


          <button
            type="button"
            className="agent-project-primary-button"
            onClick={
              openCreate
            }
          >

            <Plus
              size={19}
            />

            Thêm dự án

          </button>

        </section>


        {/* =================================================
            STATS
        ================================================= */}

        <section className="agent-project-stats">

          <StatCard
            label="Tổng dự án"
            value={
              stats.total
            }
          />


          <StatCard
            label="Đang hiển thị"
            value={
              stats.active
            }
          />


          <StatCard
            label="Sắp mở bán"
            value={
              stats.upcoming
            }
          />


          <StatCard
            label="Đang mở bán"
            value={
              stats.selling
            }
          />


          <StatCard
            label="Đã bàn giao"
            value={
              stats.handedOver
            }
          />

        </section>


        {/* =================================================
            FILTER
        ================================================= */}

        <section className="agent-project-toolbar">

          <div className="agent-project-search">

            <Search
              size={18}
            />


            <input
              type="text"
              value={
                keyword
              }
              onChange={
                (event) =>
                  setKeyword(
                    event.target.value
                  )
              }
              placeholder="Tìm tên dự án, mã dự án, địa chỉ, chủ đầu tư..."
            />

          </div>


          <select
            value={
              saleFilter
            }
            onChange={
              (event) =>
                setSaleFilter(
                  event.target.value
                )
            }
          >

            <option value="">
              Tất cả tình trạng
            </option>

            <option value="UPCOMING">
              Sắp mở bán
            </option>

            <option value="SELLING">
              Đang mở bán
            </option>

            <option value="HANDED_OVER">
              Đã bàn giao
            </option>

          </select>


          <select
            value={
              statusFilter
            }
            onChange={
              (event) =>
                setStatusFilter(
                  event.target.value
                )
            }
          >

            <option value="">
              Tất cả hiển thị
            </option>

            <option value="ACTIVE">
              Đang hiển thị
            </option>

            <option value="INACTIVE">
              Đang ẩn
            </option>

          </select>


          <button
            type="button"
            className="agent-project-refresh"
            onClick={
              loadData
            }
            disabled={
              loading
            }
          >

            <RefreshCw
              size={17}
              className={
                loading
                  ? "agent-project-spin"
                  : ""
              }
            />

            Làm mới

          </button>

        </section>


        {error && (

          <div className="agent-project-error">

            {error}

          </div>
        )}


        {/* =================================================
            TABLE
        ================================================= */}

        <section className="agent-project-list-card">

          <div className="agent-project-list-heading">

            <div>

              <h2>

                Danh sách dự án

              </h2>


              <span>

                {
                  filteredProjects.length
                }

                {" "}
                dự án

              </span>

            </div>

          </div>


          {loading
            ? (

              <LoadingState />

            )
            : filteredProjects.length
              ===
              0
              ? (

                <EmptyState
                  onCreate={
                    openCreate
                  }
                />

              )
              : (

                <div className="agent-project-table-wrap">

                  <table className="agent-project-table">

                    <thead>

                      <tr>

                        <th>
                          Ảnh đại diện
                        </th>

                        <th>
                          Dự án
                        </th>

                        <th>
                          Chủ đầu tư
                        </th>

                        <th>
                          Tình trạng
                        </th>

                        <th>
                          Hiển thị
                        </th>

                        <th>
                          Tiện ích
                        </th>

                        <th>
                          Thao tác
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {filteredProjects.map(
                        (project) => (

                          <tr
                            key={
                              project.id
                            }
                          >

                            <td>

                              <ProjectCoverImage
                                projectId={
                                  project.id
                                }
                                name={
                                  project.name
                                }
                              />

                            </td>


                            <td>

                              <div className="agent-project-name-cell">

                                <div className="agent-project-icon">

                                  <Building2
                                    size={22}
                                  />

                                </div>


                                <div>

                                  <strong>

                                    {
                                      project.name
                                    }

                                  </strong>


                                  <span>

                                    {
                                      project.projectCode
                                      ||
                                      "Chưa có mã dự án"
                                    }

                                  </span>


                                  {project.address && (

                                    <small>

                                      <MapPin
                                        size={14}
                                      />

                                      {
                                        project.address
                                      }

                                    </small>
                                  )}

                                </div>

                              </div>

                            </td>


                            <td>

                              <span className="agent-project-developer">

                                {
                                  project.developer
                                  ||
                                  "Chưa cập nhật"
                                }

                              </span>

                            </td>


                            <td>

                              <SaleBadge
                                value={
                                  project.saleStatus
                                }
                              />

                            </td>


                            <td>

                              <VisibilityBadge
                                value={
                                  project.status
                                }
                              />

                            </td>


                            <td>

                              <span className="agent-project-amenity-count">

                                {
                                  Array.isArray(
                                    project.amenities
                                  )
                                    ? project
                                        .amenities
                                        .length
                                    : 0
                                }

                                {" "}
                                tiện ích

                              </span>

                            </td>


                            <td>

                              <div className="agent-project-actions">

                                <button
                                  type="button"
                                  className="edit"
                                  onClick={
                                    () =>
                                      openEdit(
                                        project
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
                                        project
                                      )
                                  }
                                >

                                  <ImageIcon
                                    size={17}
                                  />

                                  Quản lý ảnh

                                </button>


                                {project.status
                                  ===
                                  "ACTIVE"
                                  && (

                                    <button
                                      type="button"
                                      className="view"
                                      onClick={
                                        () =>
                                          openPublicProject(
                                            project
                                          )
                                      }
                                    >

                                      <Eye
                                        size={16}
                                      />

                                      Xem website

                                    </button>
                                  )
                                }


                                <button
                                  type="button"
                                  className={
                                    project.status
                                    ===
                                    "ACTIVE"
                                      ? "danger"
                                      : "success"
                                  }
                                  disabled={
                                    actionId
                                    ===
                                    project.id
                                  }
                                  onClick={
                                    () =>
                                      toggleProjectVisibility(
                                        project
                                      )
                                  }
                                >

                                  {actionId
                                    ===
                                    project.id
                                    ? (

                                      <LoaderCircle
                                        size={16}
                                        className="agent-project-spin"
                                      />

                                    )
                                    : project.status
                                      ===
                                      "ACTIVE"
                                      ? (

                                        <EyeOff
                                          size={16}
                                        />

                                      )
                                      : (

                                        <Eye
                                          size={16}
                                        />
                                      )
                                  }


                                  {
                                    project.status
                                    ===
                                    "ACTIVE"
                                      ? "Ẩn"
                                      : "Hiện"
                                  }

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


      {/* =================================================
          MODAL
      ================================================= */}

      {formOpen && (

        <div
          className="agent-project-modal-backdrop"
          onMouseDown={
            (event) => {

              if (
                event.target
                ===
                event.currentTarget
              ) {

                closeForm();
              }
            }
          }
        >

          <div className="agent-project-modal">

            <div className="agent-project-modal-header">

              <div>

                <span>

                  {
                    editingProject
                      ? "CHỈNH SỬA DỰ ÁN"
                      : "THÊM DỰ ÁN"
                  }

                </span>


                <h2>

                  {
                    editingProject
                      ? editingProject.name
                      : "Tạo dự án mới"
                  }

                </h2>

              </div>


              <button
                type="button"
                onClick={
                  closeForm
                }
                disabled={
                  submitting
                }
              >

                <X
                  size={21}
                />

              </button>

            </div>


            <form
              className="agent-project-form"
              onSubmit={
                handleSubmit
              }
            >

              {/* =========================================
                  BASIC
              ========================================= */}

              <FormSection
                title="Thông tin cơ bản"
                description="Thông tin nhận diện và vị trí của dự án."
              >

                <div className="agent-project-form-grid">

                  <Field
                    label="Tên dự án"
                    required
                  >

                    <input
                      type="text"
                      name="name"
                      value={
                        form.name
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Ví dụ: Vinhomes Grand Park"
                    />

                  </Field>


                  <Field
                    label="Mã dự án"
                  >

                    <input
                      type="text"
                      name="projectCode"
                      value={
                        form.projectCode
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Ví dụ: VGP"
                    />

                  </Field>


                  <Field
                    label="Slug"
                    required
                    full
                  >

                    <div className="agent-project-slug-input">

                      <input
                        type="text"
                        name="slug"
                        value={
                          form.slug
                        }
                        onChange={
                          handleChange
                        }
                        placeholder="vinhomes-grand-park"
                      />


                      <button
                        type="button"
                        onClick={
                          generateSlug
                        }
                      >

                        Tạo từ tên

                      </button>

                    </div>

                  </Field>


                  <Field
                    label="Chủ đầu tư"
                  >

                    <input
                      type="text"
                      name="developer"
                      value={
                        form.developer
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Tên chủ đầu tư"
                    />

                  </Field>


                  <Field
                    label="Năm bàn giao"
                  >

                    <input
                      type="number"
                      min="1900"
                      max="2100"
                      name="handoverYear"
                      value={
                        form.handoverYear
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="2027"
                    />

                  </Field>


                  <Field
                    label="Địa chỉ"
                    full
                  >

                    <input
                      type="text"
                      name="address"
                      value={
                        form.address
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="Địa chỉ dự án"
                    />

                  </Field>


                  <Field
                    label="Latitude"
                  >

                    <input
                      type="number"
                      step="any"
                      name="latitude"
                      value={
                        form.latitude
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="10.762622"
                    />

                  </Field>


                  <Field
                    label="Longitude"
                  >

                    <input
                      type="number"
                      step="any"
                      name="longitude"
                      value={
                        form.longitude
                      }
                      onChange={
                        handleChange
                      }
                      placeholder="106.660172"
                    />

                  </Field>

                </div>

              </FormSection>


              {/* =========================================
                  STATUS
              ========================================= */}

              <FormSection
                title="Trạng thái dự án"
                description="Agent chọn tình trạng để User thấy: Sắp mở bán, Đang mở bán hoặc Đã bàn giao."
              >

                <div className="agent-project-form-grid">

                  <Field
                    label="Tình trạng dự án"
                  >

                    <select
                      name="saleStatus"
                      value={
                        form.saleStatus
                      }
                      onChange={
                        handleChange
                      }
                    >

                      {SALE_STATUS_OPTIONS.map(
                        (option) => (

                          <option
                            key={
                              option.value
                            }
                            value={
                              option.value
                            }
                          >

                            {
                              option.label
                            }

                          </option>
                        )
                      )}

                    </select>

                  </Field>


                  <Field
                    label="Hiển thị"
                  >

                    <select
                      name="status"
                      value={
                        form.status
                      }
                      onChange={
                        handleChange
                      }
                    >

                      <option value="ACTIVE">

                        Hiển thị

                      </option>


                      <option value="INACTIVE">

                        Ẩn

                      </option>

                    </select>

                  </Field>

                </div>

              </FormSection>


              {/* =========================================
                  IMAGES
              ========================================= */}

              <FormSection
                title="Hình ảnh dự án"
                description="Quản lý riêng ảnh đại diện, ảnh Tổng quan, ảnh Mặt bằng và thư viện ảnh."
              >

                <div className="agent-project-image-guide">

                  <div className="agent-project-image-guide-icon">

                    <ImageIcon
                      size={27}
                    />

                  </div>


                  <div className="agent-project-image-guide-content">

                    <strong>

                      4 nhóm hình ảnh của dự án

                    </strong>


                    <p>

                      Ảnh đại diện dùng cho danh sách dự án.
                      Ảnh Tổng quan và Mặt bằng được hiển thị
                      đúng khu vực tương ứng trên trang chi tiết.
                      Thư viện ảnh dùng cho các hình ảnh bổ sung.

                    </p>


                    <div className="agent-project-image-types">

                      <span>
                        Ảnh đại diện
                      </span>

                      <span>
                        Ảnh Tổng quan
                      </span>

                      <span>
                        Ảnh Mặt bằng
                      </span>

                      <span>
                        Thư viện ảnh
                      </span>

                    </div>

                  </div>


                  {editingProject?.id
                    ? (

                      <button
                        type="button"
                        className="agent-project-manage-images-button"
                        onClick={
                          () =>
                            openImages(
                              editingProject
                            )
                        }
                      >

                        <ImageIcon
                          size={17}
                        />

                        Quản lý ảnh dự án

                        <ChevronRight
                          size={16}
                        />

                      </button>

                    )
                    : (

                      <div className="agent-project-image-guide-note">

                        Sau khi bấm{" "}

                        <strong>
                          Tạo dự án và thêm ảnh
                        </strong>

                        , hệ thống sẽ chuyển
                        sang trang quản lý ảnh.

                      </div>
                    )
                  }

                </div>

              </FormSection>


              {/* =========================================
                  OVERVIEW
              ========================================= */}

              <FormSection
                title="Tổng quan dự án"
                description="Nội dung giới thiệu chung. Ảnh Tổng quan được quản lý riêng trong phần hình ảnh."
              >

                <Field
                  label="Nội dung tổng quan"
                  full
                >

                  <textarea
                    name="description"
                    value={
                      form.description
                    }
                    onChange={
                      handleChange
                    }
                    rows={7}
                    placeholder="Nhập nội dung tổng quan dự án..."
                  />

                </Field>

              </FormSection>


              {/* =========================================
                  FLOOR PLAN
              ========================================= */}

              <FormSection
                title="Mặt bằng"
                description="Mô tả mặt bằng và cách bố trí. Ảnh Mặt bằng được quản lý riêng trong phần hình ảnh."
              >

                <Field
                  label="Thông tin mặt bằng"
                  full
                >

                  <textarea
                    name="floorPlanInfo"
                    value={
                      form.floorPlanInfo
                    }
                    onChange={
                      handleChange
                    }
                    rows={6}
                    placeholder="Nhập thông tin mặt bằng dự án..."
                  />

                </Field>

              </FormSection>


              {/* =========================================
                  SCALE + PRICE
              ========================================= */}

              <FormSection
                title="Quy mô và Giá"
                description="Thông tin quy mô tổng thể và mức giá tham khảo."
              >

                <div className="agent-project-form-grid">

                  <Field
                    label="Quy mô"
                  >

                    <textarea
                      name="scaleInfo"
                      value={
                        form.scaleInfo
                      }
                      onChange={
                        handleChange
                      }
                      rows={6}
                      placeholder="Ví dụ: 5 block, 30 tầng, 1.200 căn..."
                    />

                  </Field>


                  <Field
                    label="Giá"
                  >

                    <textarea
                      name="priceInfo"
                      value={
                        form.priceInfo
                      }
                      onChange={
                        handleChange
                      }
                      rows={6}
                      placeholder="Ví dụ: Giá tham khảo từ 3 tỷ/căn..."
                    />

                  </Field>

                </div>

              </FormSection>


              {/* =========================================
                  AMENITIES
              ========================================= */}

              <FormSection
                title="Tiện ích"
                description="Chọn các tiện ích hiện có của dự án."
              >

                {amenities.length
                  ===
                  0
                  ? (

                    <div className="agent-project-no-amenity">

                      Chưa có tiện ích để lựa chọn.

                    </div>

                  )
                  : (

                    <div className="agent-project-amenities">

                      {amenities.map(
                        (amenity) => {

                          const checked =
                            form.amenityIds
                              .includes(
                                Number(
                                  amenity.id
                                )
                              );


                          return (

                            <button
                              key={
                                amenity.id
                              }
                              type="button"
                              className={
                                checked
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

                                {checked && (

                                  <Check
                                    size={13}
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

                <div className="agent-project-form-error">

                  {formError}

                </div>
              )}


              <div className="agent-project-form-actions">

                <button
                  type="button"
                  className="agent-project-cancel-button"
                  onClick={
                    closeForm
                  }
                  disabled={
                    submitting
                  }
                >

                  Hủy

                </button>


                <button
                  type="submit"
                  className="agent-project-save-button"
                  disabled={
                    submitting
                  }
                >

                  {submitting
                    ? (

                      <>

                        <LoaderCircle
                          size={17}
                          className="agent-project-spin"
                        />

                        Đang lưu...

                      </>

                    )
                    : (

                      <>

                        <Check
                          size={17}
                        />

                        {
                          editingProject
                            ? "Lưu thay đổi"
                            : "Tạo dự án và thêm ảnh"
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


/* =====================================================
   COVER IMAGE
===================================================== */

function ProjectCoverImage({
  projectId,
  name,
}) {

  const [
    image,
    setImage,
  ] =
    useState(null);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    imageError,
    setImageError,
  ] =
    useState(false);


  useEffect(
    () => {

      let cancelled =
        false;


      const loadCover =
        async () => {

          try {

            setLoading(
              true
            );


            setImageError(
              false
            );


            const response =
              await agentProjectApi
                .getImagesByType(
                  projectId,
                  "COVER"
                );


            if (
              cancelled
            ) {

              return;
            }


            const imageList =
              Array.isArray(
                response.data
              )
                ? response.data
                : [];


            const selected =
              imageList.find(
                (item) =>
                  item.primary
                  ===
                  true
              )
              ||
              imageList[0]
              ||
              null;


            setImage(
              selected
            );


          } catch (
            coverError
          ) {

            if (
              !cancelled
            ) {

              console.error(
                `Không tải được ảnh đại diện dự án #${projectId}:`,
                coverError
              );


              setImage(
                null
              );
            }


          } finally {

            if (
              !cancelled
            ) {

              setLoading(
                false
              );
            }
          }
        };


      if (
        projectId
      ) {

        loadCover();


      } else {

        setImage(
          null
        );


        setLoading(
          false
        );
      }


      return () => {

        cancelled =
          true;
      };

    },
    [
      projectId,
    ]
  );


  const imageUrl =
    image?.imageUrl
      ? resolveImageUrl(
          image.imageUrl
        )
      : "";


  if (
    imageUrl
    &&
    !imageError
  ) {

    return (

      <div className="agent-project-cover">

        <img
          src={
            imageUrl
          }
          alt={
            name
            ||
            "Ảnh đại diện dự án"
          }
          loading="lazy"
          onError={
            () =>
              setImageError(
                true
              )
          }
        />


        <span>

          Ảnh đại diện

        </span>

      </div>
    );
  }


  return (

    <div
      className={
        `agent-project-cover agent-project-cover-empty ${
          loading
            ? "loading"
            : ""
        }`
      }
    >

      {loading
        ? (

          <LoaderCircle
            size={22}
            className="agent-project-spin"
          />

        )
        : (

          <ImageIcon
            size={25}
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


/* =====================================================
   STAT
===================================================== */

function StatCard({
  label,
  value,
}) {

  return (

    <div className="agent-project-stat">

      <span>

        {label}

      </span>


      <strong>

        {value}

      </strong>

    </div>
  );
}


/* =====================================================
   FIELD
===================================================== */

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
          ? "agent-project-field full"
          : "agent-project-field"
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


/* =====================================================
   FORM SECTION
===================================================== */

function FormSection({
  title,
  description,
  children,
}) {

  return (

    <section className="agent-project-form-section">

      <div className="agent-project-form-section-title">

        <h3>

          {title}

        </h3>


        <p>

          {description}

        </p>

      </div>


      <div className="agent-project-form-section-content">

        {children}

      </div>

    </section>
  );
}


/* =====================================================
   SALE BADGE
===================================================== */

function SaleBadge({
  value,
}) {

  const config = {

    UPCOMING: {
      label: "Sắp mở bán",
      className: "upcoming",
    },

    SELLING: {
      label: "Đang mở bán",
      className: "selling",
    },

    HANDED_OVER: {
      label: "Đã bàn giao",
      className: "handed-over",
    },
  };


  const current =
    config[value]
    ||
    config.UPCOMING;


  return (

    <span
      className={
        `agent-project-sale-badge ${current.className}`
      }
    >

      {
        current.label
      }

    </span>
  );
}


/* =====================================================
   VISIBILITY
===================================================== */

function VisibilityBadge({
  value,
}) {

  const active =
    value
    ===
    "ACTIVE";


  return (

    <span
      className={
        active
          ? "agent-project-visibility active"
          : "agent-project-visibility inactive"
      }
    >

      <span />


      {
        active
          ? "Đang hiển thị"
          : "Đang ẩn"
      }

    </span>
  );
}


/* =====================================================
   LOADING
===================================================== */

function LoadingState() {

  return (

    <div className="agent-project-state">

      <LoaderCircle
        size={30}
        className="agent-project-spin"
      />


      <strong>

        Đang tải dự án...

      </strong>

    </div>
  );
}


/* =====================================================
   EMPTY
===================================================== */

function EmptyState({
  onCreate,
}) {

  return (

    <div className="agent-project-state">

      <div className="agent-project-empty-icon">

        <Building2
          size={30}
        />

      </div>


      <strong>

        Chưa có dự án phù hợp

      </strong>


      <p>

        Bạn có thể thêm dự án mới
        hoặc thay đổi bộ lọc.

      </p>


      <button
        type="button"
        onClick={
          onCreate
        }
      >

        <Plus
          size={17}
        />

        Thêm dự án

        <ChevronRight
          size={16}
        />

      </button>

    </div>
  );
}


/* =====================================================
   PAYLOAD
===================================================== */

function buildPayload(
  form
) {

  return {

    name:
      form.name.trim(),

    slug:
      form.slug.trim(),

    projectCode:
      emptyToNull(
        form.projectCode
      ),

    address:
      emptyToNull(
        form.address
      ),

    developer:
      emptyToNull(
        form.developer
      ),

    latitude:
      toNullableNumber(
        form.latitude
      ),

    longitude:
      toNullableNumber(
        form.longitude
      ),

    description:
      emptyToNull(
        form.description
      ),

    floorPlanInfo:
      emptyToNull(
        form.floorPlanInfo
      ),

    scaleInfo:
      emptyToNull(
        form.scaleInfo
      ),

    priceInfo:
      emptyToNull(
        form.priceInfo
      ),

    /*
     * Backend hiện vẫn còn trường legalInfo.
     * Frontend đã bỏ hoàn toàn mục Pháp lý dự án,
     * nên luôn gửi null để giữ tương thích request.
     */
    legalInfo:
      null,

    handoverYear:
      toNullableInteger(
        form.handoverYear
      ),

    saleStatus:
      form.saleStatus
      ||
      "UPCOMING",

    status:
      form.status
      ||
      "ACTIVE",

    amenityIds:
      Array.isArray(
        form.amenityIds
      )
        ? form.amenityIds
        : [],
  };
}


function buildPayloadFromProject(
  project,
  status
) {

  return {

    name:
      project.name,

    slug:
      project.slug,

    projectCode:
      project.projectCode
      ??
      null,

    address:
      project.address
      ??
      null,

    developer:
      project.developer
      ??
      null,

    latitude:
      project.latitude
      ??
      null,

    longitude:
      project.longitude
      ??
      null,

    description:
      project.description
      ??
      null,

    floorPlanInfo:
      project.floorPlanInfo
      ??
      null,

    scaleInfo:
      project.scaleInfo
      ??
      null,

    priceInfo:
      project.priceInfo
      ??
      null,

    legalInfo:
      null,

    handoverYear:
      project.handoverYear
      ??
      null,

    saleStatus:
      project.saleStatus
      ||
      "UPCOMING",

    status,

    amenityIds:
      Array.isArray(
        project.amenities
      )
        ? project.amenities
            .map(
              (item) =>
                Number(
                  item.id
                )
            )
        : [],
  };
}


/* =====================================================
   HELPERS
===================================================== */

function emptyToNull(
  value
) {

  if (
    value
    ===
    null
    ||
    value
    ===
    undefined
  ) {

    return null;
  }


  const normalized =
    String(
      value
    )
      .trim();


  return normalized
    ? normalized
    : null;
}


function toNullableNumber(
  value
) {

  if (
    value
    ===
    ""
    ||
    value
    ===
    null
    ||
    value
    ===
    undefined
  ) {

    return null;
  }


  const number =
    Number(
      value
    );


  return Number.isFinite(
    number
  )
    ? number
    : null;
}


function toNullableInteger(
  value
) {

  if (
    value
    ===
    ""
    ||
    value
    ===
    null
    ||
    value
    ===
    undefined
  ) {

    return null;
  }


  const number =
    Number.parseInt(
      value,
      10
    );


  return Number.isFinite(
    number
  )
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
    .normalize(
      "NFD"
    )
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
    data?.error
  ) {

    return data.error;
  }


  if (
    data?.errors
    &&
    typeof data.errors
    ===
    "object"
  ) {

    const firstError =
      Object.values(
        data.errors
      )[0];


    if (
      firstError
    ) {

      return String(
        firstError
      );
    }
  }


  return (
    error?.message
    ||
    "Đã xảy ra lỗi. Vui lòng thử lại."
  );
}


/* =====================================================
   STYLE
===================================================== */

const PROJECT_STYLES = `

.agent-project-page {
  --pj-red: #d71920;
  --pj-red-dark: #b10e15;
  --pj-red-deep: #941017;
  --pj-red-soft: #fff1f2;
  --pj-red-softer: #fff8f8;
  --pj-red-border: #efcfd2;

  --pj-dark: #252525;
  --pj-text: #515151;
  --pj-muted: #888888;
  --pj-light: #a6a6a6;

  --pj-border: #e8e8e8;
  --pj-border-soft: #f0f0f0;

  --pj-surface: #ffffff;
  --pj-surface-soft: #fafafa;


  width: 100%;


  display: flex;

  flex-direction: column;


  gap: 22px;


  color:
    var(--pj-text);


  font-size: 14px;
}


/* =====================================================
   HEADER
===================================================== */

.agent-project-header {

  position: relative;

  isolation: isolate;

  overflow: hidden;


  display: flex;

  align-items: flex-start;

  justify-content: space-between;


  gap: 28px;


  padding:
    30px
    32px;


  border:
    1px solid
    #ead9da;


  border-radius: 18px;


  background:
    linear-gradient(
      135deg,
      #ffffff 0%,
      #ffffff 66%,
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


.agent-project-header::before {

  content: "";


  position: absolute;

  z-index: -1;


  width: 300px;

  height: 300px;


  top: -145px;

  right: -95px;


  border:
    46px solid
    rgba(
      215,
      25,
      32,
      .032
    );


  border-radius: 50%;
}


.agent-project-header::after {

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
      var(--pj-red),
      var(--pj-red-dark)
    );
}


.agent-project-eyebrow {

  display: inline-flex;

  align-items: center;


  min-height: 27px;


  padding:
    0
    10px;


  border:
    1px solid
    var(--pj-red-border);


  border-radius: 999px;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);


  font-size: 9px;

  font-weight: 900;

  letter-spacing: .14em;
}


.agent-project-header h1 {

  margin:
    11px
    0
    9px;


  color:
    var(--pj-dark);


  font-size: 31px;

  font-weight: 900;

  line-height: 1.18;

  letter-spacing: -.032em;
}


.agent-project-header p {

  max-width: 760px;


  margin: 0;


  color: #777777;


  font-size: 12px;

  line-height: 1.75;
}


.agent-project-primary-button {

  min-height: 49px;


  flex-shrink: 0;


  display: inline-flex;

  align-items: center;

  justify-content: center;


  gap: 8px;


  padding:
    0
    20px;


  border:
    1px solid
    var(--pj-red);


  border-radius: 11px;


  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--pj-red)
    );


  color: #ffffff;


  font-family: inherit;

  font-size: 12px;

  font-weight: 850;


  cursor: pointer;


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


.agent-project-primary-button:hover {

  transform:
    translateY(-2px);


  background:
    var(--pj-red-dark);


  box-shadow:
    0 13px 26px
    rgba(
      215,
      25,
      32,
      .24
    );
}


/* =====================================================
   STATS
===================================================== */

.agent-project-stats {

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


.agent-project-stat {

  position: relative;

  overflow: hidden;


  min-width: 0;


  padding:
    18px
    19px
    17px;


  border:
    1px solid
    var(--pj-border);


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


.agent-project-stat::before {

  content: "";


  position: absolute;


  left: 0;

  top: 0;

  bottom: 0;


  width: 3px;


  background:
    var(--pj-red);
}


.agent-project-stat::after {

  content: "";


  position: absolute;


  width: 88px;

  height: 88px;


  top: -44px;

  right: -43px;


  border-radius: 50%;


  background:
    rgba(
      215,
      25,
      32,
      .038
    );
}


.agent-project-stat:hover {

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


.agent-project-stat span {

  position: relative;

  z-index: 1;


  display: block;


  color: #888888;


  font-size: 9px;

  font-weight: 800;

  letter-spacing: .035em;
}


.agent-project-stat strong {

  position: relative;

  z-index: 1;


  display: block;


  margin-top: 8px;


  color:
    var(--pj-dark);


  font-size: 27px;

  font-weight: 900;

  line-height: 1;

  letter-spacing: -.035em;
}


/* =====================================================
   TOOLBAR
===================================================== */

.agent-project-toolbar {

  display: flex;

  align-items: center;


  gap: 10px;


  padding: 12px;


  border:
    1px solid
    var(--pj-border);


  border-radius: 14px;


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


.agent-project-search {

  min-height: 44px;


  flex: 1;


  display: flex;

  align-items: center;


  gap: 9px;


  padding:
    0
    13px;


  border:
    1px solid
    #e2e2e2;


  border-radius: 10px;


  background: #fafafa;


  color: #9b9b9b;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-project-search svg {

  flex-shrink: 0;


  color:
    var(--pj-red);
}


.agent-project-search:focus-within {

  border-color:
    #e5aeb2;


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


.agent-project-search input {

  width: 100%;


  border: 0;

  outline: 0;


  background: transparent;


  color: #3f3f3f;


  font-family: inherit;

  font-size: 12px;
}


.agent-project-search input::placeholder {

  color: #aaaaaa;
}


.agent-project-toolbar select,
.agent-project-refresh {

  min-height: 44px;


  border:
    1px solid
    #e2e2e2;


  border-radius: 10px;


  background: #fafafa;


  color: #555555;


  font-family: inherit;

  font-size: 10.5px;

  font-weight: 750;


  transition:
    border-color .18s ease,
    color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-project-toolbar select {

  max-width: 190px;


  padding:
    0
    31px
    0
    12px;


  outline: none;


  cursor: pointer;
}


.agent-project-toolbar select:focus {

  border-color:
    #e5aeb2;


  background: #ffffff;


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .05
    );
}


.agent-project-refresh {

  display: inline-flex;

  align-items: center;

  justify-content: center;


  gap: 7px;


  padding:
    0
    13px;


  background: #ffffff;


  cursor: pointer;
}


.agent-project-refresh svg {

  color:
    var(--pj-red);
}


.agent-project-refresh:hover {

  border-color:
    #e6b5b8;


  background:
    var(--pj-red-softer);


  color:
    var(--pj-red);
}


/* =====================================================
   ERROR
===================================================== */

.agent-project-error,
.agent-project-form-error {

  padding:
    13px
    15px;


  border:
    1px solid
    #f3c1c5;


  border-radius: 10px;


  background: #fff5f5;


  color: #b42318;


  font-size: 11px;

  font-weight: 650;

  line-height: 1.6;
}


/* =====================================================
   LIST
===================================================== */

.agent-project-list-card {

  overflow: hidden;


  border:
    1px solid
    var(--pj-border);


  border-radius: 16px;


  background: #ffffff;


  box-shadow:
    0 8px 28px
    rgba(
      50,
      28,
      29,
      .04
    );
}


.agent-project-list-heading {

  position: relative;


  padding:
    19px
    22px;


  border-bottom:
    1px solid
    var(--pj-border-soft);


  background:
    linear-gradient(
      90deg,
      #ffffff,
      #fffafa
    );
}


.agent-project-list-heading::before {

  content: "";


  position: absolute;


  left: 0;

  top: 17px;

  bottom: 17px;


  width: 3px;


  border-radius:
    0
    999px
    999px
    0;


  background:
    var(--pj-red);
}


.agent-project-list-heading h2 {

  margin: 0;


  color:
    var(--pj-dark);


  font-size: 17px;

  font-weight: 900;

  letter-spacing: -.018em;
}


.agent-project-list-heading span {

  display: block;


  margin-top: 5px;


  color: #909090;


  font-size: 10px;
}


.agent-project-table-wrap {

  overflow-x: auto;


  scrollbar-color:
    #d8d8d8
    #f6f6f6;


  scrollbar-width: thin;
}


.agent-project-table-wrap::-webkit-scrollbar {

  height: 9px;
}


.agent-project-table-wrap::-webkit-scrollbar-track {

  background: #f7f7f7;
}


.agent-project-table-wrap::-webkit-scrollbar-thumb {

  border:
    2px solid
    #f7f7f7;


  border-radius: 999px;


  background: #d7d7d7;
}


.agent-project-table {

  width: 100%;


  min-width: 1360px;


  border-collapse: collapse;
}


.agent-project-table th {

  padding:
    13px
    15px;


  border-bottom:
    1px solid
    #ecdfe0;


  background: #fff7f7;


  color: #7b6668;


  font-size: 9px;

  font-weight: 900;

  letter-spacing: .055em;


  text-align: left;

  text-transform: uppercase;


  white-space: nowrap;
}


.agent-project-table td {

  padding:
    15px;


  border-bottom:
    1px solid
    #f0f0f0;


  color: #555555;


  vertical-align: middle;


  transition:
    background .16s ease;
}


.agent-project-table tbody tr:last-child td {

  border-bottom: 0;
}


.agent-project-table tbody tr:hover td {

  background: #fffafa;
}


/* =====================================================
   COVER IMAGE
===================================================== */

.agent-project-cover {

  position: relative;


  width: 132px;

  height: 88px;


  overflow: hidden;


  border:
    1px solid
    #e6d7d8;


  border-radius: 11px;


  background: #f7f2f2;


  box-shadow:
    0 4px 12px
    rgba(
      35,
      25,
      25,
      .05
    );
}


.agent-project-cover img {

  width: 100%;

  height: 100%;


  display: block;


  object-fit: cover;


  transition:
    transform .3s ease;
}


.agent-project-table tbody tr:hover
.agent-project-cover img {

  transform:
    scale(1.035);
}


.agent-project-cover > span {

  position: absolute;


  left: 7px;

  bottom: 7px;


  padding:
    4px
    7px;


  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .24
    );


  border-radius: 999px;


  background:
    rgba(
      44,
      27,
      28,
      .78
    );


  color: #ffffff;


  font-size: 8px;

  font-weight: 800;


  backdrop-filter:
    blur(6px);
}


.agent-project-cover-empty {

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;


  gap: 7px;


  border-style: dashed;


  background: #fffafa;


  color: #a98285;
}


.agent-project-cover-empty > span {

  position: static;


  padding: 0;


  border: 0;


  background: transparent;


  color: #a98285;


  font-size: 9px;


  backdrop-filter: none;
}


.agent-project-cover-empty.loading {

  background: #fffafa;
}


/* =====================================================
   PROJECT INFO
===================================================== */

.agent-project-name-cell {

  min-width: 285px;


  display: flex;

  align-items: center;


  gap: 11px;
}


.agent-project-icon {

  width: 43px;

  height: 43px;


  flex-shrink: 0;


  display: grid;

  place-items: center;


  border:
    1px solid
    #f0cfd2;


  border-radius: 10px;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


.agent-project-name-cell strong {

  display: block;


  color: #303030;


  font-size: 12.5px;

  font-weight: 850;

  line-height: 1.45;
}


.agent-project-name-cell span {

  display: block;


  margin-top: 4px;


  color: #929292;


  font-size: 9.5px;
}


.agent-project-name-cell small {

  max-width: 310px;


  display: flex;

  align-items: flex-start;


  gap: 5px;


  margin-top: 6px;


  color: #7e7e7e;


  font-size: 9.5px;

  line-height: 1.5;
}


.agent-project-name-cell small svg {

  flex-shrink: 0;


  margin-top: 1px;


  color:
    var(--pj-red);
}


.agent-project-developer,
.agent-project-amenity-count {

  color: #5e5e5e;


  font-size: 10.5px;

  line-height: 1.5;
}


.agent-project-amenity-count {

  display: inline-flex;

  align-items: center;


  min-height: 28px;


  padding:
    0
    9px;


  border:
    1px solid
    #ededed;


  border-radius: 999px;


  background: #fafafa;


  color: #6d6d6d;


  font-weight: 750;
}


/* =====================================================
   BADGES
===================================================== */

.agent-project-sale-badge {

  min-height: 29px;


  display: inline-flex;

  align-items: center;

  justify-content: center;


  padding:
    0
    10px;


  border:
    1px solid
    transparent;


  border-radius: 999px;


  font-size: 9.5px;

  font-weight: 850;


  white-space: nowrap;
}


.agent-project-sale-badge.upcoming {

  border-color:
    #efd9ba;


  background: #fffaf2;


  color: #9d661e;
}


.agent-project-sale-badge.selling {

  border-color:
    #efc4c7;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


.agent-project-sale-badge.handed-over {

  border-color:
    #e1d7d8;


  background: #faf7f7;


  color: #745e60;
}


.agent-project-visibility {

  min-height: 28px;


  display: inline-flex;

  align-items: center;


  gap: 6px;


  padding:
    0
    9px;


  border:
    1px solid
    #ececec;


  border-radius: 999px;


  background: #ffffff;


  font-size: 9px;

  font-weight: 800;


  white-space: nowrap;
}


.agent-project-visibility > span {

  width: 7px;

  height: 7px;


  flex-shrink: 0;


  border-radius: 50%;
}


.agent-project-visibility.active {

  border-color:
    #efc4c7;


  background: #fff7f7;


  color:
    var(--pj-red);
}


.agent-project-visibility.active > span {

  background:
    var(--pj-red);


  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .08
    );
}


.agent-project-visibility.inactive {

  color: #858585;
}


.agent-project-visibility.inactive > span {

  background: #b8b8b8;
}


/* =====================================================
   ACTIONS
===================================================== */

.agent-project-actions {

  min-width: 330px;


  display: flex;

  align-items: center;

  flex-wrap: wrap;


  gap: 6px;
}


.agent-project-actions button {

  min-height: 34px;


  display: inline-flex;

  align-items: center;

  justify-content: center;


  gap: 5px;


  padding:
    0
    9px;


  border:
    1px solid
    #e3e3e3;


  border-radius: 8px;


  background: #ffffff;


  color: #606060;


  font-family: inherit;

  font-size: 9px;

  font-weight: 800;


  cursor: pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    transform .18s ease;
}


.agent-project-actions button:hover {

  transform:
    translateY(-1px);


  border-color:
    #e5adb1;


  background:
    var(--pj-red-softer);


  color:
    var(--pj-red);
}


.agent-project-actions button.edit {

  border-color:
    #edc9cc;


  background: #fffafa;


  color:
    var(--pj-red);
}


.agent-project-actions button.images {

  border-color:
    #efcfd2;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


.agent-project-actions button.view {

  border-color:
    #dddddd;


  background: #ffffff;


  color: #555555;
}


.agent-project-actions button.view:hover {

  border-color:
    #e5adb1;


  background: #fffafa;


  color:
    var(--pj-red);
}


.agent-project-actions button.danger {

  color: #a9434c;
}


.agent-project-actions button.danger:hover {

  border-color:
    #efb8bd;


  background: #fff1f2;


  color: #c81720;
}


.agent-project-actions button.success {

  border-color:
    #e2c5c8;


  background: #fffafa;


  color:
    var(--pj-red);
}


.agent-project-actions button.success:hover {

  border-color:
    var(--pj-red);


  background:
    var(--pj-red);


  color: #ffffff;
}


/* =====================================================
   STATE
===================================================== */

.agent-project-state {

  min-height: 290px;


  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;


  padding: 32px;


  color: #8c8c8c;


  text-align: center;
}


.agent-project-state > strong {

  margin-top: 11px;


  color: #3e3e3e;


  font-size: 13px;

  font-weight: 850;
}


.agent-project-state > p {

  margin:
    7px
    0
    0;


  font-size: 10px;
}


.agent-project-state > button {

  min-height: 40px;


  display: inline-flex;

  align-items: center;


  gap: 6px;


  margin-top: 16px;


  padding:
    0
    13px;


  border:
    1px solid
    var(--pj-red);


  border-radius: 9px;


  background:
    var(--pj-red);


  color: #ffffff;


  font-family: inherit;

  font-size: 10px;

  font-weight: 850;


  cursor: pointer;


  box-shadow:
    0 6px 15px
    rgba(
      215,
      25,
      32,
      .14
    );
}


.agent-project-empty-icon {

  width: 58px;

  height: 58px;


  display: grid;

  place-items: center;


  border:
    1px solid
    #efcfd2;


  border-radius: 15px;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


/* =====================================================
   MODAL
===================================================== */

.agent-project-modal-backdrop {

   --pj-red: #d71920;
  --pj-red-dark: #b10e15;
  --pj-red-deep: #941017;
  --pj-red-soft: #fff1f2;
  --pj-red-softer: #fff8f8;
  --pj-red-border: #efcfd2;

  --pj-dark: #252525;
  --pj-text: #515151;
  --pj-muted: #888888;
  --pj-light: #a6a6a6;

  --pj-border: #e8e8e8;
  --pj-border-soft: #f0f0f0;

  --pj-surface: #ffffff;
  --pj-surface-soft: #fafafa;

  position: fixed;


  inset: 0;


  z-index: 1000;


  display: flex;

  align-items: center;

  justify-content: center;


  padding: 22px;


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


.agent-project-modal {

  width:
    min(
      1080px,
      100%
    );


  max-height:
    calc(
      100vh - 44px
    );


  overflow: hidden;


  display: flex;

  flex-direction: column;


  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .48
    );


  border-radius: 18px;


  background: #ffffff;


  box-shadow:
    0 30px 90px
    rgba(
      0,
      0,
      0,
      .30
    );
}


.agent-project-modal-header {

  position: relative;


  flex-shrink: 0;


  display: flex;

  align-items: center;

  justify-content: space-between;


  gap: 20px;


  padding:
    20px
    24px;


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


.agent-project-modal-header::before {

  content: "";


  position: absolute;


  left: 0;

  top: 0;

  right: 0;


  height: 3px;


  background:
    linear-gradient(
      90deg,
      var(--pj-red-dark),
      var(--pj-red),
      #ef5057
    );
}


.agent-project-modal-header span {

  color:
    var(--pj-red);


  font-size: 8.5px;

  font-weight: 900;

  letter-spacing: .12em;
}


.agent-project-modal-header h2 {

  margin:
    5px
    0
    0;


  color:
    var(--pj-dark);


  font-size: 20px;

  font-weight: 900;

  letter-spacing: -.02em;
}


.agent-project-modal-header > button {

  width: 39px;

  height: 39px;


  display: grid;

  place-items: center;


  border:
    1px solid
    #e5e5e5;


  border-radius: 9px;


  background: #ffffff;


  color: #777777;


  cursor: pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    transform .18s ease;
}


.agent-project-modal-header > button:hover {

  transform:
    rotate(3deg);


  border-color:
    #edc5c8;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


/* =====================================================
   FORM
===================================================== */

.agent-project-form {

  overflow-y: auto;


  padding:
    0
    24px
    24px;


  scrollbar-color:
    #d5d5d5
    #f7f7f7;


  scrollbar-width: thin;
}


.agent-project-form::-webkit-scrollbar {

  width: 9px;
}


.agent-project-form::-webkit-scrollbar-track {

  background: #fafafa;
}


.agent-project-form::-webkit-scrollbar-thumb {

  border:
    2px solid
    #fafafa;


  border-radius: 999px;


  background: #d5d5d5;
}


.agent-project-form-section {

  display: grid;


  grid-template-columns:
    220px
    minmax(
      0,
      1fr
    );


  gap: 28px;


  padding:
    25px
    0;


  border-bottom:
    1px solid
    #eeeeee;
}


.agent-project-form-section:last-of-type {

  border-bottom: 0;
}


.agent-project-form-section-title {

  position: relative;


  padding-left: 13px;
}


.agent-project-form-section-title::before {

  content: "";


  position: absolute;


  left: 0;

  top: 1px;


  width: 3px;

  height: 34px;


  border-radius: 999px;


  background:
    var(--pj-red);
}


.agent-project-form-section-title h3 {

  margin: 0;


  color: #353535;


  font-size: 13px;

  font-weight: 900;

  letter-spacing: -.01em;
}


.agent-project-form-section-title p {

  margin:
    7px
    0
    0;


  color: #8c8c8c;


  font-size: 9.5px;

  line-height: 1.65;
}


.agent-project-form-grid {

  display: grid;


  grid-template-columns:
    repeat(
      2,
      minmax(
        0,
        1fr
      )
    );


  gap: 14px;
}


.agent-project-field {

  min-width: 0;


  display: flex;

  flex-direction: column;


  gap: 7px;
}


.agent-project-field.full {

  grid-column:
    1 / -1;
}


.agent-project-field > span {

  color: #4f4f4f;


  font-size: 10.5px;

  font-weight: 800;
}


.agent-project-field > span em {

  margin-left: 3px;


  color:
    var(--pj-red);


  font-style: normal;
}


.agent-project-field input,
.agent-project-field select,
.agent-project-field textarea {

  width: 100%;


  box-sizing:
    border-box;


  border:
    1px solid
    #dedede;


  border-radius: 9px;


  outline: none;


  background: #fbfbfb;


  color: #3d3d3d;


  font-family: inherit;

  font-size: 11.5px;


  transition:
    border-color .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.agent-project-field input,
.agent-project-field select {

  min-height: 44px;


  padding:
    0
    12px;
}


.agent-project-field textarea {

  min-height: 108px;


  padding:
    11px
    12px;


  resize: vertical;


  line-height: 1.7;
}


.agent-project-field input::placeholder,
.agent-project-field textarea::placeholder {

  color: #ababab;
}


.agent-project-field input:focus,
.agent-project-field select:focus,
.agent-project-field textarea:focus {

  border-color:
    #df9da2;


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


/* =====================================================
   SLUG
===================================================== */

.agent-project-slug-input {

  display: flex;


  gap: 8px;
}


.agent-project-slug-input input {

  flex: 1;
}


.agent-project-slug-input button {

  flex-shrink: 0;


  padding:
    0
    13px;


  border:
    1px solid
    #e8bfc2;


  border-radius: 9px;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);


  font-family: inherit;

  font-size: 9.5px;

  font-weight: 850;


  cursor: pointer;


  transition:
    background .18s ease,
    color .18s ease,
    border-color .18s ease;
}


.agent-project-slug-input button:hover {

  border-color:
    var(--pj-red);


  background:
    var(--pj-red);


  color: #ffffff;
}


/* =====================================================
   IMAGE GUIDE
===================================================== */

.agent-project-image-guide {

  display: grid;


  grid-template-columns:
    auto
    minmax(
      0,
      1fr
    )
    auto;


  align-items: center;


  gap: 15px;


  padding: 17px;


  border:
    1px solid
    #edd6d8;


  border-radius: 13px;


  background:
    linear-gradient(
      135deg,
      #ffffff,
      #fff7f7
    );
}


.agent-project-image-guide-icon {

  width: 53px;

  height: 53px;


  display: grid;

  place-items: center;


  border-radius: 12px;


  background:
    var(--pj-red);


  color: #ffffff;


  box-shadow:
    0 8px 18px
    rgba(
      215,
      25,
      32,
      .16
    );
}


.agent-project-image-guide-content {

  min-width: 0;
}


.agent-project-image-guide-content strong {

  display: block;


  color: #383838;


  font-size: 12.5px;

  font-weight: 850;
}


.agent-project-image-guide-content p {

  max-width: 650px;


  margin:
    6px
    0
    0;


  color: #848484;


  font-size: 9.5px;

  line-height: 1.7;
}


.agent-project-image-types {

  display: flex;

  flex-wrap: wrap;


  gap: 6px;


  margin-top: 10px;
}


.agent-project-image-types span {

  display: inline-flex;

  align-items: center;


  min-height: 25px;


  padding:
    0
    8px;


  border:
    1px solid
    #ead3d5;


  border-radius: 999px;


  background: #ffffff;


  color: #765f61;


  font-size: 8px;

  font-weight: 750;
}


.agent-project-manage-images-button {

  min-height: 42px;


  display: inline-flex;

  align-items: center;

  justify-content: center;


  gap: 6px;


  padding:
    0
    13px;


  border:
    1px solid
    var(--pj-red);


  border-radius: 9px;


  background:
    var(--pj-red);


  color: #ffffff;


  font-family: inherit;

  font-size: 9.5px;

  font-weight: 850;


  white-space: nowrap;


  cursor: pointer;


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


.agent-project-manage-images-button:hover {

  transform:
    translateY(-1px);


  background:
    var(--pj-red-dark);
}


.agent-project-image-guide-note {

  max-width: 220px;


  padding:
    10px
    11px;


  border:
    1px dashed
    #e7bfc2;


  border-radius: 9px;


  background: #ffffff;


  color: #796768;


  font-size: 9px;

  line-height: 1.6;
}


.agent-project-image-guide-note strong {

  color:
    var(--pj-red);
}


/* =====================================================
   AMENITIES
===================================================== */

.agent-project-amenities {

  display: flex;

  flex-wrap: wrap;


  gap: 7px;
}


.agent-project-amenities button {

  min-height: 37px;


  display: inline-flex;

  align-items: center;


  gap: 7px;


  padding:
    0
    11px;


  border:
    1px solid
    #e2e2e2;


  border-radius: 8px;


  background: #ffffff;


  color: #676767;


  font-family: inherit;

  font-size: 9.5px;

  font-weight: 750;


  cursor: pointer;


  transition:
    border-color .18s ease,
    background .18s ease,
    color .18s ease;
}


.agent-project-amenities button:hover {

  border-color:
    #e8b8bc;


  background: #fffafa;


  color:
    var(--pj-red);
}


.agent-project-amenities button > span {

  width: 17px;

  height: 17px;


  display: grid;

  place-items: center;


  border:
    1px solid
    #d1d1d1;


  border-radius: 5px;


  background: #ffffff;


  color: #ffffff;
}


.agent-project-amenities button.selected {

  border-color:
    #e2aeb2;


  background:
    var(--pj-red-soft);


  color:
    var(--pj-red);
}


.agent-project-amenities
button.selected
>
span {

  border-color:
    var(--pj-red);


  background:
    var(--pj-red);
}


.agent-project-no-amenity {

  padding: 13px;


  border:
    1px dashed
    #dedede;


  border-radius: 9px;


  background: #fafafa;


  color: #8c8c8c;


  font-size: 9.5px;
}


/* =====================================================
   FORM ACTION
===================================================== */

.agent-project-form-actions {

  position: sticky;


  bottom: 0;


  z-index: 5;


  display: flex;

  align-items: center;

  justify-content: flex-end;


  gap: 9px;


  margin:
    0
    -24px
    -24px;


  padding:
    15px
    24px;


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


.agent-project-cancel-button,
.agent-project-save-button {

  min-height: 44px;


  display: inline-flex;

  align-items: center;

  justify-content: center;


  gap: 7px;


  padding:
    0
    18px;


  border-radius: 9px;


  font-family: inherit;

  font-size: 10px;

  font-weight: 850;


  cursor: pointer;


  transition:
    transform .18s ease,
    border-color .18s ease,
    background .18s ease,
    color .18s ease,
    box-shadow .18s ease;
}


.agent-project-cancel-button {

  border:
    1px solid
    #dddddd;


  background: #ffffff;


  color: #666666;
}


.agent-project-cancel-button:hover {

  border-color:
    #d0d0d0;


  background: #f8f8f8;
}


.agent-project-save-button {

  border:
    1px solid
    var(--pj-red);


  background:
    linear-gradient(
      135deg,
      #e2232b,
      var(--pj-red)
    );


  color: #ffffff;


  box-shadow:
    0 7px 18px
    rgba(
      215,
      25,
      32,
      .17
    );
}


.agent-project-save-button:hover {

  transform:
    translateY(-1px);


  background:
    var(--pj-red-dark);


  box-shadow:
    0 10px 22px
    rgba(
      215,
      25,
      32,
      .22
    );
}


.agent-project-save-button:disabled,
.agent-project-cancel-button:disabled,
.agent-project-refresh:disabled,
.agent-project-actions button:disabled,
.agent-project-modal-header > button:disabled {

  opacity: .48;


  cursor: not-allowed;
}


/* =====================================================
   SPINNER
===================================================== */

.agent-project-spin {

  animation:
    agentProjectSpin
    .8s
    linear
    infinite;
}


@keyframes agentProjectSpin {

  to {

    transform:
      rotate(
        360deg
      );
  }
}


/* =====================================================
   RESPONSIVE
===================================================== */

@media (
  max-width: 1150px
) {

  .agent-project-stats {

    grid-template-columns:
      repeat(
        3,
        minmax(
          0,
          1fr
        )
      );
  }


  .agent-project-toolbar {

    flex-wrap: wrap;
  }


  .agent-project-search {

    flex-basis: 100%;
  }


  .agent-project-image-guide {

    grid-template-columns:
      auto
      minmax(
        0,
        1fr
      );
  }


  .agent-project-manage-images-button,
  .agent-project-image-guide-note {

    grid-column:
      1 / -1;


    max-width: none;
  }
}


@media (
  max-width: 820px
) {

  .agent-project-header {

    flex-direction: column;
  }


  .agent-project-stats {

    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }


  .agent-project-form-section {

    grid-template-columns:
      1fr;


    gap: 17px;
  }


  .agent-project-form-section-title {

    padding-left: 11px;
  }
}


@media (
  max-width: 620px
) {

  .agent-project-page {

    gap: 18px;
  }


  .agent-project-header {

    padding:
      22px
      20px;
  }


  .agent-project-header h1 {

    font-size: 26px;
  }


  .agent-project-primary-button {

    width: 100%;
  }


  .agent-project-stats {

    grid-template-columns:
      1fr
      1fr;


    gap: 9px;
  }


  .agent-project-stat {

    padding: 16px;
  }


  .agent-project-stat strong {

    font-size: 24px;
  }


  .agent-project-toolbar {

    padding: 10px;
  }


  .agent-project-toolbar select,
  .agent-project-refresh {

    width: 100%;


    max-width: none;
  }


  .agent-project-form-grid {

    grid-template-columns: 1fr;
  }


  .agent-project-field.full {

    grid-column: auto;
  }


  .agent-project-modal-backdrop {

    padding: 8px;
  }


  .agent-project-modal {

    max-height:
      calc(
        100vh - 16px
      );


    border-radius: 12px;
  }


  .agent-project-form {

    padding:
      0
      15px
      18px;
  }


  .agent-project-modal-header {

    padding:
      16px
      15px;
  }


  .agent-project-modal-header h2 {

    font-size: 17px;
  }


  .agent-project-slug-input {

    flex-direction: column;
  }


  .agent-project-slug-input button {

    min-height: 40px;
  }


  .agent-project-image-guide {

    grid-template-columns: 1fr;
  }


  .agent-project-form-actions {

    flex-direction: column-reverse;


    margin:
      0
      -15px
      -18px;


    padding:
      13px
      15px;
  }


  .agent-project-cancel-button,
  .agent-project-save-button {

    width: 100%;
  }
}

`;