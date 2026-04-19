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
  Typography,
  Grid,
} from '@mui/material';
import { CheckCircle, Cancel, Visibility } from '@mui/icons-material';
import { Facture, Client } from '../../types';
import { getFactures, getClients, updateFacture } from '../../services/firebaseService';

export const ValidationPage = () => {
  const [factures, setFactures] = useState<Facture[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedFacture, setSelectedFacture] = useState<Facture | null>(null);
  const [openDialog, setOpenDialog] = useState(false);

  const loadData = async () => {
    const [facturesData, clientsData] = await Promise.all([getFactures(), getClients()]);
    setFactures(facturesData.filter((f) => !f.validated_by_admin));
    setClients(clientsData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getClient = (clientId: string): Client | undefined => {
    return clients.find((c) => c.id === clientId);
  };

  const handleView = (facture: Facture) => {
    setSelectedFacture(facture);
    setOpenDialog(true);
  };

  const handleValidate = async (factureId: string) => {
    await updateFacture(factureId, { validated_by_admin: true });
    await loadData();
  };

  const handleReject = async (factureId: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir rejeter cette facture ?')) {
      await updateFacture(factureId, {
        validated_by_admin: false,
        statut: 'Rejetée',
      });
      await loadData();
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Validation des Factures
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Numéro</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Client</TableCell>
              <TableCell align="right">Total TTC</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {factures.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  Aucune facture en attente de validation
                </TableCell>
              </TableRow>
            ) : (
              factures.map((facture) => {
                const client = getClient(facture.client_id);
                return (
                  <TableRow key={facture.id}>
                    <TableCell>{facture.numero}</TableCell>
                    <TableCell>{new Date(facture.date_creation).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>{client?.nom || 'N/A'}</TableCell>
                    <TableCell align="right">{facture.total_ttc.toFixed(2)} €</TableCell>
                    <TableCell>
                      <Chip label={facture.statut} color="warning" size="small" />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton onClick={() => handleView(facture)} color="primary">
                        <Visibility />
                      </IconButton>
                      <IconButton onClick={() => handleValidate(facture.id)} color="success">
                        <CheckCircle />
                      </IconButton>
                      <IconButton onClick={() => handleReject(facture.id)} color="error">
                        <Cancel />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        {selectedFacture && (
          <>
            <DialogTitle>Détails de la Facture - {selectedFacture.numero}</DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Typography variant="h6">Client</Typography>
                  <Typography>{getClient(selectedFacture.client_id)?.nom}</Typography>
                  <Typography variant="body2">
                    {getClient(selectedFacture.client_id)?.email}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 2 }}>
                    Articles
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Désignation</TableCell>
                          <TableCell align="right">Qté</TableCell>
                          <TableCell align="right">Prix Unit.</TableCell>
                          <TableCell align="right">Total</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedFacture.articles.map((ligne) => (
                          <TableRow key={ligne.id}>
                            <TableCell>{ligne.designation}</TableCell>
                            <TableCell align="right">{ligne.quantite}</TableCell>
                            <TableCell align="right">{ligne.prix_unitaire.toFixed(2)} €</TableCell>
                            <TableCell align="right">{ligne.total.toFixed(2)} €</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ mt: 2, p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                    <Typography>Total HT: {selectedFacture.total_ht.toFixed(2)} €</Typography>
                    <Typography>TVA: {selectedFacture.tva.toFixed(2)} €</Typography>
                    <Typography variant="h6" sx={{ mt: 1 }}>
                      Total TTC: {selectedFacture.total_ttc.toFixed(2)} €
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setOpenDialog(false)}>Fermer</Button>
              <Button
                onClick={() => {
                  handleValidate(selectedFacture.id);
                  setOpenDialog(false);
                }}
                variant="contained"
                color="success"
              >
                Valider
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
};
