import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, getBookCoverUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function BookCoverThumbnail({ book }) {
  const [imgError, setImgError] = useState(false);
  const title = book.judul || book.title || "Buku";
  const hasCover = Boolean(
    book.cover_url || book.cover_path || book.cover || book.cover_name
  );

  if (!hasCover || imgError) {
    return (
      <div className="w-full h-48 bg-primary-50 dark:bg-gray-700/60 rounded-lg mb-4 flex flex-col items-center justify-center text-primary-600 dark:text-primary-400 border border-primary-100 dark:border-gray-600">
        <svg
          className="w-10 h-10 mb-1.5 opacity-80"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        <span className="text-xs font-medium">Tanpa Sampul</span>
      </div>
    );
  }

  return (
    <img
      src={getBookCoverUrl(book.id)}
      alt={`Sampul ${title}`}
      onError={() => setImgError(true)}
      className="w-full h-48 object-cover rounded-lg mb-4 border border-gray-200 dark:border-gray-700"
    />
  );
}

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const data = await apiRequest("/books");
        setBooks(Array.isArray(data) ? data : data?.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-12 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-12 mb-8">
          <h1 className="mb-3 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Katalog Buku SiPustaka
          </h1>
          <p className="font-light text-gray-500 sm:text-lg dark:text-gray-400">
            Jelajahi koleksi buku perpustakaan secara langsung melalui REST API
            Laravel dan antarmuka ReactJS.
          </p>

          {token && (
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/books/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 focus:outline-hidden dark:focus:ring-primary-800 transition-colors shadow-xs"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Tambah Buku Baru
              </Link>
              <Link
                to="/loans"
                className="inline-flex items-center gap-2 text-gray-800 bg-gray-100 hover:bg-gray-200 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                Peminjaman Saya
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-5 bg-white rounded-xl border border-gray-200 shadow-xs dark:bg-gray-800 dark:border-gray-700 animate-pulse"
              >
                <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4"></div>
                <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm mb-2"></div>
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-sm mb-4"></div>
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded-sm"></div>
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada data buku
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {token
                ? "Tambahkan buku pertama ke dalam katalog SiPustaka."
                : "Silakan login untuk menambahkan buku baru."}
            </p>
            {token && (
              <div className="mt-6">
                <Link
                  to="/books/new"
                  className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-4 py-2"
                >
                  Tambah Buku
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => {
              const title = book.judul || book.title;
              const author = book.penulis || book.author || "Penulis tidak diketahui";
              const publisher = book.penerbit || book.publisher || "Penerbit Umum";
              const year = book.tahun_terbit || book.year;
              const stockValue = book.stok ?? book.stock ?? 0;

              return (
                <article
                  key={book.id}
                  className="p-5 bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-between"
                >
                  <div>
                    <BookCoverThumbnail book={book} />

                    <div className="flex justify-between items-center mb-2 gap-2">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                          stockValue > 0
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                            : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                        }`}
                      >
                        {stockValue > 0 ? `Stok: ${stockValue}` : "Stok Habis"}
                      </span>
                      {year && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {year}
                        </span>
                      )}
                    </div>

                    <h2 className="mb-1 text-xl font-bold tracking-tight text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-2">
                      <Link to={`/books/${book.id}`}>{title}</Link>
                    </h2>

                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-3">
                      {author}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[60%]">
                      {publisher}
                    </span>
                    <Link
                      to={`/books/${book.id}`}
                      className="inline-flex items-center font-medium text-primary-600 dark:text-primary-500 hover:underline text-sm group"
                    >
                      Lihat Detail
                      <svg
                        className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-1"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
