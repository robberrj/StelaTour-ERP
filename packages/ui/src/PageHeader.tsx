import React from 'react';
import { Box, Typography, Button, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: React.ReactNode;
  extra?: React.ReactNode;
}

function PageHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  actionIcon,
  extra,
}: PageHeaderProps): React.ReactElement {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        mb: 3,
        flexWrap: 'wrap',
        gap: 2,
      }}
    >
      <Box>
        <Typography variant="h4" fontWeight={700}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      <Stack direction="row" spacing={1} alignItems="center">
        {extra}
        {actionLabel && onAction && (
          <Button
            variant="contained"
            onClick={onAction}
            startIcon={actionIcon || <AddIcon />}
          >
            {actionLabel}
          </Button>
        )}
      </Stack>
    </Box>
  );
}

export default PageHeader;
