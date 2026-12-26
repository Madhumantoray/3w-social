import { AppBar, Avatar, Box, Button, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initial = user?.username?.[0]?.toUpperCase() || '?';

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
        color: 'text.primary',
      }}
    >
      <Toolbar
        sx={{
          width: '100%',
          maxWidth: 632,
          mx: 'auto',
          px: { xs: 2, sm: 2 },
          minHeight: { xs: 58, sm: 62 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box
          component={RouterLink}
          to="/"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1.1,
            textDecoration: 'none',
            color: 'text.primary',
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '9px',
              bgcolor: '#000000',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.8rem',
              letterSpacing: '-0.04em',
              flexShrink: 0,
            }}
          >
            3W
          </Box>
          <Typography
            variant="h6"
            component="span"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '1.05rem', sm: '1.15rem' },
              letterSpacing: '-0.03em',
              lineHeight: 1,
            }}
          >
            Social
          </Typography>
        </Box>

        {isAuthenticated ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 1.5 } }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Avatar
                sx={{
                  width: 30,
                  height: 30,
                  bgcolor: '#000000',
                  color: '#FFFFFF',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                }}
              >
                {initial}
              </Avatar>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  maxWidth: 140,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                {user.username}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              size="small"
              onClick={handleLogout}
              startIcon={<LogoutOutlinedIcon fontSize="small" />}
              sx={{
                display: { xs: 'none', sm: 'inline-flex' },
                px: 1.5,
                py: 0.55,
              }}
            >
              Log out
            </Button>

            <Tooltip title="Log out">
              <IconButton
                size="small"
                onClick={handleLogout}
                aria-label="Log out"
                sx={{
                  display: { xs: 'inline-flex', sm: 'none' },
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '9px',
                  color: 'text.primary',
                }}
              >
                <LogoutOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              size="small"
              sx={{ px: { xs: 1.5, sm: 2 }, py: 0.6 }}
            >
              Log in
            </Button>
            <Button
              component={RouterLink}
              to="/signup"
              variant="contained"
              size="small"
              sx={{ px: { xs: 1.5, sm: 2 }, py: 0.6 }}
            >
              Sign up
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
