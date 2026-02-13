'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Avatar,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';

const drawerWidth = 240;

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!user) return;

    try {
      const roles = user.roles || [];

      if (pathname.startsWith('/dashboard/hr') && !roles.includes('HR') && !roles.includes('ADMIN')) {
        router.replace('/unauthorized');
      }

      if (pathname.startsWith('/dashboard/admin') && !roles.includes('ADMIN')) {
        router.replace('/unauthorized');
      }

      if (pathname.startsWith('/dashboard/employee') && !roles.includes('EMPLOYEE') && !roles.includes('ADMIN')) {
        router.replace('/unauthorized');
      }
    } catch (error) {
      console.error('Route protection error:', error);
      router.replace('/unauthorized');
    }
  }, [pathname, user, router]);

  const handleNavigate = (path) => {
    router.push(path);
  };

  const renderMenu = () => {
    if (!user) return null;

    const roles = user.roles || [];

    if (roles.includes('ADMIN')) {
      return (
        <>
          <ListItem disablePadding>
            <ListItemButton 
              onClick={() => handleNavigate('/dashboard/admin')}
              sx={{ 
                mx: 1,
                borderRadius: 2,
                '&:hover': { 
                  bgcolor: 'rgba(0, 229, 255, 0.1)',
                  transform: 'translateX(4px)',
                  transition: 'all 0.2s'
                } 
              }}
            >
              <ListItemText primary="Admin Panel" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton 
              onClick={() => handleNavigate('/dashboard/hr')}
              sx={{ 
                mx: 1,
                borderRadius: 2,
                '&:hover': { 
                  bgcolor: 'rgba(0, 229, 255, 0.1)',
                  transform: 'translateX(4px)',
                  transition: 'all 0.2s'
                } 
              }}
            >
              <ListItemText primary="HR Dashboard" />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton 
              onClick={() => handleNavigate('/dashboard/employee')}
              sx={{ 
                mx: 1,
                borderRadius: 2,
                '&:hover': { 
                  bgcolor: 'rgba(0, 229, 255, 0.1)',
                  transform: 'translateX(4px)',
                  transition: 'all 0.2s'
                } 
              }}
            >
              <ListItemText primary="Employee View" />
            </ListItemButton>
          </ListItem>
        </>
      );
    }

    if (roles.includes('HR')) {
      return (
        <ListItem disablePadding>
          <ListItemButton 
            onClick={() => handleNavigate('/dashboard/hr')}
            sx={{ 
              mx: 1,
              borderRadius: 2,
              '&:hover': { 
                bgcolor: 'rgba(0, 229, 255, 0.1)',
                transform: 'translateX(4px)',
                transition: 'all 0.2s'
              } 
            }}
          >
            <ListItemText primary="HR Dashboard" />
          </ListItemButton>
        </ListItem>
      );
    }

    if (roles.includes('EMPLOYEE')) {
      return (
        <ListItem disablePadding>
          <ListItemButton 
            onClick={() => handleNavigate('/dashboard/employee')}
            sx={{ 
              mx: 1,
              borderRadius: 2,
              '&:hover': { 
                bgcolor: 'rgba(0, 229, 255, 0.1)',
                transform: 'translateX(4px)',
                transition: 'all 0.2s'
              } 
            }}
          >
            <ListItemText primary="My Leaves" />
          </ListItemButton>
        </ListItem>
      );
    }

    return null;
  };

  if (!user) return null;

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar 
        position="fixed" 
        sx={{ 
          zIndex: 1201, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', letterSpacing: 1 }}>
            Nexus Pulse
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 36, height: 36, background: 'linear-gradient(135deg, #00e5ff 0%, #ff4081 100%)' }}>
              {user?.full_name?.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {user?.full_name}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                {user?.roles?.[0]}
              </Typography>
            </Box>

            <Button 
              color="inherit" 
              onClick={logout}
              startIcon={<LogoutIcon />}
              sx={{ 
                ml: 2,
                borderRadius: 2,
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
            borderRight: '1px solid rgba(255, 255, 255, 0.05)',
            boxShadow: '4px 0 20px rgba(0, 0, 0, 0.3)',
          },
        }}
      >
        <Toolbar />
        <List sx={{ mt: 2 }}>{renderMenu()}</List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, bgcolor: 'background.default' }}>
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
