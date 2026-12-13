import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

function formatDate(dateString) {
  if (!dateString) return "-";
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LoansPage() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [tanggalPinjam, setTanggalPinjam] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadData() {
    try {
      const [loansRes, booksRes] = await Promise.all([
        apiRequest("/loans"),
        apiRequest("/books"),
      ]);
      setLoans(Array.isArray(loansRes) ? loansRes : loansRes?.data || []);
      setBooks(Array.isArray(booksRes) ? booksRes : booksRes?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateLoan(event) {
    event.preventDefault();
    if (!selectedBookId) return;

    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(selectedBookId),
          tanggal_pinjam: tanggalPinjam,
        }),
      });
      setSelectedBookId("");
      setSuccess("Peminjaman buku berhasil dicatat.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReturnLoan(loanId) {
    setError("");
    setSuccess("");
    setBusyId(loanId);

    const today = new Date().toISOString().split("T")[0];

    try {
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: "Dikembalikan",
          tanggal_kembali: today,
        }),
      });
      setLoans((current) =>
        current.map((item) =>
          item.id === loanId
            ? { ...item, status: "Dikembalikan", tanggal_kembali: today }
            : item
        )
      );
      setSuccess("Status peminjaman diubah menjadi Dikembalikan.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteLoan(loanId) {
    const confirmed = window.confirm(
      "Hapus data peminjaman ini? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    setBusyId(loanId);

    try {
      await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
      setLoans((current) => current.filter((item) => item.id !== loanId));
      setSuccess("Data peminjaman berhasil dihapus.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-8">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Daftar Peminjaman Saya
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Kelola peminjaman buku milik{" "}
              <span className="font-medium text-gray-800 dark:text-gray-200">
                {user?.name || "Anda"}
              </span>
              .
            </p>
          </div>
          <Link
            to="/"
            className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
          >
            ← Kembali ke Katalog Buku
          </Link>
        </div>

        {error && (
          <div
            className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {success && (
          <div className="p-4 mb-6 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200">
            {success}
          </div>
        )}

        <form
          onSubmit={handleCreateLoan}
          className="p-4 sm:p-5 mb-8 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700 grid gap-4 sm:grid-cols-4 items-end"
        >
          <div className="sm:col-span-2">
            <label
              htmlFor="book_id"
              className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white"
            >
              Pilih Buku untuk Dipinjam
            </label>
            <select
              id="book_id"
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            >
              <option value="">-- Pilih Buku --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.judul || book.title} (Stok: {book.stok ?? book.stock ?? 0})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tanggal_pinjam"
              className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white"
            >
              Tanggal Pinjam
            </label>
            <input
              id="tanggal_pinjam"
              type="date"
              value={tanggalPinjam}
              onChange={(e) => setTanggalPinjam(e.target.value)}
              className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Meminjam..." : "Pinjam Buku"}
          </button>
        </form>

        {loading ? (
          <div className="py-12 text-center">
            <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              Memuat daftar peminjaman...
            </p>
          </div>
        ) : loans.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <p className="text-base font-medium text-gray-900 dark:text-white">
              Belum ada riwayat peminjaman
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Pilih buku di atas atau buka halaman detail buku untuk meminjam.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
              <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3">Buku</th>
                  <th className="px-4 py-3">Tanggal Pinjam</th>
                  <th className="px-4 py-3">Tanggal Kembali</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {loans.map((loan) => {
                  const isReturned =
                    String(loan.status).toLowerCase() === "dikembalikan";
                  const bookTitle =
                    loan.book?.judul || loan.book?.title || `Buku #${loan.book_id}`;
                  const isBusy = busyId === loan.id;

                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    >
                      <td className="px-4 py-3.5 font-medium text-gray-900 dark:text-white">
                        <Link
                          to={`/books/${loan.book_id}`}
                          className="hover:text-primary-600 hover:underline"
                        >
                          {bookTitle}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        {formatDate(loan.tanggal_pinjam || loan.created_at)}
                      </td>
                      <td className="px-4 py-3.5">
                        {formatDate(loan.tanggal_kembali)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`text-xs font-medium px-2.5 py-1 rounded-sm ${
                            isReturned
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
                          }`}
                        >
                          {loan.status || "Dipinjam"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                        {!isReturned && (
                          <button
                            onClick={() => handleReturnLoan(loan.id)}
                            disabled={isBusy}
                            className="text-white bg-emerald-600 hover:bg-emerald-700 font-medium rounded-lg text-xs px-3 py-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            Kembalikan
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteLoan(loan.id)}
                          disabled={isBusy}
                          className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-xs px-3 py-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
