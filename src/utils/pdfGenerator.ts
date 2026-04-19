import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Facture, Client } from '../types';

export const generateInvoicePDF = (facture: Facture, client: Client) => {
  const doc = new jsPDF();

  // En-tête entreprise
  doc.setFontSize(20);
  doc.text('FACTURE', 105, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.text('Votre Entreprise', 14, 35);
  doc.text('123 Rue de l\'Exemple', 14, 40);
  doc.text('75001 Paris', 14, 45);
  doc.text('Tél: 01 23 45 67 89', 14, 50);

  // Informations facture
  doc.setFontSize(12);
  doc.text(`Facture N°: ${facture.numero}`, 120, 35);
  doc.text(`Date: ${new Date(facture.date_creation).toLocaleDateString('fr-FR')}`, 120, 42);
  doc.text(`Statut: ${facture.statut}`, 120, 49);

  // Informations client
  doc.setFontSize(10);
  doc.text('Client:', 14, 65);
  doc.text(client.nom, 14, 70);
  doc.text(client.adresse, 14, 75);
  doc.text(`Tél: ${client.tel}`, 14, 80);
  doc.text(`Email: ${client.email}`, 14, 85);

  // Tableau des articles
  const tableData = facture.articles.map((ligne) => [
    ligne.designation,
    ligne.quantite.toString(),
    `${ligne.prix_unitaire.toFixed(2)} €`,
    ligne.remise ? `${ligne.remise}%` : '-',
    `${ligne.total.toFixed(2)} €`,
  ]);

  autoTable(doc, {
    startY: 95,
    head: [['Désignation', 'Quantité', 'Prix Unitaire', 'Remise', 'Total']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185] },
  });

  // Totaux
  const finalY = (doc as any).lastAutoTable.finalY || 95;
  const rightX = 140;

  doc.setFontSize(10);
  doc.text(`Total HT:`, rightX, finalY + 15);
  doc.text(`${facture.total_ht.toFixed(2)} €`, 180, finalY + 15, { align: 'right' });

  if (facture.remise_globale) {
    doc.text(`Remise (${facture.remise_globale}%):`, rightX, finalY + 22);
    const remise = facture.total_ht * (facture.remise_globale / 100);
    doc.text(`-${remise.toFixed(2)} €`, 180, finalY + 22, { align: 'right' });
  }

  doc.text(`TVA:`, rightX, finalY + (facture.remise_globale ? 29 : 22));
  doc.text(`${facture.tva.toFixed(2)} €`, 180, finalY + (facture.remise_globale ? 29 : 22), {
    align: 'right',
  });

  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text(`Total TTC:`, rightX, finalY + (facture.remise_globale ? 38 : 31));
  doc.text(`${facture.total_ttc.toFixed(2)} €`, 180, finalY + (facture.remise_globale ? 38 : 31), {
    align: 'right',
  });

  // Informations de paiement
  if (facture.date_depot) {
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    doc.text(`Date de dépôt: ${new Date(facture.date_depot).toLocaleDateString('fr-FR')}`, 14, finalY + 50);
  }

  if (facture.date_encaissement) {
    doc.text(
      `Date d'encaissement: ${new Date(facture.date_encaissement).toLocaleDateString('fr-FR')}`,
      14,
      finalY + 56
    );
  }

  if (facture.type_virement) {
    doc.text(`Type de paiement: ${facture.type_virement}`, 14, finalY + 62);
  }

  // Pied de page
  doc.setFontSize(8);
  doc.text('Merci pour votre confiance', 105, 280, { align: 'center' });

  // Télécharger le PDF
  doc.save(`${facture.numero}.pdf`);
};
