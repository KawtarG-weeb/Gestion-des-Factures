import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  TextField,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Typography,
  Divider,
} from '@mui/material';
import { Add, Delete, Save } from '@mui/icons-material';
import { Client, Article, Categorie, LigneFacture, CalculationMethod } from '../../types';
import { getClients, createFacture } from '../../services/firebaseService';
import { getArticles, getCategories } from '../../services/jsonService';
import { calculateInvoice, generateInvoiceNumber } from '../../utils/invoiceCalculations';
import { useAuth } from '../../contexts/AuthContext';

export const CreateInvoicePage = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [calculationMethod, setCalculationMethod] = useState<CalculationMethod>('simple');
  const [remiseGlobale, setRemiseGlobale] = useState(0);
  const [lignes, setLignes] = useState<LigneFacture[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [clientsData, articlesData, categoriesData] = await Promise.all([
      getClients(),
      getArticles(),
      getCategories(),
    ]);
    setClients(clientsData);
    setArticles(articlesData);
    setCategories(categoriesData);
  };

  const addLigne = () => {
    const newLigne: LigneFacture = {
      id: `${Date.now()}`,
      article_id: 0,
      designation: '',
      quantite: 1,
      prix_unitaire: 0,
      remise: 0,
      sous_total: 0,
      total: 0,
    };
    setLignes([...lignes, newLigne]);
  };

  const updateLigne = (index: number, field: keyof LigneFacture, value: any) => {
    const newLignes = [...lignes];
    newLignes[index] = { ...newLignes[index], [field]: value };

    if (field === 'article_id') {
      const article = articles.find((a) => a.id === value);
      if (article) {
        newLignes[index].designation = article.designation;
        newLignes[index].prix_unitaire = article.prix_unitaire;
      }
    }

    const sous_total = newLignes[index].quantite * newLignes[index].prix_unitaire;
    newLignes[index].sous_total = sous_total;

    if (calculationMethod === 'ligne_remise' && newLignes[index].remise) {
      const remise = sous_total * (newLignes[index].remise! / 100);
      newLignes[index].total = sous_total - remise;
    } else {
      newLignes[index].total = sous_total;
    }

    setLignes(newLignes);
  };

  const removeLigne = (index: number) => {
    setLignes(lignes.filter((_, i) => i !== index));
  };

  const articleCategoriesMap = new Map(articles.map((a) => [a.id, a.categorie_id]));
  const totals = calculateInvoice(lignes, calculationMethod, remiseGlobale, categories, articleCategoriesMap);

  const handleSave = async () => {
    if (!selectedClientId) {
      alert('Veuillez sélectionner un client');
      return;
    }

    if (lignes.length === 0) {
      alert('Veuillez ajouter au moins un article');
      return;
    }

    const facturesCount = 0;
    const numero = generateInvoiceNumber(facturesCount);

    const facture = {
      numero,
      date_creation: new Date().toISOString().split('T')[0],
      client_id: selectedClientId,
      articles: lignes,
      total_ht: totals.total_ht,
      tva: totals.tva,
      total_ttc: totals.total_ttc,
      statut: 'En attente' as const,
      validated_by_admin: false,
      created_by: user?.id || '',
      calculation_method: calculationMethod,
      remise_globale: calculationMethod === 'globale_remise' ? remiseGlobale : undefined,
    };

    await createFacture(facture);
    alert('Facture créée avec succès !');
    window.location.href = '#factures';
  };

  return (
    <Box>
      <h1>Créer une Nouvelle Facture</h1>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              select
              label="Client"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
            >
              {clients.map((client) => (
                <MenuItem key={client.id} value={client.id}>
                  {client.nom}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              select
              label="Méthode de calcul"
              value={calculationMethod}
              onChange={(e) => setCalculationMethod(e.target.value as CalculationMethod)}
            >
              <MenuItem value="simple">Simple HT + TVA (20%)</MenuItem>
              <MenuItem value="ligne_remise">Remise par ligne</MenuItem>
              <MenuItem value="globale_remise">Remise globale</MenuItem>
              <MenuItem value="categorie_tva">TVA par catégorie</MenuItem>
            </TextField>
          </Grid>
          {calculationMethod === 'globale_remise' && (
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                type="number"
                label="Remise globale (%)"
                value={remiseGlobale}
                onChange={(e) => setRemiseGlobale(Number(e.target.value))}
              />
            </Grid>
          )}
        </Grid>
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">Articles</Typography>
          <Button startIcon={<Add />} onClick={addLigne}>
            Ajouter un article
          </Button>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Article</TableCell>
                <TableCell>Quantité</TableCell>
                <TableCell>Prix Unitaire</TableCell>
                {calculationMethod === 'ligne_remise' && <TableCell>Remise (%)</TableCell>}
                <TableCell align="right">Total</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {lignes.map((ligne, index) => (
                <TableRow key={ligne.id}>
                  <TableCell>
                    <TextField
                      select
                      size="small"
                      value={ligne.article_id}
                      onChange={(e) => updateLigne(index, 'article_id', Number(e.target.value))}
                      sx={{ minWidth: 200 }}
                    >
                      {articles.map((article) => (
                        <MenuItem key={article.id} value={article.id}>
                          {article.designation}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={ligne.quantite}
                      onChange={(e) => updateLigne(index, 'quantite', Number(e.target.value))}
                      sx={{ width: 80 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={ligne.prix_unitaire}
                      onChange={(e) => updateLigne(index, 'prix_unitaire', Number(e.target.value))}
                      sx={{ width: 100 }}
                    />
                  </TableCell>
                  {calculationMethod === 'ligne_remise' && (
                    <TableCell>
                      <TextField
                        type="number"
                        size="small"
                        value={ligne.remise || 0}
                        onChange={(e) => updateLigne(index, 'remise', Number(e.target.value))}
                        sx={{ width: 80 }}
                      />
                    </TableCell>
                  )}
                  <TableCell align="right">{ligne.total.toFixed(2)} €</TableCell>
                  <TableCell>
                    <IconButton onClick={() => removeLigne(index)} color="error" size="small">
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={8}></Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>Total HT:</Typography>
              <Typography>{totals.total_ht.toFixed(2)} €</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>TVA:</Typography>
              <Typography>{totals.tva.toFixed(2)} €</Typography>
            </Box>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6">Total TTC:</Typography>
              <Typography variant="h6">{totals.total_ttc.toFixed(2)} €</Typography>
            </Box>
          </Grid>
        </Grid>

        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button onClick={() => (window.location.href = '#factures')}>Annuler</Button>
          <Button variant="contained" startIcon={<Save />} onClick={handleSave}>
            Enregistrer la facture
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};
