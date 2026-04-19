import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { Receipt, AttachMoney, HourglassEmpty, Cancel, TrendingUp } from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getFactures } from '../../services/firebaseService';
import { Facture, DashboardStats } from '../../types';

export const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total_factures: 0,
    total_encaisse: 0,
    factures_en_attente: 0,
    factures_rejetees: 0,
    montant_moyen: 0,
    ca_mensuel: [],
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const factures = await getFactures();

    const total_factures = factures.length;
    const total_encaisse = factures
      .filter((f) => f.statut === 'Payée')
      .reduce((sum, f) => sum + f.total_ttc, 0);
    const factures_en_attente = factures.filter((f) => f.statut === 'En attente').length;
    const factures_rejetees = factures.filter((f) => f.statut === 'Rejetée').length;
    const montant_moyen = total_factures > 0 ? total_encaisse / total_factures : 0;

    const ca_mensuel = calculateMonthlyRevenue(factures);

    setStats({
      total_factures,
      total_encaisse,
      factures_en_attente,
      factures_rejetees,
      montant_moyen,
      ca_mensuel,
    });
  };

  const calculateMonthlyRevenue = (factures: Facture[]) => {
    const monthlyData: { [key: string]: number } = {};

    factures
      .filter((f) => f.statut === 'Payée')
      .forEach((facture) => {
        const date = new Date(facture.date_creation);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlyData[monthKey] = (monthlyData[monthKey] || 0) + facture.total_ttc;
      });

    return Object.entries(monthlyData)
      .map(([mois, montant]) => ({ mois, montant }))
      .sort((a, b) => a.mois.localeCompare(b.mois))
      .slice(-6);
  };

  const statCards = [
    {
      title: 'Total Factures',
      value: stats.total_factures,
      icon: <Receipt sx={{ fontSize: 40 }} />,
      color: '#1976d2',
    },
    {
      title: 'Total Encaissé',
      value: `${stats.total_encaisse.toFixed(2)} €`,
      icon: <AttachMoney sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
    },
    {
      title: 'En Attente',
      value: stats.factures_en_attente,
      icon: <HourglassEmpty sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
    },
    {
      title: 'Rejetées',
      value: stats.factures_rejetees,
      icon: <Cancel sx={{ fontSize: 40 }} />,
      color: '#d32f2f',
    },
    {
      title: 'Montant Moyen',
      value: `${stats.montant_moyen.toFixed(2)} €`,
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      color: '#9c27b0',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Tableau de Bord Administrateur
      </Typography>

      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={2.4} key={index}>
            <Paper
              sx={{
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: card.color,
                color: 'white',
              }}
            >
              {card.icon}
              <Typography variant="h5" sx={{ mt: 1 }}>
                {card.value}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
                {card.title}
              </Typography>
            </Paper>
          </Grid>
        ))}

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Chiffre d'Affaires Mensuel
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.ca_mensuel}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="mois" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="montant" fill="#1976d2" name="Montant (€)" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
