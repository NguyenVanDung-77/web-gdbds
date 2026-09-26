import {
  useEffect,
  useState,
} from "react";

import {
  Heart,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  favoriteApi,
} from "../../api/favoriteApi";

import {
  useAuth,
} from "../../context/AuthContext";


export default function FavoriteButton({
  propertyId,
  size = 20,
}) {

  const {
    isAuthenticated,
  } = useAuth();


  const navigate =
    useNavigate();


  const [
    favorited,
    setFavorited,
  ] =
    useState(false);


  const [
    loading,
    setLoading,
  ] =
    useState(false);


  /* =========================================
     CHECK FAVORITE
  ========================================= */

  useEffect(
    () => {

      if (
        !isAuthenticated
      ) {

        setFavorited(
          false
        );

        return;
      }


      if (
        !propertyId
      ) {

        return;
      }


      let cancelled =
        false;


      const checkFavorite =
        async () => {

          try {

            const response =
              await favoriteApi
                .check(
                  propertyId
                );


            if (
              !cancelled
            ) {

              setFavorited(
                Boolean(
                  response
                    ?.data
                    ?.favorited
                )
              );
            }

          } catch (
            error
          ) {

            console.error(
              "Không thể kiểm tra favorite:",
              error
            );
          }
        };


      checkFavorite();


      return () => {

        cancelled =
          true;
      };

    },
    [
      propertyId,
      isAuthenticated,
    ]
  );


  /* =========================================
     NOTIFY FAVORITE CHANGED
  ========================================= */

  const notifyFavoriteChanged =
    (
      nextFavorited
    ) => {

      window.dispatchEvent(
        new CustomEvent(
          "favorite-changed",
          {
            detail: {
              propertyId,
              favorited:
                nextFavorited,
            },
          }
        )
      );
    };


  /* =========================================
     CLICK
  ========================================= */

  const handleClick =
    async (
      event
    ) => {

      event.preventDefault();
      event.stopPropagation();


      if (
        !isAuthenticated
      ) {

        navigate(
          "/login"
        );

        return;
      }


      if (
        loading
        ||
        !propertyId
      ) {

        return;
      }


      try {

        setLoading(
          true
        );


        if (
          favorited
        ) {

          await favoriteApi
            .remove(
              propertyId
            );


          setFavorited(
            false
          );


          notifyFavoriteChanged(
            false
          );

        } else {

          await favoriteApi
            .add(
              propertyId
            );


          setFavorited(
            true
          );


          notifyFavoriteChanged(
            true
          );
        }

      } catch (
        error
      ) {

        console.error(
          "Favorite error:",
          error
        );

      } finally {

        setLoading(
          false
        );
      }
    };


  /* =========================================
     RENDER
  ========================================= */

  return (

    <button
      type="button"
      className={
        [
          "favorite-button",

          favorited
            ? "favorited"
            : "",

          loading
            ? "loading"
            : "",
        ]
          .filter(
            Boolean
          )
          .join(" ")
      }
      onClick={
        handleClick
      }
      disabled={
        loading
      }
      title={
        favorited
          ? "Bỏ khỏi yêu thích"
          : "Thêm vào yêu thích"
      }
      aria-label={
        favorited
          ? "Bỏ khỏi yêu thích"
          : "Thêm vào yêu thích"
      }
      aria-pressed={
        favorited
      }
    >

      <Heart
        size={
          size
        }
        fill={
          favorited
            ? "currentColor"
            : "none"
        }
      />

    </button>
  );
}