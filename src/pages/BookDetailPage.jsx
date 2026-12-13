import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, getBookCoverUrl } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [coverError, setCoverError] = useState(false);
  const [error, setError] = useState("");
  const [borrowSuccess, setBorrowSuccess] = useState("");
  const [tanggalPinjam, setTanggalPinjam] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  useEffect(() => {
    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        setBook(data?.data && !data?.id ? data.data : data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);

    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBorrow(event) {
    event.preventDefault();
    setError("");
    setBorrowSuccess("");
    setBorrowing(true);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: tanggalPinjam,
        }),
      });
      setBorrowSuccess(
        "Buku berhasil dipinjam! Anda dapat memantaunya pada halaman Peminjaman Saya."
      );
      const updated = await apiRequest(`/books/${id}`);
      setBook(updated?.data && !updated?.id ? updated.data : updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat detail buku...
        </p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke katalog buku
        </Link>
      </div>
    );
  }

  const title = book.judul || book.title;
  const author = book.penulis || book.author;
  const publisher = book.penerbit || book.publisher;
  const year = book.tahun_terbit || book.year;
  const stockValue = book.stok ?? book.stock ?? 0;
  const hasCover = Boolean(
    book.cover_url || book.cover_path || book.cover || book.cover_name
  );

  return (
    <main className="py-6 lg:py-10 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800">
      <div className="px-4 sm:px-8 mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
          >
            ← Kembali ke Katalog Buku
          </Link>
        </div>

        {error && (
          <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {borrowSuccess && (
          <div className="p-4 mb-6 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span>{borrowSuccess}</span>
            <Link to="/loans" className="font-semibold underline">
              Lihat Peminjaman →
            </Link>
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-1">
            {hasCover && !coverError ? (
              <img
                src={getBookCoverUrl(book.id)}
                alt={title}
                onError={() => setCoverError(true)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm object-cover max-h-96"
              />
            ) : (
              <div className="w-full h-72 bg-primary-50 dark:bg-gray-800 rounded-xl border border-primary-100 dark:border-gray-700 flex flex-col items-center justify-center text-primary-600 dark:text-primary-400">
                <svg
                  className="w-12 h-12 mb-2 opacity-80"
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
                <span className="text-sm font-medium">Tidak ada sampul</span>
              </div>
            )}
          </div>

          <div className="md:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-sm ${
                    stockValue > 0
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                      : "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                  }`}
                >
                  Stok Tersedia: {stockValue}
                </span>
                {year && (
                  <span className="text-xs font-mono bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2.5 py-1 rounded-sm">
                    Tahun: {year}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
                {title}
              </h1>

              <p className="text-base text-gray-600 dark:text-gray-300 mb-6">
                Penulis:{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {author}
                </span>
                {publisher ? ` • Penerbit: ${publisher}` : ""}
              </p>
            </div>

            {token && (
              <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                <form
                  onSubmit={handleBorrow}
                  className="p-4 bg-primary-50/70 dark:bg-gray-800 rounded-xl border border-primary-100 dark:border-gray-700 flex flex-wrap items-end gap-3"
                >
                  <div className="flex-1 min-w-[180px]">
                    <label
                      htmlFor="tanggal_pinjam"
                      className="block mb-1 text-xs font-medium text-gray-700 dark:text-gray-300"
                    >
                      Tanggal Pinjam
                    </label>
                    <input
                      id="tanggal_pinjam"
                      type="date"
                      value={tanggalPinjam}
                      onChange={(e) => setTanggalPinjam(e.target.value)}
                      className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={borrowing || stockValue <= 0}
                    className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {borrowing
                      ? "Memproses..."
                      : stockValue <= 0
                        ? "Stok Habis"
                        : "Pinjam Buku Ini"}
                  </button>
                </form>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={`/books/${id}/edit`}
                    className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 focus:ring-4 focus:ring-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
                  >
                    Edit Buku
                  </Link>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {deleting ? "Menghapus..." : "Hapus Buku"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
