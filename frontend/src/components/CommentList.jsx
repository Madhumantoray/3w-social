import { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import client, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

const formatTimeAgo = (dateValue) => {
  if (!dateValue) return '';
  const seconds = Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000);
  if (seconds < 45) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
};

export default function CommentList({ postId, comments = [], onCommentAdded }) {
  const { isAuthenticated, user } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setError('');
    setSubmitting(true);

    try {
      const { data } = await client.post(`/posts/${postId}/comments`, { text: trimmed });
      setText('');
      onCommentAdded?.(postId, data.comment);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add comment. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        pt: 1.5,
        mt: 1,
        borderTop: '1px solid',
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      {comments.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.86rem' }}>
          No comments yet. Be the first to reply.
        </Typography>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          {comments.map((comment, idx) => {
            const initial = comment.username?.[0]?.toUpperCase() || '?';
            return (
              <Box
                key={comment._id || `${comment.userId}-${idx}`}
                sx={{ display: 'flex', gap: 1.1, alignItems: 'flex-start' }}
              >
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    bgcolor: '#F5F5F5',
                    color: '#000000',
                    border: '1px solid',
                    borderColor: 'divider',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    flexShrink: 0,
                    mt: 0.15,
                  }}
                >
                  {initial}
                </Avatar>
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    bgcolor: '#F5F5F5',
                    borderRadius: '10px',
                    px: 1.4,
                    py: 0.9,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.85, flexWrap: 'wrap' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.84rem' }}>
                      {comment.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatTimeAgo(comment.createdAt)}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.2,
                      fontSize: '0.88rem',
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}

      {error && (
        <Alert
          severity="error"
          variant="outlined"
          sx={{
            py: 0.2,
            borderRadius: '10px',
            borderColor: '#000000',
            color: '#000000',
            '& .MuiAlert-icon': { color: '#000000' },
          }}
        >
          {error}
        </Alert>
      )}

      {isAuthenticated ? (
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <Avatar
            sx={{
              width: 28,
              height: 28,
              bgcolor: '#000000',
              color: '#FFFFFF',
              fontSize: '0.72rem',
              fontWeight: 800,
              flexShrink: 0,
              display: { xs: 'none', sm: 'flex' },
            }}
          >
            {user?.username?.[0]?.toUpperCase() || '?'}
          </Avatar>
          <TextField
            size="small"
            fullWidth
            placeholder="Write a comment..."
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (error) setError('');
            }}
            inputProps={{ maxLength: 500, 'aria-label': 'Write a comment' }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#FFFFFF',
                fontSize: '0.88rem',
              },
            }}
          />
          <Button
            type="submit"
            variant="contained"
            size="small"
            disabled={!text.trim() || submitting}
            sx={{ px: 2, py: 0.9, flexShrink: 0, minWidth: 68 }}
          >
            {submitting ? <CircularProgress size={16} color="inherit" /> : 'Reply'}
          </Button>
        </Box>
      ) : (
        <Typography variant="caption" color="text.secondary">
          <Box
            component={RouterLink}
            to="/login"
            sx={{ color: 'text.primary', fontWeight: 700, textDecoration: 'underline' }}
          >
            Log in
          </Box>{' '}
          to join the comments.
        </Typography>
      )}
    </Box>
  );
}
