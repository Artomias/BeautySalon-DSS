import { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, TextField, Button, Paper, Grid, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  IconButton, Select, MenuItem, InputLabel, FormControl, Divider 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import api from '../api/axios';

interface User { id: string; fullName: string; email: string; }
interface Specialist { id: string; fullName: string; bio: string; experienceYears: number; }
interface Service { id: string; name: string; }
interface Link { serviceId: string; specialistId: string; serviceName: string; specialistName: string; }

export default function AdminSpecialistsPage() {
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  // Стани форм
  const [selectedUser, setSelectedUser] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState<number>(1);
  
  const [selectedSpecialistLink, setSelectedSpecialistLink] = useState('');
  const [selectedServiceLink, setSelectedServiceLink] = useState('');

  const fetchData = async () => {
    try {
      const [usersRes, specRes, servRes, linksRes] = await Promise.all([
        api.get('/specialists/available-users'),
        api.get('/specialists'),
        api.get('/services'),
        api.get('/specialists/links')
      ]);
      setAvailableUsers(usersRes.data);
      setSpecialists(specRes.data);
      setServices(servRes.data);
      setLinks(linksRes.data);
    } catch (error) {
      console.error("Помилка завантаження даних", error);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddSpecialist = async () => {
    if (!selectedUser) return;
    try {
      await api.post('/specialists', { 
        userId: selectedUser, 
        bio: bio, 
        experienceYears: experience 
      });
      setSelectedUser('');
      setBio('');
      setExperience(1);
      fetchData();
    } catch (error) {
      alert("Не вдалося додати спеціаліста.");
    }
  };

  const handleDeleteSpecialist = async (id: string) => {
    if (window.confirm("Видалити цього майстра? Всі його зв'язки з послугами також будуть видалені.")) {
      try {
        await api.delete(`/specialists/${id}`);
        fetchData();
      } catch (error) {
        alert("Помилка видалення.");
      }
    }
  };

  const handleAddLink = async () => {
    if (!selectedServiceLink || !selectedSpecialistLink) return;
    try {
      await api.post('/specialists/links', {
        serviceId: selectedServiceLink,
        specialistId: selectedSpecialistLink
      });
      setSelectedServiceLink('');
      setSelectedSpecialistLink('');
      fetchData();
    } catch (error) {
      alert("Не вдалося створити зв'язок.");
    }
  };

  const handleDeleteLink = async (serviceId: string, specialistId: string) => {
    try {
      await api.delete(`/specialists/links/${serviceId}/${specialistId}`);
      fetchData();
    } catch (error) {
      alert("Помилка видалення зв'язку.");
    }
  };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Керування персоналом</Typography>
      
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 3, mb: 4 }}>
            <Typography variant="h6" gutterBottom>Профілі спеціалістів</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Оберіть зареєстрованого користувача, щоб надати йому профіль майстра.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              <FormControl size="small" fullWidth>
                <InputLabel>Користувач</InputLabel>
                <Select value={selectedUser} label="Користувач" onChange={(e) => setSelectedUser(e.target.value)}>
                  {availableUsers.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName} ({u.email})</MenuItem>)}
                </Select>
              </FormControl>
              
              <TextField 
                size="small" fullWidth label="Біографія (спеціалізація)" 
                value={bio} onChange={(e) => setBio(e.target.value)} 
              />
              
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField 
                  size="small" type="number" label="Досвід (років)" 
                  slotProps={{ htmlInput: { min: 0, max: 50 } }}
                  value={experience} onChange={(e) => setExperience(Number(e.target.value))} 
                />
                <Button variant="contained" fullWidth onClick={handleAddSpecialist} startIcon={<AddIcon />}>
                  Додати
                </Button>
              </Box>
            </Box>
            
            <TableContainer>
              <Table size="small">
                <TableBody>
                  {specialists.map(s => (
                    <TableRow key={s.id}>
                      <TableCell>
                        <strong>{s.fullName}</strong><br/>
                        <Typography variant="caption" color="text.secondary">Досвід: {s.experienceYears} р. | {s.bio}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDeleteSpecialist(s.id)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Навички (Послуга ↔ Майстер)</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Встановіть, які процедури може виконувати конкретний фахівець.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 180, flexGrow: 1 }}>
                <InputLabel>Майстер</InputLabel>
                <Select value={selectedSpecialistLink} label="Майстер" onChange={(e) => setSelectedSpecialistLink(e.target.value)}>
                  {specialists.map(s => <MenuItem key={s.id} value={s.id}>{s.fullName}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 180, flexGrow: 1 }}>
                <InputLabel>Послуга</InputLabel>
                <Select value={selectedServiceLink} label="Послуга" onChange={(e) => setSelectedServiceLink(e.target.value)}>
                  {services.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </Select>
              </FormControl>
              
              <Button variant="contained" onClick={handleAddLink}>Зв'язати</Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Майстер</strong></TableCell>
                    <TableCell><strong>Послуга</strong></TableCell>
                    <TableCell align="right"><strong>Дії</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {links.map(l => (
                    <TableRow key={`${l.serviceId}-${l.specialistId}`}>
                      <TableCell>{l.specialistName}</TableCell>
                      <TableCell>{l.serviceName}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDeleteLink(l.serviceId, l.specialistId)}>
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}