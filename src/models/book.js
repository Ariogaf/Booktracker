const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'title wajib diisi'], trim: true },
    author: { type: String, required: [true, 'author wajib diisi'], trim: true },
    genre: { type: String, trim: true, default: 'Umum' },
    totalPages: { type: Number, required: [true, 'totalPages wajib diisi'], min: [1, 'totalPages minimal 1'] },
    currentPage: { type: Number, default: 0, min: [0, 'currentPage minimal 0'] },
    status: {
      type: String,
      enum: { values: ['to-read', 'reading', 'finished'], message: 'status harus to-read, reading, atau finished' },
      default: 'to-read',
    },
    rating: { type: Number, min: [1, 'rating minimal 1'], max: [5, 'rating maksimal 5'] },
    notes: { type: String, trim: true },
  },
  { timestamps: true, toJSON: { virtuals: true }, id: false }
);

// currentPage tidak boleh melebihi totalPages
bookSchema.pre('validate', function (next) {
  if (this.currentPage > this.totalPages) {
    this.invalidate('currentPage', 'currentPage tidak boleh lebih besar dari totalPages');
  }
  next();
});

// Progress baca otomatis (persen)
bookSchema.virtual('progress').get(function () {
  return Math.round((this.currentPage / this.totalPages) * 100);
});

module.exports = mongoose.model('Book', bookSchema);
