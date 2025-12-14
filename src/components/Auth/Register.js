// src/components/Auth/Register.js
import React, { useState } from 'react';
import api from '../../api';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { Button, TextField, Typography, Box, Select, MenuItem, InputLabel, FormControl, Avatar, Stack } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('USER');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post('/api/auth/register', { email, password, role });
      // Auto-login after successful registration for smoother UX
      try {
        const loginRes = await api.post('/api/auth/login', { email, password });
        if (loginRes?.data?.token) {
          login(loginRes.data.token);
          navigate('/dashboard');
          return; // done
        }
      } catch (loginErr) {
        // Auto-login failed; fall back to showing the login page
        // eslint-disable-next-line no-console
        console.error('Auto-login failed after register:', loginErr);
        navigate('/login');
        return;
      }
    } catch (err) {
      // Surface a helpful message when the backend indicates email conflict (409)
      // If validation failed on the server, express-validator returns 400 with { errors: [...] }
      if (err?.response?.status === 400 && Array.isArray(err?.response?.data?.errors)) {
        const msgs = err.response.data.errors.map((e) => e.msg).filter(Boolean);
        setError(msgs.join(' '));
      } else if (err?.response?.status === 409) {
        setError('An account with that email already exists. Try logging in instead.');
      } else {
        setError('Registration failed. Try again!');
      }
      // For debugging during dev, log server response for the developer
      // eslint-disable-next-line no-console
      console.error('Registration error response:', err?.response || err);
    }
  };

  return (
    <Box sx={{ maxWidth: 460, margin: '0 auto', padding: 4, backgroundColor: 'background.paper', borderRadius: 3, boxShadow: 3 }}>
      <Stack spacing={2} alignItems="center">
        <Avatar sx={{ bgcolor: 'primary.main' }}>
          <PersonAddIcon />
        </Avatar>
        <Typography variant="h5">Create account</Typography>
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
            placeholder="Choose a secure password"
            sx={{
              '& .MuiInputBase-input': { color: 'text.primary' },
              '& .MuiInputLabel-root': { color: 'text.secondary' },
              '& .MuiOutlinedInput-root': { backgroundColor: 'background.default', borderRadius: 2 },
            }}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Role</InputLabel>
            <Select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              label="Role"
            >
              <MenuItem value="USER">User</MenuItem>
              <MenuItem value="ADMIN">Admin</MenuItem>
            </Select>
          </FormControl>

          <Button variant="contained" color="primary" fullWidth type="submit" size="large">Register</Button>

          <Box sx={{ textAlign: 'center', mt: 1 }}>
            <Typography variant="body2" color="text.secondary">Already have an account? <RouterLink to="/login">Sign in</RouterLink></Typography>
          </Box>
        </Stack>
      </Box>

      {error && (
        <div>
          <Typography color="error" variant="body2" sx={{ mt: 2 }}>{error}</Typography>
          {error.toLowerCase().includes('already exists') && (
            <Button size="small" onClick={() => navigate('/login')} sx={{ marginTop: 1 }}>Go to Login</Button>
          )}
        </div>
      )}
    </Box>
  );
};

export default Register;
