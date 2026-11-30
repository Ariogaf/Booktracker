const mongoose = require('mongoose');
const Book = require('../models/book');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALLOWED_FIELDS = ['title', 'author', 'genre', 'totalPages', 'currentPage', 'status', 'rating', 'notes'];
const ALLOWED_SORT = ['title', 'author', 'rating', 'totalPages', 'createdAt'];

const pickFields = (body) =>
  ALLOWED_FIELDS.reduce((obj, key) => (body[key] !== undefined ? { ...obj, [key]: body[key] } : obj), {});

const handleError = (res, error) => {
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: 'Validasi gagal', errors: messages });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Format data tidak valid' });
  }
  return res.status(500).json({ success: false, message: 'Terjadi kesalahan pada server', error: error.message });
};

// GET /books?search=&status=&genre=&sort=&order=&page=&limit=
const getBooks = async (req, res) => {
  try {
    const { search, status, genre, sort = 'createdAt', order = 'desc' } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

    const filter = {};
    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { author: regex }];
    }
    if (status) filter.status = status;
    if (genre) filter.genre = new RegExp(`^${escapeRegex(genre)}$`, 'i');

    const sortField = ALLOWED_SORT.includes(sort) ? sort : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: books,
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /books/stats
const getStats = async (req, res) => {
  try {
    const total = await Book.countDocuments();
    const byStatus = await Book.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const rating = await Book.aggregate([
      { $match: { rating: { $exists: true } } },
      { $group: { _id: null, average: { $avg: '$rating' } } },
    ]);

    const perStatus = { 'to-read': 0, reading: 0, finished: 0 };
    byStatus.forEach((s) => (perStatus[s._id] = s.count));

    res.status(200).json({
      success: true,
      data: {
        totalBooks: total,
        perStatus,
        averageRating: rating.length ? Number(rating[0].average.toFixed(2)) : null,
      },
    });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /books/:id
const getBookById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID tidak valid' });
    }
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    res.status(200).json({ success: true, data: book });
  } catch (error) {
    handleError(res, error);
  }
};

// POST /books
const createBook = async (req, res) => {
  try {
    const book = await Book.create(pickFields(req.body));
    res.status(201).json({ success: true, message: 'Buku berhasil ditambahkan', data: book });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /books/:id
const updateBook = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID tidak valid' });
    }
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });

    book.set(pickFields(req.body));
    await book.save(); // save() menjalankan validasi
    res.status(200).json({ success: true, message: 'Buku berhasil diubah', data: book });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /books/:id
const deleteBook = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: 'ID tidak valid' });
    }
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    res.status(200).json({ success: true, message: 'Buku berhasil dihapus' });
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { getBooks, getStats, getBookById, createBook, updateBook, deleteBook };
