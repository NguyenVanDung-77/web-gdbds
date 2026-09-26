import ProjectCard from "./ProjectCard";

export default function ProjectGrid({
  projects,
}) {

  if (!projects?.length) {

    return (

      <div className="project-empty">

        <h3>
          Chưa có dự án
        </h3>

        <p>
          Hiện tại chưa có dự án nào
          đang được hiển thị.
        </p>

      </div>
    );
  }

  return (

    <div className="project-grid">

      {projects.map(
        (project) => (

          <ProjectCard
            key={project.id}
            project={project}
          />

        )
      )}

    </div>
  );
}