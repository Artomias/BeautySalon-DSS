import { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, TextField, Button, Paper, Grid, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  IconButton, Select, MenuItem, InputLabel, FormControl, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EditIcon from '@mui/icons-material/Edit'; // ДОДАНО ІМПОРТ
import api from '../api/axios';

interface User { id: string; fullName: string; email: string; }
interface Specialist { id: string; fullName: string; bio: string; experienceYears: number; photoUrl?: string; }
interface Service { id: string; name: string; }
interface Link { serviceId: string; specialistId: string; serviceName: string; specialistName: string; }

export default function AdminSpecialistsPage() {
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  const [selectedUser, setSelectedUser] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState<number>(1);
  const [photoUrl, setPhotoUrl] = useState('');
  
  const [selectedSpecialistLink, setSelectedSpecialistLink] = useState('');
  const [selectedServiceLink, setSelectedServiceLink] = useState('');

  const [openNewUserDialog, setOpenNewUserDialog] = useState(false);
  const [newUserFullName, setNewUserFullName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');

  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [editingSpecialistId, setEditingSpecialistId] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editExperience, setEditExperience] = useState<number>(0);
  const [editPhotoUrl, setEditPhotoUrl] = useState('');

  const isValidUrl = (urlString: string) => {
    if (!urlString.trim()) return true;
    try { 
      new URL(urlString); 
      return true; 
    } catch(e) { 
      return false; 
    }
  };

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
    if (!selectedUser) {
      alert("Будь ласка, оберіть користувача зі списку.");
      return;
    }
    if (experience < 0 || experience > 50) {
      alert("Досвід роботи має бути від 0 до 50 років.");
      return;
    }
    if (!isValidUrl(photoUrl)) {
      alert("Некоректний формат посилання на фото.");
      return;
    }

    try {
      await api.post('/specialists', { 
        userId: selectedUser, 
        bio: bio, 
        experienceYears: experience,
        photoUrl: photoUrl.trim() === '' ? null : photoUrl.trim()
      });
      setSelectedUser('');
      setBio('');
      setExperience(1);
      setPhotoUrl('');
      fetchData();
    } catch (error) {
      alert("Не вдалося додати спеціаліста.");
    }
  };

  const handleDeleteSpecialist = async (id: string) => {
    if (window.confirm("Видалити цього спеціаліста? Всі його зв'язки з послугами також будуть видалені.")) {
      try {
        await api.delete(`/specialists/${id}`);
        fetchData();
      } catch (error) {
        alert("Помилка видалення.");
      }
    }
  };

  const handleOpenEditDialog = (specialist: Specialist) => {
    setEditingSpecialistId(specialist.id);
    setEditBio(specialist.bio || '');
    setEditExperience(specialist.experienceYears || 0);
    setEditPhotoUrl(specialist.photoUrl || '');
    setOpenEditDialog(true);
  };

  const handleUpdateSpecialist = async () => {
    if (editExperience < 0 || editExperience > 50) {
      alert("Досвід роботи має бути від 0 до 50 років.");
      return;
    }
    if (!isValidUrl(editPhotoUrl)) {
      alert("Введіть коректне посилання на фото (URL) або залиште поле порожнім.");
      return;
    }

    try {
      await api.put(`/specialists/${editingSpecialistId}`, {
        bio: editBio,
        experienceYears: editExperience,
        photoUrl: editPhotoUrl.trim() === '' ? null : editPhotoUrl.trim()
      });
      setOpenEditDialog(false);
      fetchData();
    } catch (error) {
      console.error("Помилка оновлення спеціаліста:", error);
      alert("Не вдалося оновити інформацію про спеціаліста.");
    }
  };

  const handleAddLink = async () => {
    if (!selectedServiceLink || !selectedSpecialistLink) {
      alert("Будь ласка, оберіть і майстра, і послугу для створення зв'язку.");
      return;
    }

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

  const handleCreateNewUser = async () => {
    const trimmedName = newUserFullName.trim();
    const trimmedPhone = newUserPhone.trim();

    if (trimmedName.length < 2) {
      alert("ПІБ повинно містити щонайменше 2 символи.");
      return;
    }
    const phoneRegex = /^\+?\d{10,15}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      alert("Введіть коректний номер телефону (від 10 до 15 цифр, може починатися з +).");
      return;
    }
    if (newUserPassword.length < 6) {
      alert("Пароль повинен містити щонайменше 6 символів.");
      return;
    }

    try {
      await api.post('/auth/register', {
        fullName: trimmedName,
        email: newUserEmail.trim(),
        password: newUserPassword,
        phone: trimmedPhone
      });
      
      setOpenNewUserDialog(false);
      setNewUserFullName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserPassword('');
      
      fetchData();
      alert("Нового користувача успішно створено! Оберіть його у списку.");
    } catch (error: any) {
      console.error("Помилка створення користувача:", error);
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
        alert(errorData || "Не вдалося створити користувача.");
      }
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
              Оберіть зареєстрованого користувача, щоб надати йому профіль спеціаліста.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <FormControl size="small" fullWidth>
                  <InputLabel>Користувач</InputLabel>
                  <Select value={selectedUser} label="Користувач" onChange={(e) => setSelectedUser(e.target.value)}>
                    {availableUsers.map(u => <MenuItem key={u.id} value={u.id}>{u.fullName} ({u.email})</MenuItem>)}
                  </Select>
                </FormControl>
                
                <Button 
                  variant="outlined" 
                  onClick={() => setOpenNewUserDialog(true)}
                  title="Створити нового користувача"
                  sx={{ minWidth: 'auto', px: 2 }}
                >
                  <PersonAddIcon />
                </Button>
              </Box>
              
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
                <TextField size="small" fullWidth label="Посилання на фото (URL)" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} 
                  sx={{ mb: 2 }}
                />
              </Box>
              <Button variant="contained" fullWidth onClick={handleAddSpecialist} startIcon={<AddIcon />}>
                  Додати
                </Button>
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
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <IconButton size="small" color="primary" onClick={() => handleOpenEditDialog(s)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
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
            <Typography variant="h6" gutterBottom>Послуги спеціалістів</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Встановіть, які процедури може виконувати конкретний фахівець.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ width: 212 }}>
                <InputLabel>Спеціаліст</InputLabel>
                <Select value={selectedSpecialistLink} label="Спеціаліст" onChange={(e) => setSelectedSpecialistLink(e.target.value)}>
                  {specialists.map(s => <MenuItem key={s.id} value={s.id}>{s.fullName}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ width: 212 }}>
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
                    <TableCell><strong>Спеціаліст</strong></TableCell>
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

      <Dialog open={openNewUserDialog} onClose={() => setOpenNewUserDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle color="textPrimary" sx={{ fontWeight: 'bold' }}>Створити нового користувача</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              Цей акаунт можна буде одразу зробити майстром.
            </Typography>
            <TextField 
              label="Повне ім'я" fullWidth required 
              value={newUserFullName} onChange={(e) => setNewUserFullName(e.target.value)} 
            />
            <TextField 
              label="Email" type="email" fullWidth required 
              value={newUserEmail} onChange={(e) => setNewUserEmail(e.target.value)} 
            />
            <TextField
              label="Телефон" type="phone" fullWidth 
              value={newUserPhone} onChange={(e) => setNewUserPhone(e.target.value)} 
            />
            <TextField 
              label="Пароль" type="password" fullWidth required 
              value={newUserPassword} onChange={(e) => setNewUserPassword(e.target.value)} 
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenNewUserDialog(false)} color="inherit">Скасувати</Button>
          <Button onClick={handleCreateNewUser} variant="contained" color="primary">Створити</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle color="textPrimary" sx={{ fontWeight: 'bold' }}>Редагувати спеціаліста</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField 
              label="Біографія (спеціалізація)" fullWidth multiline rows={3}
              value={editBio} onChange={(e) => setEditBio(e.target.value)} 
            />
            <TextField 
              label="Досвід (років)" type="number" fullWidth 
              slotProps={{ htmlInput: { min: 0, max: 50 } }}
              value={editExperience} onChange={(e) => setEditExperience(Number(e.target.value))} 
            />
            <TextField 
              label="Посилання на фото (URL)" fullWidth 
              value={editPhotoUrl} onChange={(e) => setEditPhotoUrl(e.target.value)} 
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)} color="inherit">Скасувати</Button>
          <Button onClick={handleUpdateSpecialist} variant="contained" color="primary">Зберегти</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}