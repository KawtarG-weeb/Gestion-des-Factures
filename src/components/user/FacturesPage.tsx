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
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Grid,
  Typography,
} from '@mui/material';
import { Add, PictureAsPdf, Edit, Delete } from '@mui/icons-material';
import { Facture, Client, InvoiceStatus, PaymentType } from '../../types';
import { getFactures, getClients, updateFacture, deleteFacture } from '../../services/firebaseService';
import { generateInvoicePDF } from '../../utils/pdfGenerator';

export const FacturesPage = () => {
  const [factures, setFactures] = useState<Facture[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedFacture, setSelectedFacture] = useState<Facture | null>(null);
  const [openTrackingDialog, setOpenTrackingDialog] = useState(false);
  const [trackingData, setTrackingData] = useState({
    date_depot: '',
    date_encaissement: '',
    type_virement: '' as PaymentType | '',
    statut: 'En attente' as InvoiceStatus,
  });

  const loadData = async () => {
    const [facturesData, clientsData] = await Promise.all([getFactures(), getClients()]);
    setFactures(facturesData);
    setClients(clientsData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getClient = (clientId: string): Client | undefined => {
    return clients.find((c) => c.id === clientId);
  };

  const handleDownloadPDF = (facture: Facture) => {
    const client = getClient(facture.client_id);
    if (client) {
      generateInvoicePDF(facture, client);
    }
  };

  const handleOpenTracking = (facture: Facture) => {
    setSelectedFacture(facture);
    setTrackingData({
      date_depot: facture.date_depot || '',
      date_encaissement: facture.date_encaissement || '',
      type_virement: facture.type_virement || '',
      statut: facture.statut,
    });
    setOpenTrackingDialog(true);
  };

  const handleSaveTracking = async () => {
    if (selectedFacture) {
      await updateFacture(selectedFacture.id, trackingData);
      await loadData();
      setOpenTrackingDialog(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette facture ?')) {
      await deleteFacture(id);
      await loadData();
    }
  };

  const getStatusColor = (status: InvoiceStatus) => {
    switch (status) {
      case 'Payée':
        return 'success';
      case 'En attente':
        return 'warning';
      case 'Rejetée':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <h1>Gestion des Factures</h1>
        <Button variant="contained" startIcon={<Add />} href="#create-invoice">
          Nouvelle Facture
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Numéro</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Client</TableCell>
              <TableCell align="right">Total HT</TableCell>
              <TableCell align="right">Total TTC</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Validé</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {factures.map((facture) => {
              const client = getClient(facture.client_id);
              return (
                <TableRow key={facture.id}>
                  <TableCell>{facture.numero}</TableCell>
                  <TableCell>{new Date(facture.date_creation).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>{client?.nom || 'N/A'}</TableCell>
                  <TableCell align="right">{facture.total_ht.toFixed(2)} €</TableCell>
                  <TableCell align="right">{facture.total_ttc.toFixed(2)} €</TableCell>
                  <TableCell>
                    <Chip label={facture.statut} color={getStatusColor(facture.statut)} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={facture.validated_by_admin ? 'Oui' : 'Non'}
                      color={facture.validated_by_admin ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton onClick={() => handleDownloadPDF(facture)} color="primary">
                      <PictureAsPdf />
                    </IconButton>
                    <IconButton onClick={() => handleOpenTracking(facture)} color="primary">
                      <Edit />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(facture.id)} color="error">
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openTrackingDialog} onClose={() => setOpenTrackingDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Suivi de Facture - {selectedFacture?.numero}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Date de dépôt"
                type="date"
                value={trackingData.date_depot}
                onChange={(e) => setTrackingData({ ...trackingData, date_depot: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Date d'encaissement"
                type="date"
                value={trackingData.date_encaissement}
                onChange={(e) => setTrackingData({ ...trackingData, date_encaissement: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Type de virement"
                value={trackingData.type_virement}
                onChange={(e) =>
                  setTrackingData({ ...trackingData, type_virement: e.target.value as PaymentType })
                }
              >
                <MenuItem value="Virement bancaire">Virement bancaire</MenuItem>
                <MenuItem value="Chèque">Chèque</MenuItem>
                <MenuItem value="Espèces">Espèces</MenuItem>
                <MenuItem value="Carte bancaire">Carte bancaire</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                label="Statut"
                value={trackingData.statut}
                onChange={(e) => setTrackingData({ ...trackingData, statut: e.target.value as InvoiceStatus })}
              >
                <MenuItem value="En attente">En attente</MenuItem>
                <MenuItem value="Payée">Payée</MenuItem>
                <MenuItem value="Rejetée">Rejetée</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTrackingDialog(false)}>Annuler</Button>
          <Button onClick={handleSaveTracking} variant="contained">
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
