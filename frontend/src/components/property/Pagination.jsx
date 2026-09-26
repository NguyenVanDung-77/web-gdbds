import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  first,
  last,
  onPageChange,
}) {

  if (
    !totalPages ||
    totalPages <= 1
  ) {
    return null;
  }

  const pages =
    buildPages(
      page,
      totalPages
    );

  return (

    <div className="pagination">

      <button
        disabled={first}
        onClick={() =>
          onPageChange(
            page - 1
          )
        }
      >
        <ChevronLeft size={18} />
      </button>

      {pages.map(
        (item, index) => {

          if (item === "...") {

            return (
              <span
                key={`dots-${index}`}
                className="pagination-dots"
              >
                ...
              </span>
            );
          }

          return (

            <button
              key={item}
              className={
                item === page
                  ? "active"
                  : ""
              }
              onClick={() =>
                onPageChange(item)
              }
            >
              {item + 1}
            </button>
          );
        }
      )}

      <button
        disabled={last}
        onClick={() =>
          onPageChange(
            page + 1
          )
        }
      >
        <ChevronRight size={18} />
      </button>

    </div>
  );
}

function buildPages(
  current,
  total
) {

  if (total <= 7) {

    return Array.from(
      {
        length: total,
      },
      (_, index) => index
    );
  }

  const pages = [0];

  if (current > 3) {
    pages.push("...");
  }

  const start =
    Math.max(
      1,
      current - 1
    );

  const end =
    Math.min(
      total - 2,
      current + 1
    );

  for (
    let page = start;
    page <= end;
    page++
  ) {
    pages.push(page);
  }

  if (
    current <
    total - 4
  ) {
    pages.push("...");
  }

  pages.push(
    total - 1
  );

  return pages;
}