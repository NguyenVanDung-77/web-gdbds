import {
  useEffect,
  useState,
} from "react";

import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ExternalLink,
  MapPin,
  Scale,
  UserRound,
} from "lucide-react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  projectApi,
} from "../api/projectApi";

import {
  propertyApi,
} from "../api/propertyApi";

import PropertyGrid
  from "../components/property/PropertyGrid";

export default function ProjectDetailPage() {

  const { slug } =
    useParams();

  const [project, setProject] =
    useState(null);

  const [
    projectProperties,
    setProjectProperties,
  ] =
    useState([]);

  const [
    totalProperties,
    setTotalProperties,
  ] =
    useState(0);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    const loadProject =
      async () => {

        try {

          setLoading(true);
          setError("");

          /*
           * Bước 1:
           * lấy project theo slug
           */

          const projectResponse =
            await projectApi
              .getBySlug(slug);

          const projectData =
            projectResponse.data;

          setProject(
            projectData
          );

          /*
           * Bước 2:
           * lấy Property thuộc Project
           */

          const propertyResponse =
            await propertyApi.search({

              projectId:
                projectData.id,

              page: 0,

              size: 6,

              sortBy:
                "createdAt",

              sortDir:
                "desc",
            });

          setProjectProperties(
            propertyResponse
              .data
              ?.content
            || []
          );

          setTotalProperties(
            propertyResponse
              .data
              ?.totalElements
            || 0
          );

        } catch (error) {

          setError(
            error.response?.data?.message
            ||
            "Không tìm thấy dự án"
          );

        } finally {

          setLoading(false);
        }
      };

    loadProject();

    window.scrollTo(
      0,
      0
    );

  }, [slug]);

  if (loading) {

    return (

      <div className="project-detail-loading">

        <div className="spinner" />

        <p>
          Đang tải dự án...
        </p>

      </div>
    );
  }

  if (
    error
    ||
    !project
  ) {

    return (

      <section className="page-section">

        <div className="container">

          <div className="alert alert-error">
            {error}
          </div>

          <Link
            to="/projects"
            className="button button-primary"
          >
            Quay lại dự án
          </Link>

        </div>

      </section>
    );
  }

  return (

    <div className="project-detail-page">

      {/* TOP */}

      <section className="project-detail-top">

        <div className="container">

          <Link
            to="/projects"
            className="detail-back"
          >
            <ChevronLeft size={18} />

            Tất cả dự án
          </Link>

          {/* BIG IMAGE */}

          <div className="project-detail-cover">

            <div className="project-cover-icon">
              <Building2 size={90} />
            </div>

            <div className="project-cover-overlay" />

            <div className="project-cover-content">

              {project.projectCode && (

                <span className="project-cover-code">
                  {project.projectCode}
                </span>
              )}

              <h1>
                {project.name}
              </h1>

              {project.address && (

                <div>
                  <MapPin size={17} />
                  {project.address}
                </div>
              )}

            </div>

          </div>

        </div>

      </section>

      {/* DETAIL */}

      <section className="project-detail-content">

        <div className="container">

          <div className="project-detail-layout">

            <main>

              <div className="project-summary-grid">

                <ProjectInfoBox
                  icon={
                    <UserRound />
                  }
                  label="Chủ đầu tư"
                  value={
                    project.developer
                    || "Đang cập nhật"
                  }
                />

                <ProjectInfoBox
                  icon={
                    <CalendarDays />
                  }
                  label="Năm bàn giao"
                  value={
                    project.handoverYear
                    || "Đang cập nhật"
                  }
                />

                <ProjectInfoBox
                  icon={
                    <Building2 />
                  }
                  label="BĐS đang có"
                  value={
                    totalProperties
                  }
                />

              </div>

              {/* DESCRIPTION */}

              {project.description && (

                <ProjectSection
                  title="Giới thiệu dự án"
                >

                  <p className="project-description">
                    {project.description}
                  </p>

                </ProjectSection>
              )}

              {/* LEGAL */}

              {project.legalInfo && (

                <ProjectSection
                  title="Thông tin pháp lý"
                >

                  <div className="project-legal-box">

                    <Scale size={22} />

                    <p>
                      {project.legalInfo}
                    </p>

                  </div>

                </ProjectSection>
              )}

              {/* AMENITIES */}

              {project.amenities?.length > 0 && (

                <ProjectSection
                  title="Tiện ích dự án"
                >

                  <div className="project-amenity-grid">

                    {project.amenities.map(
                      (amenity) => (

                        <div
                          key={amenity.id}
                          className="project-amenity"
                        >

                          <div>

                            <CheckCircle2
                              size={18}
                            />

                          </div>

                          <span>
                            {amenity.name}
                          </span>

                        </div>
                      )
                    )}

                  </div>

                </ProjectSection>
              )}

            </main>

            {/* SIDEBAR */}

            <aside>

              <div className="project-sidebar-card">

                <span className="project-sidebar-label">
                  DỰ ÁN
                </span>

                <h2>
                  {project.name}
                </h2>

                {project.projectCode && (

                  <div className="project-side-row">

                    <span>
                      Mã dự án
                    </span>

                    <strong>
                      {project.projectCode}
                    </strong>

                  </div>
                )}

                {project.developer && (

                  <div className="project-side-row">

                    <span>
                      Chủ đầu tư
                    </span>

                    <strong>
                      {project.developer}
                    </strong>

                  </div>
                )}

                {project.handoverYear && (

                  <div className="project-side-row">

                    <span>
                      Bàn giao
                    </span>

                    <strong>
                      {project.handoverYear}
                    </strong>

                  </div>
                )}

                <div className="project-side-row">

                  <span>
                    Trạng thái
                  </span>

                  <strong className="project-active-text">
                    Đang hoạt động
                  </strong>

                </div>

                <Link
                  to={
                    `/properties?projectId=${project.id}`
                  }
                  className="button button-primary project-properties-button"
                >

                  Xem BĐS dự án

                  <ExternalLink
                    size={17}
                  />

                </Link>

              </div>

            </aside>

          </div>

        </div>

      </section>

      {/* PROPERTIES */}

      <section className="project-properties-section">

        <div className="container">

          <div className="project-properties-heading">

            <div>

              <span>
                BẤT ĐỘNG SẢN
              </span>

              <h2>
                BĐS thuộc {project.name}
              </h2>

              <p>
                Có {totalProperties} bất động sản
                đang được hiển thị.
              </p>

            </div>

            {totalProperties > 6 && (

              <Link
                to={
                  `/properties?projectId=${project.id}`
                }
                className="project-view-all"
              >
                Xem tất cả
                <span>→</span>
              </Link>
            )}

          </div>

          <PropertyGrid
            properties={
              projectProperties
            }
          />

        </div>

      </section>

    </div>
  );
}

function ProjectInfoBox({
  icon,
  label,
  value,
}) {

  return (

    <div className="project-info-box">

      <div className="project-info-icon">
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

function ProjectSection({
  title,
  children,
}) {

  return (

    <section className="project-section">

      <h2>
        {title}
      </h2>

      {children}

    </section>
  );
}