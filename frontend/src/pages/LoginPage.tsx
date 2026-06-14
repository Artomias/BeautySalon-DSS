import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box, Alert, Paper } from '@mui/material';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      const trimmedEmail = email.trim();
      if (!trimmedEmail || !password) {
          setError('Будь ласка, заповніть всі поля.');
          return;
      }

      try {
            const response = await api.post('/auth/login', { email: trimmedEmail, password });

            localStorage.setItem('token', response.data.token);
            localStorage.setItem('userRole', response.data.role.toString());

            if (response.data.role === 0) {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError('Невірний email або пароль');
        }
    };

    return (
        <Container maxWidth="sm" sx={{ mt: 8 }}>
            <Paper elevation={3} sx={{ p: 4 }}>
                <Box component="form" onSubmit={handleLogin} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }} align="center">
                        Вхід у систему
                    </Typography>

                    {error && <Alert severity="error">{error}</Alert>}

                    <TextField
                        label="Email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <TextField
                        label="Пароль"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <Button type="submit" variant="contained" color="primary" size="large">
                        Увійти
                    </Button>

                    <Typography align="center" sx={{ mt: 2 }}>
                        Немає акаунту? <Link to="/register" style={{ color: '#1976d2', textDecoration: 'none' }}>Зареєструватися</Link>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
}