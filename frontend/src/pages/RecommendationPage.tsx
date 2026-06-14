import { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Slider, Button, Card, CardContent, 
  Select, MenuItem, InputLabel, FormControl, Grid, CircularProgress, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Alert,
  InputAdornment
} from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import api from '../api/axios';

interface Problem {
  id: string;
  name: string;
}

interface RecommendationResult {
  serviceId: string;
  serviceName: string;
  specialistId: string;
  specialistName: string;
  experienceYears: number;
  score: number;
  rank: number;
}

export default function RecommendationPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<string>('');
  
  // Weights state (1 to 10)
  const [weights, setWeights] = useState({
    price: 5,
    duration: 5,
    effectiveness: 10,
    discomfort: 5,
    experienceYears: 5
  });

  const [results, setResults] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);

  const [openAppointmentDialog, setOpenAppointmentDialog] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>('');
  const [appointmentTime, setAppointmentTime] = useState<string>('');
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Load problems on start
  useEffect(() => {
    api.get('/dss/problems')
      .then(res => setProblems(res.data))
      .catch(err => console.error("Помилка завантаження проблем", err));
  }, []);

  const handleWeightChange = (name: string) => (_event: Event, newValue: number | number[]) => {
    setWeights({ ...weights, [name]: newValue as number });
  };

  const handleCalculate = async () => {
    if (!selectedProblem) {
      alert("Будь ласка, оберіть проблему.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        problemId: selectedProblem,
        priceWeight: weights.price,
        durationWeight: weights.duration,
        effectivenessWeight: weights.effectiveness,
        discomfortWeight: weights.discomfort,
        experienceWeight: weights.experienceYears
      };

      const response = await api.post('/dss/recommend', payload);
      setResults(response.data);
    } catch (error) {
      console.error("Помилка розрахунку:", error);
      alert("Не вдалося отримати рекомендації. Можливо, для цієї проблеми ще немає оцінених послуг.");
    } finally {
      setLoading(false);
    }
  };

  // Open modal window
  const handleOpenBooking = (serviceId: string, specialistId: string) => {
    // check if the user it authorized
    if (!localStorage.getItem('token')) {
      alert("Для запису на процедуру потрібно увійти в систему.");
      return;
    }
    setSelectedServiceId(serviceId);
    setSelectedSpecialistId(specialistId);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(12, 0, 0, 0);
    // YYYY-MM-DDTHH:mm format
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
      // Convert time to ISO 8601 format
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

  const nowString = new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  
  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>Інтелектуальний підбір процедури</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Вкажіть, що Вас турбує, та налаштуйте пріоритети. Наша система зможе надати Вам рекомендації.
      </Typography>

      <Box sx={{ p: 4, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1, mb: 4 }}>
        <FormControl fullWidth sx={{ mb: 4 }}>
          <InputLabel>Що Вас турбує?</InputLabel>
          <Select
            value={selectedProblem}
            label="Що вас турбує?"
            onChange={(e) => setSelectedProblem(e.target.value)}
          >
            {problems.map(p => (
              <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <Typography variant="h6" gutterBottom>Оцініть важливість критеріїв (1 - не важливо, 10 - критично):</Typography>
        
        <Box sx={{ px: 2 }}>
          <Typography gutterBottom>Економія коштів (Ціна)</Typography>
          <Slider value={weights.price} onChange={handleWeightChange('price')} min={1} max={10} marks valueLabelDisplay="auto" />

          <Typography gutterBottom>Економія часу (Тривалість)</Typography>
          <Slider value={weights.duration} onChange={handleWeightChange('duration')} min={1} max={10} marks valueLabelDisplay="auto" />

          <Typography gutterBottom>Бажаний результат (Ефективність)</Typography>
          <Slider value={weights.effectiveness} onChange={handleWeightChange('effectiveness')} min={1} max={10} marks valueLabelDisplay="auto" />

          <Typography gutterBottom>Безболісність (Дискомфорт)</Typography>
          <Slider value={weights.discomfort} onChange={handleWeightChange('discomfort')} min={1} max={10} marks valueLabelDisplay="auto" />

          <Typography gutterBottom>Досвід майстра</Typography>
          <Slider
            value={weights.experienceYears} onChange={handleWeightChange('experienceYears')} min={1} max={10} marks valueLabelDisplay="auto"
            sx={{ mb: 2 }}
          />
        </Box>

        <Button 
          variant="contained" 
          color="primary" 
          size="large" 
          fullWidth 
          sx={{ mt: 3, py: 1.5 }}
          startIcon={<AutoFixHighIcon />}
          onClick={handleCalculate}
          disabled={loading || !selectedProblem}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Підібрати послугу"}
        </Button>
      </Box>

      {results.length > 0 && (
        <Box>
          <Typography variant="h5" gutterBottom>Топ рекомендацій для Вас:</Typography>
          <Grid container spacing={3}>
            {results.map((result) => (
              <Grid size={{ xs: 12, md: 4 }} key={`${result.serviceId}-${result.specialistId}`}>
                <Card elevation={result.rank === 1 ? 6 : 2} sx={{ border: result.rank === 1 ? '2px solid #1976d2' : 'none', position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {result.rank === 1 && (
                    <Chip label="Найкращий вибір" color="primary" sx={{ position: 'absolute', top: 10, right: 10 }} />
                  )}
                  <CardContent sx={{ pt: result.rank === 1 ? 4 : 2, flexGrow: 1 }}>
                    <Typography variant="h6">{result.rank}. {result.serviceName}</Typography>

                    <Typography variant="body1" color="primary" sx={{ mt: 1 }}>
                      Майстер: {result.specialistName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Досвід роботи: {result.experienceYears} років
                    </Typography>

                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                      Індекс відповідності: <strong>{(result.score * 100).toFixed(1)}%</strong>
                    </Typography>
                    
                    <Button 
                      variant={result.rank === 1 ? "contained" : "outlined"} 
                      color="primary" 
                      startIcon={<CalendarMonthIcon />}
                      fullWidth
                      sx={{ mt: 'auto' }}
                      onClick={() => handleOpenBooking(result.serviceId, result.specialistId)}
                    >
                      Записатись
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Dialog open={openAppointmentDialog} onClose={() => setOpenAppointmentDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ color: 'text.primary', fontWeight: 'bold' }}>
          Вибір часу візиту
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.primary" gutterBottom>
              Оберіть бажану дату та час:
            </Typography>
            <TextField
              type="datetime-local"
              fullWidth
              value={appointmentTime}
              onChange={(e) => setAppointmentTime(e.target.value)}
              slotProps={{
                htmlInput: { min: nowString },
                inputLabel: {
                  shrink: true,
                },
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
                  position: 'absolute',
                  right: 0,
                  width: '40px',
                  height: '100%',
                  opacity: 0,
                  cursor: 'pointer',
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