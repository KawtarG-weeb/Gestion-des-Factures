import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { Receipt, AttachMoney, HourglassEmpty, Cancel } from '@mui/icons-material';
import { getFactures } from '../../services/firebaseService';
import { Facture } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface StatCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

export const UserDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    total_factures: 0,
    total_encaisse: 0,
    factures_en_attente: 0,
    factures_rejetees: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const factures = await getFactures();
    const userFactures = factures.filter((f) => f.created_by === user?.id);

    const total_factures = userFactures.length;
    const total_encaisse = userFactures
      .filter((f) => f.statut === 'Payée')
      .reduce((sum, f) => sum + f.total_ttc, 0);
    const factures_en_attente = userFactures.filter((f) => f.statut === 'En attente').length;
    const factures_rejetees = userFactures.filter((f) => f.statut === 'Rejetée').length;

    setStats({
      total_factures,
      total_encaisse,
      factures_en_attente,
      factures_rejetees,
    });
  };

  const statCards: StatCard[] = [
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
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Tableau de Bord
      </Typography>
      <Typography variant="subtitle1" sx={{ mb: 3 }}>
        Bienvenue, {user?.nom}
      </Typography>

      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Paper
              sx={{
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                backgroundColor: card.color,
                color: 'white',
              }}
            >
              {card.icon}
              <Typography variant="h4" sx={{ mt: 2 }}>
                {card.value}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1 }}>
                {card.title}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
