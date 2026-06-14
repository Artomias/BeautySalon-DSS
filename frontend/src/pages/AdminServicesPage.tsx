import { useState, useEffect } from 'react';
import { 
  Container, Typography, Button, Table, TableBody, TableCell, 
  TableContainer, TableHead, TableRow, Paper, IconButton, 
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Box, Alert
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

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);

  const [openDialog, setOpenDialog] = useState(false);
  const [formData, setFormData] = useState<ServiceFormData>(initialFormState);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Новий стан для гарного відображення помилок бекенду
  const [errorMessage, setErrorMessage] = useState('');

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
        alert('Не вдалося видалити послугу, оскільки з нею пов\'язані майстри або записи.');
      }
    }
  };

  const handleOpenCreate = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setErrorMessage(''); // Очищаємо помилки при відкритті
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
    setErrorMessage('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setErrorMessage('');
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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const trimmedName = formData.name.trim();
    const trimmedDescription = formData.description.trim();

    if (trimmedName.length < 3) {
      setErrorMessage("Назва послуги повинна містити щонайменше 3 символи.");
      return;
    }
    if (trimmedDescription.length > 1000) {
      setErrorMessage("Опис послуги повинен містити не більше 1000 символів.");
      return;
    }

    const payload = {
      ...formData,
      name: trimmedName,
      description: trimmedDescription
    };

    try {
      if (editingId) {
        await api.put(`/services/${editingId}`, payload);
      } else {
        await api.post('/services', payload);
      }
      
      handleCloseDialog();
      fetchServices();
    } catch (error: any) {
      console.error("Деталі помилки:", error);
      const data = error.response?.data;

      if (data && typeof data === 'object') {
        if (data.errors) {
          setErrorMessage(Object.values(data.errors).flat().join('\n'));
        } else if (data.title) {
          setErrorMessage(data.title);
        } else {
          setErrorMessage(JSON.stringify(data));
        }
      } else if (typeof data === 'string' && data.trim() !== '') {
        setErrorMessage(data);
      } else {
        setErrorMessage("Помилка при збереженні послуги. Перевірте з'єднання з сервером.");
      }
    }
  };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Керування послугами</Typography>
      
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
              <TableCell><strong>Рівень дискомфорту</strong></TableCell>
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
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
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
          
          {errorMessage && (
            <Alert severity="error" sx={{ mt: 1, mb: 2, whiteSpace: 'pre-wrap' }}>
              {errorMessage}
            </Alert>
          )}

          <Box component="form" id="service-form" onSubmit={handleFormSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField label="Назва" name="name" value={formData.name} onChange={handleChange} fullWidth required />
            <TextField label="Опис" name="description" value={formData.description} onChange={handleChange} fullWidth multiline rows={3} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField 
                label="Ціна (грн)" name="price" type="number" 
                value={formData.price} onChange={handleChange} fullWidth required 
                slotProps={{ htmlInput: { min: 1 } }}
              />
              <TextField 
                label="Тривалість (хв)" name="durationMinutes" type="number" 
                value={formData.durationMinutes} onChange={handleChange} fullWidth required 
                slotProps={{ htmlInput: { min: 5, max: 480, step: 5 } }}
              />
            </Box>
            <TextField 
              label="Рівень дискомфорту (1-10)" name="discomfortLevel" type="number" 
              value={formData.discomfortLevel} onChange={handleChange} fullWidth required 
              slotProps={{ htmlInput: { min: 1, max: 10 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="inherit">Скасувати</Button>
          <Button type="submit" form="service-form" variant="contained" color="primary">Зберегти</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}