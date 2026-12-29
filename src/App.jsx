import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { auth, isFirebaseConfigured } from "./firebase/firebase";
import BrandMark from "./components/BrandMark";
import FirebaseConfigNotice from "./components/FirebaseConfigNotice";

import Layout from "./components/Navbar";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import Income from "./pages/Income";
import Expense from "./pages/Expence";
import Signup from "./pages/Signin";
import Login from "./pages/Login";
import UserProfile from "./pages/settings/Profile";
import InitialBankBalance from "./pages/settings/InitialBB";
import DayRecordChecker from "./pages/settings/Dailydata";
import CategoryRecords from "./pages/settings/Categories";
import HistoricalData from "./pages/settings/HistoricalData";
import Downloads from "./pages/settings/Download";
import LogoutConfirm from "./pages/settings/Logout";

function App() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (!isFirebaseConfigured || !auth) {
    return <FirebaseConfigNotice />;
  }

  if (loading) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-md-surface text-md-on-surface gap-4">
        <BrandMark size={56} className="animate-pulse" />
        <div className="w-8 h-8 rounded-full border-3 border-md-outline-variant border-t-md-primary animate-spin" />
        <p className="text-sm font-medium text-md-on-surface-variant">
          Loading CashFlow...
        </p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={!user ? <Login /> : <Navigate to="/" replace />}
      />
      <Route
        path="/signup"
        element={!user ? <Signup /> : <Navigate to="/" replace />}
      />

      {/* Protected App Shell */}
      <Route
        element={user ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route path="/" element={<Home />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/settings/profile" element={<UserProfile />} />
        <Route
          path="/settings/initial-balance"
          element={<InitialBankBalance />}
        />
        <Route
          path="/settings/daily-records"
          element={<DayRecordChecker />}
        />
        <Route path="/settings/categories" element={<CategoryRecords />} />
        <Route path="/settings/history-data" element={<HistoricalData />} />
        <Route path="/settings/download" element={<Downloads />} />
        <Route
          path="/settings/logout"
          element={<LogoutConfirm onCancel={() => navigate("/settings")} />}
        />
      </Route>

      {/* Fallback */}
      <Route
        path="*"
        element={<Navigate to={user ? "/" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;
