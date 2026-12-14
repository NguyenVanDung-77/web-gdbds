
const SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY;

const SCRIPT_URL =
  "https://challenges.cloudflare.com"
  + "/turnstile/v0/api.js?render=explicit";

let scriptPromise = null;

let verificationActive = false;

// ======================================================
// LOAD CLOUDFLARE TURNSTILE
// ======================================================

function loadTurnstile() {

  if (window.turnstile?.render) {

    return Promise.resolve(
      window.turnstile
    );
  }

  if (scriptPromise) {

    return scriptPromise;
  }

  scriptPromise = new Promise(
    (resolve, reject) => {

      const script =
        document.createElement("script");

      script.src = SCRIPT_URL;

      script.async = true;

      script.defer = true;

      let settled = false;

      const timeout =
        setTimeout(() => {

          fail(
            "Không thể tải dịch vụ CAPTCHA"
          );

        }, 15000);

      function fail(message) {

        if (settled) return;

        settled = true;

        clearTimeout(timeout);

        script.remove();

        reject(new Error(message));
      }

      function ready() {

        if (settled) return;

        if (!window.turnstile?.render) {

          fail(
            "CAPTCHA chưa sẵn sàng"
          );

          return;
        }

        settled = true;

        clearTimeout(timeout);

        resolve(window.turnstile);
      }

      script.onload = () => {

        if (window.turnstile?.ready) {

          window.turnstile.ready(ready);

        } else {

          ready();
        }
      };

      script.onerror = () => {

        fail(
          "Không thể kết nối đến Cloudflare"
        );
      };

      document.head.appendChild(
        script
      );
    }
  ).catch((error) => {

    scriptPromise = null;

    throw error;
  });

  return scriptPromise;
}

// ======================================================
// CREATE CAPTCHA DIALOG
// ======================================================

function createDialog() {

  const dialog =
    document.createElement("dialog");

  dialog.style.cssText = `
    width: min(380px, calc(100% - 24px));
    max-width: calc(100% - 24px);
    box-sizing: border-box;
    border: none;
    border-radius: 18px;
    padding: 24px;
    background: #ffffff;
    color: #172033;
    text-align: center;
    font-family: inherit;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
    margin: auto;
    position: fixed;
    inset: 0;
  `;

  dialog.setAttribute(
    "aria-labelledby",
    "turnstile-dialog-title"
  );

  const title =
    document.createElement("h3");

  title.id =
    "turnstile-dialog-title";

  title.textContent =
    "Xác minh bảo mật";

  title.style.cssText = `
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 10px;
  `;

  const description =
    document.createElement("p");

  description.textContent =
    "Vui lòng xác minh bạn không phải robot để tiếp tục.";

  description.style.cssText = `
    font-size: 14px;
    line-height: 1.6;
    color: #64748b;
    margin: 0 0 20px;
  `;

  const widgetContainer =
    document.createElement("div");

  widgetContainer.style.cssText = `
    width: 100%;
    min-height: 65px;
    display: flex;
    justify-content: center;
  `;

  const cancelButton =
    document.createElement("button");

  cancelButton.type = "button";

  cancelButton.textContent =
    "Hủy xác minh";

  cancelButton.style.cssText = `
    margin-top: 20px;
    padding: 10px 18px;
    border: 1px solid #d1d5db;
    background: #ffffff;
    color: #334155;
    border-radius: 8px;
    font-size: 14px;
    cursor: pointer;
  `;

  dialog.append(

    title,

    description,

    widgetContainer,

    cancelButton
  );

  document.body.appendChild(
    dialog
  );

  return {

    dialog,

    widgetContainer,

    cancelButton
  };
}

// ======================================================
// RUN CLOUDFLARE CHALLENGE
// ======================================================

function runChallenge(
  turnstile,
  action
) {

  return new Promise(
    (resolve, reject) => {

      const {

        dialog,

        widgetContainer,

        cancelButton,

      } = createDialog();

      let widgetId = null;

      let settled = false;

      const timeout =
        setTimeout(() => {

          finish(
            new Error(
              "Xác minh đã hết thời gian"
            )
          );

        }, 120000);

      function finish(error, token) {

        if (settled) return;

        settled = true;

        clearTimeout(timeout);

        if (widgetId !== null) {

          try {

            turnstile.remove(
              widgetId
            );

          } catch {

            // Dọn widget nếu còn tồn tại.
          }
        }

        if (dialog.open) {

          dialog.close();
        }

        dialog.remove();

        if (error) {

          reject(error);

        } else {

          resolve(token);
        }
      }

      cancelButton.addEventListener(

        "click",

        () => {

          finish(
            new Error(
              "Bạn đã hủy xác minh CAPTCHA"
            )
          );
        }
      );

      dialog.addEventListener(

        "cancel",

        (event) => {

          event.preventDefault();

          finish(
            new Error(
              "Bạn đã hủy xác minh CAPTCHA"
            )
          );
        }
      );

      try {

        dialog.showModal();

        widgetId =
          turnstile.render(

            widgetContainer,

            {

              sitekey: SITE_KEY,

              action: action,

              theme: "light",

              size: "flexible",

              language: "vi",

              retry: "never",

              "response-field": false,

              callback: (token) => {

                if (
                  typeof token !== "string"
                  || !token
                ) {

                  finish(
                    new Error(
                      "CAPTCHA không hợp lệ"
                    )
                  );

                  return;
                }

                finish(
                  null,
                  token
                );
              },

              "error-callback": () => {

                finish(
                  new Error(
                    "Xác minh CAPTCHA thất bại"
                  )
                );

                return true;
              },

              "expired-callback": () => {

                finish(
                  new Error(
                    "CAPTCHA đã hết hạn"
                  )
                );
              },

              "timeout-callback": () => {

                finish(
                  new Error(
                    "Xác minh CAPTCHA quá thời gian"
                  )
                );
              },
            }
          );

      } catch {

        finish(
          new Error(
            "Không thể khởi tạo CAPTCHA"
          )
        );
      }
    }
  );
}

// ======================================================
// GET A NEW TOKEN
// ======================================================

export async function getTurnstileToken(
  action
) {

  if (!SITE_KEY?.trim()) {

    throw new Error(
      "Website chưa cấu hình Turnstile Site Key"
    );
  }

  if (verificationActive) {

    throw new Error(
      "Một yêu cầu xác minh đang được xử lý"
    );
  }

  verificationActive = true;

  try {

    const turnstile =
      await loadTurnstile();

    return await runChallenge(

      turnstile,

      action
    );

  } finally {

    verificationActive = false;
  }
}
