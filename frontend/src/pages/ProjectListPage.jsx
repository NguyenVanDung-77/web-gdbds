import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Building2,
  Search,
} from "lucide-react";

import {
  projectApi,
} from "../api/projectApi";

import ProjectGrid
  from "../components/project/ProjectGrid";

export default function ProjectListPage() {

  const [projects, setProjects] =
    useState([]);

  const [keyword, setKeyword] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {

    const loadProjects =
      async () => {

        try {

          setLoading(true);
          setError("");

          const response =
            await projectApi.getAll();

          setProjects(
            response.data || []
          );

        } catch (error) {

          setError(
            error.response?.data?.message
            ||
            "Không thể tải danh sách dự án"
          );

        } finally {

          setLoading(false);
        }
      };

    loadProjects();

  }, []);

  /*
   * Backend hiện chưa có search Project riêng,
   * nên frontend lọc danh sách public
   * đã tải về.
   */
  const filteredProjects =
    useMemo(() => {

      const value =
        keyword
          .trim()
          .toLowerCase();

      if (!value) {
        return projects;
      }

      return projects.filter(
        (project) => {

          const searchable = [
            project.name,
            project.projectCode,
            project.address,
            project.developer,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          return searchable.includes(
            value
          );
        }
      );

    }, [
      projects,
      keyword,
    ]);

  return (

    <div className="projects-page">

      {/* HERO */}

      <section className="projects-hero">

        <div className="container">

          <div className="projects-hero-content">

            <div className="eyebrow">

              <Building2 size={15} />

              KHÁM PHÁ DỰ ÁN

            </div>

            <h1>
              Những dự án
              <span>
                {" "}nổi bật
              </span>
            </h1>

            <p>
              Khám phá các dự án bất động sản
              đang được cập nhật trên hệ thống.
            </p>

            <div className="project-search">

              <Search size={20} />

              <input
                value={keyword}
                onChange={(event) =>
                  setKeyword(
                    event.target.value
                  )
                }
                placeholder="Tìm tên dự án, chủ đầu tư, địa chỉ..."
              />

              {keyword && (

                <button
                  type="button"
                  onClick={() =>
                    setKeyword("")
                  }
                >
                  Xóa
                </button>
              )}

            </div>

          </div>

        </div>

      </section>

      {/* CONTENT */}

      <section className="projects-list-section">

        <div className="container">

          <div className="projects-list-heading">

            <div>

              <span>
                DANH SÁCH DỰ ÁN
              </span>

              <h2>
                Dự án đang hoạt động
              </h2>

            </div>

            <div className="project-result-count">

              {loading
                ? "Đang tải..."
                : `${filteredProjects.length} dự án`
              }

            </div>

          </div>

          {error && (

            <div className="alert alert-error">
              {error}
            </div>
          )}

          {loading ? (

            <ProjectLoading />

          ) : (

            <ProjectGrid
              projects={
                filteredProjects
              }
            />
          )}

        </div>

      </section>

    </div>
  );
}

function ProjectLoading() {

  return (

    <div className="project-grid">

      {Array.from({
        length: 6,
      }).map(
        (_, index) => (

          <div
            className="project-loading-card"
            key={index}
          >

            <div className="project-loading-image" />

            <div className="project-loading-content">

              <div className="loading-project-line small" />
              <div className="loading-project-line title" />
              <div className="loading-project-line" />
              <div className="loading-project-line short" />

            </div>

          </div>

        )
      )}

    </div>
  );
}