import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Purchase } from './pages/Purchase';
import { Production } from './pages/Production';
import { Sales } from './pages/Sales';
import { Quality } from './pages/Quality';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />

            {/* Achat: Purchase & Admin */}
            <Route path="purchase" element={
              <ProtectedRoute allowedRoles={['purchase', 'admin']}>
                <Purchase />
              </ProtectedRoute>
            } />

            {/* Production: Operator, Quality, Admin */}
            <Route path="production" element={
              <ProtectedRoute allowedRoles={['operator', 'quality', 'admin']}>
                <Production />
              </ProtectedRoute>
            } />

            {/* Vente: Sales, Admin */}
            <Route path="sales" element={
              <ProtectedRoute allowedRoles={['sales', 'admin']}>
                <Sales />
              </ProtectedRoute>
            } />

            {/* Quality: Quality, Admin */}
            <Route path="quality" element={
              <ProtectedRoute allowedRoles={['quality', 'admin']}>
                <Quality />
              </ProtectedRoute>
            } />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
