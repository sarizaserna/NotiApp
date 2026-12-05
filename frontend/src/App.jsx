import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import MainContent from '../components/MainContent';
import Login from '../components/Login';
import Register from '../components/Register';
import AdminPanel from '../components/AdminPanel';
import EntityPanel from '../components/EntityPanel';
import ReportForm from '../components/ReportForm';
import Reports from '../components/Reports';
import Notibot from '../components/Notibot';
import Toast from '../components/toast';
import Footer from '../components/Footer';
import EntityApplication from '../components/EntityApplication';
import { getProfile, logoutUser } from '../services/api';

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentView, setCurrentView] = useState('home');
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [maintenanceNotice, setMaintenanceNotice] = useState({
    active: false,
    title: '',
    message: '',
  });

  const [reports, setReports] = useState([]);

  const getRole = (userData) => (
    userData?.rol || userData?.role || ''
  ).toLowerCase();

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const data = await getProfile();
        const restoredUser = data.user || data.usuario || data;

        if (!restoredUser || !getRole(restoredUser)) {
          throw new Error('Sesión no válida.');
        }

        setUser(restoredUser);
        localStorage.setItem('user', JSON.stringify(restoredUser));

        const role = getRole(restoredUser);

        if (role === 'administrador' || role === 'admin') {
          setCurrentView('admin');
        } else if (role === 'entidad' || role === 'entidad_gestora') {
          setCurrentView('entity');
        } else {
          setCurrentView('reports');
        }
      } catch (error) {
        logoutUser();
        localStorage.removeItem('notiApp_token');
        localStorage.removeItem('notiApp_user');
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#0f172a' : '#f8fafc';
    document.body.style.color = darkMode ? '#f8fafc' : '#0f172a';
  }, [darkMode]);

  const handleNavigate = (targetView) => {
    const role = getRole(user);

    if ((targetView === 'report' || targetView === 'reports') && !user) {
      showToast('Debes iniciar sesión para crear o consultar reportes.', 'warning');
      setCurrentView('login');
      return;
    }

    if (
      targetView === 'admin' &&
      role !== 'administrador' &&
      role !== 'admin'
    ) {
      showToast('Acceso restringido para administradores.', 'error');
      setCurrentView('home');
      return;
    }

    if (
      targetView === 'entity' &&
      role !== 'entidad' &&
      role !== 'entidad_gestora'
    ) {
      showToast('Acceso restringido para entidades gestoras.', 'error');
      setCurrentView('home');
      return;
    }

    setCurrentView(targetView);
  };

  const handleLogin = (userData) => {
    setUser(userData);

    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('notiApp_user', JSON.stringify(userData));

    showToast(
      `¡Bienvenido(a), ${userData.nombre_completo || userData.nombre || userData.name || ''}!`,
      'success'
    );

    const role = getRole(userData);

    if (role === 'administrador' || role === 'admin') {
      setCurrentView('admin');
    } else if (role === 'entidad' || role === 'entidad_gestora') {
      setCurrentView('entity');
    } else {
      setCurrentView('reports');
    }
  };

  const handleLogout = () => {
    logoutUser();
    localStorage.removeItem('notiApp_token');
    localStorage.removeItem('notiApp_user');

    setUser(null);
    setCurrentView('home');

    showToast('Sesión cerrada correctamente.', 'info');
  };

  const userRole = getRole(user);

  if (checkingSession) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        Verificando sesión...
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: darkMode ? '#0f172a' : '#f8fafc',
        color: darkMode ? '#f8fafc' : '#0f172a',
        transition: 'all 0.3s ease',
      }}
    >
      <Header
        user={user}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {maintenanceNotice.active && (
        <div
          style={{
            backgroundColor: '#fef3c7',
            color: '#92400e',
            borderBottom: '1px solid #fde68a',
            padding: '10px 24px',
            textAlign: 'center',
            fontSize: '14px',
            fontWeight: 'bold',
          }}
        >
          ⚠️ {maintenanceNotice.title}: {maintenanceNotice.message}
        </div>
      )}

      <main style={{ flex: '1 0 auto', paddingBottom: '16px' }}>
        {currentView === 'home' && (
          <MainContent
            onNavigate={handleNavigate}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        )}

        {currentView === 'login' && (
          <div>
            <Login
              onLogin={handleLogin}
              navigateTo={handleNavigate}
              showToast={showToast}
            />

            <p style={{ textAlign: 'center', padding: '10px 20px' }}>
              ¿Representas una entidad?{' '}
              <button
                onClick={() => setCurrentView('entity-register')}
                style={linkButtonStyle}
              >
                Solicita el registro de tu entidad
              </button>
            </p>
          </div>
        )}

        {currentView === 'register' && (
          <Register
            onLogin={handleLogin}
            navigateTo={handleNavigate}
            showToast={showToast}
          />
        )}

        {currentView === 'entity-register' && (
          <EntityApplication
            onNavigate={handleNavigate}
            showToast={showToast}
          />
        )}

        {currentView === 'report' && user && (
          <ReportForm
            onNavigate={handleNavigate}
            showToast={showToast}
            reports={reports}
            setReports={setReports}
            darkMode={darkMode}
          />
        )}

        {currentView === 'reports' && user && (
          <Reports
            reports={reports}
            darkMode={darkMode}
            navigateTo={handleNavigate}
            showToast={showToast}
          />
        )}

        {currentView === 'entity' &&
          user &&
          (userRole === 'entidad' || userRole === 'entidad_gestora') && (
            <EntityPanel
              user={user}
              reports={reports}
              setReports={setReports}
              showToast={showToast}
            />
          )}

        {currentView === 'admin' &&
          user &&
          (userRole === 'administrador' || userRole === 'admin') && (
            <AdminPanel
              reports={reports}
              setReports={setReports}
              showToast={showToast}
              maintenanceNotice={maintenanceNotice}
              setMaintenanceNotice={setMaintenanceNotice}
            />
          )}

        {currentView === 'chat' && (
          <Notibot darkMode={darkMode} />
        )}
      </main>

      <Footer darkMode={darkMode} />

      {toast && (
        <Toast message={toast.message} type={toast.type} />
      )}
    </div>
  );
}

const linkButtonStyle = {
  border: 'none',
  background: 'none',
  color: '#2563eb',
  textDecoration: 'underline',
  cursor: 'pointer',
  fontWeight: '600',
};