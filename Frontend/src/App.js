// frontend/src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';
import { Provider } from "react-redux";
import { store } from "./redux/store";

// 🔹 Dashboards
import AdminDashboard from './components/AdminDashboard';
import ArtistaDashboard from './components/artist/ArtistaDashboard';
import DashboardUsuario from "./components/usuario/DashboardUsuario"; // ✅ NUEVO DASHBOARD FRONTEND

// 🔹 Formularios y Navbar
import RegisterForm from './components/RegisterForm';
import LoginForm from './components/LoginForm';
import Navbar from './components/Navbar';

function App() {
  // 🔹 Obtener el rol del usuario desde cookie o localStorage
  const getUserRole = () => {
    try {
      let token = Cookies.get('session');
      if (!token) token = localStorage.getItem('token');
      if (!token) return null;
      const decoded = jwtDecode(token);
      return decoded.role || 'usuario';
    } catch (err) {
      console.error('Token inválido o expirado:', err);
      Cookies.remove('session');
      localStorage.removeItem('token');
      localStorage.removeItem('userRole');
      return null;
    }
  };

  // 🔹 Proteger rutas según rol permitido
  const ProtectedRoute = ({ children, allowedRoles }) => {
    const role = getUserRole();
    if (!role) return <Navigate to="/login" replace />;
    if (!allowedRoles.includes(role)) return <Navigate to="/" replace />;
    return children;
  };

  // 🔹 Redirigir automáticamente según rol
  const RedirectDashboard = () => {
    const role = getUserRole();
    if (!role) return <Navigate to="/login" replace />;
    switch (role) {
      case 'admin':
        return <Navigate to="/dashboard/admin" replace />;
      case 'artista':
        return <Navigate to="/dashboard/artista" replace />;
      default:
        return <Navigate to="/dashboard/usuario" replace />;
    }
  };

  return (
    <Provider store={store}>
      <Router>
        {/* 🔹 Aplicamos estilos directamente al contenedor principal */}
        <div
          className="App"
          style={{
            textAlign: 'center',
            minHeight: '100vh',
            // 🔹 Fondo degradado moderno
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            // 🔹 Fuente moderna
            fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif',
            // 🔹 Asegurar que el contenido no se salga del viewport
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'stretch', // Hace que Navbar y Routes ocupen el ancho completo
          }}
        >
          {/* 🔹 Navbar global */}
          <Navbar />
          {/* 🔹 Contenedor principal de las rutas */}
          <div style={{
            flex: 1, // Ocupa el espacio restante entre Navbar y pie de página (si lo hubiera)
            padding: '20px',
            // 🔹 Fondo blanco o casi blanco para el contenido principal
            backgroundColor: 'rgba(255, 255, 255, 0.85)',
            // 🔹 Sombra suave para destacar el contenido
            boxShadow: 'inset 0 10px 20px rgba(0, 0, 0, 0.05)',
            // 🔹 Bordes redondeados para el contenedor de contenido
            borderRadius: '12px',
            // 🔹 Margen lateral para que no pegue al borde de la pantalla
            margin: '20px auto',
            maxWidth: '1200px', // Ancho máximo para contenido
          }}>
            {/* 🔹 Rutas principales */}
            <Routes>
              {/* Página de inicio */}
              <Route
                path="/"
                element={
                  <h1 style={{
                    marginTop: '50px',
                    fontSize: '2.5rem',
                    color: '#2c3e50',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
                  }}>
                    Bienvenido a la plataforma de música 🎵
                  </h1>
                }
              />
              {/* Registro y login */}
              <Route path="/register" element={<RegisterForm />} />
              <Route path="/login" element={<LoginForm />} />
              {/* Dashboard genérico */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['admin', 'artista', 'usuario']}>
                    <RedirectDashboard />
                  </ProtectedRoute>
                }
              />
              {/* Dashboards específicos */}
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/artista"
                element={
                  <ProtectedRoute allowedRoles={['artista']}>
                    <ArtistaDashboard />
                  </ProtectedRoute>
                }
              />
              {/* ✅ Nuevo dashboard de usuario actualizado */}
              <Route
                path="/dashboard/usuario"
                element={
                  <ProtectedRoute allowedRoles={['usuario']}>
                    <DashboardUsuario />
                  </ProtectedRoute>
                }
              />
              {/* Ruta por defecto */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </Provider>
  );
}

export default App;