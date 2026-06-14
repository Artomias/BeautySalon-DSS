import { useState, useEffect, useRef } from 'react'; // ДОДАНО useRef
import { 
  Container, Typography, Box, Slider, Button, Card, CardContent, 
  Select, MenuItem, InputLabel, FormControl, Grid, CircularProgress, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Snackbar, Alert,
  InputAdornment, Divider
} from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import PersonIcon from '@mui/icons-material/Person';
import StarIcon from '@mui/icons-material/Star';
import api from '../api/axios';

interface Problem {
  id: string;
  name: string;
}

interface RecommendationResult {
  serviceId: string;
  serviceName: string;
  serviceDescription: string;
  price: number;
  durationMinutes: number;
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

  // Limits state
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [maxDuration, setMaxDuration] = useState<number | ''>('');

  const [results, setResults] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);

  const [openAppointmentDialog, setOpenAppointmentDialog] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>('');
  const [appointmentTime, setAppointmentTime] = useState<string>('');
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Посилання (Ref) на блок із результатами для ефекту "камери"
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    api.get('/dss/problems')
      .then(res => setProblems(res.data))
      .catch(err => console.error("Помилка завантаження проблем", err));
  }, []);

  useEffect(() => {
    if (results.length > 0) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [results]);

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
      const payload: any = {
        problemId: selectedProblem,
        priceWeight: weights.price,
        durationWeight: weights.duration,
        effectivenessWeight: weights.effectiveness,
        discomfortWeight: weights.discomfort,
        experienceWeight: weights.experienceYears
      };

      if (maxPrice !== '') payload.maxPrice = maxPrice;
      if (maxDuration !== '') payload.maxDuration = maxDuration;

      const response = await api.post('/dss/recommend', payload);
      setResults(response.data);
    } catch (error: any) {
      console.error("Помилка розрахунку:", error);
      const errorData = error.response?.data;
      if (typeof errorData === 'string') {
        alert(errorData);
      } else {
        alert("Не вдалося отримати рекомендації. Можливо, для цієї проблеми ще немає оцінених послуг.");
      }
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenBooking = (serviceId: string, specialistId: string) => {
    if (!localStorage.getItem('token')) {
      alert("Для запису на процедуру потрібно увійти в систему.");
      return;
    }
    setSelectedServiceId(serviceId);
    setSelectedSpecialistId(specialistId);
    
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

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 8 }}>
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
              <Slider value={weights.experienceYears} onChange={handleWeightChange('experienceYears')} min={1} max={10} marks valueLabelDisplay="auto" />
            </Box>
          </Grid>
          
          <Grid size={{ xs: 12, md: 4 }}>
            <Typography variant="h6" gutterBottom>Обмеження (необов'язково):</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
              <TextField
                label="Максимальна ціна (грн)"
                type="number"
                fullWidth
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1 } }}
              />
              <TextField
                label="Максимальна тривалість (хв)"
                type="number"
                fullWidth
                value={maxDuration}
                onChange={(e) => setMaxDuration(e.target.value === '' ? '' : Number(e.target.value))}
                slotProps={{ htmlInput: { min: 1 } }}
              />
            </Box>
          </Grid>
        </Grid>

        <Button 
          variant="contained" 
          color="primary" 
          size="large" 
          fullWidth 
          sx={{ mt: 4, py: 1.5 }}
          startIcon={<AutoFixHighIcon />}
          onClick={handleCalculate}
          disabled={loading || !selectedProblem}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "Підібрати послугу"}
        </Button>
      </Box>

      {/* Прив'язуємо Ref контейнеру результатів для прокручування */}
      {results.length > 0 && (
        <Box ref={resultsRef} sx={{ pt: 2 }}>
          <Typography variant="h5" gutterBottom>Топ рекомендацій для Вас:</Typography>
          <Grid container spacing={3}>
            {results.map((result) => (
              <Grid size={{ xs: 12, md: 4 }} key={`${result.serviceId}-${result.specialistId}`}>
                <Card 
                  elevation={result.rank === 1 ? 6 : 2} 
                  sx={{ 
                    border: result.rank === 1 ? '2px solid #1976d2' : 'none', 
                    position: 'relative', 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column' 
                  }}
                >
                  {result.rank === 1 && (
                    <Chip label="Найкращий вибір" color="primary" sx={{ position: 'absolute', top: 10, right: 10 }} />
                  )}
                  
                  <CardContent sx={{ pt: result.rank === 1 ? 4 : 2, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="h6" gutterBottom>
                      {result.rank}. {result.serviceName}
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, minHeight: '40px' }}>
                      {result.serviceDescription}
                    </Typography>

                    <Divider sx={{ mb: 2 }} />

                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 0.5 }}>
                      <PersonIcon fontSize="small" sx={{ mr: 1, color: 'primary.main' }} />
                      <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                        {result.specialistName}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
                      Досвід роботи: {result.experienceYears} років
                    </Typography>

                    <Typography variant="body1">
                      <strong>Ціна:</strong> {result.price} грн
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      <strong>Тривалість:</strong> {result.durationMinutes} хв
                    </Typography>

                    <Box sx={{ mt: 'auto', mb: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 1, display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                      <StarIcon color="warning" />
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        Індекс відповідності: {(result.score * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                    
                    <Button 
                      variant={result.rank === 1 ? "contained" : "outlined"} 
                      color="primary" 
                      startIcon={<CalendarMonthIcon />}
                      fullWidth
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