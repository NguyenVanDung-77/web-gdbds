
import {
  createContext,
  useContext,
} from "react";

export const LANGUAGES = [
  {
    code: "vi",
    label: "Tiếng Việt",
    country: "vn",
  },
];

const VietnameseLabels = {
  language: "Ngôn ngữ",
  home: "Trang chủ",
  properties: "Bất động sản",
  projects: "Dự án",
  consignment: "Ký gửi",
  news: "Tin tức",
  team: "Đội ngũ",
  consultants: "Tư vấn",
  favorites: "Yêu thích",
  login: "Đăng nhập",
  register: "Đăng ký",
  logout: "Đăng xuất",
  account: "Tài khoản",
};

function identityText(value) {
  if (typeof value !== "string") {
    return value;
  }

  return VietnameseLabels[value] || value;
}

const value = {
  language: "vi",
  languages: LANGUAGES,
  changeLanguage: () => {},
  setLanguage: () => {},
  t: identityText,
  tHtml: identityText,
  translationStatus: {
    cached: 0,
    pending: 0,
    running: false,
    lastError: "",
  },
};

const LanguageContext = createContext(value);

export function LanguageProvider({ children }) {
  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
