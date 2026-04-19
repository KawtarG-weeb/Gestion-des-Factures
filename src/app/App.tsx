import { useState, useEffect } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { Layout } from '../components/Layout';
import { UserDashboard } from '../components/user/UserDashboard';
import { ClientsPage } from '../components/user/ClientsPage';
import { FacturesPage } from '../components/user/FacturesPage';
import { CreateInvoicePage } from '../components/user/CreateInvoicePage';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { ValidationPage } from '../components/admin/ValidationPage';
import { SettingsPage } from '../components/admin/SettingsPage';
import { LoginPage } from '../components/LoginPage';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function AppContent() {
  const { user, isAdmin } = useAuth();
  const [currentPage, setCurrentPage] = useState(isAdmin ? 'admin-dashboard' : 'dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.substring(1);
      if (hash) {
        setCurrentPage(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    if (isAdmin) {
      switch (currentPage) {
        case 'admin-dashboard':
          return <AdminDashboard />;
        case 'validation':
          return <ValidationPage />;
        case 'settings':
          return <SettingsPage />;
        default:
          return <AdminDashboard />;
      }
    } else {
      switch (currentPage) {
        case 'dashboard':
          return <UserDashboard />;
        case 'clients':
          return <ClientsPage />;
        case 'factures':
          return <FacturesPage />;
        case 'create-invoice':
          return <CreateInvoicePage />;
        default:
          return <UserDashboard />;
      }
    }
  };

  const handleNavigate = (page: string) => {
    if (page === '#create-invoice') {
      setCurrentPage('create-invoice');
      window.location.hash = 'create-invoice';
    } else if (page === '#factures') {
      setCurrentPage('factures');
      window.location.hash = 'factures';
    } else {
      setCurrentPage(page);
      window.location.hash = page;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={handleNavigate}>
      {renderPage()}
    </Layout>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}