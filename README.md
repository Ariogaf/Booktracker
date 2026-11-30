# Book Tracker API

- Ario gafan adrianto
- 2610511178
- Book Tracker API

REST API untuk mencatat buku bacaan, dibuat dengan ExpressJS dan MongoDB (Mongoose).

## Instalasi

```bash
git clone <url-repo-kamu>
cd book-tracker
npm install
```

## Environment Variable

Salin `.env.example` menjadi `.env`, lalu isi:

| Variable | Contoh | Keterangan |
|---|---|---|
| PORT | 3000 | Port server |
| MONGODB_URI | mongodb://127.0.0.1:27017/book_tracker | Alamat MongoDB |

## Menjalankan Server

```bash
npm run dev   # mode development (nodemon)
npm start     # mode biasa
```

## Struktur Folder

```
src/
  config/db.js
  models/book.js
  controllers/bookController.js
  routes/bookRoutes.js
  server.js
```

## Daftar Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /books | Semua buku (search, filter, sort, pagination) |
| GET | /books/stats | Statistik buku |
| GET | /books/:id | Satu buku |
| POST | /books | Tambah buku |
| PUT | /books/:id | Ubah buku |
| DELETE | /books/:id | Hapus buku |

### Query Parameter untuk GET /books

| Parameter | Contoh | Keterangan |
|---|---|---|
| search | ?search=harry | Cari di title / author |
| status | ?status=reading | Filter: to-read, reading, finished |
| genre | ?genre=fantasy | Filter genre |
| sort | ?sort=rating | title, author, rating, totalPages, createdAt |
| order | ?order=asc | asc atau desc |
| page, limit | ?page=1&limit=5 | Pagination |

### Contoh Body (POST / PUT)

```json
{
  "title": "Laskar Pelangi",
  "author": "Andrea Hirata",
  "genre": "Novel",
  "totalPages": 529,
  "currentPage": 100,
  "status": "reading",
  "rating": 5,
  "notes": "Seru banget"
}
```

## Pengujian

Import file `postman/book-tracker.postman_collection.json` ke Postman.
