import {
  useEffect,
  useRef,
  useState,
} from "react";

import http from "../../api/http";


function getRoleHome(role) {

  switch (role) {

    case "ADMIN":
      return "/admin";

    case "AGENT":
      return "/agent";

    case "USER":
      return "/";

    default:
      return "/";
  }
}


export default function GoogleSignInButton() {

  const buttonRef =
    useRef(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  useEffect(() => {

    let interval = null;

    let timeout = null;


    async function handleGoogleLogin(
      response
    ) {

      try {

        setError("");


        if (!response?.credential) {

          throw new Error(
            "Google không trả về credential."
          );
        }


        const result =
          await http.post(
            "/auth/google",
            {
              credential:
                response.credential,
            }
          );


        const data =
          result.data;


        const accessToken =
          data.accessToken
          ??
          data.token;


        if (!accessToken) {

          throw new Error(
            "Backend không trả về access token."
          );
        }


        localStorage.setItem(
          "accessToken",
          accessToken
        );


        const role =
          data.user?.role;


        window.location.assign(
          getRoleHome(role)
        );


      } catch (err) {

        console.error(
          "Google Login Error:",
          err
        );


        setError(
          err?.response?.data?.message
          ||
          err?.message
          ||
          "Đăng nhập Google thất bại."
        );
      }
    }


    function initializeGoogle() {

      const clientId =
        import.meta.env
          .VITE_GOOGLE_CLIENT_ID;


      if (!clientId) {

        setError(
          "Chưa cấu hình VITE_GOOGLE_CLIENT_ID."
        );

        setLoading(false);

        return;
      }


      if (
        !window.google
        ||
        !window.google.accounts
        ||
        !window.google.accounts.id
        ||
        !buttonRef.current
      ) {

        return;
      }


      window.google.accounts.id.initialize({

        client_id:
          clientId,

        callback:
          handleGoogleLogin,

        auto_select:
          false,

      });


      buttonRef.current.innerHTML =
        "";


      window.google.accounts.id.renderButton(

        buttonRef.current,

        {
          type:
            "standard",

          theme:
            "outline",

          size:
            "large",

          text:
            "continue_with",

          shape:
            "rectangular",

          logo_alignment:
            "left",

          width:
            360,
        }
      );


      setLoading(false);
    }


    interval =
      window.setInterval(
        () => {

          if (
            window.google
            &&
            window.google.accounts
          ) {

            window.clearInterval(
              interval
            );

            initializeGoogle();
          }

        },
        100
      );


    timeout =
      window.setTimeout(
        () => {

          window.clearInterval(
            interval
          );


          if (!window.google) {

            setLoading(false);

            setError(
              "Không tải được Google Sign-In."
            );
          }

        },
        8000
      );


    return () => {

      if (interval) {

        window.clearInterval(
          interval
        );
      }


      if (timeout) {

        window.clearTimeout(
          timeout
        );
      }
    };

  }, []);


  return (

    <div
      style={{
        width: "100%",
      }}
    >

      {loading && (

        <div
          style={{
            textAlign: "center",
            color: "#64748b",
            padding: "10px",
            fontSize: "14px",
          }}
        >
          Đang tải Google...
        </div>
      )}


      <div
        ref={buttonRef}
        style={{
          display: "flex",
          justifyContent: "center",
          minHeight: "44px",
        }}
      />


      {error && (

        <div
          style={{
            marginTop: "12px",
            padding: "10px 12px",
            borderRadius: "8px",
            color: "#b91c1c",
            background: "#fef2f2",
            fontSize: "13px",
            textAlign: "center",
          }}
        >

          {error}

        </div>
      )}

    </div>
  );
}