
import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import { projectApi } from "../../api/projectApi";
import { resolveImageUrl } from "../../utils/imageUrl";

export default function ProjectCoverThumbnail({ projectId, projectName = "Dự án" }) {
  const [imageUrl, setImageUrl] = useState("");
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    let active = true;

    setImageUrl("");
    setImageError(false);

    if (!projectId) {
      return () => {
        active = false;
      };
    }

    const loadImage = async () => {
      try {
        const response = await projectApi.getImages(projectId);
        const images = Array.isArray(response.data) ? response.data : [];
        const validImages = images.filter((image) => image.imageUrl);

        const cover =
          validImages.find((image) => image.imageType === "COVER" && image.primary === true) ||
          validImages.find((image) => image.imageType === "COVER") ||
          validImages.find((image) => image.primary === true) ||
          validImages[0];

        if (active) {
          setImageUrl(cover ? resolveImageUrl(cover.imageUrl) : "");
        }
      } catch (error) {
        console.error("Không tải được ảnh đại diện dự án:", error);
        if (active) setImageUrl("");
      }
    };

    loadImage();

    return () => {
      active = false;
    };
  }, [projectId]);

  return (
    <div
      style={{
        width: "clamp(88px, 16vw, 148px)",
        height: 108,
        flexShrink: 0,
        overflow: "hidden",
        borderRadius: 12,
        background: "#fbecec",
        display: "grid",
        placeItems: "center",
      }}
    >
      {imageUrl && !imageError ? (
        <img
          src={imageUrl}
          alt={`Ảnh đại diện dự án ${projectName}`}
          loading="lazy"
          onError={() => setImageError(true)}
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : (
        <Building2 size={36} color="#b62032" aria-label="Chưa có ảnh dự án" />
      )}
    </div>
  );
}
