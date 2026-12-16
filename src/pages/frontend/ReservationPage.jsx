// src/pages/frontend/ReservationPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  apiConfig,
  getAuthHeaders,
  handleResponse,
} from "../../services/apiConfig";
import { formatRupiah } from "../../utils/formatRupiah";

const ReservationPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const passedState = location.state || {};

  const [building, setBuilding] = useState(passedState.building || null);
  const [loadingBuilding, setLoadingBuilding] = useState(!passedState.building);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedRate, setSelectedRate] = useState(
    passedState.selectedRate || null,
  );
  const [documentFile, setDocumentFile] = useState(null);

  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    identityNumber: user?.nik || "",
    eventName: "",
    eventDate: passedState.selectedDate || "",
    startTime: "08:00",
    endTime: "17:00",
    eventDuration: passedState.durationDays || 1,
    eventDescription: "",
  });

  useEffect(() => {
    const fetchBuilding = async () => {
      try {
        setLoadingBuilding(true);
        const response = await fetch(`${apiConfig.baseURL}/buildings/${id}`, {
          headers: getAuthHeaders(),
        });
        const result = await handleResponse(response);

        if (result.success && result.data) {
          setBuilding(result.data);
          if (!selectedRate && result.data.rates?.length > 0) {
            setSelectedRate(result.data.rates[0]);
          }
        }
      } catch (err) {
        console.error("Gagal memuat gedung:", err);
      } finally {
        setLoadingBuilding(false);
      }
    };

    if (!building) {
      fetchBuilding();
    } else if (!selectedRate && building.rates?.length > 0) {
      setSelectedRate(building.rates[0]);
    }
  }, [id, building, selectedRate]);

  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleDownloadTemplate = () => {
    const wordHtmlContent = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Surat Permohonan Sewa Gedung</title>
      <style>
        @page {
          size: A4;
          margin: 2.5cm 2.5cm 2.5cm 2.5cm;
        }
        body {
          font-family: "Times New Roman", Times, serif;
          font-size: 12pt;
          line-height: 1.5;
          color: #000000;
        }
        .header {
          text-align: center;
          font-weight: bold;
          border-bottom: 3px double #000000;
          padding-bottom: 10px;
          margin-bottom: 20px;
        }
        .header p {
          margin: 2px 0;
        }
        .title {
          text-align: center;
          font-weight: bold;
          text-decoration: underline;
          margin-bottom: 20px;
        }
        table.info {
          width: 100%;
          border-collapse: collapse;
          margin: 10px 0 15px 20px;
        }
        table.info td {
          padding: 3px 5px;
          vertical-align: top;
          font-family: "Times New Roman", Times, serif;
          font-size: 12pt;
        }
        table.info td.label {
          width: 170px;
        }
        table.info td.colon {
          width: 15px;
        }
        .signature {
          width: 240px;
          float: right;
          text-align: center;
          margin-top: 35px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <p style="font-size: 13pt;">PEMERINTAH KABUPATEN BULELENG</p>
        <p style="font-size: 14pt;">DINAS KEBUDAYAAN DAN PARIWISATA</p>
        <p style="font-size: 10pt; font-weight: normal;">Jl. Veteran No. 7, Singaraja, Kabupaten Buleleng, Bali 81118</p>
      </div>

      <div class="title">SURAT PERMOHONAN SEWA GEDUNG</div>

      <p>
        Kepada Yth,<br/>
        <strong>Kepala Dinas Kebudayaan dan Pariwisata Kabupaten Buleleng</strong><br/>
        Di Tempat
      </p>

      <p>Dengan hormat,</p>
      <p>Yang bertanda tangan di bawah ini:</p>

      <table class="info">
        <tr>
          <td class="label">Nama Lengkap</td>
          <td class="colon">:</td>
          <td>${formData.fullName || "[Nama Lengkap]"}</td>
        </tr>
        <tr>
          <td class="label">NIK (KTP)</td>
          <td class="colon">:</td>
          <td>${formData.identityNumber || "[NIK]"}</td>
        </tr>
        <tr>
          <td class="label">Alamat</td>
          <td class="colon">:</td>
          <td>${formData.address || "[Alamat]"}</td>
        </tr>
        <tr>
          <td class="label">No. Telepon / WA</td>
          <td class="colon">:</td>
          <td>${formData.phone || "[No. Telepon]"}</td>
        </tr>
      </table>

      <p>
        Dengan ini mengajukan permohonan penggunaan/sewa fasilitas gedung
        <strong>${building?.name || "[Nama Gedung]"}</strong> dengan rincian kegiatan sebagai berikut:
      </p>

      <table class="info">
        <tr>
          <td class="label">Nama Acara</td>
          <td class="colon">:</td>
          <td>${formData.eventName || "[Nama Acara]"}</td>
        </tr>
        <tr>
          <td class="label">Tanggal Pelaksanaan</td>
          <td class="colon">:</td>
          <td>${formData.eventDate || "[Tanggal]"}</td>
        </tr>
        <tr>
          <td class="label">Waktu</td>
          <td class="colon">:</td>
          <td>${formData.startTime} - ${formData.endTime} WITA</td>
        </tr>
        <tr>
          <td class="label">Durasi Sewa</td>
          <td class="colon">:</td>
          <td>${formData.eventDuration || "1"} hari</td>
        </tr>
        <tr>
          <td class="label">Deskripsi Acara</td>
          <td class="colon">:</td>
          <td>${formData.eventDescription || "[Deskripsi Acara]"}</td>
        </tr>
      </table>

      <p>
        Demikian surat permohonan ini kami sampaikan. Atas perhatian dan izin yang diberikan, kami ucapkan terima kasih.
      </p>

      <div class="signature">
        <p>Singaraja, ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
        <p>Hormat kami,</p>
        <br/><br/><br/>
        <p><strong>(${formData.fullName || "Nama Lengkap"})</strong></p>
      </div>
    </body>
    </html>
  `;

    const blob = new Blob(["\ufeff", wordHtmlContent], {
      type: "application/msword;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Surat_Permohonan_Sewa_Gedung.doc";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSubmitReservation = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.eventDate) {
      setErrorMsg("Silakan pilih tanggal pelaksanaan acara.");
      return;
    }

    setSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const payload = new FormData();

      // Sesuaikan field dengan ReservationController@store
      payload.append("building_id", building.id);
      payload.append("event_name", formData.eventName);
      payload.append("event_date", formData.eventDate);
      payload.append(
        "category",
        selectedRate?.category === "social" ? "social" : "commercial",
      );
      payload.append("start_time", formData.startTime);
      payload.append("end_time", formData.endTime);

      // Field tambahan jika backend sudah mendukung dokumen & deskripsi
      payload.append("duration_days", formData.eventDuration);
      payload.append("event_description", formData.eventDescription);
      payload.append("phone", formData.phone);
      payload.append("nik", formData.identityNumber);
      payload.append("address", formData.address);
      if (documentFile) {
        payload.append("document", documentFile);
      }

      const response = await fetch(`${apiConfig.baseURL}/reservations`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: payload,
      });

      const result = await handleResponse(response);

      if (!result.success) {
        throw new Error(result.message || "Gagal mengajukan reservasi");
      }

      // Arahkan ke halaman sukses dengan state detail reservasi
      navigate("/reservation-success", {
        replace: true,
        state: {
          buildingName: building.name,
          eventDate: `${formData.eventDate} (${formData.startTime} - ${formData.endTime} WITA)`,
          eventName: formData.eventName,
          totalPrice: result.data?.total_price || totalPrice,
        },
      });
    } catch (err) {
      console.error("Submit reservation error:", err);
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan reservasi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingBuilding) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#BF0603]"></div>
      </div>
    );
  }

  if (!building) {
    return (
      <div className="text-center py-20 text-gray-600">
        Data gedung tidak ditemukan.
      </div>
    );
  }

  const pricePerDay = parseFloat(selectedRate?.price || 0);
  const totalPrice = pricePerDay * (parseInt(formData.eventDuration, 10) || 1);

  return (
    <div className="bg-gray-50 min-h-screen py-12 text-[#001427]">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-[#001427] p-6 text-white">
            <h1 className="text-2xl font-bold">Form Pengajuan Reservasi</h1>
            <p className="text-[#F4D58D] text-sm mt-1">
              Gedung: {building.name} • {building.address}
            </p>
          </div>

          {errorMsg && (
            <div className="mx-6 mt-6 p-4 bg-[#BF0603]/10 border border-[#BF0603]/30 text-[#8D0801] rounded-xl text-sm font-medium">
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={handleSubmitReservation}
            className="p-6 md:p-8 space-y-8"
          >
            {/* Bagian 1: Data Pemohon */}
            <div>
              <h2 className="text-lg font-bold text-[#001427] border-b pb-2 mb-4">
                1. Informasi Pemohon
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Nomor Telepon / WA *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    NIK (KTP) *
                  </label>
                  <input
                    type="text"
                    name="identityNumber"
                    value={formData.identityNumber}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">
                    Alamat Lengkap *
                  </label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows="2"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Bagian 2: Jadwal & Detail Acara */}
            <div>
              <h2 className="text-lg font-bold text-[#001427] border-b pb-2 mb-4">
                2. Detail Acara & Jadwal Sewa
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">
                    Nama Acara *
                  </label>
                  <input
                    type="text"
                    name="eventName"
                    value={formData.eventName}
                    onChange={handleInputChange}
                    placeholder="Contoh: Kelulusan Siswa-Siswi SMA"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>

                {building.rates?.length > 0 && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1.5">
                      Kategori Tarif *
                    </label>
                    <select
                      value={selectedRate?.id || ""}
                      onChange={(e) => {
                        const found = building.rates.find(
                          (r) => String(r.id) === e.target.value,
                        );
                        if (found) setSelectedRate(found);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    >
                      {building.rates.map((rate) => (
                        <option key={rate.id} value={rate.id}>
                          {rate.category.toUpperCase()} -{" "}
                          {formatRupiah(rate.price)} ({rate.note || "Per hari"})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Tanggal Pelaksanaan *
                  </label>
                  <input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Durasi (Hari) *
                  </label>
                  <input
                    type="number"
                    name="eventDuration"
                    value={formData.eventDuration}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Jam Mulai *
                  </label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Jam Selesai *
                  </label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-1.5">
                    Deskripsi Acara *
                  </label>
                  <textarea
                    name="eventDescription"
                    value={formData.eventDescription}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Jelaskan secara singkat kegiatan yang akan dilaksanakan..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#001427]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Bagian 3: Dokumen Surat Permohonan */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#001427] border-b pb-2">
                3. Dokumen Persyaratan
              </h2>
              <div className="bg-[#F4D58D]/25 border border-[#F4D58D] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-[#001427] text-sm">
                    Template Surat Permohonan Sewa Gedung
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Unduh surat otomatis sesuai data di atas, tanda tangani,
                    lalu unggah kembali.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="bg-[#001427] hover:bg-[#001427]/90 text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition"
                >
                  Unduh Template Surat
                </button>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#001427] transition">
                <input
                  type="file"
                  id="documentUpload"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setDocumentFile(e.target.files[0])}
                />
                <label
                  htmlFor="documentUpload"
                  className="cursor-pointer block"
                >
                  <p className="text-sm font-medium text-[#001427]">
                    {documentFile
                      ? `File terpilih: ${documentFile.name}`
                      : "Klik untuk Upload Surat Permohonan & Scan KTP"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF, DOC, DOCX, atau Gambar (Maks 5MB)
                  </p>
                </label>
              </div>
            </div>

            {/* Ringkasan Biaya */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">
              <h3 className="font-bold text-[#001427] mb-3">Ringkasan Biaya</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Tarif ({selectedRate?.category || "Standar"})
                  </span>
                  <span className="font-medium">
                    {formatRupiah(pricePerDay)} / hari
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Durasi Sewa</span>
                  <span className="font-medium">
                    {formData.eventDuration} hari
                  </span>
                </div>
                <div className="border-t pt-2.5 mt-2.5 flex justify-between items-center">
                  <span className="font-bold text-[#001427]">
                    Estimasi Total Biaya
                  </span>
                  <span className="font-bold text-[#BF0603] text-xl">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-2.5 bg-[#BF0603] hover:bg-[#8D0801] text-white rounded-lg text-sm font-semibold transition disabled:opacity-50"
              >
                {submitting ? "Mengirim Pengajuan..." : "Ajukan Reservasi"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReservationPage;
