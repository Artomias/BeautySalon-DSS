import { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, TextField, Button, Paper, Grid,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  IconButton, Select, MenuItem, InputLabel, FormControl, Divider 
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import api from '../api/axios';

interface Problem { id: string; name: string; }
interface Service { id: string; name: string; }
interface Link { serviceId: string; problemId: string; serviceName: string; problemName: string; effectivenessScore: number; }

export default function AdminDssPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  const [newProblemName, setNewProblemName] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [selectedProblem, setSelectedProblem] = useState('');
  const [effectivenessScore, setEffectivenessScore] = useState<number>(5);

  const fetchData = async () => {
    try {
      const [problemsRes, servicesRes, linksRes] = await Promise.all([
        api.get('/problems'),
        api.get('/services'),
        api.get('/problems/links')
      ]);
      setProblems(problemsRes.data);
      setServices(servicesRes.data);
      setLinks(linksRes.data);
    } catch (error) {
      console.error("Помилка завантаження даних", error);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddProblem = async () => {
    if (!newProblemName.trim()) return;
    try {
      await api.post('/problems', { name: newProblemName });
      setNewProblemName('');
      fetchData();
    } catch (error) {
      alert("Не вдалося додати проблему.");
    }
  };

  const handleDeleteProblem = async (id: string) => {
    if (window.confirm("Видалити цю проблему? Це також видалить усі пов'язані з нею оцінки ефективності.")) {
      try {
        await api.delete(`/problems/${id}`);
        fetchData();
      } catch (error) {
        alert("Помилка видалення.");
      }
    }
  };

  const handleAddLink = async () => {
    if (!selectedService || !selectedProblem) return;
    try {
      await api.post('/problems/links', {
        serviceId: selectedService,
        problemId: selectedProblem,
        effectivenessScore: effectivenessScore
      });
      setSelectedService('');
      setSelectedProblem('');
      setEffectivenessScore(5);
      fetchData();
    } catch (error) {
      alert("Не вдалося створити зв'язок.");
    }
  };

  const handleDeleteLink = async (serviceId: string, problemId: string) => {
    try {
      await api.delete(`/problems/links/${serviceId}/${problemId}`);
      fetchData();
    } catch (error) {
      alert("Помилка видалення зв'язку.");
    }
  };

  return (
    <Container sx={{ mt: 4, mb: 8 }}>
      <Typography variant="h4" gutterBottom>Налаштування модуля СППР</Typography>
      
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Paper sx={{ p: 3, mb: 4 }}>
            <Typography variant="h6" gutterBottom>Типи проблем клієнтів</Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
              <TextField 
                size="small" fullWidth label="Нова проблема (напр. Акне)" 
                value={newProblemName} onChange={(e) => setNewProblemName(e.target.value)} 
              />
              <Button variant="contained" onClick={handleAddProblem}><AddIcon /></Button>
            </Box>
            
            <TableContainer>
              <Table size="small">
                <TableBody>
                  {problems.map(p => (
                    <TableRow key={p.id}>
                      <TableCell>{p.name}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDeleteProblem(p.id)}>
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
            <Typography variant="h6" gutterBottom>Оцінка ефективності (Послуга ↔ Проблема)</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Встановіть, наскільки ефективно конкретна послуга вирішує певну проблему (від 1 до 10).
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 150, flexGrow: 1 }}>
                <InputLabel>Послуга</InputLabel>
                <Select value={selectedService} label="Послуга" onChange={(e) => setSelectedService(e.target.value)}>
                  {services.map(s => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl size="small" sx={{ minWidth: 150, flexGrow: 1 }}>
                <InputLabel>Проблема</InputLabel>
                <Select value={selectedProblem} label="Проблема" onChange={(e) => setSelectedProblem(e.target.value)}>
                  {problems.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                </Select>
              </FormControl>

              <TextField 
                size="small" type="number" label="Оцінка 1-10" 
                slotProps={{ htmlInput: { min: 1, max: 10 } }} sx={{ width: 100 }}
                value={effectivenessScore} onChange={(e) => setEffectivenessScore(Number(e.target.value))} 
                />
              
              <Button variant="contained" onClick={handleAddLink}>Зберегти</Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Послуга</strong></TableCell>
                    <TableCell><strong>Проблема</strong></TableCell>
                    <TableCell align="center"><strong>Ефективність</strong></TableCell>
                    <TableCell align="right"><strong>Дії</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {links.map(l => (
                    <TableRow key={`${l.serviceId}-${l.problemId}`}>
                      <TableCell>{l.serviceName}</TableCell>
                      <TableCell>{l.problemName}</TableCell>
                      <TableCell align="center"><strong>{l.effectivenessScore} / 10</strong></TableCell>
                      <TableCell align="right">
                        <IconButton size="small" color="error" onClick={() => handleDeleteLink(l.serviceId, l.problemId)}>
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