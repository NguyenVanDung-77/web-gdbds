import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowRight,
  Building2,
  Clock3,
  ExternalLink,
  Home,
  Landmark,
  LoaderCircle,
  Map as MapIcon,
  Newspaper,
  RefreshCw,
  Search,
  TrendingUp,
  X,
} from "lucide-react";


const NEWS_API_URL =
  "https://newsdata.io/api/1/latest";


/* =====================================================
   CHỈ TÌM NHỮNG CHỦ ĐỀ BẤT ĐỘNG SẢN THẬT SỰ
===================================================== */

const NEWS_FILTERS = [
  {
    key: "all",
    label: "Tất cả",
    query:
      '"bất động sản" OR "nhà đất" OR "chung cư" OR "căn hộ"',
  },

  {
    key: "market",
    label: "Thị trường",
    query:
      '"bất động sản" OR "giá nhà" OR "giá đất"',
  },

  {
    key: "apartment",
    label: "Căn hộ",
    query:
      '"chung cư" OR "căn hộ" OR "nhà ở xã hội"',
  },

  {
    key: "land",
    label: "Nhà đất",
    query:
      '"nhà đất" OR "đất nền" OR "nhà phố"',
  },

  {
    key: "planning",
    label: "Quy hoạch",
    query:
      '"quy hoạch đất" OR "luật đất đai" OR "sổ hồng"',
  },

  {
    key: "project",
    label: "Dự án BĐS",
    query:
      '"dự án bất động sản" OR "khu đô thị"',
  },
];


/* =====================================================
   KEYWORDS KIỂM TRA LẦN 2 TRÊN FRONTEND
===================================================== */

const REAL_ESTATE_KEYWORDS = [
  "bat dong san",
  "nha dat",
  "chung cu",
  "can ho",
  "dat nen",
  "gia dat",
  "gia nha",
  "nha o xa hoi",
  "khu do thi",
  "dia oc",
  "nha pho",
  "biet thu",
  "so hong",
  "luat dat dai",
  "du an bat dong san",
  "du an nha o",
  "du an can ho",
  "du an chung cu",
  "thi truong bat dong san",
  "van phong cho thue",
  "mat bang cho thue",
];


export default function NewsPage() {

  const [
    articles,
    setArticles,
  ] =
    useState([]);


  const [
    activeFilter,
    setActiveFilter,
  ] =
    useState("all");


  const [
    searchInput,
    setSearchInput,
  ] =
    useState("");


  const [
    searchTerm,
    setSearchTerm,
  ] =
    useState("");


  const [
    loading,
    setLoading,
  ] =
    useState(true);


  const [
    loadingMore,
    setLoadingMore,
  ] =
    useState(false);


  const [
    error,
    setError,
  ] =
    useState("");


  const [
    nextPage,
    setNextPage,
  ] =
    useState(null);


  const apiKey =
    import.meta.env
      .VITE_NEWS_API_KEY;


  /* ===================================================
     FILTER HIỆN TẠI
  =================================================== */

  const currentFilter =
    useMemo(
      () =>
        NEWS_FILTERS.find(
          (item) =>
            item.key
            ===
            activeFilter
        )
        ||
        NEWS_FILTERS[0],

      [
        activeFilter,
      ]
    );


  /* ===================================================
     QUERY

     Nếu người dùng tìm "Hà Nội":
     phải vừa chứa "Hà Nội"
     vừa phải liên quan BĐS.
  =================================================== */

  const currentQuery =
    useMemo(
      () => {

        const safeSearch =
          sanitizeSearchTerm(
            searchTerm
          )
            .slice(
              0,
              30
            );


        if (
          !safeSearch
        ) {

          return currentFilter.query;
        }


        return (
          `"${safeSearch}" AND `
          +
          `("bất động sản" OR "nhà đất")`
        );

      },

      [
        currentFilter,
        searchTerm,
      ]
    );


  /* ===================================================
     LOAD NEWS
  =================================================== */

  const loadNews =
    async ({
      append = false,
      page = null,
    } = {}) => {

      if (
        !apiKey
      ) {

        setLoading(
          false
        );

        setLoadingMore(
          false
        );

        setError(
          "Chưa cấu hình VITE_NEWS_API_KEY trong file .env."
        );

        return;
      }


      try {

        if (
          append
        ) {

          setLoadingMore(
            true
          );

        } else {

          setLoading(
            true
          );

          setArticles([]);
        }


        setError("");


        const params =
          new URLSearchParams();


        params.set(
          "apikey",
          apiKey
        );


        params.set(
          "qInTitle",
          currentQuery
        );


        params.set(
          "country",
          "VI"
        );


        params.set(
          "language",
          "vi"
        );


        params.set(
          "size",
          "10"
        );


        params.set(
          "removeduplicate",
          "1"
        );


        if (
          page
        ) {

          params.set(
            "page",
            page
          );
        }


        const response =
          await fetch(
            `${NEWS_API_URL}?${params.toString()}`
          );


        const responseData =
          await response.json();


        if (
          !response.ok
          ||
          responseData?.status
          ===
          "error"
        ) {

          throw new Error(
            getApiError(
              responseData
            )
          );
        }


        const incoming =
          Array.isArray(
            responseData?.results
          )
            ? responseData.results
            : [];


        const realEstateArticles =
          incoming
            .filter(
              (article) =>
                article?.title
                &&
                isRealEstateArticle(
                  article
                )
            )
            .map(
              (
                article,
                index
              ) => ({

                ...article,

                _localId:
                  article.article_id
                  ||
                  article.link
                  ||
                  `${article.title}-${index}`,
              })
            );


        setArticles(
          (current) => {

            const merged =
              append
                ? [
                    ...current,
                    ...realEstateArticles,
                  ]
                : realEstateArticles;


            return removeDuplicates(
              merged
            );
          }
        );


        setNextPage(
          responseData?.nextPage
          ||
          null
        );


      } catch (
        loadError
      ) {

        console.error(
          "News API error:",
          loadError
        );


        setError(
          loadError?.message
          ||
          "Không thể tải thông tin bất động sản."
        );


      } finally {

        setLoading(
          false
        );

        setLoadingMore(
          false
        );
      }
    };


  /* ===================================================
     FILTER / SEARCH THAY ĐỔI
  =================================================== */

  useEffect(
    () => {

      loadNews();

    },
    [
      activeFilter,
      searchTerm,
    ]
  );


  /* ===================================================
     SEARCH
  =================================================== */

  const handleSearch =
    (event) => {

      event.preventDefault();


      setSearchTerm(
        searchInput.trim()
      );
    };


  const clearSearch =
    () => {

      setSearchInput(
        ""
      );

      setSearchTerm(
        ""
      );
    };


  const changeFilter =
    (key) => {

      setActiveFilter(
        key
      );

      setSearchInput(
        ""
      );

      setSearchTerm(
        ""
      );
    };


  /* ===================================================
     FEATURED
  =================================================== */

  const featuredArticle =
    articles[0]
    ||
    null;


  const otherArticles =
    articles.slice(
      1
    );


  /* ===================================================
     PAGE
  =================================================== */

  return (

    <>

      <style>
        {PAGE_STYLES}
      </style>


      <main className="re-news-page">

        {/* ===============================================
            HERO
        =============================================== */}

        <section className="re-news-hero">

          <div className="re-news-container">

            <div>

              <div className="re-news-eyebrow">

                <Building2
                  size={15}
                />

                THÔNG TIN BẤT ĐỘNG SẢN

              </div>


              <h1>

                Tin tức & thị trường{" "}

                <span>
                  bất động sản
                </span>

              </h1>


              <p>
                Theo dõi những thông tin mới về giá nhà,
                giá đất, căn hộ, chung cư, dự án,
                quy hoạch và thị trường bất động sản
                tại Việt Nam.
              </p>


              <div className="re-news-hero-topics">

                <span>

                  <TrendingUp
                    size={14}
                  />

                  Thị trường

                </span>


                <span>

                  <Home
                    size={14}
                  />

                  Nhà đất

                </span>


                <span>

                  <Building2
                    size={14}
                  />

                  Căn hộ

                </span>


                <span>

                  <MapIcon
                    size={14}
                  />

                  Quy hoạch

                </span>

              </div>

            </div>

          </div>

        </section>


        {/* ===============================================
            CONTENT
        =============================================== */}

        <section className="re-news-main">

          <div className="re-news-container">

            {/* ===========================================
                FILTER + SEARCH
            =========================================== */}

            <div className="re-news-toolbar">

              <div className="re-news-filters">

                {NEWS_FILTERS.map(
                  (filter) => (

                    <button
                      key={
                        filter.key
                      }
                      type="button"
                      className={
                        activeFilter
                          ===
                          filter.key
                          &&
                          !searchTerm
                            ? "active"
                            : ""
                      }
                      onClick={
                        () =>
                          changeFilter(
                            filter.key
                          )
                      }
                    >

                      {
                        filter.label
                      }

                    </button>
                  )
                )}

              </div>


              <form
                className="re-news-search"
                onSubmit={
                  handleSearch
                }
              >

                <Search
                  size={17}
                />


                <input
                  type="search"
                  value={
                    searchInput
                  }
                  onChange={
                    (event) =>
                      setSearchInput(
                        event.target.value
                      )
                  }
                  placeholder="Ví dụ: Hà Nội, Quy Nhơn..."
                  maxLength={60}
                />


                {searchInput && (

                  <button
                    type="button"
                    className="re-news-clear"
                    onClick={
                      clearSearch
                    }
                  >

                    <X
                      size={15}
                    />

                  </button>
                )}


                <button
                  type="submit"
                  className="re-news-search-button"
                >

                  Tìm kiếm

                </button>

              </form>

            </div>


            {/* ===========================================
                SEARCH TERM
            =========================================== */}

            {searchTerm && (

              <div className="re-news-search-info">

                <span>

                  Đang tìm thông tin bất động sản tại / về:{" "}

                  <strong>
                    {
                      searchTerm
                    }
                  </strong>

                </span>


                <button
                  type="button"
                  onClick={
                    clearSearch
                  }
                >

                  <X
                    size={14}
                  />

                  Xóa tìm kiếm

                </button>

              </div>
            )}


            {/* ===========================================
                ERROR
            =========================================== */}

            {error && (

              <div className="re-news-error">

                <AlertCircle
                  size={22}
                />


                <div>

                  <strong>
                    Không tải được thông tin bất động sản
                  </strong>


                  <p>
                    {
                      error
                    }
                  </p>

                </div>


                <button
                  type="button"
                  onClick={
                    () =>
                      loadNews()
                  }
                >

                  <RefreshCw
                    size={15}
                  />

                  Thử lại

                </button>

              </div>
            )}


            {/* ===========================================
                LOADING
            =========================================== */}

            {loading && (

              <div className="re-news-loading">

                <LoaderCircle
                  size={31}
                  className="re-news-spin"
                />


                <strong>
                  Đang tải thông tin bất động sản...
                </strong>


                <span>
                  Chỉ lấy các bài viết liên quan trực tiếp
                  đến thị trường nhà đất.
                </span>

              </div>
            )}


            {/* ===========================================
                EMPTY
            =========================================== */}

            {
              !loading
              &&
              !error
              &&
              articles.length
              ===
              0
              && (

                <div className="re-news-empty">

                  <div>

                    <Newspaper
                      size={34}
                    />

                  </div>


                  <h2>
                    Chưa có tin bất động sản phù hợp
                  </h2>


                  <p>
                    Nguồn tin hiện chưa có bài mới phù hợp
                    với bộ lọc này. Bạn có thể chọn
                    “Tất cả” hoặc thử từ khóa khác.
                  </p>

                </div>
              )
            }


            {/* ===========================================
                ARTICLES
            =========================================== */}

            {
              !loading
              &&
              articles.length
              >
              0
              && (

                <>

                  <section className="re-news-section">

                    <div className="re-news-section-header">

                      <div>

                        <span>
                          BẤT ĐỘNG SẢN NỔI BẬT
                        </span>


                        <h2>
                          Thông tin đáng chú ý
                        </h2>

                      </div>


                      <button
                        type="button"
                        className="re-news-refresh"
                        onClick={
                          () =>
                            loadNews()
                        }
                      >

                        <RefreshCw
                          size={15}
                        />

                        Làm mới

                      </button>

                    </div>


                    <FeaturedArticle
                      article={
                        featuredArticle
                      }
                    />

                  </section>


                  {otherArticles.length
                    >
                    0
                    && (

                      <section className="re-news-section re-news-latest">

                        <div className="re-news-section-header">

                          <div>

                            <span>
                              THỊ TRƯỜNG MỚI NHẤT
                            </span>


                            <h2>
                              Tin bất động sản mới
                            </h2>


                            <p>
                              Giá nhà, chung cư, đất nền,
                              dự án, pháp lý và quy hoạch.
                            </p>

                          </div>

                        </div>


                        <div className="re-news-grid">

                          {otherArticles.map(
                            (article) => (

                              <ArticleCard
                                key={
                                  article._localId
                                }
                                article={
                                  article
                                }
                              />
                            )
                          )}

                        </div>

                      </section>
                    )
                  }


                  {nextPage && (

                    <div className="re-news-more-wrap">

                      <button
                        type="button"
                        className="re-news-more"
                        disabled={
                          loadingMore
                        }
                        onClick={
                          () =>
                            loadNews({
                              append:
                                true,

                              page:
                                nextPage,
                            })
                        }
                      >

                        {loadingMore
                          ? (

                            <>

                              <LoaderCircle
                                size={17}
                                className="re-news-spin"
                              />

                              Đang tải...

                            </>

                          )
                          : (

                            <>

                              Xem thêm thông tin BĐS

                              <ArrowRight
                                size={16}
                              />

                            </>
                          )
                        }

                      </button>

                    </div>
                  )}

                </>
              )
            }

          </div>

        </section>

      </main>

    </>
  );
}


/* =====================================================
   FEATURED ARTICLE
===================================================== */

function FeaturedArticle({
  article,
}) {

  if (
    !article
  ) {

    return null;
  }


  return (

    <article className="re-news-featured">

      <div className="re-news-featured-image">

        <ArticleImage
          article={
            article
          }
        />


        <div className="re-news-featured-label">

          <Building2
            size={14}
          />

          Bất động sản

        </div>

      </div>


      <div className="re-news-featured-content">

        <ArticleMeta
          article={
            article
          }
        />


        <h2>
          {
            article.title
          }
        </h2>


        <p>

          {
            getDescription(
              article
            )
          }

        </p>


        {article.link && (

          <a
            href={
              article.link
            }
            target="_blank"
            rel="noopener noreferrer"
          >

            Xem thông tin chi tiết

            <ExternalLink
              size={16}
            />

          </a>
        )}

      </div>

    </article>
  );
}


/* =====================================================
   ARTICLE CARD
===================================================== */

function ArticleCard({
  article,
}) {

  return (

    <article className="re-news-card">

      <div className="re-news-card-image">

        <ArticleImage
          article={
            article
          }
        />

      </div>


      <div className="re-news-card-body">

        <ArticleMeta
          article={
            article
          }
        />


        <h3>
          {
            article.title
          }
        </h3>


        <p>

          {
            getDescription(
              article
            )
          }

        </p>


        {article.link && (

          <a
            href={
              article.link
            }
            target="_blank"
            rel="noopener noreferrer"
          >

            Xem bài viết

            <ArrowRight
              size={15}
            />

          </a>
        )}

      </div>

    </article>
  );
}


/* =====================================================
   META
===================================================== */

function ArticleMeta({
  article,
}) {

  return (

    <div className="re-news-meta">

      <span className="re-news-source">

        {
          article.source_name
          ||
          article.source_id
          ||
          "Nguồn tin"
        }

      </span>


      <span>

        <Clock3
          size={12}
        />

        {
          formatDate(
            article.pubDate
          )
        }

      </span>

    </div>
  );
}


/* =====================================================
   IMAGE
===================================================== */

function ArticleImage({
  article,
}) {

  const [
    failed,
    setFailed,
  ] =
    useState(false);


  if (
    !article?.image_url
    ||
    failed
  ) {

    return (

      <div className="re-news-image-fallback">

        <Building2
          size={43}
        />


        <span>
          BẤT ĐỘNG SẢN
        </span>

      </div>
    );
  }


  return (

    <img
      src={
        article.image_url
      }
      alt={
        article.title
      }
      loading="lazy"
      onError={
        () =>
          setFailed(
            true
          )
      }
    />
  );
}


/* =====================================================
   KIỂM TRA BÀI CÓ PHẢI BẤT ĐỘNG SẢN KHÔNG
===================================================== */

function isRealEstateArticle(
  article
) {

  const title =
    normalizeText(
      article?.title
      ||
      ""
    );


  if (
    !title
  ) {

    return false;
  }


  const hasStrongKeyword =
    REAL_ESTATE_KEYWORDS.some(
      (keyword) =>
        title.includes(
          keyword
        )
    );


  if (
    hasStrongKeyword
  ) {

    return true;
  }


  const planningTerms = [
    "quy hoach dat",
    "quy hoach su dung dat",
    "quy hoach do thi",
    "quy hoach khu do thi",
    "quy hoach nha o",
    "quy hoach xay dung",
  ];


  return planningTerms.some(
    (term) =>
      title.includes(
        term
      )
  );
}


/* =====================================================
   NORMALIZE VIETNAMESE
===================================================== */

function normalizeText(
  value
) {

  return String(
    value
    ||
    ""
  )
    .normalize(
      "NFD"
    )
    .replace(
      /[\u0300-\u036f]/g,
      ""
    )
    .replace(
      /đ/g,
      "d"
    )
    .replace(
      /Đ/g,
      "D"
    )
    .toLowerCase()
    .replace(
      /\s+/g,
      " "
    )
    .trim();
}


/* =====================================================
   SEARCH SAFE
===================================================== */

function sanitizeSearchTerm(
  value
) {

  return String(
    value
    ||
    ""
  )
    .replace(
      /["'()]/g,
      " "
    )
    .replace(
      /\b(AND|OR|NOT)\b/gi,
      " "
    )
    .replace(
      /\s+/g,
      " "
    )
    .trim();
}


/* =====================================================
   REMOVE DUPLICATES
===================================================== */

function removeDuplicates(
  articles
) {

  const map =
    new globalThis.Map();


  articles.forEach(
    (article) => {

      const key =
        article.article_id
        ||
        article.link
        ||
        article.title;


      if (
        !map.has(
          key
        )
      ) {

        map.set(
          key,
          article
        );
      }
    }
  );


  return Array.from(
    map.values()
  );
}


/* =====================================================
   DESCRIPTION
===================================================== */

function getDescription(
  article
) {

  const text =
    article?.description
    ||
    article?.content
    ||
    "";


  if (
    !text
  ) {

    return (
      "Xem bài viết để đọc đầy đủ thông tin về thị trường bất động sản."
    );
  }


  const cleaned =
    String(
      text
    )
      .replace(
        /<[^>]*>/g,
        ""
      )
      .replace(
        /\s+/g,
        " "
      )
      .trim();


  if (
    cleaned.length
    <=
    200
  ) {

    return cleaned;
  }


  return (
    cleaned.slice(
      0,
      197
    )
    +
    "..."
  );
}


/* =====================================================
   DATE
===================================================== */

function formatDate(
  value
) {

  if (
    !value
  ) {

    return "Mới cập nhật";
  }


  const date =
    new Date(
      value
    );


  if (
    Number.isNaN(
      date.getTime()
    )
  ) {

    return value;
  }


  return new Intl.DateTimeFormat(
    "vi-VN",
    {
      day:
        "2-digit",

      month:
        "2-digit",

      year:
        "numeric",

      hour:
        "2-digit",

      minute:
        "2-digit",
    }
  )
    .format(
      date
    );
}


/* =====================================================
   API ERROR
===================================================== */

function getApiError(
  data
) {

  if (
    typeof data?.message
    ===
    "string"
  ) {

    return data.message;
  }


  if (
    typeof data?.results?.message
    ===
    "string"
  ) {

    return data.results.message;
  }


  return (
    "Không thể tải dữ liệu bất động sản từ nguồn tin."
  );
}


/* =====================================================
   STYLES
===================================================== */

const PAGE_STYLES = `

.re-news-page {
  --rn-red: #d71920;
  --rn-red-dark: #b10e15;
  --rn-red-deep: #940b11;

  --rn-red-soft: #fff1f2;
  --rn-red-softer: #fff8f8;

  --rn-title: #252525;
  --rn-text: #505050;
  --rn-muted: #777777;
  --rn-light: #9b9b9b;

  --rn-border: #e8e8e8;

  min-height: 100vh;

  background: #fafafa;

  color: var(--rn-title);
}


.re-news-container {
  width:
    min(
      1220px,
      calc(100% - 40px)
    );

  margin: 0 auto;
}


/* =====================================================
   HERO
===================================================== */

.re-news-hero {
  position: relative;

  overflow: hidden;

  padding:
    62px 0 66px;

  border-bottom:
    1px solid #f1dddd;

  background:
    linear-gradient(
      125deg,
      #ffffff 0%,
      #ffffff 56%,
      #fff6f6 100%
    );
}


.re-news-hero::before {
  content: "";

  position: absolute;

  width: 430px;
  height: 430px;

  top: -270px;
  right: 7%;

  border-radius: 50%;

  background:
    rgba(
      215,
      25,
      32,
      .075
    );

  box-shadow:
    0 0 0 70px
    rgba(
      215,
      25,
      32,
      .022
    );

  pointer-events: none;
}


.re-news-hero::after {
  content: "";

  position: absolute;

  width: 160px;
  height: 160px;

  right: -70px;
  bottom: -95px;

  border-radius: 50%;

  background:
    rgba(
      215,
      25,
      32,
      .045
    );

  pointer-events: none;
}


.re-news-hero
.re-news-container {
  position: relative;

  z-index: 2;
}


.re-news-eyebrow {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  margin-bottom: 15px;

  padding:
    8px 11px;

  border:
    1px solid
    #efc9cb;

  border-radius: 999px;

  background:
    var(--rn-red-soft);

  color:
    var(--rn-red);

  font-size: 10px;

  font-weight: 850;

  letter-spacing: .12em;
}


.re-news-eyebrow svg {
  color:
    var(--rn-red);
}


.re-news-hero h1 {
  max-width: 820px;

  margin:
    0 0 15px;

  color:
    var(--rn-title);

  font-size:
    clamp(
      38px,
      5vw,
      56px
    );

  font-weight: 850;

  line-height: 1.05;

  letter-spacing: -.045em;
}


.re-news-hero h1 span {
  color:
    var(--rn-red);
}


.re-news-hero h1::after {
  content: "";

  width: 54px;
  height: 4px;

  display: block;

  margin-top: 19px;

  border-radius: 999px;

  background:
    var(--rn-red);
}


.re-news-hero p {
  max-width: 740px;

  margin: 0;

  color:
    var(--rn-muted);

  font-size: 13px;

  line-height: 1.8;
}


.re-news-hero-topics {
  display: flex;

  flex-wrap: wrap;

  gap: 8px;

  margin-top: 23px;
}


.re-news-hero-topics span {
  min-height: 33px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    0 10px;

  border:
    1px solid
    #edd1d2;

  border-radius: 9px;

  background: #ffffff;

  color: #555555;

  font-size: 10px;

  font-weight: 720;

  box-shadow:
    0 4px 12px
    rgba(
      70,
      30,
      32,
      .03
    );
}


.re-news-hero-topics span svg {
  color:
    var(--rn-red);
}


/* =====================================================
   MAIN
===================================================== */

.re-news-main {
  padding:
    30px 0 72px;
}


/* =====================================================
   TOOLBAR
===================================================== */

.re-news-toolbar {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin-bottom: 29px;

  padding: 7px;

  border:
    1px solid
    var(--rn-border);

  border-radius: 14px;

  background: #ffffff;

  box-shadow:
    0 7px 22px
    rgba(
      55,
      28,
      29,
      .045
    );
}


.re-news-filters {
  display: flex;

  gap: 5px;

  overflow-x: auto;

  scrollbar-width: none;
}


.re-news-filters::-webkit-scrollbar {
  display: none;
}


.re-news-filters button {
  min-height: 38px;

  flex-shrink: 0;

  padding:
    0 13px;

  border:
    1px solid
    transparent;

  border-radius: 9px;

  background: transparent;

  color: #707070;

  font-family: inherit;

  font-size: 10.5px;

  font-weight: 720;

  cursor: pointer;

  transition:
    background .18s ease,
    color .18s ease,
    border-color .18s ease,
    box-shadow .18s ease;
}


.re-news-filters button:hover {
  border-color:
    #f0d3d4;

  background:
    var(--rn-red-softer);

  color:
    var(--rn-red);
}


.re-news-filters button.active {
  border-color:
    var(--rn-red);

  background:
    var(--rn-red);

  color: #ffffff;

  box-shadow:
    0 6px 14px
    rgba(
      215,
      25,
      32,
      .18
    );
}


/* =====================================================
   SEARCH
===================================================== */

.re-news-search {
  min-width: 340px;

  min-height: 43px;

  display: flex;

  align-items: center;

  padding-left: 11px;

  border:
    1px solid
    #dedede;

  border-radius: 10px;

  background: #ffffff;

  transition:
    border-color .18s ease,
    box-shadow .18s ease;
}


.re-news-search:focus-within {
  border-color:
    var(--rn-red);

  box-shadow:
    0 0 0 3px
    rgba(
      215,
      25,
      32,
      .075
    );
}


.re-news-search > svg {
  flex-shrink: 0;

  color:
    var(--rn-red);
}


.re-news-search input {
  min-width: 0;

  flex: 1;

  padding:
    0 8px;

  border:
    0 !important;

  outline:
    0 !important;

  background:
    transparent !important;

  color:
    var(--rn-title);

  font-family: inherit;

  font-size: 11px;

  box-shadow:
    none !important;
}


.re-news-search input::placeholder {
  color: #a2a2a2;
}


.re-news-clear {
  width: 28px;
  height: 28px;

  display: flex;

  align-items: center;

  justify-content: center;

  padding: 0;

  border: 0;

  border-radius: 7px;

  background: transparent;

  color: #999999;

  cursor: pointer;
}


.re-news-clear:hover {
  background:
    var(--rn-red-soft);

  color:
    var(--rn-red);
}


.re-news-search-button {
  min-height: 34px;

  margin-right: 4px;

  padding:
    0 13px;

  border: 0;

  border-radius: 8px;

  background:
    var(--rn-red);

  color: #ffffff;

  font-family: inherit;

  font-size: 9.5px;

  font-weight: 800;

  cursor: pointer;

  box-shadow:
    0 5px 12px
    rgba(
      215,
      25,
      32,
      .15
    );

  transition:
    background .18s ease,
    transform .18s ease;
}


.re-news-search-button:hover {
  transform:
    translateY(-1px);

  background:
    var(--rn-red-dark);
}


/* =====================================================
   SEARCH INFO
===================================================== */

.re-news-search-info {
  display: flex;

  align-items: center;

  justify-content: space-between;

  gap: 15px;

  margin:
    -12px 0 27px;

  padding:
    12px 14px;

  border:
    1px solid
    #efcfd1;

  border-radius: 10px;

  background:
    var(--rn-red-softer);

  color: #5e5e5e;

  font-size: 10.5px;
}


.re-news-search-info strong {
  color:
    var(--rn-red);
}


.re-news-search-info button {
  display: inline-flex;

  align-items: center;

  gap: 5px;

  border: 0;

  background: transparent;

  color:
    var(--rn-red);

  font-family: inherit;

  font-size: 10px;

  font-weight: 800;

  cursor: pointer;
}


/* =====================================================
   SECTION HEADER
===================================================== */

.re-news-section {
  margin-bottom: 44px;
}


.re-news-latest {
  margin-top: 13px;
}


.re-news-section-header {
  display: flex;

  align-items: flex-end;

  justify-content: space-between;

  gap: 20px;

  margin-bottom: 18px;
}


.re-news-section-header
> div
> span {
  display: block;

  margin-bottom: 6px;

  color:
    var(--rn-red);

  font-size: 9px;

  font-weight: 900;

  letter-spacing: .13em;
}


.re-news-section-header h2 {
  margin: 0;

  color:
    var(--rn-title);

  font-size: 27px;

  font-weight: 850;

  letter-spacing: -.025em;
}


.re-news-section-header p {
  margin:
    5px 0 0;

  color:
    var(--rn-muted);

  font-size: 10.5px;
}


.re-news-refresh {
  min-height: 38px;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  padding:
    0 12px;

  border:
    1px solid
    #e8d3d4;

  border-radius: 9px;

  background: #ffffff;

  color:
    var(--rn-red);

  font-family: inherit;

  font-size: 10px;

  font-weight: 800;

  cursor: pointer;

  transition:
    background .18s ease,
    border-color .18s ease,
    transform .18s ease;
}


.re-news-refresh:hover {
  transform:
    translateY(-1px);

  border-color:
    var(--rn-red);

  background:
    var(--rn-red-soft);
}


/* =====================================================
   FEATURED
===================================================== */

.re-news-featured {
  overflow: hidden;

  display: grid;

  grid-template-columns:
    1.2fr
    .8fr;

  min-height: 410px;

  border:
    1px solid
    var(--rn-border);

  border-radius: 20px;

  background: #ffffff;

  box-shadow:
    0 14px 36px
    rgba(
      61,
      27,
      29,
      .065
    );

  transition:
    border-color .22s ease,
    box-shadow .22s ease;
}


.re-news-featured:hover {
  border-color:
    #edc3c5;

  box-shadow:
    0 18px 44px
    rgba(
      79,
      27,
      30,
      .095
    );
}


.re-news-featured-image {
  position: relative;

  overflow: hidden;

  min-height: 410px;

  background: #f0f0f0;
}


.re-news-featured-image > img {
  position: absolute;

  inset: 0;

  width: 100%;
  height: 100%;

  object-fit: cover;

  transition:
    transform .4s ease;
}


.re-news-featured:hover
.re-news-featured-image > img {
  transform:
    scale(1.025);
}


.re-news-featured-label {
  position: absolute;

  left: 16px;
  bottom: 16px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    8px 10px;

  border:
    1px solid
    rgba(
      255,
      255,
      255,
      .32
    );

  border-radius: 8px;

  background:
    rgba(
      190,
      16,
      22,
      .91
    );

  color: #ffffff;

  font-size: 9.5px;

  font-weight: 800;

  backdrop-filter:
    blur(7px);
}


.re-news-featured-content {
  display: flex;

  flex-direction: column;

  justify-content: center;

  padding: 36px;
}


.re-news-featured-content h2 {
  margin:
    0 0 14px;

  color:
    var(--rn-title);

  font-size:
    clamp(
      23px,
      3vw,
      33px
    );

  font-weight: 850;

  line-height: 1.3;

  letter-spacing: -.03em;
}


.re-news-featured-content > p {
  display:
    -webkit-box;

  overflow: hidden;

  margin: 0;

  color:
    var(--rn-muted);

  font-size: 11.5px;

  line-height: 1.8;

  -webkit-line-clamp: 4;

  -webkit-box-orient:
    vertical;
}


.re-news-featured-content > a {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 7px;

  margin-top: 22px;

  padding:
    11px 14px;

  border:
    1px solid
    var(--rn-red);

  border-radius: 9px;

  background:
    var(--rn-red);

  color: #ffffff;

  font-size: 10.5px;

  font-weight: 800;

  text-decoration: none;

  box-shadow:
    0 7px 16px
    rgba(
      215,
      25,
      32,
      .15
    );

  transition:
    background .18s ease,
    transform .18s ease;
}


.re-news-featured-content > a:hover {
  transform:
    translateY(-1px);

  background:
    var(--rn-red-dark);
}


/* =====================================================
   META
===================================================== */

.re-news-meta {
  display: flex;

  align-items: center;

  flex-wrap: wrap;

  gap: 8px;

  margin-bottom: 11px;
}


.re-news-source {
  padding:
    5px 8px;

  border:
    1px solid
    #efcfd1;

  border-radius: 6px;

  background:
    var(--rn-red-soft);

  color:
    var(--rn-red);

  font-size: 9px;

  font-weight: 850;
}


.re-news-meta
> span:not(.re-news-source) {
  display: inline-flex;

  align-items: center;

  gap: 4px;

  color:
    var(--rn-light);

  font-size: 9px;
}


/* =====================================================
   GRID
===================================================== */

.re-news-grid {
  display: grid;

  grid-template-columns:
    repeat(
      3,
      minmax(
        0,
        1fr
      )
    );

  gap: 17px;
}


/* =====================================================
   CARD
===================================================== */

.re-news-card {
  overflow: hidden;

  display: flex;

  flex-direction: column;

  border:
    1px solid
    var(--rn-border);

  border-radius: 16px;

  background: #ffffff;

  box-shadow:
    0 7px 22px
    rgba(
      61,
      28,
      30,
      .04
    );

  transition:
    transform .2s ease,
    border-color .2s ease,
    box-shadow .2s ease;
}


.re-news-card:hover {
  transform:
    translateY(-4px);

  border-color:
    #edc6c8;

  box-shadow:
    0 15px 33px
    rgba(
      74,
      27,
      30,
      .085
    );
}


.re-news-card-image {
  overflow: hidden;

  aspect-ratio:
    16 / 9;

  background: #f0f0f0;
}


.re-news-card-image > img {
  width: 100%;
  height: 100%;

  display: block;

  object-fit: cover;

  transition:
    transform .35s ease;
}


.re-news-card:hover
.re-news-card-image > img {
  transform:
    scale(1.035);
}


.re-news-card-body {
  display: flex;

  flex: 1;

  flex-direction: column;

  padding: 17px;
}


.re-news-card h3 {
  display:
    -webkit-box;

  overflow: hidden;

  margin:
    0 0 9px;

  color:
    var(--rn-title);

  font-size: 15px;

  font-weight: 820;

  line-height: 1.45;

  -webkit-line-clamp: 3;

  -webkit-box-orient:
    vertical;

  transition:
    color .18s ease;
}


.re-news-card:hover h3 {
  color:
    var(--rn-red);
}


.re-news-card-body > p {
  display:
    -webkit-box;

  overflow: hidden;

  margin: 0;

  color:
    var(--rn-muted);

  font-size: 10.5px;

  line-height: 1.7;

  -webkit-line-clamp: 3;

  -webkit-box-orient:
    vertical;
}


.re-news-card-body > a {
  width: fit-content;

  display: inline-flex;

  align-items: center;

  gap: 5px;

  margin-top: auto;

  padding-top: 16px;

  color:
    var(--rn-red);

  font-size: 10px;

  font-weight: 800;

  text-decoration: none;
}


.re-news-card-body > a:hover {
  color:
    var(--rn-red-dark);
}


/* =====================================================
   IMAGE FALLBACK
===================================================== */

.re-news-image-fallback {
  width: 100%;
  height: 100%;

  min-height: inherit;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  gap: 9px;

  background:
    linear-gradient(
      135deg,
      #fff1f2,
      #fffafa
    );

  color:
    var(--rn-red);
}


.re-news-image-fallback span {
  color: #a18284;

  font-size: 9px;

  font-weight: 850;

  letter-spacing: .12em;
}


/* =====================================================
   LOAD MORE
===================================================== */

.re-news-more-wrap {
  display: flex;

  justify-content: center;

  margin-top: 30px;
}


.re-news-more {
  min-height: 44px;

  display: inline-flex;

  align-items: center;

  justify-content: center;

  gap: 7px;

  padding:
    0 17px;

  border:
    1px solid
    #e8cacc;

  border-radius: 9px;

  background: #ffffff;

  color:
    var(--rn-red);

  font-family: inherit;

  font-size: 10.5px;

  font-weight: 800;

  cursor: pointer;

  transition:
    background .18s ease,
    border-color .18s ease,
    color .18s ease,
    transform .18s ease;
}


.re-news-more:hover:not(:disabled) {
  transform:
    translateY(-1px);

  border-color:
    var(--rn-red);

  background:
    var(--rn-red);

  color: #ffffff;
}


.re-news-more:disabled {
  opacity: .65;

  cursor: not-allowed;
}


/* =====================================================
   LOADING / EMPTY / ERROR
===================================================== */

.re-news-loading,
.re-news-empty {
  min-height: 340px;

  display: flex;

  flex-direction: column;

  align-items: center;

  justify-content: center;

  gap: 7px;

  padding: 30px;

  border:
    1px solid
    var(--rn-border);

  border-radius: 17px;

  background: #ffffff;

  text-align: center;
}


.re-news-loading svg,
.re-news-empty > div {
  color:
    var(--rn-red);
}


.re-news-loading strong,
.re-news-empty h2 {
  margin:
    7px 0 0;

  color:
    var(--rn-title);

  font-size: 16px;
}


.re-news-loading span,
.re-news-empty p {
  max-width: 470px;

  margin: 0;

  color:
    var(--rn-muted);

  font-size: 10.5px;

  line-height: 1.6;
}


.re-news-empty > div {
  width: 63px;
  height: 63px;

  display: flex;

  align-items: center;

  justify-content: center;

  margin-bottom: 6px;

  border:
    1px solid
    #efcfd1;

  border-radius: 17px;

  background:
    var(--rn-red-soft);
}


.re-news-error {
  display: flex;

  align-items: center;

  gap: 12px;

  margin-bottom: 25px;

  padding:
    14px 15px;

  border:
    1px solid
    #f4c2c4;

  border-radius: 11px;

  background: #fff6f6;

  color: #9e1117;
}


.re-news-error > div {
  flex: 1;
}


.re-news-error strong {
  font-size: 11px;
}


.re-news-error p {
  margin:
    3px 0 0;

  font-size: 10px;
}


.re-news-error button {
  min-height: 35px;

  display: inline-flex;

  align-items: center;

  gap: 6px;

  padding:
    0 10px;

  border:
    1px solid
    #efbfc2;

  border-radius: 8px;

  background: #ffffff;

  color:
    var(--rn-red);

  font-family: inherit;

  font-size: 9.5px;

  font-weight: 800;

  cursor: pointer;
}


.re-news-spin {
  animation:
    re-news-spin
    .8s
    linear
    infinite;
}


@keyframes re-news-spin {

  to {
    transform:
      rotate(360deg);
  }
}


/* =====================================================
   TABLET
===================================================== */

@media (
  max-width: 950px
) {

  .re-news-toolbar {
    align-items: stretch;

    flex-direction: column;
  }


  .re-news-search {
    width: 100%;

    min-width: 0;

    box-sizing: border-box;
  }


  .re-news-featured {
    grid-template-columns:
      1fr 1fr;
  }


  .re-news-grid {
    grid-template-columns:
      repeat(
        2,
        minmax(
          0,
          1fr
        )
      );
  }
}


/* =====================================================
   MOBILE
===================================================== */

@media (
  max-width: 720px
) {

  .re-news-container {
    width:
      calc(
        100% - 24px
      );
  }


  .re-news-hero {
    padding:
      46px 0 50px;
  }


  .re-news-featured {
    grid-template-columns:
      1fr;
  }


  .re-news-featured-image {
    min-height: 290px;
  }


  .re-news-featured-content {
    padding: 23px;
  }


  .re-news-grid {
    grid-template-columns:
      1fr;
  }
}


/* =====================================================
   SMALL MOBILE
===================================================== */

@media (
  max-width: 520px
) {

  .re-news-hero h1 {
    font-size: 34px;
  }


  .re-news-hero p {
    font-size: 11.5px;
  }


  .re-news-search {
    flex-wrap: wrap;

    padding: 6px;
  }


  .re-news-search-button {
    width: 100%;

    margin:
      5px 0 0;
  }


  .re-news-featured-image {
    min-height: 235px;
  }


  .re-news-section-header h2 {
    font-size: 22px;
  }


  .re-news-refresh {
    display: none;
  }


  .re-news-search-info,
  .re-news-error {
    align-items: flex-start;

    flex-direction: column;
  }
}

`;