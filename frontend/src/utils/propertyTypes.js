
export const PROPERTY_TYPE_OPTIONS = [
  {
    value: "biet-thu",
    label: "Biệt thự",
    aliases: ["biet-thu", "bietthu", "villa"],
  },
  {
    value: "nha-pho",
    label: "Nhà phố",
    aliases: ["nha-pho", "nhapho", "townhouse", "nha-mat-pho"],
  },
  {
    value: "penthouse",
    label: "Penthouse",
    aliases: ["penthouse"],
  },
  {
    value: "shophouse",
    label: "Shophouse",
    aliases: ["shophouse", "shop-house", "nha-pho-thuong-mai"],
  },
  {
    value: "can-ho",
    label: "Căn hộ",
    aliases: [
      "can-ho",
      "can-ho-chung-cu",
      "canho",
      "chung-cu",
      "studio",
      "apartment",
      "condo",
    ],
  },
  {
    value: "dat-nen",
    label: "Đất nền",
    aliases: ["dat-nen", "datnen", "land"],
  },
  {
    value: "officetel",
    label: "Officetel",
    aliases: ["officetel", "office-tel", "can-ho-van-phong"],
  },
];

const normalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function findPropertyType(types, fixedValue) {
  const option = PROPERTY_TYPE_OPTIONS.find(
    (item) => item.value === fixedValue
  );

  if (!option || !Array.isArray(types)) {
    return null;
  }

  const aliases = new Set(option.aliases.map(normalize));

  return (
    types.find(
      (type) =>
        aliases.has(normalize(type.slug)) ||
        aliases.has(normalize(type.name))
    ) ?? null
  );
}

export function displayPropertyTypeName(name) {
  const normalized = normalize(name);

  if (
    ["studio", "can-ho", "can-ho-chung-cu", "chung-cu"].includes(
      normalized
    )
  ) {
    return "Căn hộ";
  }

  return name || "Bất động sản";
}

export function propertyTypeFilterId(types, fixedValue) {
  if (!fixedValue) {
    return null;
  }

  const optionIndex = PROPERTY_TYPE_OPTIONS.findIndex(
    (type) => type.value === fixedValue
  );

  if (optionIndex === -1) {
    return null;
  }

  const matching = findPropertyType(types, fixedValue);

  // Loại chưa có trong database thì không được bỏ qua bộ lọc.
  return matching?.id ?? 1000000000 + optionIndex;
}
