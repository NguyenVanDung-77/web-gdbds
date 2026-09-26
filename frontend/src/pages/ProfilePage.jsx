import {
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {

  const { user } =
    useAuth();

  return (

    <section className="page-section">

      <div className="container">

        <div className="page-title">

          <span>TÀI KHOẢN</span>

          <h1>
            Thông tin cá nhân
          </h1>

        </div>

        <div className="profile-card">

          <div className="profile-avatar">

            {user?.fullName
              ?.charAt(0)
              ?.toUpperCase()
            }

          </div>

          <div className="profile-info">

            <h2>
              {user?.fullName}
            </h2>

            <div>
              <Mail size={18} />
              {user?.email}
            </div>

            <div>
              <Phone size={18} />
              {user?.phone || "Chưa cập nhật"}
            </div>

            <div>
              <User size={18} />
              {user?.role}
            </div>

            <div>
              <ShieldCheck size={18} />
              {user?.status}
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}