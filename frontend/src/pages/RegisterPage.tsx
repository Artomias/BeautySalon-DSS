import { useState } from 'react';
import { Container, Typography, TextField, Button, Box, Paper, Alert } from '@mui/material';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

export default function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError("Паролі не збігаються.");
      return;
    }

    try {
      await api.post('/auth/register', {
        fullName,
        email,
        phone: phoneNumber,
        password
      });
      
      alert("Реєстрація успішна. Тепер ви можете авторизуватись.");
      navigate('/login');
    } catch (err: any) {
      console.error("Помилка реєстрації:", err);
      
      const errorData = err.response?.data;

      if (typeof errorData === 'object' && errorData !== null) {
        if (errorData.errors) {
          const messages = Object.values(errorData.errors).flat().join(' ');
          setError(messages);
        } else if (errorData.title) {
          setError(errorData.title);
        } else {
          setError(JSON.stringify(errorData));
        }
      } else {
        setError(errorData || "Не вдалося зареєструватися.");
      }
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }} align="center">
          Реєстрація
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleRegister} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField 
            label="ПІБ" 
            variant="outlined" 
            required 
            fullWidth 
            value={fullName} 
            onChange={(e) => setFullName(e.target.value)} 
          />
          <TextField 
            label="Email" 
            type="email" 
            variant="outlined" 
            required 
            fullWidth 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
          />
          <TextField 
            label="Номер телефону" 
            type="phone" 
            variant="outlined" 
            required 
            fullWidth 
            value={phoneNumber} 
            onChange={(e) => setPhoneNumber(e.target.value)} 
          />
          <TextField 
            label="Пароль" 
            type="password" 
            variant="outlined" 
            required 
            fullWidth 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          <TextField 
            label="Підтвердіть пароль" 
            type="password" 
            variant="outlined" 
            required 
            fullWidth 
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
          />
          <Button type="submit" variant="contained" color="primary" size="large" fullWidth sx={{ mt: 2 }}>
            Зареєструватися
          </Button>
          
          <Typography align="center" sx={{ mt: 2 }}>
            Вже маєте акаунт? <Link to="/login" style={{ color: '#1976d2', textDecoration: 'none' }}>Увійдіть</Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}