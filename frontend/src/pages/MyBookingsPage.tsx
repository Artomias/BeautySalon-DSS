import { useEffect, useState } from 'react';
import { Container, Typography, Card, CardContent, CircularProgress, Box, Chip, Button } from '@mui/material';
import Grid from '@mui/material/Grid';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import CancelIcon from '@mui/icons-material/Cancel';
import api from '../api/axios';

interface Appointment {
  id: string;
  serviceName: string;
  specialistName: string;
  startTime: string;
  endTime: string;
  status: number; // 0 - Scheduled, 1 - Completed, 2 - Cancelled
}

export default function MyBookingsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments/my')
      .then(res => {
        setAppointments(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Помилка завантаження записів:', err);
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

  const getStatusChip = (status: number) => {
    switch (status) {
      case 0: return <Chip label="Заплановано" color="primary" size="small" />;
      case 1: return <Chip label="Виконано" color="success" size="small" />;
      case 2: return <Chip label="Скасовано" color="error" size="small" />;
      default: return <Chip label="Невідомо" size="small" />;
    }
  };

  const handleCancel = async (id: string) => {
     if (window.confirm("Ви впевнені, що хочете скасувати цей запис?")) {
       try {
         await api.patch(`/appointments/${id}/cancel`);
         setAppointments(appointments.map(app => 
           app.id === id ? { ...app, status: 2 } : app
         ));
       } catch (error) {
         console.error("Помилка скасування:", error);
         alert("Не вдалося скасувати запис.");
       }
     }
   };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Мої записи</Typography>
      
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : appointments.length === 0 ? (
        <Typography variant="body1" color="text.secondary">
          У вас поки немає жодних записів на процедури.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {appointments.map((appointment) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={appointment.id}>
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

                  <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                    <PersonIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      Майстер: {appointment.specialistName}
                    </Typography>
                  </Box>

               {appointment.status === 0 && (
                 <Button 
                   variant="outlined" 
                   color="error" 
                   size="small" 
                   fullWidth 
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
      )}
    </Container>
  );
}