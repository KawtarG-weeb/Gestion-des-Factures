import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { Client } from '../../types';
import { getClients, createClient, updateClient, deleteClient } from '../../services/firebaseService';
import { useFormik } from 'formik';
import * as yup from 'yup';

const validationSchema = yup.object({
  nom: yup.string().required('Nom requis'),
  email: yup.string().email('Email invalide').required('Email requis'),
  tel: yup.string().required('Téléphone requis'),
  adresse: yup.string().required('Adresse requise'),
});

export const ClientsPage = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const loadClients = async () => {
    const data = await getClients();
    setClients(data);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const formik = useFormik({
    initialValues: {
      nom: '',
      email: '',
      tel: '',
      adresse: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      if (editingClient) {
        await updateClient(editingClient.id, values);
      } else {
        await createClient(values);
      }
      await loadClients();
      handleCloseDialog();
    },
  });

  const handleOpenDialog = (client?: Client) => {
    if (client) {
      setEditingClient(client);
      formik.setValues({
        nom: client.nom,
        email: client.email,
        tel: client.tel,
        adresse: client.adresse,
      });
    } else {
      setEditingClient(null);
      formik.resetForm();
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingClient(null);
    formik.resetForm();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      await deleteClient(id);
      await loadClients();
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <h1>Gestion des Clients</h1>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
          Nouveau Client
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Téléphone</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell>{client.nom}</TableCell>
                <TableCell>{client.email}</TableCell>
                <TableCell>{client.tel}</TableCell>
                <TableCell>{client.adresse}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={() => handleOpenDialog(client)} color="primary">
                    <Edit />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(client.id)} color="error">
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={formik.handleSubmit}>
          <DialogTitle>{editingClient ? 'Modifier Client' : 'Nouveau Client'}</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              margin="normal"
              name="nom"
              label="Nom"
              value={formik.values.nom}
              onChange={formik.handleChange}
              error={formik.touched.nom && Boolean(formik.errors.nom)}
              helperText={formik.touched.nom && formik.errors.nom}
            />
            <TextField
              fullWidth
              margin="normal"
              name="email"
              label="Email"
              type="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
            <TextField
              fullWidth
              margin="normal"
              name="tel"
              label="Téléphone"
              value={formik.values.tel}
              onChange={formik.handleChange}
              error={formik.touched.tel && Boolean(formik.errors.tel)}
              helperText={formik.touched.tel && formik.errors.tel}
            />
            <TextField
              fullWidth
              margin="normal"
              name="adresse"
              label="Adresse"
              multiline
              rows={3}
              value={formik.values.adresse}
              onChange={formik.handleChange}
              error={formik.touched.adresse && Boolean(formik.errors.adresse)}
              helperText={formik.touched.adresse && formik.errors.adresse}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Annuler</Button>
            <Button type="submit" variant="contained">
              {editingClient ? 'Modifier' : 'Créer'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};
