import {
  ArrowUpDown,
} from "lucide-react";


export default function PropertySort({
  sortValue,
  onChange,
}) {

  return (

    <>

      <style>
        {PROPERTY_SORT_STYLES}
      </style>


      <div className="sort-wrapper property-sort-red">

        <span className="property-sort-icon">

          <ArrowUpDown
            size={17}
          />

        </span>


        <span className="property-sort-label">

          Sắp xếp:

        </span>


        <select
          value={
            sortValue
          }
          onChange={
            (e) =>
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

    </>
  );
}


const PROPERTY_SORT_STYLES = `

.property-sort-red {
  display:
    inline-flex;

  align-items:
    center;

  gap:
    8px;

  min-height:
    42px;

  padding:
    4px
    6px
    4px
    9px;

  border:
    1px solid
    #eeeeee;

  border-radius:
    11px;

  background:
    #ffffff;

  color:
    #666666;

  transition:
    border-color .18s ease,
    box-shadow .18s ease,
    background .18s ease;
}


.property-sort-red:hover {
  border-color:
    rgba(
      215,
      25,
      32,
      .25
    );

  background:
    #fffafa;
}


.property-sort-icon {
  width:
    30px;

  height:
    30px;

  display:
    grid;

  place-items:
    center;

  flex-shrink:
    0;

  border-radius:
    8px;

  background:
    #fff1f2;

  color:
    #d71920;
}


.property-sort-icon svg {
  color:
    #d71920 !important;

  stroke:
    #d71920 !important;
}


.property-sort-label {
  color:
    #777777;

  font-size:
    10px;

  font-weight:
    700;

  white-space:
    nowrap;
}


.property-sort-red select {
  min-height:
    34px;

  padding:
    0
    30px
    0
    10px;

  border:
    0 !important;

  border-radius:
    8px;

  outline:
    none !important;

  background:
    #ffffff;

  color:
    #353535;

  font-family:
    inherit;

  font-size:
    10px;

  font-weight:
    800;

  cursor:
    pointer;

  box-shadow:
    none !important;
}


.property-sort-red select:hover {
  background:
    #fff5f5;
}


.property-sort-red select:focus {
  background:
    #fff1f2;

  color:
    #b10e15;

  box-shadow:
    none !important;
}


@media (
  max-width: 650px
) {

  .property-sort-red {
    width:
      100%;
  }


  .property-sort-red select {
    flex:
      1;

    width:
      100%;
  }
}

`;