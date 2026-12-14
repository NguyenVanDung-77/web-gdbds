
const TOKEN_KEY = "accessToken";

// Xóa JWT còn sót lại từ phiên bản cũ.
localStorage.removeItem(TOKEN_KEY);

export function getAccessToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setAccessToken(token) {

  if (
    typeof token !== "string"
    || !token.trim()
    || token.length > 4096
  ) {
    throw new Error(
      "Access token không hợp lệ"
    );
  }

  sessionStorage.setItem(
    TOKEN_KEY,
    token
  );
}

export function clearAccessToken() {

  sessionStorage.removeItem(TOKEN_KEY);

  localStorage.removeItem(TOKEN_KEY);
}
