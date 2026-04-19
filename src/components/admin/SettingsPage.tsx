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
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Typography,
} from '@mui/material';
import { Add, Edit, Delete } from '@mui/icons-material';
import { Article, Categorie } from '../../types';
import {
  getArticles,
  getCategories,
  createArticle,
  updateArticle,
  deleteArticle,
  createCategorie,
  updateCategorie,
  deleteCategorie,
} from '../../services/jsonService';

export const SettingsPage = () => {
  const [tabValue, setTabValue] = useState(0);
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [openArticleDialog, setOpenArticleDialog] = useState(false);
  const [openCategorieDialog, setOpenCategorieDialog] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [editingCategorie, setEditingCategorie] = useState<Categorie | null>(null);
  const [articleForm, setArticleForm] = useState({
    designation: '',
    prix_unitaire: 0,
    categorie_id: 0,
  });
  const [categorieForm, setCategorieForm] = useState({
    nom: '',
    tva: 20,
  });

  const loadData = async () => {
    const [articlesData, categoriesData] = await Promise.all([getArticles(), getCategories()]);
    setArticles(articlesData);
    setCategories(categoriesData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenArticleDialog = (article?: Article) => {
    if (article) {
      setEditingArticle(article);
      setArticleForm({
        designation: article.designation,
        prix_unitaire: article.prix_unitaire,
        categorie_id: article.categorie_id,
      });
    } else {
      setEditingArticle(null);
      setArticleForm({ designation: '', prix_unitaire: 0, categorie_id: categories[0]?.id || 0 });
    }
    setOpenArticleDialog(true);
  };

  const handleSaveArticle = async () => {
    if (editingArticle) {
      await updateArticle(editingArticle.id, articleForm);
    } else {
      await createArticle(articleForm);
    }
    await loadData();
    setOpenArticleDialog(false);
  };

  const handleDeleteArticle = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      await deleteArticle(id);
      await loadData();
    }
  };

  const handleOpenCategorieDialog = (categorie?: Categorie) => {
    if (categorie) {
      setEditingCategorie(categorie);
      setCategorieForm({ nom: categorie.nom, tva: categorie.tva });
    } else {
      setEditingCategorie(null);
      setCategorieForm({ nom: '', tva: 20 });
    }
    setOpenCategorieDialog(true);
  };

  const handleSaveCategorie = async () => {
    if (editingCategorie) {
      await updateCategorie(editingCategorie.id, categorieForm);
    } else {
      await createCategorie(categorieForm);
    }
    await loadData();
    setOpenCategorieDialog(false);
  };

  const handleDeleteCategorie = async (id: number) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
      await deleteCategorie(id);
      await loadData();
    }
  };

  const getCategorieNom = (id: number): string => {
    return categories.find((c) => c.id === id)?.nom || 'N/A';
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Paramètres
      </Typography>

      <Paper>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label="Articles" />
          <Tab label="Catégories" />
        </Tabs>

        {tabValue === 0 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Gestion des Articles</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenArticleDialog()}>
                Nouvel Article
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Désignation</TableCell>
                    <TableCell>Prix Unitaire</TableCell>
                    <TableCell>Catégorie</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {articles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell>{article.designation}</TableCell>
                      <TableCell>{article.prix_unitaire.toFixed(2)} €</TableCell>
                      <TableCell>{getCategorieNom(article.categorie_id)}</TableCell>
                      <TableCell align="right">
                        <IconButton onClick={() => handleOpenArticleDialog(article)} color="primary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteArticle(article.id)} color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {tabValue === 1 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Gestion des Catégories</Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenCategorieDialog()}
              >
                Nouvelle Catégorie
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Nom</TableCell>
                    <TableCell>TVA (%)</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {categories.map((categorie) => (
                    <TableRow key={categorie.id}>
                      <TableCell>{categorie.nom}</TableCell>
                      <TableCell>{categorie.tva}%</TableCell>
                      <TableCell align="right">
                        <IconButton onClick={() => handleOpenCategorieDialog(categorie)} color="primary">
                          <Edit />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteCategorie(categorie.id)} color="error">
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Paper>

      <Dialog open={openArticleDialog} onClose={() => setOpenArticleDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingArticle ? 'Modifier Article' : 'Nouvel Article'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="normal"
            label="Désignation"
            value={articleForm.designation}
            onChange={(e) => setArticleForm({ ...articleForm, designation: e.target.value })}
          />
          <TextField
            fullWidth
            margin="normal"
            label="Prix Unitaire"
            type="number"
            value={articleForm.prix_unitaire}
            onChange={(e) => setArticleForm({ ...articleForm, prix_unitaire: Number(e.target.value) })}
          />
          <TextField
            fullWidth
            margin="normal"
            select
            label="Catégorie"
            value={articleForm.categorie_id}
            onChange={(e) => setArticleForm({ ...articleForm, categorie_id: Number(e.target.value) })}
            SelectProps={{ native: true }}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nom}
              </option>
            ))}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenArticleDialog(false)}>Annuler</Button>
          <Button onClick={handleSaveArticle} variant="contained">
            {editingArticle ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={openCategorieDialog}
        onClose={() => setOpenCategorieDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>{editingCategorie ? 'Modifier Catégorie' : 'Nouvelle Catégorie'}</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="normal"
            label="Nom"
            value={categorieForm.nom}
            onChange={(e) => setCategorieForm({ ...categorieForm, nom: e.target.value })}
          />
          <TextField
            fullWidth
            margin="normal"
            label="TVA (%)"
            type="number"
            value={categorieForm.tva}
            onChange={(e) => setCategorieForm({ ...categorieForm, tva: Number(e.target.value) })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCategorieDialog(false)}>Annuler</Button>
          <Button onClick={handleSaveCategorie} variant="contained">
            {editingCategorie ? 'Modifier' : 'Créer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
