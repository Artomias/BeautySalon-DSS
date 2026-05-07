import { useEffect, useState } from 'react';
import api from '../api/axios'; 
import { Card, CardContent, Typography, Grid, Container, CircularProgress } from '@mui/material';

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

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Каталог послуг</Typography>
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
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
