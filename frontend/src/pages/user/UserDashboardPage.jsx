import {
  Heart,
  MessageSquare,
  Search,
  Send,
} from "lucide-react";

import {
  Link,
} from "react-router-dom";

import {
  useAuth,
} from "../../context/AuthContext";

export default function UserDashboardPage() {

  const {
    user,
  } =
    useAuth();

  return (

    <div className="role-dashboard">

      <div className="role-welcome-card">

        <div>

          <span>
            KHÁCH HÀNG
          </span>

          <h1>
            Xin chào, {user?.fullName}
          </h1>

          <p>
            Quản lý bất động sản yêu thích,
            yêu cầu tư vấn và thông tin
            ký gửi của bạn.
          </p>

        </div>

        <Link
          to="/properties"
          className="button button-primary"
        >
          <Search size={17} />

          Tìm bất động sản
        </Link>

      </div>


      <div className="role-action-grid">

        <DashboardAction
          icon={<Heart />}
          title="BĐS yêu thích"
          text="Xem lại các bất động sản bạn đã lưu."
          to="/user/favorites"
        />

        <DashboardAction
          icon={<MessageSquare />}
          title="Yêu cầu tư vấn"
          text="Theo dõi các yêu cầu bạn đã gửi."
          to="/user/inquiries"
        />

        <DashboardAction
          icon={<Send />}
          title="Ký gửi"
          text="Theo dõi bất động sản bạn gửi ký gửi."
          to="/user/consignments"
        />

      </div>

    </div>
  );
}

function DashboardAction({
  icon,
  title,
  text,
  to,
}) {

  return (

    <Link
      to={to}
      className="role-action-card"
    >

      <div className="role-action-icon">
        {icon}
      </div>

      <h3>
        {title}
      </h3>

      <p>
        {text}
      </p>

      <span>
        Xem chi tiết →
      </span>

    </Link>
  );
}