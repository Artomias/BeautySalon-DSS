import { useState, useEffect } from 'react';
import { 
  Container, Typography, Button, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Paper, IconButton, 
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Box
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import api from '../api/axios';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  discomfortLevel: number;
}

interface ServiceFormData {
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  discomfortLevel: number;
}

const initialFormState: ServiceFormData = {
  name: '',
  description: '',
  price: 0,
  durationMinutes: 30,
  discomfortLevel: 1
};

export default function AdminPage() {
  const [services, setServices] = useState<Service[]>([]);

  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<ServiceFormData>(initialFormState);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data);
    } catch (error) {
      console.error("Помилка завантаження послуг:", error);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Ви впевнені, що хочете видалити цю послугу?')) {
      try {
        await api.delete(`/services/${id}`);
        fetchServices();
      } catch (error) {
        console.error("Помилка видалення послуги:", error);
        alert('Не вдалося видалити послугу.');
      }
    }
  };

  const handleOpenCreate = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setOpenDialog(true);
  };

  const handleOpenEdit = (service: Service) => {
    setFormData({
      name: service.name,
      description: service.description,
      price: service.price,
      durationMinutes: service.durationMinutes,
      discomfortLevel: service.discomfortLevel
    });
    setEditingId(service.id);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'price' || name === 'durationMinutes' || name === 'discomfortLevel' 
              ? Number(value) 
              : value
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, formData);
      } else {
        await api.post('/services', formData);
      }
      
      handleCloseDialog();
      fetchServices();
    } catch (error) {
      console.error("Помилка при збереженні послуги:", error);
      alert('Помилка при збереженні.');
    }
  };

  return (
    <Container sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Панель адміністратора</Typography>
      
      <Button 
        variant="contained" 
        color="primary" 
        startIcon={<AddIcon />} 
        sx={{ mb: 3 }}
        onClick={handleOpenCreate}
      >
        Додати послугу
      </Button>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Назва</strong></TableCell>
              <TableCell><strong>Опис</strong></TableCell>
              <TableCell><strong>Ціна (грн)</strong></TableCell>
              <TableCell><strong>Тривалість (хв)</strong></TableCell>
              <TableCell align="right"><strong>Рівень дискомфорту</strong></TableCell>
              <TableCell align="right"><strong>Дії</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {services.map((service) => (
              <TableRow key={service.id}>
                <TableCell>{service.name}</TableCell>
                <TableCell>{service.description}</TableCell>
                <TableCell>{service.price}</TableCell>
                <TableCell>{service.durationMinutes}</TableCell>
                <TableCell>{service.discomfortLevel}</TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => handleOpenEdit(service)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDelete(service.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle color="textPrimary">{editingId ? 'Редагувати послугу' : 'Додати нову послугу'}</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="Назва" name="name" value={formData.name} onChange={handleChange} fullWidth required />
            <TextField label="Опис" name="description" value={formData.description} onChange={handleChange} fullWidth multiline rows={3} required />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Ціна (грн)" name="price" type="number" value={formData.price} onChange={handleChange} fullWidth required />
              <TextField label="Тривалість (хв)" name="durationMinutes" type="number" value={formData.durationMinutes} onChange={handleChange} fullWidth required />
            </Box>
            <TextField label="Рівень дискомфорту (1-10)" name="discomfortLevel" type="number" value={formData.discomfortLevel} onChange={handleChange} fullWidth required />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">Скасувати</Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">Зберегти</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}