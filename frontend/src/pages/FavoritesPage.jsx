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

                Bất động sản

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

                <Building2
                  size={18}
                />

                <div>

                  <strong>
                    Vạn Tín Land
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
            length:
              6,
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

.favorites-page {
  --fav-blue: #2468f2;
  --fav-navy: #06142e;
  --fav-gold: #d8b86b;
  --fav-text: #101828;
  --fav-muted: #667085;

  min-height: 100vh;

  background: #f7f9fc;

  color: var(--fav-text);
}


.favorites-container {
  width:
    min(
      1240px,
      calc(
        100% - 48px
      )
    );

  margin: 0 auto;
}


/* =====================================================
   HERO
===================================================== */

.favorites-hero {
  position: relative;

  min-height: 390px;

  overflow: hidden;

  display: flex;

  align-items: center;

  padding:
    65px 0;

  background:
    radial-gradient(
      circle at 80% 20%,
      rgba(
        62,
        126,
        255,
        .23
      ),
      transparent 30%
    ),
    linear-gradient(
      125deg,
      #020916,
      #07162f 48%,
      #0c3475
    );

  color: white;
}


.favorites-grid-background {
  position: absolute;

  inset: 0;

  opacity: .5;

  background-image:
    linear-gradient(
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent 1px
    ),
    linear-gradient(
      90deg,
      rgba(
        255,
        255,
        255,
        .025
      )
      1px,
      transparent 1px
    );

  background-size:
    54px 54px;

  pointer-events: none;
}


.favorites-glow {
  position: absolute;

  border-radius: 50%;

  pointer-events: none;
}


.favorites-glow-one {
  width: 380px;
  height: 380px;

  top: -260px;
  right: -70px;

  background:
    rgba(
      68,
      133,
      255,
      .18
    );

  animation:
    favoritesGlowOne
    10s ease-in-out
    infinite alternate;
}


.favorites-glow-two {
  width: 280px;
  height: 280px;

  left: 30%;
  bottom: -250px;

  background:
    rgba(
      216,
      184,
      107,
      .08
    );

  animation:
    favoritesGlowTwo
    12s ease-in-out
    infinite alternate;
}


@keyframes favoritesGlowOne {

  to {
    transform:
      translate(
        -60px,
        60px
      )
      scale(1.15);
  }

}


@keyframes favoritesGlowTwo {

  to {
    transform:
      translateX(
        90px
      )
      scale(1.15);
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

  margin-bottom: 16px;

  padding:
    6px 10px
    6px 6px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .11
    );

  border-radius: 999px;

  background:
    rgba(
      255,
      255,
      255,
      .045
    );

  color:
    #c9daf7;

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .14em;

  backdrop-filter:
    blur(10px);

  animation:
    favoritesEnter
    .6s ease both;
}


.favorites-eyebrow > span {
  width: 29px;
  height: 29px;

  display: grid;

  place-items: center;

  border-radius: 50%;

  background:
    rgba(
      255,
      255,
      255,
      .10
    );

  color:
    #ff6b83;
}


.favorites-hero-copy h1 {
  margin:
    0 0 17px;

  color: #ffffff;

  font-size:
    clamp(
      43px,
      5vw,
      66px
    );

  line-height: .98;

  letter-spacing:
    -.055em;

  animation:
    favoritesEnter
    .7s .05s ease both;
}


.favorites-hero-copy h1 span {
  display: block;

  margin-top: 5px;

  color: transparent;

  background:
    linear-gradient(
      90deg,
      #71a6ff,
      #bfd4ff 65%,
      #f0d99a
    );

  background-clip: text;

  -webkit-background-clip:
    text;

  -webkit-text-fill-color:
    transparent;
}


.favorites-hero-copy p {
  max-width: 620px;

  margin: 0;

  color:
    rgba(
      226,
      232,
      240,
      .69
    );

  font-size: 13px;

  line-height: 1.8;

  animation:
    favoritesEnter
    .7s .12s ease both;
}


.favorites-hero-tags {
  display: flex;

  flex-wrap: wrap;

  gap: 10px;

  margin-top: 21px;

  animation:
    favoritesEnter
    .7s .18s ease both;
}


.favorites-hero-tags > div {
  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    7px 10px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .08
    );

  border-radius: 999px;

  background:
    rgba(
      255,
      255,
      255,
      .035
    );

  color:
    rgba(
      226,
      232,
      240,
      .76
    );

  font-size: 9px;
}


.favorites-hero-tags svg {
  color:
    #e4c77f;
}


/* =====================================================
   HERO VISUAL
===================================================== */

.favorites-hero-visual {
  position: relative;

  min-height: 255px;

  display: flex;

  align-items: center;

  justify-content: center;
}


.favorites-orbit {
  position: absolute;

  border-radius: 50%;
}


.favorites-orbit.orbit-one {
  width: 245px;
  height: 245px;

  border:
    1px dashed
    rgba(
      216,
      184,
      107,
      .18
    );

  animation:
    favoritesRotate
    25s linear
    infinite;
}


.favorites-orbit.orbit-two {
  width: 195px;
  height: 195px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .08
    );

  animation:
    favoritesRotateReverse
    20s linear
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


.favorites-heart-card {
  position: relative;

  z-index: 3;

  width: 190px;
  height: 190px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .12
    );

  border-radius: 34px;

  background:
    rgba(
      255,
      255,
      255,
      .07
    );

  box-shadow:
    0 25px 55px
    rgba(
      0,
      0,
      0,
      .20
    );

  backdrop-filter:
    blur(16px);

  animation:
    favoritesFloat
    5s ease-in-out
    infinite;
}


.favorites-heart-pulse {
  width: 58px;
  height: 58px;

  display: grid;

  place-items: center;

  margin-bottom: 13px;

  border-radius: 18px;

  background:
    rgba(
      255,
      94,
      120,
      .10
    );

  color:
    #ff6680;

  box-shadow:
    0 0 0 8px
    rgba(
      255,
      94,
      120,
      .035
    );

  animation:
    favoritesHeartPulse
    2.5s ease-in-out
    infinite;
}


.favorites-heart-card > span {
  color:
    rgba(
      203,
      213,
      225,
      .55
    );

  font-size: 6.5px;

  font-weight: 850;

  letter-spacing: .17em;
}


.favorites-heart-card > strong {
  margin-top: 3px;

  color: #ffffff;

  font-size: 29px;
}


.favorites-heart-card > p {
  margin-top: 1px;

  color:
    rgba(
      203,
      213,
      225,
      .62
    );

  font-size: 8px;
}


.favorites-floating-card {
  position: absolute;

  z-index: 5;

  right: -4px;
  bottom: 18px;

  display: flex;

  align-items: center;

  gap: 9px;

  padding:
    9px 11px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .10
    );

  border-radius: 11px;

  background:
    rgba(
      3,
      15,
      35,
      .82
    );

  color: #ffffff;

  box-shadow:
    0 17px 38px
    rgba(
      0,
      0,
      0,
      .20
    );

  backdrop-filter:
    blur(12px);

  animation:
    favoritesFloatCard
    5.5s ease-in-out
    infinite;
}


.favorites-floating-card > svg {
  color:
    #75a7ff;
}


.favorites-floating-card > div {
  display: flex;

  flex-direction: column;
}


.favorites-floating-card strong {
  font-size: 9px;
}


.favorites-floating-card span {
  margin-top: 2px;

  color:
    rgba(
      203,
      213,
      225,
      .52
    );

  font-size: 7px;
}


@keyframes favoritesFloat {

  50% {
    transform:
      translateY(-8px);
  }

}


@keyframes favoritesFloatCard {

  50% {
    transform:
      translateY(8px);
  }

}


@keyframes favoritesHeartPulse {

  50% {
    transform:
      scale(1.06);

    box-shadow:
      0 0 0 16px
      rgba(
        255,
        94,
        120,
        0
      );
  }

}


@keyframes favoritesEnter {

  from {
    opacity: 0;

    transform:
      translateY(16px);
  }

  to {
    opacity: 1;

    transform:
      translateY(0);
  }

}


/* =====================================================
   CONTENT
===================================================== */

.favorites-content {
  min-height: 500px;

  padding:
    52px 0 95px;
}


/* =====================================================
   TOOLBAR
===================================================== */

.favorites-toolbar {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 25px;

  margin-bottom: 26px;
}


.favorites-toolbar
> div:first-child
> span {
  color:
    var(--fav-blue);

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .15em;
}


.favorites-toolbar h2 {
  margin:
    5px 0 0;

  color:
    #101828;

  font-size: 27px;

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
    0 13px;

  border-radius: 9px;

  font-family: inherit;

  font-size: 9px;

  font-weight: 750;

  text-decoration: none;

  cursor: pointer;
}


.favorites-toolbar-actions button {
  border:
    1px solid
    #dfe5ed;

  background: #ffffff;

  color:
    #475467;
}


.favorites-toolbar-actions button:disabled {
  cursor: default;

  opacity: .6;
}


.favorites-toolbar-actions a {
  border:
    1px solid
    var(--fav-blue);

  background:
    var(--fav-blue);

  color: #ffffff;

  box-shadow:
    0 10px 24px
    rgba(
      36,
      104,
      242,
      .17
    );
}


.spin {
  animation:
    favoritesSpin
    .8s linear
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
    .55s ease both;
}


@keyframes favoritesResultsEnter {

  from {
    opacity: 0;

    transform:
      translateY(15px);
  }

  to {
    opacity: 1;

    transform:
      translateY(0);
  }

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
    #fecaca;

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
    #b45353;

  font-size: 9.5px;
}


.favorites-error button {
  min-height: 37px;

  padding:
    0 13px;

  border:
    1px solid
    #fecaca;

  border-radius: 8px;

  background:
    #ffffff;

  color:
    #b42318;

  font-family: inherit;

  font-size: 9px;

  font-weight: 750;

  cursor: pointer;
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
    #e4eaf1;

  border-radius: 22px;

  background:
    linear-gradient(
      145deg,
      #ffffff,
      #f9fbfe
    );

  text-align: center;

  box-shadow:
    0 14px 45px
    rgba(
      15,
      23,
      42,
      .045
    );

  animation:
    favoritesResultsEnter
    .55s ease both;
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

  border-radius: 22px;

  background:
    #edf4ff;

  color:
    var(--fav-blue);

  box-shadow:
    0 15px 35px
    rgba(
      36,
      104,
      242,
      .11
    );

  animation:
    favoritesFloat
    5s ease-in-out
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
    #d5dfef;

  animation:
    favoritesRotate
    20s linear
    infinite;
}


.empty-ring.ring-two {
  width: 92px;
  height: 92px;

  border:
    1px solid
    #e5eaf2;
}


.favorites-empty-label {
  color:
    var(--fav-blue);

  font-size: 8px;

  font-weight: 850;

  letter-spacing: .16em;
}


.favorites-empty h2 {
  margin:
    7px 0 10px;

  color:
    #101828;

  font-size: 25px;

  letter-spacing:
    -.03em;
}


.favorites-empty p {
  max-width: 470px;

  margin: 0;

  color:
    #667085;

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

  border-radius: 10px;

  background:
    linear-gradient(
      135deg,
      #286bf3,
      #1047b7
    );

  color: #ffffff;

  font-size: 9.5px;

  font-weight: 800;

  text-decoration: none;

  box-shadow:
    0 13px 28px
    rgba(
      36,
      104,
      242,
      .22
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
    #e5eaf0;

  border-radius: 18px;

  background: #ffffff;
}


.favorites-skeleton-image {
  height: 220px;

  background:
    linear-gradient(
      90deg,
      #eef2f6 25%,
      #f7f9fb 40%,
      #eef2f6 65%
    );

  background-size:
    400% 100%;

  animation:
    favoritesSkeleton
    1.4s ease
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

  background: #edf1f5;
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

  background: #f0f3f7;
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
   RESPONSIVE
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


  .favorites-hero-copy p {
    margin-left: auto;

    margin-right: auto;
  }


  .favorites-hero-tags {
    justify-content: center;
  }


  .favorites-hero-visual {
    min-height: 280px;

    width:
      min(
        360px,
        100%
      );

    margin:
      0 auto;
  }


  .favorites-toolbar {
    align-items: flex-start;

    flex-direction: column;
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


@media (
  max-width: 460px
) {

  .favorites-hero-copy h1 {
    font-size: 39px;
  }


  .favorites-floating-card {
    right: 0;
  }


  .favorites-toolbar-actions {
    flex-direction: column;
  }


  .favorites-toolbar-actions
  button,
  .favorites-toolbar-actions
  a {
    width: 100%;
  }


  .favorites-empty {
    min-height: 390px;

    padding:
      45px 18px;
  }

}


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