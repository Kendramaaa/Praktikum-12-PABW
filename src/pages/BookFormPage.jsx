import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest, getBookCoverUrl } from "../api/client";

const ACCEPTED_COVERS = ".jpg,.jpeg,.png";
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "1",
  });
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [hasExistingCover, setHasExistingCover] = useState(false);
  const [removeCover, setRemoveCover] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const data = await apiRequest(`/books/${id}`);
        const book = data?.data && !data?.id ? data.data : data;

        setForm({
          judul: book.judul || book.title || "",
          penulis: book.penulis || book.author || "",
          penerbit: book.penerbit || book.publisher || "",
          tahun_terbit:
            book.tahun_terbit || book.year
              ? String(book.tahun_terbit || book.year)
              : "",
          stok:
            (book.stok ?? book.stock) !== undefined
              ? String(book.stok ?? book.stock)
              : "1",
        });
        setHasExistingCover(
          Boolean(
            book.cover_url || book.cover_path || book.cover || book.cover_name
          )
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  useEffect(() => {
    if (!coverFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(coverFile);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [coverFile]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;
    if (!selected) {
      setCoverFile(null);
      return;
    }

    const validExt = /\.(jpe?g|png)$/i.test(selected.name);
    if (!ALLOWED_MIME_TYPES.includes(selected.type) && !validExt) {
      setError("Format sampul tidak valid. Gunakan file JPG, JPEG, atau PNG.");
      event.target.value = "";
      setCoverFile(null);
      return;
    }

    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran file sampul maksimal 2 MB.");
      event.target.value = "";
      setCoverFile(null);
      return;
    }

    setError("");
    setCoverFile(selected);
    setRemoveCover(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (coverFile) formData.append("cover", coverFile);

    if (isEdit) {
      // Method spoofing karena PHP tidak membaca file pada request PATCH
      formData.append("_method", "PATCH");
      if (!coverFile && removeCover) {
        formData.append("remove_cover", "1");
      }
    }

    try {
      const data = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const savedBook = data?.data && !data?.id ? data.data : data;
      navigate(`/books/${savedBook?.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat form...</p>
      </div>
    );
  }

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400"
        >
          ← Batal &amp; Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Data Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui informasi buku dan sampul."
            : "Tambahkan koleksi buku baru ke katalog SiPustaka."}
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="judul"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Judul Buku
          </label>
          <input
            id="judul"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            maxLength={200}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
            placeholder="Misal: Pemrograman Web Modern dengan React & Laravel"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="penulis"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Penulis
            </label>
            <input
              id="penulis"
              name="penulis"
              value={form.penulis}
              onChange={handleChange}
              maxLength={150}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder="Nama penulis"
              required
            />
          </div>

          <div>
            <label
              htmlFor="penerbit"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Penerbit
            </label>
            <input
              id="penerbit"
              name="penerbit"
              value={form.penerbit}
              onChange={handleChange}
              maxLength={150}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
              placeholder="Nama penerbit"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tahun_terbit"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Tahun Terbit
            </label>
            <input
              id="tahun_terbit"
              name="tahun_terbit"
              type="number"
              min="1900"
              max="2100"
              value={form.tahun_terbit}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              placeholder="2026"
              required
            />
          </div>

          <div>
            <label
              htmlFor="stok"
              className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
            >
              Stok
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="cover"
            className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
          >
            Sampul Buku (opsional, JPG/JPEG/PNG, maks. 2 MB)
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept={ACCEPTED_COVERS}
            onChange={handleCoverChange}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {previewUrl && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Pratinjau Sampul Baru:
              </p>
              <img
                src={previewUrl}
                alt="Pratinjau sampul buku"
                className="h-44 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
              />
            </div>
          )}

          {!previewUrl && isEdit && hasExistingCover && !removeCover && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Sampul Saat Ini:
              </p>
              <img
                src={getBookCoverUrl(id)}
                alt="Sampul buku saat ini"
                className="h-44 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
              />
            </div>
          )}

          {isEdit && hasExistingCover && !coverFile && (
            <label className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={removeCover}
                onChange={(e) => setRemoveCover(e.target.checked)}
              />
              Hapus sampul saat ini
            </label>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center dark:bg-primary-600 dark:hover:bg-primary-700 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Simpan Buku"}
          </button>
        </div>
      </form>
    </section>
  );
}
