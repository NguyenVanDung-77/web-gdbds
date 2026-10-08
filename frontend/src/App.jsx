
import {
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useAuth,
} from "./context/AuthContext";

// =====================================================
// LAYOUTS
// =====================================================

import PublicLayout from "./layouts/PublicLayout";
import AdminLayout from "./layouts/AdminLayout";
import AgentLayout from "./layouts/AgentLayout";

// =====================================================
// ROUTE GUARDS
// =====================================================

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";
import RoleRoute from "./routes/RoleRoute";

// =====================================================
// PUBLIC PAGES
// =====================================================

import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import NotFoundPage from "./pages/NotFoundPage";

import PropertyListPage from "./pages/PropertyListPage";
import PropertyDetailPage from "./pages/PropertyDetailPage";

import ProjectListPage from "./pages/ProjectListPage";
import ProjectDetailPage from "./pages/ProjectDetailPage";

import ConsignmentPage from "./pages/ConsignmentPage";
import NewsPage from "./pages/NewsPage";
import TeamPage from "./pages/TeamPage";
import ConsultantsPage from "./pages/ConsultantsPage";
import FavoritesPage from "./pages/FavoritesPage";

// =====================================================
// ADMIN PAGES
// =====================================================

import AdminDashboardPage
  from "./pages/admin/AdminDashboardPage";

import AdminImageLabPage
  from "./pages/admin/AdminImageLabPage";

import AdminImageManagerPage
  from "./pages/admin/AdminImageManagerPage";

import AdminUsersPage
  from "./pages/admin/AdminUsersPage";

// =====================================================
// AGENT PAGES
// =====================================================

import AgentDashboardPage
  from "./pages/agent/AgentDashboardPage";

import AgentPropertiesPage
  from "./pages/agent/AgentPropertiesPage";

import AgentPropertyImagesPage
  from "./pages/agent/AgentPropertyImagesPage";

import AgentProjectsPage
  from "./pages/agent/AgentProjectsPage";

import AgentProjectImagesPage
  from "./pages/agent/AgentProjectImagesPage";

import AgentInquiriesPage
  from "./pages/agent/AgentInquiriesPage";

import AgentConsignmentsPage
  from "./pages/agent/AgentConsignmentsPage";

// =====================================================
// BAO VE CAC HANH DONG TU VAN
//
// Khong khoa trang cong khai.
// Chi kiem tra khi khach THUC HIEN hanh dong.
//
// scope = "consultants":
//   - Chon chuyen vien
//   - Mo thong tin lien he
//   - Bam nut goi / Zalo
//
// scope = "property":
//   - Gui yeu cau tu van trong chi tiet BDS
// =====================================================

function LoginRequiredActions({
  children,
  scope,
}) {
  const {
    isAuthenticated,
    loading,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // ===============================================
  // CHUYEN DEN LOGIN
  // ===============================================

  const requireAuthentication = (event) => {
    // Da dang nhap -> cho phep thuc hien.
    if (isAuthenticated) {
      return true;
    }

    // Chan hanh dong ban dau.
    event.preventDefault();
    event.stopPropagation();

    // Neu phien dang nhap dang tai,
    // khong thuc hien API.
    if (loading) {
      return false;
    }

    navigate("/login", {
      replace: false,
      state: {
        from: {
          pathname: location.pathname,
          search: location.search,
          hash: location.hash,
        },
        message:
          "Vui lòng đăng nhập để sử dụng chức năng tư vấn.",
      },
    });

    return false;
  };

  // ===============================================
  // BAT SU KIEN CLICK TRUOC COMPONENT CON
  // ===============================================

  const handleClickCapture = (event) => {
    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    // Trang danh sach chuyen vien tu van.
    if (scope === "consultants") {
      const consultantAction = target.closest(
        ".vt-consult-card, .vt-consult-contact-option"
      );

      if (consultantAction) {
        requireAuthentication(event);
      }

      return;
    }

    // Form lien he tu van trong chi tiet BDS.
    if (scope === "property") {
      const inquiryButton = target.closest(
        ".pd-inquiry-submit"
      );

      if (inquiryButton) {
        requireAuthentication(event);
      }
    }
  };

  // ===============================================
  // CHAN SUBMIT BANG PHIM ENTER
  //
  // Khong chi chan click chuot:
  // Khach nhan Enter trong form cung phai login.
  // ===============================================

  const handleSubmitCapture = (event) => {
    if (scope !== "property") {
      return;
    }

    const form = event.target;

    if (
      form instanceof Element &&
      form.matches(".pd-inquiry-form")
    ) {
      requireAuthentication(event);
    }
  };

  return (
    <div
      className="vt-login-required-actions"
      onClickCapture={handleClickCapture}
      onSubmitCapture={handleSubmitCapture}
    >
      {children}
    </div>
  );
}

// =====================================================
// PLACEHOLDER
// =====================================================

function Placeholder({ title }) {
  return (
    <section className="page-section">
      <div className="container">
        <div className="page-title">
          <h1>{title}</h1>

          <p>
            Chức năng này sẽ được hoàn thiện
            ở bước Frontend tiếp theo.
          </p>
        </div>
      </div>
    </section>
  );
}

// =====================================================
// APP
// =====================================================

export default function App() {
  return (
    <Routes>

      {/* ===============================================
          PUBLIC WEBSITE
      =============================================== */}

      <Route element={<PublicLayout />}>

        {/* TRANG CHU */}

        <Route
          path="/"
          element={<HomePage />}
        />

        {/* ===========================================
            BAT DONG SAN - DANH SACH
            Khong can dang nhap de xem/tim kiem.
        =========================================== */}

        <Route
          path="/properties"
          element={<PropertyListPage />}
        />

        {/* ===========================================
            CHI TIET BAT DONG SAN
            Xem binh thuong.
            Gui tu van bat buoc dang nhap.
        =========================================== */}

        <Route
          path="/properties/:slug"
          element={
            <LoginRequiredActions scope="property">
              <PropertyDetailPage />
            </LoginRequiredActions>
          }
        />

        {/* ===========================================
            DU AN
        =========================================== */}

        <Route
          path="/projects"
          element={<ProjectListPage />}
        />

        <Route
          path="/projects/:slug"
          element={<ProjectDetailPage />}
        />

        {/* ===========================================
            TU VAN
            Xem danh sach chuyen vien cong khai.
            Chon chuyen vien phai dang nhap.
        =========================================== */}

        <Route
          path="/consultants"
          element={
            <LoginRequiredActions scope="consultants">
              <ConsultantsPage />
            </LoginRequiredActions>
          }
        />

        {/* ===========================================
            KY GUI
            BAT BUOC DANG NHAP
        =========================================== */}

        <Route
          path="/consignment"
          element={
            <ProtectedRoute>
              <ConsignmentPage />
            </ProtectedRoute>
          }
        />

        {/* ===========================================
            TIN TUC
        =========================================== */}

        <Route
          path="/news"
          element={<NewsPage />}
        />

        {/* ===========================================
            DOI NGU
        =========================================== */}

        <Route
          path="/team"
          element={<TeamPage />}
        />

        {/* ===========================================
            YEU THICH
            BAT BUOC DANG NHAP
        =========================================== */}

        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />

        {/* ===========================================
            HO SO
            BAT BUOC DANG NHAP
        =========================================== */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

      </Route>

      {/* ===============================================
          AUTH
      =============================================== */}

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      {/* ===============================================
          ADMIN
      =============================================== */}

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >

        <Route
          index
          element={<AdminDashboardPage />}
        />

        <Route
          path="properties"
          element={
            <Placeholder title="Quản lý bất động sản" />
          }
        />

        <Route
          path="projects"
          element={
            <Placeholder title="Quản lý dự án" />
          }
        />

        <Route
          path="images"
          element={<AdminImageLabPage />}
        />

        <Route
          path="images/:entityType/:entityId"
          element={<AdminImageManagerPage />}
        />

        <Route
          path="users"
          element={<AdminUsersPage />}
        />

        <Route
          path="agents"
          element={
            <Placeholder title="Quản lý Agent" />
          }
        />

        <Route
          path="inquiries"
          element={
            <Placeholder title="Quản lý yêu cầu tư vấn" />
          }
        />

        <Route
          path="consignments"
          element={
            <Placeholder title="Quản lý ký gửi" />
          }
        />

      </Route>

      {/* ===============================================
          AGENT
      =============================================== */}

      <Route
        path="/agent"
        element={
          <RoleRoute allowedRoles={["AGENT"]}>
            <AgentLayout />
          </RoleRoute>
        }
      >

        <Route
          index
          element={<AgentDashboardPage />}
        />

        <Route
          path="properties"
          element={<AgentPropertiesPage />}
        />

        <Route
          path="properties/:propertyId/images"
          element={<AgentPropertyImagesPage />}
        />

        <Route
          path="projects"
          element={<AgentProjectsPage />}
        />

        <Route
          path="projects/:projectId/images"
          element={<AgentProjectImagesPage />}
        />

        <Route
          path="consignments"
          element={<AgentConsignmentsPage />}
        />

        <Route
          path="inquiries"
          element={<AgentInquiriesPage />}
        />

        <Route
          path="profile"
          element={<ProfilePage />}
        />

      </Route>

      {/* ===============================================
          404
      =============================================== */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
}
