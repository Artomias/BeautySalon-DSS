import { useEffect, useState } from 'react';
import { 
  Container, Typography, Card, CardContent, CircularProgress, 
  Box, Chip, Button, Tabs, Tab, TextField, Paper, Alert, Snackbar
} from '@mui/material';
import Grid from '@mui/material/Grid';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import CancelIcon from '@mui/icons-material/Cancel';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import api from '../api/axios';

interface Appointment {
  id: string;
  serviceName: string;
  specialistName: string;
  startTime: string;
  endTime: string;
  status: number | string;
}

interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
}

export default function CabinetPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '' });
  const [notification, setNotification] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/appointments/my'),
      api.get('/users')
    ]).then(([appointmentsRes, profileRes]) => {
      setAppointments(appointmentsRes.data);
      setProfile(profileRes.data);
      setEditForm({ fullName: profileRes.data.fullName, phone: profileRes.data.phone });
      setLoading(false);
    }).catch(err => {
      console.error('Помилка завантаження даних:', err);
      setLoading(false);
    });
  }, []);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('uk-UA', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(date);
  };

  const getStatusChip = (status: number | string) => {
    if (status === 0 || status === 'Scheduled') return <Chip label="Заплановано" color="primary" size="small" />;
    if (status === 1 || status === 'Completed') return <Chip label="Виконано" color="success" size="small" />;
    if (status === 2 || status === 'Cancelled') return <Chip label="Скасовано" color="error" size="small" />;
    return <Chip label="Невідомо" size="small" />;
  };

  const handleCancel = async (id: string) => {
    if (window.confirm("Ви впевнені, що хочете скасувати цей запис?")) {
      try {
        await api.patch(`/appointments/${id}/cancel`);
        setAppointments(appointments.map(app => 
          app.id === id ? { ...app, status: 'Cancelled' } : app
        ));
      } catch (error) {
        console.error("Помилка скасування:", error);
        alert("Не вдалося скасувати запис.");
      }
    }
  };

  const handleProfileSave = async () => {
    const trimmedName = editForm.fullName.trim();
    const trimmedPhone = editForm.phone.trim();

    if (trimmedName.length < 2) {
      alert("ПІБ повинно містити щонайменше 2 символи.");
      return;
    }

    const phoneRegex = /^\+?\d{10,15}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      alert("Введіть коректний номер телефону (наприклад: +380501234567).");
      return;
    }

    try {
      await api.put('/users', { fullName: trimmedName, phone: trimmedPhone });
      setProfile(prev => prev ? { ...prev, fullName: trimmedName, phone: trimmedPhone } : null);
      setIsEditing(false);
      setNotification('Профіль успішно оновлено!');
    } catch (error) {
      console.error("Помилка оновлення:", error);
      alert("Не вдалося оновити профіль.");
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ mt: 4, mb: 8, maxWidth: 'md' }}>
      <Typography variant="h4" gutterBottom>Особистий кабінет</Typography>
      
      <Paper sx={{ mb: 4 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)} centered>
          <Tab label="Особисті дані" />
          <Tab label="Мої записи" />
        </Tabs>
      </Paper>

      {activeTab === 0 && profile && (
        <Card elevation={3}>
          <CardContent sx={{ p: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6">Контактна інформація</Typography>
              {!isEditing ? (
                <Button startIcon={<EditIcon />} onClick={() => setIsEditing(true)}>
                  Редагувати
                </Button>
              ) : (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button color="error" onClick={() => {
                    setIsEditing(false);
                    setEditForm({ fullName: profile.fullName, phone: profile.phone }); // Скидання змін
                  }}>
                    Скасувати
                  </Button>
                  <Button variant="contained" startIcon={<SaveIcon />} onClick={handleProfileSave}>
                    Зберегти
                  </Button>
                </Box>
              )}
            </Box>

            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="ПІБ"
                  value={isEditing ? editForm.fullName : profile.fullName}
                  onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                  slotProps={{ input: { readOnly: !isEditing } }}
                  variant={isEditing ? "outlined" : "filled"}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Номер телефону"
                  value={isEditing ? editForm.phone : profile.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  slotProps={{ input: { readOnly: !isEditing } }}
                  variant={isEditing ? "outlined" : "filled"}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Email (Логін)"
                  value={profile.email}
                  slotProps={{ input: { readOnly: true } }}
                  variant="filled"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {activeTab === 1 && (
        appointments.length === 0 ? (
          <Typography variant="body1" color="text.secondary" align="center" sx={{ mt: 4 }}>
            У вас поки немає жодних записів на процедури.
          </Typography>
        ) : (
          <Grid container spacing={3}>
            {appointments.map((appointment) => (
              <Grid size={{ xs: 12, sm: 6 }} key={appointment.id}>
                <Card elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Typography variant="h6" color="primary">
                        {appointment.serviceName}
                      </Typography>
                      {getStatusChip(appointment.status)}
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, color: 'text.secondary' }}>
                      <EventIcon fontSize="small" sx={{ mr: 1 }} />
                      <Typography variant="body2">
                        {formatDateTime(appointment.startTime)}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1, color: 'text.secondary' }}>
                      <AccessTimeIcon fontSize="small" sx={{ mr: 1 }} />
                      <Typography variant="body2">
                        {Math.round((new Date(appointment.endTime).getTime() - new Date(appointment.startTime).getTime()) / 60000)} хв
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, color: 'text.secondary' }}>
                      <PersonIcon fontSize="small" sx={{ mr: 1 }} />
                      <Typography variant="body2">
                        Майстер: {appointment.specialistName}
                      </Typography>
                    </Box>

                    {(appointment.status === 0 || appointment.status === 'Scheduled') && (
                      <Button 
                        variant="outlined" 
                        color="error" 
                        size="small" 
                        fullWidth 
                        sx={{ mt: 'auto' }}
                        startIcon={<CancelIcon />}
                        onClick={() => handleCancel(appointment.id)}
                      >
                        Скасувати візит
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )
      )}

      <Snackbar open={!!notification} autoHideDuration={4000} onClose={() => setNotification('')}>
        <Alert severity="success" sx={{ width: '100%' }}>{notification}</Alert>
      </Snackbar>
    </Container>
  );
}