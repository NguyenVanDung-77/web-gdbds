import {
  ArrowUpDown,
} from "lucide-react";

export default function PropertySort({
  sortValue,
  onChange,
}) {

  return (

    <div className="sort-wrapper">

      <ArrowUpDown size={17} />

      <span>
        Sắp xếp:
      </span>

      <select
        value={sortValue}
        onChange={(e) =>
          onChange(
            e.target.value
          )
        }
      >

        <option value="createdAt,desc">
          Mới nhất
        </option>

        <option value="price,asc">
          Giá thấp đến cao
        </option>

        <option value="price,desc">
          Giá cao đến thấp
        </option>

        <option value="area,desc">
          Diện tích lớn nhất
        </option>

        <option value="area,asc">
          Diện tích nhỏ nhất
        </option>

      </select>

    </div>
  );
}