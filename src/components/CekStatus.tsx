/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Search, Calendar, Award, FileText, CheckCircle2, Clock, AlertCircle, RefreshCw, ClipboardCheck, ArrowRight, Download, Eye, X, Printer } from 'lucide-react';
import { Student } from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface CekStatusProps {
  students: Student[];
}

export function CekStatus({ students }: CekStatusProps) {
  const [searchKey, setSearchKey] = useState('');
  const [foundStudent, setFoundStudent] = useState<Student | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = searchKey.trim().toLowerCase();
    
    if (!cleanKey) return;

    const matched = students.find(
      (s) =>
        s.nisn === cleanKey ||
        s.registrationNo.toLowerCase() === cleanKey ||
        s.fullName.toLowerCase().includes(cleanKey)
    );

    setFoundStudent(matched || null);
    setHasSearched(true);
  };

  const getStatusConfig = (status: Student['status']) => {
    switch (status) {
      case 'Approved':
        return {
          title: 'DITERIMA (LULUS SELEKSI)',
          bgColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          badgeColor: 'bg-emerald-500 text-white',
          desc: 'Selamat! Anda dinyatakan LULUS seleksi penerimaan murid baru SMK Negeri 5 Pulau Taliabu. Silakan unduh bukti kelulusan Anda dan datangi sekolah untuk proses daftar ulang final.',
          icon: CheckCircle2,
          stepIndex: 3
        };
      case 'Verified':
        return {
          title: 'BERKAS DIVERIFIKASI (LOLOS ADMINISTRASI)',
          bgColor: 'bg-sky-50 text-sky-800 border-sky-200',
          badgeColor: 'bg-sky-500 text-white',
          desc: 'Berkas administrasi pendaftaran Anda sudah diverifikasi oleh Panitia dan dinyatakan LENGKAP & VALID. Pendaftaran Anda kini berada di tahap rapat pleno untuk penempatan kuota jurusan.',
          icon: ClipboardCheck,
          stepIndex: 2
        };
      case 'Rejected':
        return {
          title: 'DITOLAK / DITANGGUHKAN',
          bgColor: 'bg-rose-50 text-rose-800 border-rose-200',
          badgeColor: 'bg-rose-500 text-white',
          desc: 'Maaf, berkas pendaftaran Anda ditangguhkan/ditolak setelah divalidasi oleh panitia penerimaan. Periksa bagian catatan panitia di bawah untuk perbaikan atau hubungi Pusat PPDB SMKN 5.',
          icon: AlertCircle,
          stepIndex: 0
        };
      case 'Pending':
      default:
        return {
          title: 'DALAM ANTRIAN REVIU',
          bgColor: 'bg-amber-50 text-amber-800 border-amber-200',
          badgeColor: 'bg-amber-500 text-white',
          desc: 'Formulir pendaftaran Anda telah terekam secara sistematis. Berkas/data Anda saat ini sedang mengantri untuk diverifikasi keabsahan dokumen akademiknya oleh panitia penilai.',
          icon: Clock,
          stepIndex: 1
        };
    }
  };

  const handleDownloadPDF = async () => {
    if (!foundStudent) return;
    setIsDownloading(true);

    const disabledSheets: CSSStyleSheet[] = [];

    try {
      const element = document.getElementById('bukti-ppdb-pdf-template');
      if (!element) {
        throw new Error('Template tidak ditemukan');
      }

      // Temporarily disable stylesheets that might contain unsupported Tailwind v4 oklch colors
      // to prevent html2canvas parsing errors.
      const stylesheets = Array.from(document.styleSheets);
      for (const sheet of stylesheets) {
        try {
          if (!sheet.disabled) {
            sheet.disabled = true;
            disabledSheets.push(sheet);
          }
        } catch (e) {
          try {
            sheet.disabled = true;
            disabledSheets.push(sheet);
          } catch (err) {}
        }
      }

      // Generate canvas
      const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true,
        logging: true,
        backgroundColor: '#ffffff',
        windowWidth: 794,
        width: 794,
        height: element.offsetHeight || 1050
      });

      // Restore stylesheets immediately after canvas generation
      for (const sheet of disabledSheets) {
        try {
          sheet.disabled = false;
        } catch (err) {}
      }
      disabledSheets.length = 0;

      const imgData = canvas.toDataURL('image/png');

      // Create PDF
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const margin = 12; // 12mm margins
      const contentWidth = pdfWidth - (margin * 2);
      const ratio = canvas.width / canvas.height;
      const contentHeight = contentWidth / ratio;

      pdf.addImage(imgData, 'PNG', margin, margin, contentWidth, contentHeight);
      pdf.save(`Bukti_PPDB_${foundStudent.fullName.trim().replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      // Ensure stylesheets are restored on error
      for (const sheet of disabledSheets) {
        try {
          sheet.disabled = false;
        } catch (err) {}
      }
      // Fallback
      handlePrint();
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    if (!foundStudent) return;

    // Create a hidden iframe
    const printIframe = document.createElement('iframe');
    printIframe.id = 'ppdb-print-iframe';
    printIframe.style.position = 'fixed';
    printIframe.style.width = '0';
    printIframe.style.height = '0';
    printIframe.style.border = 'none';
    printIframe.style.opacity = '0';
    document.body.appendChild(printIframe);

    const doc = printIframe.contentWindow?.document || printIframe.contentDocument;
    if (!doc) return;

    const htmlContent = `
      <html>
        <head>
          <title>Bukti PPDB - ${foundStudent.fullName}</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              margin: 40px;
              color: #333;
              line-height: 1.5;
            }
            .header {
              text-align: center;
              border-bottom: 3px double #000;
              padding-bottom: 12px;
              margin-bottom: 25px;
            }
            .header h2 {
              margin: 0;
              font-size: 14px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .header h1 {
              margin: 4px 0;
              font-size: 18px;
              font-weight: 800;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .header p {
              margin: 0;
              font-size: 10px;
              color: #444;
            }
            .title {
              text-align: center;
              font-size: 14px;
              font-weight: bold;
              text-transform: uppercase;
              margin: 20px 0;
              letter-spacing: 1px;
            }
            .status-container {
              text-align: center;
              margin: 20px 0;
            }
            .status-badge {
              display: inline-block;
              border: 2px solid #047857;
              background-color: #ecfdf5;
              color: #047857;
              font-weight: bold;
              font-size: 13px;
              padding: 6px 20px;
              border-radius: 4px;
              text-transform: uppercase;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin: 25px 0;
            }
            table td {
              padding: 8px 4px;
              font-size: 12px;
              vertical-align: top;
            }
            table td.label {
              width: 30%;
              font-weight: 600;
              color: #444;
            }
            table td.colon {
              width: 3%;
            }
            table td.value {
              font-weight: bold;
              border-bottom: 1px dashed #ddd;
              color: #111;
            }
            .instructions {
              border: 1px solid #ccc;
              padding: 15px;
              border-radius: 4px;
              background: #fafafa;
              margin-top: 30px;
            }
            .instructions h3 {
              margin-top: 0;
              font-size: 11px;
              text-transform: uppercase;
              font-weight: bold;
              color: #111;
            }
            .instructions ol {
              margin: 0;
              padding-left: 18px;
              font-size: 11px;
            }
            .instructions li {
              margin-bottom: 6px;
              color: #333;
            }
            .footer-layout {
              margin-top: 50px;
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
            }
            .qr-placeholder {
              width: 180px;
              border: 1px solid #ccc;
              padding: 8px;
              display: flex;
              gap: 10px;
              align-items: center;
              font-size: 9px;
              background: #fafafa;
              border-radius: 4px;
            }
            .barcode-box {
              width: 50px;
              height: 50px;
              border: 2px solid #333;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 10px;
              flex-shrink: 0;
            }
            .signature-box {
              text-align: center;
              font-size: 12px;
              width: 220px;
            }
            .signature-box .date {
              margin-bottom: 65px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>PEMERINTAH PROVINSI MALUKU UTARA</h2>
            <h2>DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
            <h1>SMK NEGERI 5 PULAU TALIABU</h1>
            <p>Alamat: Jalan Kali Ndufang, Desa Wolio, Kecamatan Tabona, Kab. Pulau Taliabu, Maluku Utara</p>
            <p>Email: info@smkn5pulautaliabu.sch.id | Hubungi / Whatsapp: 081244321155</p>
          </div>

          <div class="title">BUKTI KELULUSAN SELEKSI PPDB ONLINE<br>TAHUN PELAJARAN 2026/2027</div>

          <p style="font-size: 12px;">Selamat! Calon peserta didik baru berikut ini dinyatakan telah memenuhi syarat akademis dan administrasi serta dinyatakan lulus seleksi akhir pada program keahlian di bawah ini:</p>

          <div class="status-container">
            <div class="status-badge">DITERIMA (LULUS SELEKSI)</div>
          </div>

          <table>
            <tr>
              <td class="label">No. Registrasi</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.registrationNo}</td>
            </tr>
            <tr>
              <td class="label">Nama Calon Siswa</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.fullName}</td>
            </tr>
            <tr>
              <td class="label">NISN / NIK</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.nisn} / ${foundStudent.nik}</td>
            </tr>
            <tr>
              <td class="label">Asal Sekolah</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.previousSchool}</td>
            </tr>
            <tr>
              <td class="label">Program Keahlian Diterima</td>
              <td class="colon">:</td>
              <td class="value" style="color: #0a4f9f; font-size: 13px;">${foundStudent.firstChoiceMajor}</td>
            </tr>
            <tr>
              <td class="label">Program Keahlian Cadangan</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.secondChoiceMajor}</td>
            </tr>
            <tr>
              <td class="label">Desa / Kecamatan</td>
              <td class="colon">:</td>
              <td class="value">${foundStudent.village} / ${foundStudent.subdistrict}</td>
            </tr>
            <tr>
              <td class="label">Tanggal Cetak Bukti</td>
              <td class="colon">:</td>
              <td class="value">${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
            </tr>
          </table>

          <div class="instructions">
            <h3>PERSYARATAN & PROSES DAFTAR ULANG:</h3>
            <ol>
              <li>Cetak/print bukti kelulusan seleksi PPDB online ini.</li>
              <li>Lampirkan fotokopi dan berkas asli <strong>Ijazah Terakhir / Surat Keterangan Lulus (SKL)</strong>.</li>
              <li>Sediakan fotokopi <strong>Kartu Keluarga (KK)</strong> dan <strong>Akta Kelahiran</strong>.</li>
              <li>Serahkan seluruh dokumen di atas secara fisik ke Sekretariat Panitia PPDB di Kampus SMK Negeri 5 Pulau Taliabu paling lambat sebelum awal tahun ajaran baru dimulai.</li>
            </ol>
          </div>

          <div class="footer-layout">
            <div class="qr-placeholder">
              <div class="barcode-box">SMKN 5</div>
              <div>
                <span style="font-weight: bold; display: block; margin-bottom: 2px;">DIVERIFIKASI SISTEM</span>
                REG: ${foundStudent.registrationNo}
              </div>
            </div>

            <div class="signature-box">
              <div class="date">Taliabu, ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              <div style="font-weight: bold; text-decoration: underline;">Panitia PPDB SMKN 5</div>
              <div style="font-size: 10px; color: #666; margin-top: 4px;">NIP. 19850612 201103 1 004</div>
            </div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 300);
            }
          </script>
        </body>
      </html>
    `;

    doc.open();
    doc.write(htmlContent);
    doc.close();

    // Remove the iframe after 10 seconds
    setTimeout(() => {
      const el = document.getElementById('ppdb-print-iframe');
      if (el) el.remove();
    }, 10000);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Search Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold font-display text-slate-800">Cek Status PPDB Online</h1>
        <p className="text-slate-500 text-sm">
          Masukkan NISN (10 Digit) atau Nomor Pendaftaran untuk memantau status kelulusan Anda.
        </p>
      </div>

      {/* Input Search */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-sm">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-grow">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={searchKey}
              onChange={(e) => setSearchKey(e.target.value)}
              placeholder="Contoh: 1002938475 atau SMKN5T/2026/001"
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-school-blue-500 transition text-slate-800 text-sm font-sans"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-school-blue-600 hover:bg-school-blue-700 font-bold font-display text-white rounded-xl transition cursor-pointer flex items-center justify-center gap-2 text-sm shadow-xs active:scale-95 flex-shrink-0"
          >
            Cari Data <RefreshCw className="w-4 h-4 ml-1" />
          </button>
        </form>
      </div>

      {/* Search Results */}
      {hasSearched && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          {foundStudent ? (
            <div className="space-y-6">
              {/* Card Main Info */}
              <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                <div className="bg-school-blue-900 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between text-white gap-3 border-b-4 border-school-gold-500">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold text-school-gold-500/90 tracking-widest block font-mono">
                      Calon Anggota Belajar SMKN 5
                    </span>
                    <h2 className="text-xl font-bold font-display tracking-tight text-white">{foundStudent.fullName}</h2>
                  </div>
                  <div className="bg-white/15 px-3 py-1.5 rounded-lg border border-white/10 text-right">
                    <span className="block text-[9px] uppercase text-slate-300 font-mono">ID Registrasi</span>
                    <strong className="font-mono text-xs text-school-gold-500">{foundStudent.registrationNo}</strong>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-6">
                  {/* Status Box */}
                  {(() => {
                    const cfg = getStatusConfig(foundStudent.status);
                    const StatusIcon = cfg.icon;
                    return (
                      <div className={`p-5 rounded-2xl border-2 flex flex-col md:flex-row gap-4 items-start ${cfg.bgColor}`}>
                        <div className={`p-3 rounded-xl flex-shrink-0 ${cfg.badgeColor} mt-0.5`}>
                          <StatusIcon className="w-6 h-6" />
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-extrabold tracking-wide font-display text-base uppercase">
                            Status: {cfg.title}
                          </h4>
                          <p className="text-xs md:text-sm leading-relaxed opacity-95">{cfg.desc}</p>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Flow Steps for Student Profile */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold font-display text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <FileText className="w-4 h-4 text-school-blue-500" /> Detail Pendaftaran
                      </h4>
                      <dl className="grid grid-cols-3 gap-y-2 text-xs text-slate-600">
                        <dt className="col-span-1 font-medium">Asal Sekolah:</dt>
                        <dd className="col-span-2 font-semibold text-slate-800">{foundStudent.previousSchool}</dd>

                        <dt className="col-span-1 font-medium">No. NISN / NIK:</dt>
                        <dd className="col-span-2 font-semibold text-slate-800 font-mono">
                          {foundStudent.nisn} / {foundStudent.nik}
                        </dd>

                        <dt className="col-span-1 font-medium">Pilihan 1 (Utama):</dt>
                        <dd className="col-span-2 font-bold text-school-blue-700">{foundStudent.firstChoiceMajor}</dd>

                        <dt className="col-span-1 font-medium">Pilihan 2 (Cadangan):</dt>
                        <dd className="col-span-2 font-medium text-slate-800">{foundStudent.secondChoiceMajor}</dd>

                        <dt className="col-span-1 font-medium">Alamat:</dt>
                        <dd className="col-span-2 text-slate-700">
                          {foundStudent.address}, Desa {foundStudent.village}, Kec. {foundStudent.subdistrict}
                        </dd>
                      </dl>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-sm font-bold font-display text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
                        <Calendar className="w-4 h-4 text-school-blue-500" /> Kelengkapan Berkas
                      </h4>
                      <ul className="space-y-2 text-xs">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-slate-700">Scan Ijazah / SKL Asli</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-slate-700">Pernyataan Orang Tua/Wali</span>
                        </li>
                        <li className="flex items-center gap-2">
                          {foundStudent.status === 'Approved' || foundStudent.status === 'Verified' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          ) : (
                            <Clock className="w-4 h-4 text-amber-500" />
                          )}
                          <span className="text-slate-700">Verifikasi Dokumen Kependudukan (KK & Akta)</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Catatan Panitia */}
                  {foundStudent.notes && (
                    <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-1.5 mt-4">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-mono">
                        Catatan Panitia Reviewer
                      </span>
                      <p className="text-xs text-slate-700 italic font-sans leading-relaxed">
                        "{foundStudent.notes}"
                      </p>
                    </div>
                  )}
                  
                  {foundStudent.status === 'Approved' && (
                    <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100 flex flex-col lg:flex-row justify-between items-center gap-4 mt-6">
                      <div className="text-left space-y-1">
                        <span className="text-xs text-emerald-700 font-bold block">Pemberitahuan Kelulusan</span>
                        <p className="text-[11px] text-slate-600 font-medium">Buka pratinjau dokumen resmi atau unduh langsung dalam format PDF untuk dibawa saat daftar ulang offline.</p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto shrink-0 justify-end">
                        <button
                          onClick={() => setIsPreviewOpen(true)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-4 h-4" />
                          Lihat Bukti PPDB (PDF)
                        </button>
                        <button
                          onClick={handleDownloadPDF}
                          disabled={isDownloading}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          {isDownloading ? 'Mengunduh...' : 'Unduh Bukti PPDB (PDF)'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Not Found Banner
            <div className="bg-white rounded-2xl border border-slate-150 p-10 text-center space-y-4">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-rose-50 text-rose-500 rounded-full">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold font-display text-slate-800">Calon Siswa Tidak Ditemukan</h3>
                <p className="text-slate-500 text-xs max-w-sm mx-auto">
                  Silakan periksa kembali kecocokan NISN (10 digit) atau nomor pendaftaran Anda. Jika Anda baru mendaftar, tunggulah beberapa menit untuk sinkronisasi pangkalan data utama.
                </p>
              </div>
              <div>
                <button
                  onClick={() => setSearchKey('')}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Ulangi Pencarian
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {foundStudent && (
        <div style={{ position: 'fixed', top: '0', left: '0', width: '794px', zIndex: -9999, opacity: 0.01, pointerEvents: 'none', overflow: 'hidden' }}>
          <div
            id="bukti-ppdb-pdf-template"
            style={{
              width: '794px',
              boxSizing: 'border-box',
              backgroundColor: '#ffffff',
              padding: '48px',
              color: '#1e293b',
              fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
              lineHeight: '1.6',
            }}
          >
            {/* Header */}
            <div style={{ textAlign: 'center', borderBottom: '3px double #0f172a', paddingBottom: '16px', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>PEMERINTAH PROVINSI MALUKU UTARA</h2>
              <h2 style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
              <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '4px', marginBottom: '4px' }}>SMK NEGERI 5 PULAU TALIABU</h1>
              <p style={{ fontSize: '10px', color: '#475569', marginTop: '4px', marginBottom: '0px' }}>Alamat: Jalan Kali Ndufang, Desa Wolio, Kecamatan Tabona, Kab. Pulau Taliabu, Maluku Utara</p>
              <p style={{ fontSize: '10px', color: '#64748b', margin: '0px' }}>Email: info@smkn5pulautaliabu.sch.id | Hubungi / Whatsapp: 081244321155</p>
            </div>

            <div style={{ textAlign: 'center', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '24px', marginBottom: '16px', letterSpacing: '0.1em', lineHeight: '1.4', color: '#0f172a' }}>
              BUKTI KELULUSAN SELEKSI PPDB ONLINE<br />TAHUN PELAJARAN 2026/2027
            </div>

            <p style={{ fontSize: '12px', color: '#334155', lineHeight: '1.5', marginBottom: '16px', textAlign: 'center', paddingLeft: '16px', paddingRight: '16px', margin: '0 0 16px 0' }}>
              Selamat! Calon peserta didik baru berikut ini dinyatakan telah memenuhi syarat akademis dan administrasi serta dinyatakan lulus seleksi akhir pada program keahlian di bawah ini:
            </p>

            <div style={{ textAlign: 'center', marginTop: '24px', marginBottom: '24px' }}>
              <span style={{ display: 'inline-block', border: '2px solid #047857', backgroundColor: '#ecfdf5', color: '#065f46', fontWeight: 'bold', fontSize: '13px', padding: '10px 24px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                DITERIMA (LULUS SELEKSI)
              </span>
            </div>

            <div style={{ marginTop: '24px', marginBottom: '24px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', color: '#1e293b', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>No. Registrasi</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.registrationNo}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Nama Calon Siswa</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.fullName}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>NISN / NIK</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.nisn} / {foundStudent.nik}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Asal Sekolah</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.previousSchool}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Program Keahlian Diterima</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '13px', fontWeight: '800', color: '#4338ca', textAlign: 'left' }}>{foundStudent.firstChoiceMajor}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Program Keahlian Cadangan</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.secondChoiceMajor}</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Desa / Kecamatan</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.village} / {foundStudent.subdistrict}</td>
                  </tr>
                  <tr style={{ backgroundColor: '#f8fafc' }}>
                    <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Tanggal Cetak Bukti</td>
                    <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                    <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>
                      {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Persyaratan */}
            <div style={{ border: '1px solid #cbd5e1', padding: '20px', borderRadius: '8px', backgroundColor: '#f8fafc', marginTop: '24px', marginBottom: '24px' }}>
              <h3 style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#0f172a', marginTop: '0', marginBottom: '10px' }}>
                PERSYARATAN & PROSES DAFTAR ULANG:
              </h3>
              <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', fontSize: '11px', color: '#334155', margin: '0' }}>
                <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Membawa print out asli <strong>Surat Bukti Kelulusan PPDB Online</strong> ini.</li>
                <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Melampirkan fotokopi dan berkas asli <strong>Ijazah Terakhir / Surat Keterangan Lulus (SKL)</strong> dari sekolah asal.</li>
                <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Menyediakan fotokopi <strong>Kartu Keluarga (KK)</strong> dan <strong>Akta Kelahiran</strong>.</li>
                <li style={{ marginBottom: '0px', lineHeight: '1.5' }}>Serahkan seluruh berkas di atas secara fisik dalam map ke Sekretariat Panitia PPDB di Kampus SMK Negeri 5 Pulau Taliabu sebelum jatuh tempo awal tahun ajaran baru.</li>
              </ol>
            </div>

            {/* Footer Layout */}
            <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: '16px' }}>
              <div style={{ border: '1px solid #cbd5e1', padding: '12px', display: 'flex', gap: '12px', alignItems: 'center', borderRadius: '8px', backgroundColor: '#f8fafc', width: '208px' }}>
                <div style={{ width: '48px', height: '48px', border: '2px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '11px', backgroundColor: '#ffffff', color: '#0f172a', flexShrink: 0 }}>
                  SMKN 5
                </div>
                <div style={{ fontSize: '9px', lineHeight: '1.3' }}>
                  <span style={{ fontWeight: '800', display: 'block', color: '#0f172a', marginBottom: '2px' }}>DIVERIFIKASI SISTEM</span>
                  REG: {foundStudent.registrationNo}
                </div>
              </div>

              <div style={{ textAlign: 'right', width: '256px', paddingRight: '16px' }}>
                <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500', marginBottom: '4px' }}>
                  Taliabu, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
                <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500', marginBottom: '48px' }}>
                  Kepala Sekolah,
                </div>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', textDecoration: 'underline' }}>
                  Latiri, S.Pd
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                  NIP. 19850612 201103 1 004
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Preview PDF */}
      {isPreviewOpen && foundStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-slate-100 rounded-2xl shadow-2xl max-w-4xl w-full flex flex-col h-[90vh] overflow-hidden border border-slate-200"
          >
            {/* Modal Header */}
            <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">Pratinjau Dokumen Bukti PPDB</h3>
                  <p className="text-[11px] text-slate-500">Format dokumen resmi hasil seleksi tahun pelajaran 2026/2027</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadPDF}
                  disabled={isDownloading}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isDownloading ? 'Mengunduh...' : 'Unduh PDF'}
                </button>
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak
                </button>
                <button
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body - Scrollable A4 Document Container */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 flex justify-center bg-slate-300/40">
              {/* Document Wrapper mimicking standard A4 paper size visually */}
              <div 
                className="bg-white p-8 md:p-12 shadow-md w-full max-w-[794px] border border-slate-300/60 text-slate-800 text-left font-sans flex flex-col justify-between"
                style={{ minHeight: '1050px', backgroundColor: '#ffffff' }}
              >
                <div>
                  {/* Header */}
                  <div style={{ textAlign: 'center', borderBottom: '3px double #0f172a', paddingBottom: '16px', marginBottom: '24px' }}>
                    <h2 style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>PEMERINTAH PROVINSI MALUKU UTARA</h2>
                    <h2 style={{ fontSize: '13px', fontWeight: 'bold', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', margin: '0 0 4px 0' }}>DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
                    <h1 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '4px', marginBottom: '4px' }}>SMK NEGERI 5 PULAU TALIABU</h1>
                    <p style={{ fontSize: '10px', color: '#475569', marginTop: '4px', marginBottom: '0px' }}>Alamat: Jalan Kali Ndufang, Desa Wolio, Kecamatan Tabona, Kab. Pulau Taliabu, Maluku Utara</p>
                    <p style={{ fontSize: '10px', color: '#64748b', margin: '0px' }}>Email: info@smkn5pulautaliabu.sch.id | Hubungi / Whatsapp: 081244321155</p>
                  </div>

                  <div style={{ textAlign: 'center', fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', marginTop: '24px', marginBottom: '16px', letterSpacing: '0.1em', lineHeight: '1.4', color: '#0f172a' }}>
                    BUKTI KELULUSAN SELEKSI PPDB ONLINE<br />TAHUN PELAJARAN 2026/2027
                  </div>

                  <p style={{ fontSize: '12px', color: '#334155', lineHeight: '1.5', marginBottom: '16px', textAlign: 'center', paddingLeft: '16px', paddingRight: '16px', margin: '0 0 16px 0' }}>
                    Selamat! Calon peserta didik baru berikut ini dinyatakan telah memenuhi syarat akademis dan administrasi serta dinyatakan lulus seleksi akhir pada program keahlian di bawah ini:
                  </p>

                  <div style={{ textAlign: 'center', marginTop: '24px', marginBottom: '24px' }}>
                    <span style={{ display: 'inline-block', border: '2px solid #047857', backgroundColor: '#ecfdf5', color: '#065f46', fontWeight: 'bold', fontSize: '13px', padding: '10px 24px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      DITERIMA (LULUS SELEKSI)
                    </span>
                  </div>

                  <div style={{ marginTop: '24px', marginBottom: '24px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                    <table style={{ width: '100%', color: '#1e293b', borderCollapse: 'collapse' }}>
                      <tbody>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>No. Registrasi</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.registrationNo}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Nama Calon Siswa</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.fullName}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>NISN / NIK</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.nisn} / {foundStudent.nik}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Asal Sekolah</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.previousSchool}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Program Keahlian Diterima</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '13px', fontWeight: '800', color: '#4338ca', textAlign: 'left' }}>{foundStudent.firstChoiceMajor}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#f8fafc' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Program Keahlian Cadangan</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.secondChoiceMajor}</td>
                        </tr>
                        <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Desa / Kecamatan</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>{foundStudent.village} / {foundStudent.subdistrict}</td>
                        </tr>
                        <tr style={{ backgroundColor: '#f8fafc' }}>
                          <td style={{ width: '33.333%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: '600', color: '#475569', textAlign: 'left' }}>Tanggal Cetak Bukti</td>
                          <td style={{ width: '3%', paddingTop: '12px', paddingBottom: '12px', paddingLeft: '4px', paddingRight: '4px', fontSize: '12px', color: '#94a3b8', textAlign: 'center' }}>:</td>
                          <td style={{ paddingTop: '12px', paddingBottom: '12px', paddingLeft: '16px', paddingRight: '16px', fontSize: '12px', fontWeight: 'bold', color: '#0f172a', textAlign: 'left' }}>
                            {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Persyaratan */}
                  <div style={{ border: '1px solid #cbd5e1', padding: '20px', borderRadius: '8px', backgroundColor: '#f8fafc', marginTop: '24px', marginBottom: '24px' }}>
                    <h3 style={{ fontSize: '12px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#0f172a', marginTop: '0', marginBottom: '10px' }}>
                      PERSYARATAN & PROSES DAFTAR ULANG:
                    </h3>
                    <ol style={{ listStyleType: 'decimal', paddingLeft: '20px', fontSize: '11px', color: '#334155', margin: '0' }}>
                      <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Membawa print out asli <strong>Surat Bukti Kelulusan PPDB Online</strong> ini.</li>
                      <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Melampirkan fotokopi dan berkas asli <strong>Ijazah Terakhir / Surat Keterangan Lulus (SKL)</strong> dari sekolah asal.</li>
                      <li style={{ marginBottom: '6px', lineHeight: '1.5' }}>Menyediakan fotokopi <strong>Kartu Keluarga (KK)</strong> dan <strong>Akta Kelahiran</strong>.</li>
                      <li style={{ marginBottom: '0px', lineHeight: '1.5' }}>Serahkan seluruh berkas di atas secara fisik dalam map ke Sekretariat Panitia PPDB di Kampus SMK Negeri 5 Pulau Taliabu sebelum jatuh tempo awal tahun ajaran baru.</li>
                    </ol>
                  </div>
                </div>

                {/* Footer Layout */}
                <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: '16px', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ border: '1px solid #cbd5e1', padding: '12px', display: 'flex', gap: '12px', alignItems: 'center', borderRadius: '8px', backgroundColor: '#f8fafc', width: '208px' }}>
                    <div style={{ width: '48px', height: '48px', border: '2px solid #1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '11px', backgroundColor: '#ffffff', color: '#0f172a', flexShrink: 0 }}>
                      SMKN 5
                    </div>
                    <div style={{ fontSize: '9px', lineHeight: '1.3' }}>
                      <span style={{ fontWeight: '800', display: 'block', color: '#0f172a', marginBottom: '2px' }}>DIVERIFIKASI SISTEM</span>
                      REG: {foundStudent.registrationNo}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right', width: '256px', paddingRight: '16px' }}>
                    <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500', marginBottom: '4px' }}>
                      Taliabu, {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <div style={{ fontSize: '12px', color: '#334155', fontWeight: '500', marginBottom: '48px' }}>
                      Kepala Sekolah,
                    </div>
                    <div style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', textDecoration: 'underline' }}>
                      Latiri, S.Pd
                    </div>
                    <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                      NIP. 19850612 201103 1 004
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-2 shrink-0">
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Tutup Sesi Pratinjau
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
