import {
  Building2,
  CalendarDays,
  MapPin,
  UserRound,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

export default function ProjectCard({
  project,
}) {

  return (

    <Link
      to={`/projects/${project.slug}`}
      className="project-card"
    >

      {/* IMAGE PLACEHOLDER */}

      <div className="project-card-image">

        <div className="project-card-image-icon">
          <Building2 size={52} />
        </div>

        <div className="project-image-overlay" />

        {project.status === "ACTIVE" && (

          <span className="project-status">
            Đang hoạt động
          </span>
        )}

        <div className="project-image-name">
          {project.name}
        </div>

      </div>

      {/* CONTENT */}

      <div className="project-card-body">

        <div className="project-card-code">

          {project.projectCode
            ? project.projectCode
            : "DỰ ÁN"
          }

        </div>

        <h3>
          {project.name}
        </h3>

        {project.address && (

          <div className="project-card-info">

            <MapPin size={16} />

            <span>
              {project.address}
            </span>

          </div>
        )}

        {project.developer && (

          <div className="project-card-info">

            <UserRound size={16} />

            <span>
              {project.developer}
            </span>

          </div>
        )}

        {project.handoverYear && (

          <div className="project-card-info">

            <CalendarDays size={16} />

            <span>
              Bàn giao {project.handoverYear}
            </span>

          </div>
        )}

        {project.amenities?.length > 0 && (

          <div className="project-card-amenities">

            {project.amenities
              .slice(0, 3)
              .map(
                (amenity) => (

                  <span
                    key={amenity.id}
                  >
                    {amenity.name}
                  </span>
                )
              )}

            {project.amenities.length > 3 && (

              <span>
                +
                {
                  project.amenities.length
                  - 3
                }
              </span>
            )}

          </div>
        )}

        <div className="project-card-footer">

          <span>
            Xem chi tiết
          </span>

          <span className="project-card-arrow">
            →
          </span>

        </div>

      </div>

    </Link>
  );
}