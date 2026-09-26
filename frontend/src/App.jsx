import {
  Route,
  Routes,
} from "react-router-dom";

import PublicLayout
  from "./layouts/PublicLayout";

import AdminLayout
  from "./layouts/AdminLayout";

import AgentLayout
  from "./layouts/AgentLayout";

import ProtectedRoute
  from "./routes/ProtectedRoute";

import AdminRoute
  from "./routes/AdminRoute";

import RoleRoute
  from "./routes/RoleRoute";


import HomePage
  from "./pages/HomePage";

import LoginPage
  from "./pages/LoginPage";

import RegisterPage
  from "./pages/RegisterPage";

import ProfilePage
  from "./pages/ProfilePage";

import NotFoundPage
  from "./pages/NotFoundPage";

import PropertyListPage
  from "./pages/PropertyListPage";

import PropertyDetailPage
  from "./pages/PropertyDetailPage";

import ConsignmentPage
  from "./pages/ConsignmentPage";

import NewsPage
  from "./pages/NewsPage";

import TeamPage
  from "./pages/TeamPage";


import AdminDashboardPage
  from "./pages/admin/AdminDashboardPage";

import AdminImageLabPage
  from "./pages/admin/AdminImageLabPage";

import AdminImageManagerPage
  from "./pages/admin/AdminImageManagerPage";

import AdminUsersPage
  from "./pages/admin/AdminUsersPage";


import AgentDashboardPage
  from "./pages/agent/AgentDashboardPage";

import AgentPropertiesPage
  from "./pages/agent/AgentPropertiesPage";

import AgentInquiriesPage
  from "./pages/agent/AgentInquiriesPage";

import AgentConsignmentsPage
  from "./pages/agent/AgentConsignmentsPage";

  import FavoritesPage
  from "./pages/FavoritesPage";


function Placeholder({
  title,
}) {

  return (

    <section className="page-section">

      <div className="container">

        <div className="page-title">

          <h1>
            {title}
          </h1>


          <p>

            Chức năng này sẽ được hoàn thiện
            ở bước Frontend tiếp theo.

          </p>

        </div>

      </div>

    </section>
  );
}


export default function App() {

  return (

    <Routes>

      {/* =================================================
          PUBLIC WEBSITE
      ================================================= */}

      <Route
        element={
          <PublicLayout />
        }
      >

        <Route
          path="/"
          element={
            <HomePage />
          }
        />


        <Route
          path="/properties"
          element={
            <PropertyListPage />
          }
        />


        <Route
          path="/properties/:slug"
          element={
            <PropertyDetailPage />
          }
        />


        <Route
          path="/consignment"
          element={
            <ConsignmentPage />
          }
        />


        <Route
          path="/news"
          element={
            <NewsPage />
          }
        />


        <Route
          path="/team"
          element={
            <TeamPage />
          }
        />


        <Route
          path="/favorites"
          element={

            <ProtectedRoute>

              <FavoritesPage />

            </ProtectedRoute>
          }
        />


        <Route
          path="/profile"
          element={

            <ProtectedRoute>

              <ProfilePage />

            </ProtectedRoute>
          }
        />

      </Route>


      {/* =================================================
          AUTH
      ================================================= */}

      <Route
        path="/login"
        element={
          <LoginPage />
        }
      />


      <Route
        path="/register"
        element={
          <RegisterPage />
        }
      />


      {/* =================================================
          ADMIN
      ================================================= */}

      <Route
        path="/admin"
        element={

          <AdminRoute>

            <AdminLayout />

          </AdminRoute>
        }
      >

        {/* ===============================================
            ADMIN DASHBOARD
        =============================================== */}

        <Route
          index
          element={
            <AdminDashboardPage />
          }
        />


        {/* ===============================================
            ADMIN PROPERTIES
        =============================================== */}

        <Route
          path="properties"
          element={

            <Placeholder
              title="Quản lý bất động sản"
            />
          }
        />


        {/* ===============================================
            ADMIN PROJECTS
        =============================================== */}

        <Route
          path="projects"
          element={

            <Placeholder
              title="Quản lý dự án"
            />
          }
        />


        {/* ===============================================
            ADMIN IMAGES
        =============================================== */}

        <Route
          path="images"
          element={
            <AdminImageLabPage />
          }
        />


        <Route
          path="images/:entityType/:entityId"
          element={
            <AdminImageManagerPage />
          }
        />


        {/* ===============================================
            ADMIN USERS
        =============================================== */}

        <Route
          path="users"
          element={
            <AdminUsersPage />
          }
        />


        {/* ===============================================
            ADMIN AGENTS
        =============================================== */}

        <Route
          path="agents"
          element={

            <Placeholder
              title="Quản lý Agent"
            />
          }
        />


        {/* ===============================================
            ADMIN INQUIRIES
        =============================================== */}

        <Route
          path="inquiries"
          element={

            <Placeholder
              title="Quản lý yêu cầu tư vấn"
            />
          }
        />


        {/* ===============================================
            ADMIN CONSIGNMENTS
        =============================================== */}

        <Route
          path="consignments"
          element={

            <Placeholder
              title="Quản lý ký gửi"
            />
          }
        />

      </Route>


      {/* =================================================
          AGENT AREA
      ================================================= */}

      <Route
        path="/agent"
        element={

          <RoleRoute
            allowedRoles={[
              "AGENT",
            ]}
          >

            <AgentLayout />

          </RoleRoute>
        }
      >

        <Route
          index
          element={
            <AgentDashboardPage />
          }
        />


        <Route
          path="properties"
          element={
            <AgentPropertiesPage />
          }
        />


        <Route
          path="consignments"
          element={
            <AgentConsignmentsPage />
          }
        />


        <Route
          path="inquiries"
          element={
            <AgentInquiriesPage />
          }
        />


        <Route
          path="profile"
          element={
            <ProfilePage />
          }
        />

      </Route>


      {/* =================================================
          404
      ================================================= */}

      <Route
        path="*"
        element={
          <NotFoundPage />
        }
      />

    </Routes>
  );
}