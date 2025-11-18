import type { ReactNode } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Provider } from "./components/ui/provider";
import { AuthProvider } from "./components/AuthProvider";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import Layout from "./components/Layout";
import CalendarPage from "./pages/CalendarPage";
import PatientListPage from "./pages/PatientListPage";
import PatientPage from "./pages/PatientPage";

function App() {
  const ProtectedRoute = ({ children }: { children: ReactNode }) => {
    const token = localStorage.getItem("token");
    //console.log("ProtectedRoute check - isAuthenticated:", token);
    return token ? children : <Navigate to="/login" />;
  };

  return (
    <Provider forcedTheme="light">
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />}></Route>
            <Route path="/notfound" element={<NotFoundPage />} />
            <Route path="*" element={<Navigate to="/notfound" replace />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route
                index
                element={
                  <ProtectedRoute>
                    {/* <CalendarPage /> */}
                    <Navigate to={`/calendar`} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/calendar"
                element={
                  <ProtectedRoute>
                    <CalendarPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patients"
                element={
                  <ProtectedRoute>
                    <PatientListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/:id"
                element={
                  <ProtectedRoute>
                    <PatientPage />
                  </ProtectedRoute>
                }
              />
            </Route>
            {/* <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <CalendarPage />
                </ProtectedRoute>
              }
            /> */}
            {/* <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} /> */}
          </Routes>
        </AuthProvider>
      </Router>
    </Provider>
  );
}

export default App;
