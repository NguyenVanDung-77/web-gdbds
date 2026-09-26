import { Link } from "react-router-dom";

export default function NotFoundPage() {

  return (

    <section className="not-found">

      <h1>404</h1>

      <h2>
        Không tìm thấy trang
      </h2>

      <Link
        className="button button-primary"
        to="/"
      >
        Về trang chủ
      </Link>

    </section>
  );
}