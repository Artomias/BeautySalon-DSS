import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, CssBaseline } from '@mui/material';
import CatalogPage from './pages/CatalogPage';

// to-do: implement admin page
function AdminPlaceholder() {
  return <Typography variant="h5" sx={{ p: 4 }}>Тут буде панель адміністратора</Typography>;
}

function App() {
  return (
    <Router>
      <CssBaseline />
      
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            BeautySalon DSS
          </Typography>
          <Button color="inherit" component={Link} to="/">Каталог</Button>
          <Button color="inherit" component={Link} to="/admin">Адмін-панель</Button>
        </Toolbar>
      </AppBar>

      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/admin" element={<AdminPlaceholder />} />
      </Routes>
    </Router>
  );
}

export default App;