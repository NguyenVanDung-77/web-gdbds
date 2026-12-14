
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
// BAO VE HANH DONG GUI YEU CAU TU VAN BAT DONG SAN
//
// Khach chua dang nhap van xem duoc chi tiet BDS.
//
// Chi chuyen sang Login khi gui yeu cau tu van.
//
// Trang danh sach chuyen vien duoc truy cap cong khai,
// khong yeu cau dang nhap khi xem Hotline va Zalo.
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

  const requireAuthentication = (event) => {
    if (isAuthenticated) {
      return true;
    }

    event.preventDefault();
    event.stopPropagation();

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

  // ===================================================
  // KIEM TRA KHI BAM NUT GUI YEU CAU TU VAN
  // ===================================================

  const handleClickCapture = (event) => {
    if (scope !== "property") {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    const inquiryButton = target.closest(
      ".pd-inquiry-submit, .vtd-inquiry-form button[type='submit'], .pd-inquiry-form button[type='submit']"
    );

    if (inquiryButton) {
      requireAuthentication(event);
    }
  };

  // ===================================================
  // CHAN SUBMIT NEU KHACH CHUA DANG NHAP
  // ===================================================

  const handleSubmitCapture = (event) => {
    if (scope !== "property") {
      return;
    }

    const form = event.target;

    if (
      form instanceof Element &&
      form.matches(
        ".pd-inquiry-form, .vtd-inquiry-form"
      )
    ) {
      requireAuthentication(event);
    }
  };

  // ===================================================
  // XU LY KHI NGUOI DUNG NHAN ENTER TRONG FORM
  // KHONG BAT ENTER TRONG TEXTAREA
  // ===================================================

  const handleKeyDownCapture = (event) => {
    if (
      scope !== "property" ||
      event.key !== "Enter"
    ) {
      return;
    }

    const target = event.target;

    if (!(target instanceof Element)) {
      return;
    }

    if (target.tagName === "TEXTAREA") {
      return;
    }

    if (
      target.closest(
        ".pd-inquiry-form, .vtd-inquiry-form"
      )
    ) {
      requireAuthentication(event);
    }
  };

  return (
    <div
      className="vt-login-required-actions"
      onClickCapture={handleClickCapture}
      onSubmitCapture={handleSubmitCapture}
      onKeyDownCapture={handleKeyDownCapture}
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
            Ai cung duoc xem.
            Chi gui tu van moi can dang nhap.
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
            TU VAN - CONG KHAI

            Ai cung xem duoc danh sach chuyen vien.
            Ai cung xem duoc thong tin lien he.
            Goi Hotline va Zalo khong can dang nhap.
        =========================================== */}

        <Route
          path="/consultants"
          element={<ConsultantsPage />}
        />

        {/* ===========================================
            KY GUI
            Ai cung duoc xem trang va bieu mau.
            Chi khi bam GUI KY GUI moi can dang nhap.
        =========================================== */}

        <Route
          path="/consignment"
          element={<ConsignmentPage />}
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
