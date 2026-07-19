import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';
import ConstructionIcon from '@mui/icons-material/Construction';
import PageHeader from '@stelatour/ui/PageHeader';

interface StubPageProps {
  title: string;
}

function StubPage({ title }: StubPageProps) {
  return (
    <>
      <PageHeader title={title} subtitle="Módulo em desenvolvimento" />
      <Card>
        <CardContent sx={{ textAlign: 'center', py: 8 }}>
          <ConstructionIcon sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h5" fontWeight={600} gutterBottom>
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
            Este módulo será implementado em um milestone futuro.
            Aguarde as próximas atualizações do StelaTour ERP.
          </Typography>
        </CardContent>
      </Card>
    </>
  );
}

export default StubPage;
