import { useState, useEffect } from 'react';
import { 
  Container, Typography, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Paper, Chip, Button, Box
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import api from '../api/axios';

interface Appointment {
  id: string;
  serviceName: string;
  specialistName: string;
  clientName: string;
  startTime: string;
  endTime: string;
  status: number;
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const fetchAppointments = async () => {
    try {
      const response = await api.get('/appointments');
      setAppointments(response.data);
    } catch (error) {
      console.error("Помилка завантаження записів:", error);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleStatusChange = async (id: string, action: 'complete' | 'cancel') => {
    try {
      await api.patch(`/appointments/${id}/${action}`);
      fetchAppointments();
    } catch (error) {
      console.error(`Помилка зміни статусу:`, error);
      alert("Не вдалося змінити статус.");
    }
  };

  const getStatusChip = (status: number) => {
    switch (status) {
      case 0: return <Chip label="Заплановано" color="primary" size="small"/>;
      case 1: return <Chip label="Виконано" color="success" size="small"/>;
      case 2: return <Chip label="Скасовано" color="error" size="small"/>;
      default: return <Chip label="Невідомо" size="small"/>;
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Intl.DateTimeFormat('uk-UA', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(new Date(dateString));
  };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Керування записами</Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Дата та час</strong></TableCell>
              <TableCell><strong>Послуга</strong></TableCell>
              <TableCell><strong>Майстер</strong></TableCell>
              <TableCell><strong>Клієнт</strong></TableCell>
              <TableCell><strong>Статус</strong></TableCell>
              <TableCell align="center"><strong>Дії</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {appointments.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>{formatDateTime(appointment.startTime)}</TableCell>
                <TableCell>{appointment.serviceName}</TableCell>
                <TableCell>{appointment.specialistName}</TableCell>
                <TableCell>{appointment.clientName}</TableCell>
                <TableCell>{getStatusChip(appointment.status)}</TableCell>
                <TableCell align="center">
                  {appointment.status === 0 && (
                    <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                      <Button size="small" variant="contained" color="success" onClick={() => handleStatusChange(appointment.id, 'complete')}
                        title="Відмітити як виконано"
                      >
                        <CheckCircleIcon fontSize="small"/>
                      </Button>
                      <Button size="small" variant="contained" color="error" onClick={() => handleStatusChange(appointment.id, 'cancel')}
                        title="Скасувати візит"
                      >
                        <CancelIcon fontSize="small"/>
                      </Button>
                    </Box>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
}