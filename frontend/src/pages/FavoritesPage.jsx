import {
  ArrowRight,
  Building2,
  Heart,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  favoriteApi,
} from "../api/favoriteApi";

import PropertyGrid
  from "../components/property/PropertyGrid";


export default function FavoritesPage() {

  const [
    favorites,
    setFavorites,
  ] =
    useState([]);


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    error,
    setError,
  ] =
    useState("");


  /* =========================================
     LOAD FAVORITES
  ========================================= */

  const loadFavorites =
    useCallback(
      async () => {

        try {

          setLoading(
            true
          );

          setError("");


          const response =
            await favoriteApi
              .getAll();


          const data =
            Array.isArray(
              response.data
            )
              ? response.data
              : [];


          setFavorites(
            data
          );

        } catch (
          loadError
        ) {

          console.error(
            "Không thể tải danh sách yêu thích:",
            loadError
          );


          setError(
            loadError
              ?.response
              ?.data
              ?.message
            ||
            "Không thể tải danh sách bất động sản yêu thích."
          );

        } finally {

          setLoading(
            false
          );
        }
      },

      []
    );


  useEffect(
    () => {

      loadFavorites();

    },
    [
      loadFavorites,
    ]
  );


  /* =========================================
     LISTEN REMOVE / ADD EVENT
  ========================================= */

  useEffect(
    () => {

      const handleFavoriteChanged =
        (
          event
        ) => {

          const detail =
            event.detail;


          if (
            !detail
            ||
            detail.propertyId
            == null
          ) {

            return;
          }


          if (
            detail.favorited
            === false
          ) {

            setFavorites(
              (
                current
              ) =>
                current.filter(
                  (
                    item
                  ) =>
                    Number(
                      item.propertyId
                    )
                    !==
                    Number(
                      detail.propertyId
                    )
                )
            );
          }
        };


      window.addEventListener(
        "favorite-changed",
        handleFavoriteChanged
      );


      return () => {

        window.removeEventListener(
          "favorite-changed",
          handleFavoriteChanged
        );
      };

    },
    []
  );


  /* =========================================
     FAVORITE RESPONSE -> PROPERTY CARD
  ========================================= */

  const properties =
    useMemo(
      () => {

        return favorites.map(
          (
            favorite
          ) => ({

            id:
              favorite.propertyId,

            code:
              favorite.code,

            title:
              favorite.title,

            slug:
              favorite.slug,

            transactionType:
              favorite.transactionType,

            price:
              favorite.price,

            currency:
              favorite.currency,

            area:
              favorite.area,

            bedrooms:
              favorite.bedrooms,

            bathrooms:
              favorite.bathrooms,

            status:
              favorite.status,

            featured:
              Boolean(
                favorite.featured
              ),

            project:
              favorite.project,

            propertyType:
              favorite.propertyType,

            favoritedAt:
              favorite.favoritedAt,

          })
        );

      },
      [
        favorites,
      ]
    );


  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <main className="favorites-page">

        {/* ===============================================
            HERO
        =============================================== */}

        <section className="favorites-hero">

          <div className="favorites-grid-background" />

          <div className="favorites-glow favorites-glow-one" />

          <div className="favorites-glow favorites-glow-two" />


          <div className="favorites-container favorites-hero-inner">

            {/* =============================================
                HERO COPY
            ============================================= */}

            <div className="favorites-hero-copy">

              <div className="favorites-eyebrow">

                <span>

                  <Heart
                    size={15}
                    fill="currentColor"
                  />

                </span>

                KHÔNG GIAN CỦA BẠN

              </div>


              <h1>

                Bất động sản{" "}

                <span>
                  yêu thích.
                </span>

              </h1>


              <p>

                Lưu lại những bất động sản
                bạn quan tâm để dễ dàng
                quay lại xem, so sánh
                và lựa chọn khi cần.

              </p>


              <div className="favorites-hero-tags">

                <div>

                  <ShieldCheck
                    size={15}
                  />

                  Riêng tư theo tài khoản

                </div>


                <div>

                  <Sparkles
                    size={15}
                  />

                  Quản lý dễ dàng

                </div>

              </div>

            </div>


            {/* =============================================
                HERO VISUAL
            ============================================= */}

            <div className="favorites-hero-visual">

              <div className="favorites-orbit orbit-one" />

              <div className="favorites-orbit orbit-two" />


              <div className="favorites-heart-card">

                <div className="favorites-heart-pulse">

                  <Heart
                    size={48}
                    fill="currentColor"
                  />

                </div>


                <span>
                  DANH SÁCH ĐÃ LƯU
                </span>


                <strong>

                  {
                    loading
                      ? "—"
                      : favorites.length
                  }

                </strong>


                <p>
                  bất động sản yêu thích
                </p>

              </div>


              <div className="favorites-floating-card">

                <div className="favorites-floating-icon">

                  <Building2
                    size={18}
                  />

                </div>


                <div>

                  <strong>
                    VẠN TÍNH LAND
                  </strong>

                  <span>
                    Saved properties
                  </span>

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* ===============================================
            CONTENT
        =============================================== */}

        <section className="favorites-content">

          <div className="favorites-container">

            {/* =============================================
                TOOLBAR
            ============================================= */}

            <div className="favorites-toolbar">

              <div>

                <span>
                  DANH SÁCH CỦA BẠN
                </span>


                <h2>

                  {
                    loading
                      ? "Đang tải..."
                      : `${favorites.length} bất động sản đã lưu`
                  }

                </h2>

              </div>


              <div className="favorites-toolbar-actions">

                <button
                  type="button"
                  onClick={
                    loadFavorites
                  }
                  disabled={
                    loading
                  }
                >

                  <RefreshCw
                    size={16}
                    className={
                      loading
                        ? "spin"
                        : ""
                    }
                  />

                  Làm mới

                </button>


                <Link
                  to="/properties"
                >

                  Khám phá thêm

                  <ArrowRight
                    size={16}
                  />

                </Link>

              </div>

            </div>


            {/* =============================================
                ERROR
            ============================================= */}

            {
              error
              &&
              !loading
              && (

                <div className="favorites-error">

                  <div>

                    <strong>
                      Không thể tải danh sách
                    </strong>

                    <span>
                      {error}
                    </span>

                  </div>


                  <button
                    type="button"
                    onClick={
                      loadFavorites
                    }
                  >

                    Thử lại

                  </button>

                </div>
              )
            }


            {/* =============================================
                LOADING
            ============================================= */}

            {
              loading
              && (

                <FavoritesLoading />

              )
            }


            {/* =============================================
                EMPTY
            ============================================= */}

            {
              !loading
              &&
              !error
              &&
              favorites.length
              ===
              0
              && (

                <div className="favorites-empty">

                  <div className="favorites-empty-art">

                    <span className="empty-ring ring-one" />

                    <span className="empty-ring ring-two" />


                    <div>

                      <Heart
                        size={38}
                      />

                    </div>

                  </div>


                  <span className="favorites-empty-label">
                    CHƯA CÓ BẤT ĐỘNG SẢN
                  </span>


                  <h2>
                    Danh sách yêu thích đang trống
                  </h2>


                  <p>

                    Khi tìm thấy bất động sản
                    phù hợp, hãy nhấn biểu tượng
                    trái tim để lưu lại tại đây.

                  </p>


                  <Link
                    to="/properties"
                    className="favorites-empty-button"
                  >

                    <Building2
                      size={17}
                    />

                    Khám phá bất động sản

                    <ArrowRight
                      size={16}
                    />

                  </Link>

                </div>
              )
            }


            {/* =============================================
                PROPERTY GRID
            ============================================= */}

            {
              !loading
              &&
              !error
              &&
              properties.length
              >
              0
              && (

                <div className="favorites-results">

                  <PropertyGrid
                    properties={
                      properties
                    }
                  />

                </div>
              )
            }

          </div>

        </section>

      </main>

    </>
  );
}


/* =====================================================
   LOADING
===================================================== */

function FavoritesLoading() {

  return (

    <div className="favorites-loading-grid">

      {
        Array.from(
          {
            length: 6,
          }
        ).map(
          (
            _,
            index
          ) => (

            <div
              className="favorites-skeleton"
              key={
                index
              }
            >

              <div className="favorites-skeleton-image" />


              <div className="favorites-skeleton-content">

                <span />

                <span />

                <span />


                <div>

                  <span />

                  <span />

                  <span />

                </div>

              </div>

            </div>

          )
        )
      }

    </div>
  );
}


/* =====================================================
   STYLES
===================================================== */

const PAGE_STYLES = `

/* =====================================================
   ROOT
===================================================== */

.favorites-page {
  --fav-red: #d71920;
  --fav-red-dark: #b10e15;
  --fav-red-deep: #910b10;

  --fav-red-soft: #fff1f2;
  --fav-red-softer: #fff8f8;

  --fav-dark: #242424;
  --fav-text: #4d4d4d;
  --fav-muted: #777777;
  --fav-light: #9c9c9c;

  --fav-line: #e9e9e9;

  min-height: 100vh;

  background: #ffffff;

  color:
    var(--fav-dark);
}


.favorites-page ::selection {
  background:
    rgba(
      215,
      25,
      32,
      .16
    );

  color:
    #202020;
}


.favorites-container {
  width:
    min(
      1240px,
      calc(
        100% - 48px
      )
    );

  margin:
    0 auto;
}


/* =====================================================
   HERO
===================================================== */

.favorites-hero {
  position: relative;

  min-height: 410px;

  overflow: hidden;

  display: flex;

  align-items: center;

  padding:
    62px 0;

  border-bottom:
    1px solid #f1dddd;

  background:
    linear-gradient(
      122deg,
      #ffffff 0%,
      #ffffff 52%,
      #fff5f5 100%
    );
}


.favorites-grid-background {
  position: absolute;

  inset: 0;

  opacity: .7;

  background-image:
    linear-gradient(
      rgba(
        215,
        25,
        32,
        .023
      )
      1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      rgba(
        215,
        25,
        32,
        .023
      )
      1px,
      transparent 1px
    );

  background-size:
    54px 54px;

  mask-image:
    linear-gradient(
      to right,
      transparent,
      black
    );

  pointer-events: none;
}


.favorites-glow {
  position: absolute;

  border-radius: 50%;

  pointer-events: none;
}


.favorites-glow-one {
  width: 390px;
  height: 390px;

  top: -270px;
  right: -70px;

  background:
    rgba(
      215,
      25,
      32,
      .075
    );

  animation:
    favoritesGlowOne
    10s
    ease-in-out
    infinite
    alternate;
}


.favorites-glow-two {
  width: 280px;
  height: 280px;

  left: 30%;
  bottom: -250px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .07
    );

  background:
    rgba(
      215,
      25,
      32,
      .02
    );

  animation:
    favoritesGlowTwo
    12s
    ease-in-out
    infinite
    alternate;
}


@keyframes favoritesGlowOne {

  to {
    transform:
      translate(
        -60px,
        60px
      )
      scale(
        1.15
      );
  }

}


@keyframes favoritesGlowTwo {

  to {
    transform:
      translateX(
        90px
      )
      scale(
        1.15
      );
  }

}


.favorites-hero-inner {
  position: relative;

  z-index: 2;

  display: grid;

  grid-template-columns:
    minmax(
      0,
      1fr
    )
    410px;

  align-items: center;

  gap: 60px;
}


/* =====================================================
   HERO COPY
===================================================== */

.favorites-eyebrow {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  margin-bottom: 17px;

  padding:
    6px 11px
    6px 6px;

  border:
    1px solid
    #efcacc;

  border-radius: 999px;

  background:
    var(--fav-red-soft);

  color:
    var(--fav-red);

  font-size: 8px;

  font-weight: 900;

  letter-spacing: .14em;

  animation:
    favoritesEnter
    .6s
    ease
    both;
}


.favorites-eyebrow > span {
  width: 29px;
  height: 29px;

  display: grid;

  place-items: center;

  border-radius: 50%;

  background:
    var(--fav-red);

  color: #ffffff;
}


.favorites-hero-copy h1 {
  margin:
    0 0 18px;

  color:
    var(--fav-dark);

  font-size:
    clamp(
      43px,
      5vw,
      66px
    );

  font-weight: 880;

  line-height: .99;

  letter-spacing: -.055em;

  animation:
    favoritesEnter
    .7s
    .05s
    ease
    both;
}


.favorites-hero-copy h1 span {
  position: relative;

  width: fit-content;

  display: block;

  margin-top: 5px;

  color:
    var(--fav-red);
}


.favorites-hero-copy h1 span::after {
  content: "";

  position: absolute;

  left: 2px;
  bottom: -10px;

  width: 78px;
  height: 4px;

  border-radius: 999px;

  background:
    linear-gradient(
      90deg,
      var(--fav-red),
      transparent
    );
}


.favorites-hero-copy p {
  max-width: 620px;

  margin: 0;

  color:
    var(--fav-muted);

  font-size: 13px;

  line-height: 1.8;

  animation:
    favoritesEnter
    .7s
    .12s
    ease
    both;
}


.favorites-hero-tags {
  display: flex;

  flex-wrap: wrap;

  gap: 9px;

  margin-top: 24px;

  animation:
    favoritesEnter
    .7s
    .18s
    ease
    both;
}


.favorites-hero-tags > div {
  min-height: 34px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    0 10px;

  border:
    1px solid
    #edd4d5;

  border-radius: 9px;

  background:
    #ffffff;

  color:
    #555555;

  font-size: 9px;

  font-weight: 680;

  box-shadow:
    0 5px 15px
    rgba(
      83,
      28,
      31,
      .03
    );
}


.favorites-hero-tags svg {
  color:
    var(--fav-red);
}


/* =====================================================
   HERO VISUAL
===================================================== */

.favorites-hero-visual {
  position: relative;

  min-height: 280px;

  display: flex;

  align-items: center;

  justify-content: center;
}


.favorites-orbit {
  position: absolute;

  border-radius: 50%;
}


.favorites-orbit.orbit-one {
  width: 260px;
  height: 260px;

  border:
    1px dashed
    rgba(
      215,
      25,
      32,
      .22
    );

  animation:
    favoritesRotate
    25s
    linear
    infinite;
}


.favorites-orbit.orbit-two {
  width: 205px;
  height: 205px;

  border:
    1px solid
    rgba(
      215,
      25,
      32,
      .10
    );

  animation:
    favoritesRotateReverse
    20s
    linear
    infinite;
}


@keyframes favoritesRotate {

  to {
    transform:
      rotate(
        360deg
      );
  }

}


@keyframes favoritesRotateReverse {

  to {
    transform:
      rotate(
        -360deg
      );
  }

}


/* =====================================================
   HEART CARD
===================================================== */

.favorites-heart-card {
  position: relative;

  z-index: 3;

  width: 205px;
  height: 205px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  border:
    1px solid
    #efc7c9;

  border-radius: 34px;

  background:
    rgba(
      255,
      255,
      255,
      .94
    );

  box-shadow:
    0 24px 52px
    rgba(
      111,
      21,
      26,
      .11
    );

  backdrop-filter:
    blur(
      16px
    );

  animation:
    favoritesFloat
    5s
    ease-in-out
    infinite;
}


.favorites-heart-card::before {
  content: "";

  position: absolute;

  inset: 10px;

  border:
    1px solid
    #f8e6e7;

  border-radius: 27px;

  pointer-events: none;
}


.favorites-heart-pulse {
  position: relative;

  z-index: 2;

  width: 62px;
  height: 62px;

  display: grid;

  place-items: center;

  margin-bottom: 14px;

  border-radius: 18px;

  background:
    var(--fav-red-soft);

  color:
    var(--fav-red);

  box-shadow:
    0 0 0 8px
    rgba(
      215,
      25,
      32,
      .035
    );

  animation:
    favoritesHeartPulse
    2.5s
    ease-in-out
    infinite;
}


.favorites-heart-card > span {
  position: relative;

  z-index: 2;

  color:
    #a57376;

  font-size: 7px;

  font-weight: 900;

  letter-spacing: .17em;
}


.favorites-heart-card > strong {
  position: relative;

  z-index: 2;

  margin-top: 4px;

  color:
    var(--fav-dark);

  font-size: 32px;

  font-weight: 900;
}


.favorites-heart-card > p {
  position: relative;

  z-index: 2;

  margin:
    1px 0 0;

  color:
    var(--fav-muted);

  font-size: 8px;
}


/* =====================================================
   FLOATING CARD
===================================================== */

.favorites-floating-card {
  position: absolute;

  z-index: 5;

  right: -4px;
  bottom: 14px;

  display: flex;

  align-items: center;

  gap: 9px;

  padding:
    9px 12px;

  border:
    1px solid
    #edd0d2;

  border-radius: 11px;

  background:
    rgba(
      255,
      255,
      255,
      .96
    );

  color:
    var(--fav-dark);

  box-shadow:
    0 15px 35px
    rgba(
      82,
      25,
      29,
      .10
    );

  backdrop-filter:
    blur(
      12px
    );

  animation:
    favoritesFloatCard
    5.5s
    ease-in-out
    infinite;
}


.favorites-floating-icon {
  width: 34px;
  height: 34px;

  display: grid;

  place-items: center;

  flex-shrink: 0;

  border-radius: 9px;

  background:
    var(--fav-red);

  color: #ffffff;
}


.favorites-floating-card > div:last-child {
  display: flex;

  flex-direction: column;
}


.favorites-floating-card strong {
  color:
    var(--fav-dark);

  font-size: 9px;
}


.favorites-floating-card span {
  margin-top: 2px;

  color:
    var(--fav-muted);

  font-size: 7px;
}


@keyframes favoritesFloat {

  50% {
    transform:
      translateY(
        -8px
      );
  }

}


@keyframes favoritesFloatCard {

  50% {
    transform:
      translateY(
        8px
      );
  }

}


@keyframes favoritesHeartPulse {

  50% {
    transform:
      scale(
        1.06
      );

    box-shadow:
      0 0 0 16px
      rgba(
        215,
        25,
        32,
        0
      );
  }

}


@keyframes favoritesEnter {

  from {
    opacity: 0;

    transform:
      translateY(
        16px
      );
  }

  to {
    opacity: 1;

    transform:
      translateY(
        0
      );
  }

}


/* =====================================================
   CONTENT
===================================================== */

.favorites-content {
  min-height: 500px;

  padding:
    52px 0 95px;

  background:
    linear-gradient(
      180deg,
      #ffffff,
      #fafafa
    );
}


/* =====================================================
   TOOLBAR
===================================================== */

.favorites-toolbar {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 25px;

  margin-bottom: 28px;

  padding-bottom: 22px;

  border-bottom:
    1px solid
    #eeeeee;
}


.favorites-toolbar
> div:first-child
> span {
  color:
    var(--fav-red);

  font-size: 8px;

  font-weight: 900;

  letter-spacing: .15em;
}


.favorites-toolbar h2 {
  margin:
    5px 0 0;

  color:
    var(--fav-dark);

  font-size: 27px;

  font-weight: 850;

  letter-spacing:
    -.03em;
}


.favorites-toolbar-actions {
  display: flex;

  gap: 8px;
}


.favorites-toolbar-actions button,
.favorites-toolbar-actions a {
  min-height: 41px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 7px;

  padding:
    0 14px;

  border-radius: 9px;

  font-family: inherit;

  font-size: 9px;

  font-weight: 800;

  text-decoration: none;

  cursor: pointer;

  transition:
    transform .18s ease,
    background .18s ease,
    border-color .18s ease,
    color .18s ease,
    box-shadow .18s ease;
}


.favorites-toolbar-actions button {
  border:
    1px solid
    #e6d3d4;

  background:
    #ffffff;

  color:
    #555555;
}


.favorites-toolbar-actions button:hover:not(:disabled) {
  transform:
    translateY(
      -1px
    );

  border-color:
    #e7babe;

  background:
    var(--fav-red-softer);

  color:
    var(--fav-red);
}


.favorites-toolbar-actions button:disabled {
  cursor: default;

  opacity: .6;
}


.favorites-toolbar-actions a {
  border:
    1px solid
    var(--fav-red);

  background:
    var(--fav-red);

  color: #ffffff;

  box-shadow:
    0 9px 22px
    rgba(
      215,
      25,
      32,
      .18
    );
}


.favorites-toolbar-actions a:hover {
  transform:
    translateY(
      -1px
    );

  border-color:
    var(--fav-red-dark);

  background:
    var(--fav-red-dark);

  color: #ffffff;

  box-shadow:
    0 12px 27px
    rgba(
      215,
      25,
      32,
      .24
    );
}


.spin {
  animation:
    favoritesSpin
    .8s
    linear
    infinite;
}


@keyframes favoritesSpin {

  to {
    transform:
      rotate(
        360deg
      );
  }

}


/* =====================================================
   RESULTS
===================================================== */

.favorites-results {
  animation:
    favoritesResultsEnter
    .55s
    ease
    both;
}


@keyframes favoritesResultsEnter {

  from {
    opacity: 0;

    transform:
      translateY(
        15px
      );
  }

  to {
    opacity: 1;

    transform:
      translateY(
        0
      );
  }

}


/* =====================================================
   PROPERTY CARD THEME SAFETY
===================================================== */

.favorites-results .property-card {
  border-color:
    #e9e9e9;
}


.favorites-results .property-card:hover {
  border-color:
    #edc2c4;
}


/* =====================================================
   ERROR
===================================================== */

.favorites-error {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 20px;

  margin-bottom: 24px;

  padding:
    18px 20px;

  border:
    1px solid
    #f1bfc2;

  border-radius: 14px;

  background:
    #fff7f7;
}


.favorites-error > div {
  display: flex;

  flex-direction: column;

  gap: 3px;
}


.favorites-error strong {
  color:
    #991b1b;

  font-size: 12px;
}


.favorites-error span {
  color:
    #a94d51;

  font-size: 9.5px;
}


.favorites-error button {
  min-height: 37px;

  padding:
    0 13px;

  border:
    1px solid
    var(--fav-red);

  border-radius: 8px;

  background:
    #ffffff;

  color:
    var(--fav-red);

  font-family: inherit;

  font-size: 9px;

  font-weight: 800;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease;
}


.favorites-error button:hover {
  background:
    var(--fav-red);

  color: #ffffff;
}


/* =====================================================
   EMPTY
===================================================== */

.favorites-empty {
  min-height: 440px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  padding:
    55px 20px;

  border:
    1px solid
    #eadfe0;

  border-radius: 22px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #fffafa
    );

  text-align: center;

  box-shadow:
    0 14px 42px
    rgba(
      72,
      27,
      30,
      .045
    );

  animation:
    favoritesResultsEnter
    .55s
    ease
    both;
}


.favorites-empty-art {
  position: relative;

  width: 125px;
  height: 125px;

  display: flex;

  align-items: center;

  justify-content: center;

  margin-bottom: 24px;
}


.favorites-empty-art
> div {
  position: relative;

  z-index: 3;

  width: 72px;
  height: 72px;

  display: grid;

  place-items: center;

  border:
    1px solid
    #efc7ca;

  border-radius: 22px;

  background:
    var(--fav-red-soft);

  color:
    var(--fav-red);

  box-shadow:
    0 14px 32px
    rgba(
      215,
      25,
      32,
      .10
    );

  animation:
    favoritesFloat
    5s
    ease-in-out
    infinite;
}


.empty-ring {
  position: absolute;

  border-radius: 50%;
}


.empty-ring.ring-one {
  width: 110px;
  height: 110px;

  border:
    1px dashed
    #e9c8ca;

  animation:
    favoritesRotate
    20s
    linear
    infinite;
}


.empty-ring.ring-two {
  width: 92px;
  height: 92px;

  border:
    1px solid
    #f1dddd;
}


.favorites-empty-label {
  color:
    var(--fav-red);

  font-size: 8px;

  font-weight: 900;

  letter-spacing: .16em;
}


.favorites-empty h2 {
  margin:
    7px 0 10px;

  color:
    var(--fav-dark);

  font-size: 25px;

  font-weight: 850;

  letter-spacing:
    -.03em;
}


.favorites-empty p {
  max-width: 470px;

  margin: 0;

  color:
    var(--fav-muted);

  font-size: 10.5px;

  line-height: 1.75;
}


.favorites-empty-button {
  min-height: 46px;

  display: inline-flex;

  align-items: center;

  gap: 8px;

  margin-top: 22px;

  padding:
    0 16px;

  border:
    1px solid
    var(--fav-red);

  border-radius: 10px;

  background:
    var(--fav-red);

  color: #ffffff;

  font-size: 9.5px;

  font-weight: 800;

  text-decoration: none;

  box-shadow:
    0 12px 27px
    rgba(
      215,
      25,
      32,
      .21
    );

  transition:
    transform .18s ease,
    background .18s ease,
    box-shadow .18s ease;
}


.favorites-empty-button:hover {
  transform:
    translateY(
      -2px
    );

  background:
    var(--fav-red-dark);

  color: #ffffff;

  box-shadow:
    0 16px 31px
    rgba(
      215,
      25,
      32,
      .26
    );
}


/* =====================================================
   SKELETON
===================================================== */

.favorites-loading-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 20px;
}


.favorites-skeleton {
  overflow: hidden;

  border:
    1px solid
    #e9e9e9;

  border-radius: 18px;

  background: #ffffff;

  box-shadow:
    0 8px 23px
    rgba(
      59,
      29,
      30,
      .03
    );
}


.favorites-skeleton-image {
  height: 220px;

  background:
    linear-gradient(
      90deg,
      #f4eded 25%,
      #fffafa 40%,
      #f4eded 65%
    );

  background-size:
    400% 100%;

  animation:
    favoritesSkeleton
    1.4s
    ease
    infinite;
}


.favorites-skeleton-content {
  padding: 19px;
}


.favorites-skeleton-content
> span {
  display: block;

  height: 11px;

  margin-bottom: 10px;

  border-radius: 99px;

  background:
    #f2eaea;
}


.favorites-skeleton-content
> span:nth-child(1) {
  width: 36%;
}


.favorites-skeleton-content
> span:nth-child(2) {
  width: 88%;
}


.favorites-skeleton-content
> span:nth-child(3) {
  width: 62%;
}


.favorites-skeleton-content
> div {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      1fr
    );

  gap: 7px;

  margin-top: 18px;
}


.favorites-skeleton-content
> div
> span {
  height: 43px;

  border-radius: 8px;

  background:
    #f5eeee;
}


@keyframes favoritesSkeleton {

  0% {
    background-position:
      100% 0;
  }

  100% {
    background-position:
      0 0;
  }

}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 900px
) {

  .favorites-hero-inner {
    grid-template-columns:
      1fr
      300px;

    gap: 30px;
  }


  .favorites-loading-grid {
    grid-template-columns:
      repeat(
        2,
        1fr
      );
  }

}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 700px
) {

  .favorites-container {
    width:
      calc(
        100% - 28px
      );
  }


  .favorites-hero {
    padding:
      50px 0;
  }


  .favorites-hero-inner {
    grid-template-columns:
      1fr;

    text-align: center;
  }


  .favorites-eyebrow {
    margin-left: auto;

    margin-right: auto;
  }


  .favorites-hero-copy h1 span {
    margin-left: auto;

    margin-right: auto;
  }


  .favorites-hero-copy h1 span::after {
    left: 50%;

    transform:
      translateX(
        -50%
      );
  }


  .favorites-hero-copy p {
    margin-left: auto;

    margin-right: auto;
  }


  .favorites-hero-tags {
    justify-content: center;
  }


  .favorites-hero-visual {
    min-height: 290px;

    width:
      min(
        360px,
        100%
      );

    margin:
      0 auto;
  }


  .favorites-toolbar {
    align-items:
      flex-start;

    flex-direction:
      column;
  }


  .favorites-toolbar-actions {
    width: 100%;
  }


  .favorites-toolbar-actions
  button,
  .favorites-toolbar-actions
  a {
    flex: 1;
  }


  .favorites-loading-grid {
    grid-template-columns:
      1fr;
  }

}


/* =====================================================
   SMALL MOBILE
===================================================== */

@media (
  max-width: 460px
) {

  .favorites-hero-copy h1 {
    font-size: 39px;
  }


  .favorites-heart-card {
    width: 185px;
    height: 185px;
  }


  .favorites-orbit.orbit-one {
    width: 235px;
    height: 235px;
  }


  .favorites-orbit.orbit-two {
    width: 195px;
    height: 195px;
  }


  .favorites-floating-card {
    right: 0;
  }


  .favorites-toolbar-actions {
    flex-direction:
      column;
  }


  .favorites-toolbar-actions
  button,
  .favorites-toolbar-actions
  a {
    width: 100%;

    box-sizing:
      border-box;
  }


  .favorites-empty {
    min-height: 390px;

    padding:
      45px 18px;
  }

}


/* =====================================================
   REDUCED MOTION
===================================================== */

@media (
  prefers-reduced-motion: reduce
) {

  .favorites-page *,
  .favorites-page *::before,
  .favorites-page *::after {
    animation-duration:
      .001ms !important;

    animation-iteration-count:
      1 !important;

    transition-duration:
      .001ms !important;
  }

}

`;