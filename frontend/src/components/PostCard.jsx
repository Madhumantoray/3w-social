import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Collapse,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import { useAuth } from '../context/AuthContext';
import CommentList from './CommentList';

const formatTimeAgo = (dateValue) => {
  if (!dateValue) return '';
  const seconds = Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000);
  if (seconds < 45) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: new Date(dateValue).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });
};

export default function PostCard({ post, onToggleLike, onCommentAdded, onAuthRequired }) {
  const { user, isAuthenticated } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);

  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = Boolean(
    user?.id && likes.some((like) => String(like.userId) === String(user.id))
  );
  const authorName = post.author?.username || 'Anonymous';
  const initial = authorName[0]?.toUpperCase() || '?';

  const handleLikeClick = () => {
    if (!isAuthenticated) {
      onAuthRequired?.('Log in to like posts.');
      return;
    }
    onToggleLike?.(post._id);
  };

  return (
    <Paper
      component="article"
      sx={{
        p: { xs: 2, sm: 2.25 },
        border: '1px solid',
        borderColor: 'divider',
        transition: 'border-color 0.15s ease',
        '&:hover': {
          borderColor: '#CCCCCC',
        },
      }}
    >
      {/* Header: Avatar initial, username, time */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Avatar
          sx={{
            width: 40,
            height: 40,
            bgcolor: '#000000',
            color: '#FFFFFF',
            fontWeight: 800,
            fontSize: '0.95rem',
            flexShrink: 0,
          }}
        >
          {initial}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="subtitle1"
            sx={{
              fontSize: '0.95rem',
              lineHeight: 1.25,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {authorName}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
            {formatTimeAgo(post.createdAt)}
          </Typography>
        </Box>
      </Box>

      {/* Post text */}
      {post.text && (
        <Typography
          variant="body1"
          sx={{
            mt: 1.5,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {post.text}
        </Typography>
      )}

      {/* Post image */}
      {post.imageUrl && (
        <Box
          component="a"
          href={post.imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            display: 'block',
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
            src={post.imageUrl}
            alt={`Post by ${authorName}`}
            loading="lazy"
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: 500,
              objectFit: 'cover',
            }}
          />
        </Box>
      )}

      <Divider sx={{ mt: 1.75, mb: 0.75 }} />

      {/* Action buttons */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          size="small"
          onClick={handleLikeClick}
          startIcon={
            isLiked ? (
              <FavoriteIcon sx={{ fontSize: 18 }} />
            ) : (
              <FavoriteBorderIcon sx={{ fontSize: 18 }} />
            )
          }
          aria-pressed={isLiked}
          aria-label={isLiked ? 'Unlike post' : 'Like post'}
          sx={{
            color: isLiked ? '#000000' : 'text.secondary',
            fontWeight: isLiked ? 700 : 500,
            px: 1.25,
            py: 0.6,
            borderRadius: '8px',
            '&:hover': {
              bgcolor: 'rgba(0, 0, 0, 0.05)',
              color: '#000000',
            },
          }}
        >
          {likes.length} {likes.length === 1 ? 'Like' : 'Likes'}
        </Button>

        <Button
          size="small"
          onClick={() => setCommentsOpen((prev) => !prev)}
          startIcon={
            commentsOpen ? (
              <ChatBubbleIcon sx={{ fontSize: 17 }} />
            ) : (
              <ChatBubbleOutlineIcon sx={{ fontSize: 17 }} />
            )
          }
          aria-expanded={commentsOpen}
          aria-label="Toggle comments"
          sx={{
            color: commentsOpen ? '#000000' : 'text.secondary',
            fontWeight: commentsOpen ? 700 : 500,
            px: 1.25,
            py: 0.6,
            borderRadius: '8px',
            '&:hover': {
              bgcolor: 'rgba(0, 0, 0, 0.05)',
              color: '#000000',
            },
          }}
        >
          {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
        </Button>
      </Box>

      {/* Expandable comments */}
      <Collapse in={commentsOpen} unmountOnExit>
        <CommentList
          postId={post._id}
          comments={comments}
          onCommentAdded={onCommentAdded}
        />
      </Collapse>
    </Paper>
  );
}
