import PropertyCard from "./PropertyCard";

export default function PropertyGrid({
  properties,
}) {

  if (!properties?.length) {

    return (

      <div className="empty-state">

        <h3>
          Không tìm thấy bất động sản
        </h3>

        <p>
          Hãy thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.
        </p>

      </div>
    );
  }

  return (

    <div className="property-grid">

      {properties.map(
        (property) => (

          <PropertyCard
            key={property.id}
            property={property}
          />

        )
      )}

    </div>
  );
}