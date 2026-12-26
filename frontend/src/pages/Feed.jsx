import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Skeleton,
  Snackbar,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useNavigate } from 'react-router-dom';
import client, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const PAGE_LIMIT = 10;

function FeedSkeleton() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {[1, 2, 3].map((item) => (
        <Paper
          key={item}
          sx={{
            p: { xs: 2, sm: 2.25 },
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width="32%" height={20} />
              <Skeleton variant="text" width="18%" height={14} />
            </Box>
          </Box>
          <Skeleton variant="text" width="92%" sx={{ mt: 1.5 }} />
          <Skeleton variant="text" width="68%" />
          {item === 1 && (
            <Skeleton
              variant="rounded"
              height={220}
              sx={{ mt: 1.5, borderRadius: '10px' }}
            />
          )}
        </Paper>
      ))}
    </Box>
  );
}

export default function Feed() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', actionLabel: '', onAction: null });

  const likingIdsRef = useRef(new Set());

  const showToast = useCallback((message, actionLabel = '', onAction = null) => {
    setToast({ open: true, message, actionLabel, onAction });
  }, []);

  const fetchPosts = useCallback(async ({ before = null, append = false } = {}) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
      setError('');
    }

    try {
      const params = { limit: PAGE_LIMIT };
      if (before) params.before = before;

      const { data } = await client.get('/posts', { params });
      const incoming = data.posts || [];

      setPosts((prev) => {
        if (!append) return incoming;
        const existingIds = new Set(prev.map((p) => p._id));
        const uniqueIncoming = incoming.filter((p) => !existingIds.has(p._id));
        return [...prev, ...uniqueIncoming];
      });
      setNextCursor(data.nextCursor || null);
    } catch (err) {
      const message = getErrorMessage(err, 'Failed to load the feed. Please try again.');
      if (append) {
        showToast(message);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePostCreated = useCallback((newPost) => {
    if (!newPost) return;
    setPosts((prev) => [newPost, ...prev]);
    showToast('Post published');
  }, [showToast]);

  const handleToggleLike = useCallback(
    async (postId) => {
      if (!user?.id) return;
      if (likingIdsRef.current.has(postId)) return;

      likingIdsRef.current.add(postId);

      let previousLikes = null;

      // Optimistic UI update
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          previousLikes = post.likes || [];
          const alreadyLiked = previousLikes.some(
            (like) => String(like.userId) === String(user.id)
          );
          const optimisticLikes = alreadyLiked
            ? previousLikes.filter((like) => String(like.userId) !== String(user.id))
            : [...previousLikes, { userId: user.id, username: user.username }];
          return { ...post, likes: optimisticLikes };
        })
      );

      try {
        const { data } = await client.post(`/posts/${postId}/like`);
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId && Array.isArray(data.likes)
              ? { ...post, likes: data.likes }
              : post
          )
        );
      } catch (err) {
        // Roll back optimistic change on failure
        if (previousLikes !== null) {
          setPosts((prev) =>
            prev.map((post) =>
              post._id === postId ? { ...post, likes: previousLikes } : post
            )
          );
        }
        showToast(getErrorMessage(err, 'Could not update like. Please try again.'));
      } finally {
        likingIdsRef.current.delete(postId);
      }
    },
    [user, showToast]
  );

  const handleCommentAdded = useCallback((postId, newComment) => {
    if (!newComment) return;
    setPosts((prev) =>
      prev.map((post) =>
        post._id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      )
    );
  }, []);

  const handleAuthRequired = useCallback(
    (message) => {
      showToast(message, 'Log in', () => navigate('/login'));
    },
    [navigate, showToast]
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 6 }}>
      <Header />

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 600,
          mx: 'auto',
          px: { xs: 1.5, sm: 0 },
          pt: { xs: 2, sm: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <CreatePost onPostCreated={handlePostCreated} />

        {loading ? (
          <FeedSkeleton />
        ) : error ? (
          <Paper
            sx={{
              p: 3,
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center',
            }}
          >
            <Alert
              severity="error"
              variant="outlined"
              sx={{
                mb: 2,
                textAlign: 'left',
                borderRadius: '10px',
                borderColor: '#000000',
                color: '#000000',
                '& .MuiAlert-icon': { color: '#000000' },
              }}
            >
              {error}
            </Alert>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={() => fetchPosts()}
            >
              Try again
            </Button>
          </Paper>
        ) : posts.length === 0 ? (
          <Paper
            sx={{
              p: { xs: 4, sm: 5 },
              border: '1px solid',
              borderColor: 'divider',
              textAlign: 'center',
            }}
          >
            <Typography variant="subtitle1" sx={{ mb: 0.75 }}>
              No posts yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Be the first to share a thought or a photo on 3W Social.
            </Typography>
          </Paper>
        ) : (
          <>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onToggleLike={handleToggleLike}
                  onCommentAdded={handleCommentAdded}
                  onAuthRequired={handleAuthRequired}
                />
              ))}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
              {nextCursor ? (
                <Button
                  id="load-more-posts"
                  variant="outlined"
                  onClick={() => fetchPosts({ before: nextCursor, append: true })}
                  disabled={loadingMore}
                  sx={{
                    minWidth: 160,
                    py: 1,
                    bgcolor: '#FFFFFF',
                  }}
                >
                  {loadingMore ? (
                    <CircularProgress size={18} sx={{ color: '#000000' }} />
                  ) : (
                    'Load more posts'
                  )}
                </Button>
              ) : (
                <Typography variant="caption" color="text.secondary" sx={{ py: 1 }}>
                  You&apos;re all caught up
                </Typography>
              )}
            </Box>
          </>
        )}
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        message={toast.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={
          toast.actionLabel ? (
            <Button
              size="small"
              sx={{ color: '#FFFFFF', fontWeight: 700 }}
              onClick={() => {
                setToast((prev) => ({ ...prev, open: false }));
                toast.onAction?.();
              }}
            >
              {toast.actionLabel}
            </Button>
          ) : null
        }
        ContentProps={{
          sx: {
            bgcolor: '#000000',
            color: '#FFFFFF',
            borderRadius: '10px',
            fontWeight: 500,
          },
        }}
      />
    </Box>
  );
}
