import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, CssBaseline, Box } from '@mui/material';
import CatalogPage from './pages/CatalogPage';
import LoginPage from './pages/LoginPage';
import AdminServicesPage from './pages/AdminServicesPage';
import RecommendationPage from './pages/RecommendationPage';
import CabinetPage from './pages/CabinetPage';
import AdminAppointmentsPage from './pages/AdminAppointmentsPage';
import AdminDssPage from './pages/AdminDssPage';
import AdminSpecialistsPage from './pages/AdminSpecialistsPage';
import RegisterPage from './pages/RegisterPage';
import SpecialistsCatalogPage from './pages/SpecialistsCatalogPage';

function Navigation() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          BeautySalon DSS
        </Typography>
        
        <Button color="inherit" component={Link} to="/">Каталог</Button>
        <Button color="inherit" component={Link} to="/specialists-catalog">Майстри</Button>

        {token && userRole !== '0' && (
          <>
            <Button color="inherit" component={Link} to="/my-bookings">Особистий кабінет</Button>
          </>
        )}
        <Button color="warning" component={Link} to="/recommend">Підбір послуги</Button>
        {token && userRole === '0' && (
          <>
            <Button color="inherit" component={Link} to="/admin/appointments">Записи</Button>
            <Button color="inherit" component={Link} to="/admin/specialists">Персонал</Button>
            <Button color="inherit" component={Link} to="/admin">Послуги</Button>
            <Button color="inherit" component={Link} to="/admin/dss">СППР</Button>
          </>
        )}

        <Box sx={{ ml: 2 }}>
          {token ? (
            <Button color="secondary" variant="contained" onClick={handleLogout}>Вийти</Button>
          ) : (
            <Button color="inherit" variant="outlined" component={Link} to="/login">Увійти</Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

function App() {
  return (
    <Router>
      <CssBaseline />
      <Navigation />
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/recommend" element={<RecommendationPage/>} />
        <Route path="/my-bookings" element={<CabinetPage/>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminServicesPage />} />
        <Route path="/admin/appointments" element={<AdminAppointmentsPage />} />
        <Route path="/admin/specialists" element={<AdminSpecialistsPage />} />
        <Route path="/admin/dss" element={<AdminDssPage/>} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/specialists-catalog" element={<SpecialistsCatalogPage/>} />
      </Routes>
    </Router>
  );
}

export default App;