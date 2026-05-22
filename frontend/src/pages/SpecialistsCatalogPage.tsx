import { useState, useEffect } from 'react';
import { Container, Typography, Card, CardContent, Box, Avatar, CircularProgress, Chip, Grid } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import api from '../api/axios';

interface Specialist {
  id: string;
  fullName: string;
  bio: string;
  experienceYears: number;
  photoUrl?: string;
}

export default function SpecialistsCatalogPage() {
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/specialists')
      .then(res => {
        setSpecialists(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Помилка завантаження майстрів:", err);
        setLoading(false);
      });
  }, []);

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Наші спеціалісти
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Довірте свою красу та здоров'я справжнім професіоналам
        </Typography>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center' }}><CircularProgress/></Box>
      ) : (
        <Grid container spacing={4} sx={{ justifyContent: 'center' }}>
          {specialists.map((specialist) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={specialist.id}>
              <Card elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3, transition: 'transform 0.2s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 6 } }}>
                
                <Avatar src={specialist.photoUrl} alt={specialist.fullName} sx={{ width: 120, height: 120, mb: 2, border: '3px solid #1976d2' }}>
                  {specialist.fullName.charAt(0)}
                </Avatar>

                <CardContent sx={{ textAlign: 'center', p: 0, width: '100%' }}>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {specialist.fullName}
                  </Typography>
                  
                  <Chip icon={<AutoAwesomeIcon />} 
                    label={`Досвід: ${specialist.experienceYears} років`} 
                    color="primary" 
                    variant="outlined" 
                    sx={{ mb: 2 }}
                  />

                  <Typography variant="body1" color="text.secondary">
                    {specialist.bio}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}