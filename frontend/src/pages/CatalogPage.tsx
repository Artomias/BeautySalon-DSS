import { useEffect, useState } from 'react';
import api from '../api/axios'; 
import { 
  Card, CardContent, Typography, Grid, Container, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  Snackbar, Alert, InputAdornment, Button, Box,
  FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export default function CatalogPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  const [openAppointmentDialog, setOpenAppointmentDialog] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>('00000000-0000-0000-0000-000000000000');
  const [availableSpecialists, setAvailableSpecialists] = useState<any[]>([]);
  const [appointmentTime, setAppointmentTime] = useState<string>('');
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    api.get('/services')
      .then((response) => {
        setServices(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Помилка при завантаженні каталогу:", error);
        setLoading(false);
      });
  }, []);

  const handleOpenBooking = async (serviceId: string) => {
    if (!localStorage.getItem('token')) {
      alert("Для запису на процедуру потрібно увійти в систему.");
      return;
    }
    setSelectedServiceId(serviceId);
    setSelectedSpecialistId('00000000-0000-0000-0000-000000000000'); // Скидаємо вибір на "Будь-який"
    
    // Load specialists linked to the selected service
    try {
      const res = await api.get('/specialists/links');
      const filteredSpecialists = res.data.filter((link: any) => link.serviceId === serviceId);
      setAvailableSpecialists(filteredSpecialists);
    } catch (error) {
      console.error("Помилка завантаження майстрів", error);
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    setAppointmentTime(tomorrow.toISOString().slice(0, 16)); 
    setOpenAppointmentDialog(true);
  };

  const handleBookAppointment = async () => {
    try {
      const startTimeIso = new Date(appointmentTime).toISOString();
      await api.post('/appointments', {
        serviceId: selectedServiceId,
        specialistId: selectedSpecialistId,
        startTime: startTimeIso
      });
      
      setOpenAppointmentDialog(false);
      setSnackbarMessage("Ви успішно записалися на процедуру!");
    } catch (error: any) {
      console.error("Помилка бронювання:", error);
      const errorData = error.response?.data;

      if (typeof errorData === 'object' && errorData !== null) {
        if (errorData.errors) {
          const messages = Object.values(errorData.errors).flat().join('\n');
          alert(messages);
        } else if (errorData.title) {
          alert(errorData.title);
        } else {
          alert(JSON.stringify(errorData));
        }
      } else {
        alert(errorData || "Не вдалося створити запис.");
      }
    }
  };

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>Каталог послуг</Typography>
      {loading ? (
        <CircularProgress />
      ) : (
        <Grid container spacing={3}>
          {services.map((service) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={service.id}>
              <Card elevation={3}>
                <CardContent>
                  <Typography variant="h6">{service.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {service.description}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Ціна:</strong> {service.price} грн
                  </Typography>
                  <Typography variant="body1">
                    <strong>Тривалість:</strong> {service.durationMinutes} хв
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    startIcon={<CalendarMonthIcon />}
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => handleOpenBooking(service.id)}
                  >
                    Записатись
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      <Dialog open={openAppointmentDialog} onClose={() => setOpenAppointmentDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ color: 'text.primary', fontWeight: 'bold' }}>
          Вибір часу візиту
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Майстер</InputLabel>
              <Select
                value={selectedSpecialistId}
                label="Майстер"
                onChange={(e) => setSelectedSpecialistId(e.target.value)}
              >
                <MenuItem value="00000000-0000-0000-0000-000000000000">
                  <em>Будь-який вільний майстер</em>
                </MenuItem>
                
                {availableSpecialists.map((link) => (
                  <MenuItem key={link.specialistId} value={link.specialistId}>
                    {link.specialistName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="body2" color="text.primary" sx={{ mb: 2 }}>
              Оберіть бажану дату та час:
            </Typography>
            <TextField
              type="datetime-local"
              fullWidth
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                input: {
                  endAdornment: (
                    <InputAdornment position="end" sx={{ pointerEvents: 'none', color: 'primary.main' }}>
                      <CalendarMonthIcon />
                    </InputAdornment>
                  ),
                }
              }}
              sx={{
                '& input::-webkit-calendar-picker-indicator': {
                  position: 'absolute', right: 0, width: '40px', height: '100%', opacity: 0, cursor: 'pointer',
                }
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAppointmentDialog(false)} color="inherit">Скасувати</Button>
          <Button onClick={handleBookAppointment} variant="contained" color="primary">Підтвердити запис</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={!!snackbarMessage} autoHideDuration={6000} onClose={() => setSnackbarMessage('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnackbarMessage('')} severity="success" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
}