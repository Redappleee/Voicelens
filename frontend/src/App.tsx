import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";
import { AppLayout } from "./layouts/AppLayout";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UploadPage } from "./pages/UploadPage";
import { ReaderPage } from "./pages/ReaderPage";
import { LibraryPage } from "./pages/LibraryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { PricingPage } from "./pages/PricingPage";
import { CameraScanPage } from "./pages/CameraScanPage";
import { useAuthStore } from "./store/authStore";
import { useThemeStore } from "./store/themeStore";

function Protected({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token);
  return token ? <>{children}</> : <Navigate to="/auth" replace />;
}

export function App() {
  const hydrateAuth = useAuthStore((state) => state.hydrate);
  const applyTheme = useThemeStore((state) => state.applyTheme);

  useEffect(() => {
    hydrateAuth();
    applyTheme();
  }, [applyTheme, hydrateAuth]);

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <AppLayout />
          </Protected>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="reader/:documentId" element={<ReaderPage />} />
        <Route path="scan" element={<CameraScanPage />} />
        <Route path="library" element={<LibraryPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="pricing" element={<PricingPage />} />
      </Route>
    </Routes>
  );
}
