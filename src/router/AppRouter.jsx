import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Pages
import Home from '../pages/Home';
import Dashboard from '../pages/Dashboard';
import MapView from '../pages/MapView';
import IndoorMapView from '../pages/IndoorMapView';
import Profile from '../pages/Profile';
import Settings from '../pages/Settings';
import NavigationView from '../pages/NavigationView';
import NotFound from '../pages/NotFound';
import CheckoutView from '../pages/CheckoutView';
import FindMyCar from '../pages/FindMyCar';
import NavigateToCar from '../pages/NavigateToCar';
import AdvancedNavigation from '../pages/AdvancedNavigation';

// Layout
import DashboardLayout from '../components/layout/DashboardLayout';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-4">
            <div className="absolute inset-0 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-4 border-blue-600 border-b-transparent rounded-full animate-spin animation-delay-150"></div>
            <div className="absolute inset-4 border-4 border-pink-600 border-l-transparent rounded-full animate-spin animation-delay-300"></div>
          </div>
          <p className="text-white font-bold text-xl">Cargando...</p>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/" />;
};

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Ruta pública */}
        <Route path="/" element={<Home />} />

        {/* Rutas privadas con layout */}
        <Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Rutas privadas sin layout (full screen) */}
        <Route path="/map" element={<PrivateRoute><MapView /></PrivateRoute>} />
        <Route path="/indoor/:blockId" element={<PrivateRoute><IndoorMapView /></PrivateRoute>} />
        <Route path="/navigate/:blockId/:floorId/:cellId" element={<PrivateRoute><NavigationView /></PrivateRoute>} />
        <Route path="/checkout" element={<PrivateRoute><CheckoutView /></PrivateRoute>} />
        <Route path="/find-my-car" element={<PrivateRoute><FindMyCar /></PrivateRoute>} />
        <Route path="/navigate-to-car/:blockId/:floorId/:cellId" element={<PrivateRoute><NavigateToCar /></PrivateRoute>} />
        
        {/* ✅ NUEVA RUTA: Navegación Avanzada 3D */}
        <Route path="/advanced-navigation/:blockId/:floorId/:cellId" element={<PrivateRoute><AdvancedNavigation /></PrivateRoute>} />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;