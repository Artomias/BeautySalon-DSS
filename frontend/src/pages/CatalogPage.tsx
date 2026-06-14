import { useEffect, useState } from 'react';
import api from '../api/axios'; 
import { 
  Card, CardContent, Typography, Grid, Container, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, 
  Snackbar, Alert, InputAdornment, Button, Box,
  FormControl, InputLabel, Select, MenuItem, Paper, Divider
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import ClearIcon from '@mui/icons-material/Clear';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

interface Problem {
  id: string;
  name: string;
}

export default function CatalogPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  
  // Стани для фільтрації
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [maxDuration, setMaxDuration] = useState<number | ''>('');
  const [selectedFilterProblemId, setSelectedFilterProblemId] = useState<string>('');
  
  const [openAppointmentDialog, setOpenAppointmentDialog] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>('00000000-0000-0000-0000-000000000000');
  const [availableSpecialists, setAvailableSpecialists] = useState<any[]>([]);
  const [appointmentTime, setAppointmentTime] = useState<string>('');
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Завантаження проблем для фільтра (один раз при старті)
  useEffect(() => {
    api.get('/problems')
      .then(res => setProblems(res.data))
      .catch(err => console.error("Помилка завантаження проблем:", err));
  }, []);

  // Функція завантаження каталогу з урахуванням фільтрів
  const fetchServices = () => {
    setLoading(true);
    
    // Формуємо об'єкт параметрів лише з тими полями, які заповнені
    const params: any = {};
    if (minPrice !== '') params.minPrice = minPrice;
    if (maxPrice !== '') params.maxPrice = maxPrice;
    if (maxDuration !== '') params.maxDuration = maxDuration;
    if (selectedFilterProblemId) params.problemId = selectedFilterProblemId;

    api.get('/services', { params })
      .then((response) => {
        setServices(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Помилка при завантаженні каталогу:", error);
        setLoading(false);
      });
  };

  // Завантажуємо каталог при першому рендері
  useEffect(() => {
    fetchServices();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setMaxDuration('');
    setSelectedFilterProblemId('');
    
    // Одразу завантажуємо повний список після скидання
    setLoading(true);
    api.get('/services')
      .then(res => { setServices(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const handleOpenBooking = async (serviceId: string) => {
    if (!localStorage.getItem('token')) {
      alert("Для запису на процедуру потрібно увійти в систему.");
      return;
    }
    setSelectedServiceId(serviceId);
    setSelectedSpecialistId('00000000-0000-0000-0000-000000000000');
    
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
    if (!appointmentTime) {
      alert("Будь ласка, вкажіть дату та час візиту.");
      return;
    }

    const selectedDate = new Date(appointmentTime);
    const now = new Date();

    if (selectedDate <= now) {
      alert("Час запису не може бути у минулому. Будь ласка, оберіть коректний час.");
      return;
    }

    const hours = selectedDate.getHours();
    if (hours < 9 || hours >= 18) {
      alert("Салон працює з 09:00 до 18:00. Будь ласка, оберіть час у межах робочих годин.");
      return;
    }
    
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
          alert(Object.values(errorData.errors).flat().join('\n'));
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

  const nowString = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>Каталог послуг</Typography>
      
      {/* ПАНЕЛЬ ФІЛЬТРАЦІЇ */}
      <Paper elevation={2} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FilterAltIcon color="primary" /> Фільтри
        </Typography>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <TextField
              size="small" fullWidth label="Мін. ціна (грн)" type="number"
              value={minPrice} onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0 } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <TextField
              size="small" fullWidth label="Макс. ціна (грн)" type="number"
              value={maxPrice} onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0 } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 2 }}>
            <TextField
              size="small" fullWidth label="Тривалість до (хв)" type="number"
              value={maxDuration} onChange={(e) => setMaxDuration(e.target.value === '' ? '' : Number(e.target.value))}
              slotProps={{ htmlInput: { min: 0 } }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <FormControl size="small" fullWidth>
              <InputLabel>Проблема</InputLabel>
              <Select
                value={selectedFilterProblemId}
                label="Проблема"
                onChange={(e) => setSelectedFilterProblemId(e.target.value)}
              >
                <MenuItem value=""><em>Усі послуги</em></MenuItem>
                {problems.map(p => (
                  <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }} sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained" fullWidth onClick={fetchServices}>
              Застосувати
            </Button>
            <Button variant="outlined" color="error" sx={{ minWidth: 'auto' }} onClick={handleResetFilters} title="Скинути фільтри">
              <ClearIcon />
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* КАТАЛОГ */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : services.length === 0 ? (
        <Typography variant="body1" color="text.secondary" align="center">
          За вашим запитом не знайдено жодної послуги.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {services.map((service) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={service.id}>
              <Card 
                elevation={3} 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } 
                }}
              >
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography variant="h6">{service.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {service.description}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Ціна:</strong> {service.price} грн
                  </Typography>
                  
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>Тривалість:</strong> {service.durationMinutes} хв
                  </Typography>
                  
                  <Button 
                    variant="contained" 
                    color="primary" 
                    startIcon={<CalendarMonthIcon />}
                    fullWidth
                    sx={{ mt: 'auto' }}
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

      {/* МОДАЛЬНЕ ВІКНО ЗАПИСУ */}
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
                htmlInput: { min: nowString },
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