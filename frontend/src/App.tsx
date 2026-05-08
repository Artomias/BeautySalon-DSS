import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, CssBaseline, Box } from '@mui/material';
import CatalogPage from './pages/CatalogPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import RecommendationPage from './pages/RecommendationPage';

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

        <Button color="warning" component={Link} to="/recommend">Підбір послуги</Button>
        
        {token && userRole === '0' && (
          <Button color="inherit" component={Link} to="/admin">Адмін-панель</Button>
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
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Router>
  );
}

export default App;