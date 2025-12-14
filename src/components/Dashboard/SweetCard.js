// src/components/Dashboard/SweetCard.js
import React, { useState } from 'react';
import { Card, CardContent, CardMedia, Button, Typography, CircularProgress, Chip, Box, Stack } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

const SweetCard = ({ sweet, onPurchase }) => {
  const [purchasing, setPurchasing] = useState(false);

  const handleClick = async () => {
    if (sweet.quantity <= 0 || purchasing) return;
    try {
      setPurchasing(true);
      await onPurchase(sweet.id);
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 345, marginBottom: 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div>
        <CardMedia
          component="img"
          alt={sweet.name}
          height="140"
          image={sweet.image || 'https://via.placeholder.com/300x200'}
        />
        <CardContent>
          <Typography gutterBottom variant="h6" component="div" sx={{ fontWeight: 700 }}>
            {sweet.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontStyle: 'italic', mb: 1 }}>
            {sweet.category}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <Chip label={`$${sweet.price}`} color="primary" size="small" sx={{ fontWeight: 600 }} />
              <Chip label={`Qty: ${sweet.quantity}`} color={sweet.quantity > 0 ? 'success' : 'default'} size="small" />
            </Stack>
          </Box>
        </CardContent>
      </div>

      <div style={{ padding: 12 }}>
        <Button
          className="btn-primary"
          variant="contained"
          color="primary"
          fullWidth
          startIcon={purchasing ? <CircularProgress color="inherit" size={18} /> : <ShoppingCartIcon />}
          onClick={handleClick}
          disabled={sweet.quantity <= 0 || purchasing}
          aria-busy={purchasing}
        >
          {sweet.quantity > 0 ? (purchasing ? 'Processing...' : 'Purchase') : 'Sold Out'}
        </Button>
      </div>
    </Card>
  );
};

export default SweetCard;
