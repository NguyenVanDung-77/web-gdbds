import {
  useEffect,
  useState,
} from "react";

import {
  Heart,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  favoriteApi,
} from "../../api/favoriteApi";

import PropertyGrid
  from "../../components/property/PropertyGrid";

export default function UserFavoritesPage() {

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


  useEffect(() => {

    loadFavorites();

  }, []);


  const loadFavorites =
    async () => {

      try {

        setLoading(true);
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


        /*
         * FavoriteResponse của backend
         * khác PropertyResponse một chút.
         *
         * Chuyển về shape mà
         * PropertyCard đang sử dụng.
         */
        const properties =
          data.map(
            (item) => ({

              id:
                item.propertyId,

              favoriteId:
                item.favoriteId,

              code:
                item.code,

              title:
                item.title,

              slug:
                item.slug,

              transactionType:
                item.transactionType,

              price:
                item.price,

              currency:
                item.currency,

              area:
                item.area,

              bedrooms:
                item.bedrooms,

              bathrooms:
                item.bathrooms,

              status:
                item.status,

              featured:
                item.featured,

              project:
                item.project,

              propertyType:
                item.propertyType,

              favoritedAt:
                item.favoritedAt,
            })
          );

        setFavorites(
          properties
        );

      } catch (error) {

        console.error(
          "Load favorites error:",
          error
        );

        setError(
          error.response
            ?.data
            ?.message
          ||
          "Không thể tải danh sách yêu thích"
        );

      } finally {

        setLoading(false);
      }
    };


  if (loading) {

    return (

      <div className="page-loader-inline">

        <div className="spinner" />

        <p>
          Đang tải bất động sản yêu thích...
        </p>

      </div>
    );
  }


  return (

    <div className="user-favorites-page">

      <div className="role-page-heading">

        <div>

          <span>
            FAVORITES
          </span>

          <h1>
            Bất động sản yêu thích
          </h1>

          <p>
            Các bất động sản bạn đã lưu
            để xem lại sau.
          </p>

        </div>

        <div className="favorite-count-box">

          <Heart size={18} />

          <strong>
            {favorites.length}
          </strong>

          <span>
            BĐS đã lưu
          </span>

        </div>

      </div>


      {error && (

        <div className="alert alert-error">
          {error}
        </div>
      )}


      {!error &&
        favorites.length === 0 && (

        <div className="role-empty-state">

          <div className="role-empty-icon">

            <Heart size={38} />

          </div>

          <h2>
            Chưa có bất động sản yêu thích
          </h2>

          <p>
            Khi bạn bấm biểu tượng trái tim
            trên một bất động sản, nó sẽ
            xuất hiện tại đây.
          </p>

          <Link
            to="/properties"
            className="button button-primary"
          >
            Khám phá bất động sản
          </Link>

        </div>
      )}


      {favorites.length > 0 && (

        <PropertyGrid
          properties={
            favorites
          }
        />
      )}

    </div>
  );
}