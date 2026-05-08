import { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Slider, Button, Card, CardContent, 
  Select, MenuItem, InputLabel, FormControl, Grid, CircularProgress, Chip
} from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import api from '../api/axios';

interface Problem {
  id: string;
  name: string;
}

interface RecommendationResult {
  serviceId: string;
  serviceName: string;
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
  });

  const [results, setResults] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);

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
        discomfortWeight: weights.discomfort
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

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Інтелектуальний підбір процедури</Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Вкажіть, що вас турбує, та налаштуйте пріоритети. Наша система підтримки прийняття рішень підбере для вас ідеальний варіант.
      </Typography>

      <Box sx={{ p: 4, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1, mb: 4 }}>
        <FormControl fullWidth sx={{ mb: 4 }}>
          <InputLabel>Що вас турбує?</InputLabel>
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
          {loading ? <CircularProgress size={24} color="inherit" /> : "Підібрати ідеальну послугу"}
        </Button>
      </Box>

      {results.length > 0 && (
        <Box>
          <Typography variant="h5" gutterBottom>Топ рекомендацій для вас:</Typography>
          <Grid container spacing={3}>
            {results.map((result) => (
              <Grid size={{ xs: 12, md: 4 }} key={result.serviceId}>
                <Card elevation={result.rank === 1 ? 6 : 2} sx={{ border: result.rank === 1 ? '2px solid #1976d2' : 'none', position: 'relative' }}>
                  {result.rank === 1 && (
                    <Chip label="Найкращий вибір" color="primary" sx={{ position: 'absolute', top: 10, right: 10 }} />
                  )}
                  <CardContent sx={{ pt: result.rank === 1 ? 4 : 2 }}>
                    <Typography variant="h6">{result.rank}. {result.serviceName}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Індекс відповідності: <strong>{(result.score * 100).toFixed(1)}%</strong>
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
}