import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputBase,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { Link as RouterLink } from 'react-router-dom';
import client, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

const MAX_TEXT_LENGTH = 2000;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

export default function CreatePost({ onPostCreated }) {
  const { user, isAuthenticated } = useAuth();
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Please choose a JPEG, PNG, WebP, or GIF image.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();

    if (!trimmed && !imageFile) {
      setError('Write something or attach an image to post.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      if (trimmed) formData.append('text', trimmed);
      if (imageFile) formData.append('image', imageFile);

      const { data } = await client.post('/posts', formData);
      setText('');
      clearImage();
      onPostCreated?.(data.post);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not publish your post. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Paper
        sx={{
          p: { xs: 2, sm: 2.5 },
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="subtitle1" sx={{ fontSize: '0.98rem' }}>
            Join the conversation
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Log in or create an account to post updates, share photos, like, and comment.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
          <Button component={RouterLink} to="/login" variant="outlined" size="small">
            Log in
          </Button>
          <Button component={RouterLink} to="/signup" variant="contained" size="small">
            Sign up
          </Button>
        </Box>
      </Paper>
    );
  }

  const canPost = (text.trim().length > 0 || Boolean(imageFile)) && !submitting;
  const initial = user?.username?.[0]?.toUpperCase() || '?';

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      sx={{
        p: { xs: 2, sm: 2.25 },
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
        <Avatar
          sx={{
            width: 40,
            height: 40,
            bgcolor: '#000000',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '0.95rem',
            flexShrink: 0,
            mt: 0.25,
          }}
        >
          {initial}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <InputBase
            id="create-post-text"
            multiline
            minRows={2}
            maxRows={8}
            fullWidth
            placeholder={`What's on your mind, ${user.username}?`}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            inputProps={{ maxLength: MAX_TEXT_LENGTH, 'aria-label': 'Post text' }}
            sx={{
              fontSize: '0.96rem',
              lineHeight: 1.55,
              py: 0.5,
              '& .MuiInputBase-input::placeholder': {
                color: 'text.secondary',
                opacity: 1,
              },
            }}
          />

          {previewUrl && (
            <Box
              sx={{
                position: 'relative',
                mt: 1.5,
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: '#F5F5F5',
              }}
            >
              <Box
                component="img"
                src={previewUrl}
                alt="Selected upload preview"
                sx={{
                  display: 'block',
                  width: '100%',
                  maxHeight: 340,
                  objectFit: 'cover',
                }}
              />
              <Tooltip title="Remove image">
                <IconButton
                  size="small"
                  onClick={clearImage}
                  aria-label="Remove image"
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: 'rgba(0, 0, 0, 0.78)',
                    color: '#FFFFFF',
                    '&:hover': { bgcolor: '#000000' },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>
      </Box>

      {error && (
        <Alert
          severity="error"
          variant="outlined"
          sx={{
            mt: 1.5,
            py: 0.25,
            borderRadius: '10px',
            borderColor: '#000000',
            color: '#000000',
            '& .MuiAlert-icon': { color: '#000000' },
          }}
        >
          {error}
        </Alert>
      )}

      <Divider sx={{ my: 1.5 }} />

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <input
            ref={fileInputRef}
            id="create-post-image-input"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            hidden
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<ImageOutlinedIcon fontSize="small" />}
            onClick={() => fileInputRef.current?.click()}
            disabled={submitting}
            sx={{ px: 1.5 }}
          >
            {imageFile ? 'Change photo' : 'Photo'}
          </Button>
          {text.length > 1600 && (
            <Typography variant="caption" color="text.secondary">
              {text.length}/{MAX_TEXT_LENGTH}
            </Typography>
          )}
        </Box>

        <Button
          id="create-post-submit"
          type="submit"
          variant="contained"
          disabled={!canPost}
          sx={{ px: 2.75, py: 0.75, minWidth: 88 }}
        >
          {submitting ? <CircularProgress size={18} color="inherit" /> : 'Post'}
        </Button>
      </Box>
    </Paper>
  );
}
