const mongoose = require('mongoose');
const Post = require('../models/Post');
const { uploadImageBuffer } = require('../config/cloudinary');

const getPosts = async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
    const { before } = req.query;

    if (before && !mongoose.Types.ObjectId.isValid(before)) {
      return res.status(400).json({ message: 'Invalid pagination cursor' });
    }

    const filter = before ? { _id: { $lt: new mongoose.Types.ObjectId(before) } } : {};
    const rows = await Post.find(filter).sort({ _id: -1 }).limit(limit + 1).lean();
    const posts = rows.slice(0, limit);

    return res.status(200).json({
      posts,
      nextCursor: rows.length > limit ? posts.at(-1)._id : null,
    });
  } catch (err) {
    return next(err);
  }
};

const createPost = async (req, res, next) => {
  try {
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const hasImage = Boolean(req.file && req.file.buffer);

    if (!text && !hasImage) {
      return res.status(400).json({ message: 'Post must include text, an image, or both' });
    }

    if (text.length > 2000) {
      return res.status(400).json({ message: 'Post text must be at most 2000 characters' });
    }

    let imageUrl = '';
    if (hasImage) {
      const uploadResult = await uploadImageBuffer(req.file.buffer, '3w-social');
      imageUrl = uploadResult.secure_url;
    }

    const post = await Post.create({
      author: {
        userId: req.user.id,
        username: req.user.username,
      },
      text,
      imageUrl,
    });

    return res.status(201).json({ post });
  } catch (err) {
    return next(err);
  }
};

const toggleLike = async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const exists = await Post.exists({ _id: postId });
    if (!exists) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const { id: userId, username } = req.user;

    const removed = await Post.updateOne(
      { _id: postId, 'likes.userId': userId },
      { $pull: { likes: { userId } } }
    );

    if (!removed.modifiedCount) {
      await Post.updateOne(
        { _id: postId, 'likes.userId': { $ne: userId } },
        { $push: { likes: { userId, username } } }
      );
    }

    const updated = await Post.findById(postId, { likes: 1 }).lean();
    const likes = updated ? updated.likes : [];
    const liked = likes.some((like) => like.userId.toString() === userId);

    return res.status(200).json({
      liked,
      likesCount: likes.length,
      likes,
    });
  } catch (err) {
    return next(err);
  }
};

const addComment = async (req, res, next) => {
  try {
    const { id: postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: 'Invalid post ID' });
    }

    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      return res.status(400).json({ message: 'Comment cannot be empty' });
    }

    if (text.length > 500) {
      return res.status(400).json({ message: 'Comment must be at most 500 characters' });
    }

    const commentData = {
      userId: req.user.id,
      username: req.user.username,
      text,
      createdAt: new Date(),
    };

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $push: { comments: commentData } },
      { new: true, projection: { comments: 1 } }
    ).lean();

    if (!updatedPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const createdComment = updatedPost.comments.at(-1);

    return res.status(201).json({
      comment: createdComment,
      commentsCount: updatedPost.comments.length,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getPosts,
  createPost,
  toggleLike,
  addComment,
};
