// src/components/Auth/Login.js
import React, { useState } from 'react';
import api from '../../api';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Button, TextField, Typography, Box, Avatar, Stack } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post('/api/auth/login', { email, password });
      // Save the token via AuthContext so UI updates immediately
      login(response.data.token);
      navigate('/dashboard'); // Redirect to dashboard after login
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <Box sx={{ maxWidth: 420, margin: '0 auto', padding: 4, backgroundColor: 'background.paper', borderRadius: 3, boxShadow: 3 }}>
      <Stack spacing={2} alignItems="center">
        <Avatar sx={{ bgcolor: 'primary.main' }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography variant="h5">Sign in</Typography>
      </Stack>

      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        <Stack spacing={2}>
          <TextField
            label="Email"
            type="email"
            variant="outlined"
            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            sx={{
              '& .MuiInputBase-input': { color: 'text.primary' },
              '& .MuiInputLabel-root': { color: 'text.secondary' },
              '& .MuiOutlinedInput-root': { backgroundColor: 'background.default', borderRadius: 2 },
            }}
          />
          <TextField
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            sx={{
              '& .MuiInputBase-input': { color: 'text.primary' },
              '& .MuiInputLabel-root': { color: 'text.secondary' },
              '& .MuiOutlinedInput-root': { backgroundColor: 'background.default', borderRadius: 2 },
            }}
          />

          <Button variant="contained" color="primary" fullWidth type="submit" size="large">Login</Button>

          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary">Don't have an account? <RouterLink to="/register">Create one</RouterLink></Typography>
          </Box>
        </Stack>
      </Box>

      {error && <Typography color="error" variant="body2" sx={{ mt: 2 }}>{error}</Typography>}
    </Box>
  );
};

export default Login;
