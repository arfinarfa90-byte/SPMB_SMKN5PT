/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, MapPin, Users, Calendar, ArrowRight, CheckCircle, Award, Compass, ShieldCheck } from 'lucide-react';
import { Major } from '../types';
import { MAJORS } from '../data';

interface BerandaProps {
  onNavigate: (view: 'beranda' | 'daftar' | 'status' | 'admin') => void;
  totalPendaftar: number;
}

export function Beranda({ onNavigate, totalPendaftar }: BerandaProps) {
  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-school-blue-900 via-school-blue-800 to-school-teal-600 rounded-3xl text-white py-20 px-8 md:px-12 shadow-xl border-b-4 border-school-gold-500">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-school-gold-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-school-gold-500/20 text-school-gold-200 border border-school-gold-500/30 text-sm font-medium tracking-wide font-display"
          >
            <Award className="w-4 h-4" /> PPDB Online Tahun Ajaran 2026/2027
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight text-white font-display"
          >
            Siapkan Rekayasa Masa Depanmu di <span className="text-school-gold-500">SMK Negeri 5 Pulau Taliabu</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-slate-200 max-w-2xl mx-auto leading-relaxed"
          >
            Pusat pendidikan vokasi unggulan di Kepulauan Taliabu, Maluku Utara. Mencetak lulusan yang religius, kompeten, inovatif, dan siap kerja secara global.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4"
          >
            <button
              onClick={() => onNavigate('daftar')}
              className="w-full sm:w-auto px-8 py-4 bg-school-gold-500 hover:bg-school-gold-600 active:scale-95 text-slate-950 font-bold font-display rounded-xl shadow-lg transition duration-200 flex items-center justify-center gap-2 group cursor-pointer"
            >
              Daftar Sekarang
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('status')}
              className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 active:scale-95 text-white border border-white/20 font-medium font-display rounded-xl transition duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              Cek Status Pendaftaran
            </button>
          </motion.div>
        </div>

        {/* Stats Strip */}
        <div className="mt-16 pt-10 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-5xl mx-auto text-center">
          <div className="space-y-1">
            <p className="text-3xl font-extrabold text-school-gold-500 font-display">{totalPendaftar + 142}</p>
            <p className="text-slate-300 text-xs tracking-wider uppercase">Pendaftar Aktif</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold text-[#38bdf8] font-display">{MAJORS.length}</p>
            <p className="text-slate-300 text-xs tracking-wider uppercase">Program Keahlian</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl font-extrabold text-emerald-400 font-display">
              {MAJORS.reduce((sum, m) => sum + m.quota, 0)}
            </p>
            <p className="text-slate-300 text-xs tracking-wider uppercase">Kuota Kursi</p>
          </div>
          <div className="space-y-1 flex flex-col items-center justify-center">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold justify-center font-display text-lg">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Terakreditasi
            </div>
            <p className="text-slate-300 text-xs tracking-wider uppercase pt-1">Resmi Kemendikbud</p>
          </div>
        </div>
      </section>

      {/* Sambutan Kepala Sekolah */}
      <section className="bg-white rounded-2xl p-8 md:p-12 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center max-w-5xl mx-auto">
        <div className="w-32 h-32 md:w-44 md:h-44 rounded-2xl bg-gradient-to-br from-school-blue-500 to-school-teal-500 flex-shrink-0 flex items-center justify-center text-white font-bold text-4xl shadow-md border-b-4 border-school-gold-500 font-display">
          SMKN 5
        </div>
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-block px-3 py-1 bg-school-blue-50 text-school-blue-700 font-bold rounded-lg text-xs tracking-wider uppercase">
            Kata Sambutan
          </div>
          <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-800">Sambutan Kepala Sekolah</h2>
          <p className="text-slate-600 italic leading-relaxed">
            "Selamat Datang calon siswa/siswi baru SMK Negeri 5 Pulau Taliabu. Melalui platform digital PPDB ini, kami menghadirkan transparansi, aksesibilitas, dan kenyamanan bagi seluruh elemen masyarakat di wilayah kepulauan Maluku Utara untuk mendaftarkan putra-putri terbaik bangsa. Pendidikan kejuruan adalah gerbang praktis meraih karier mandiri dan profesional. Mari bergabung bersama jajaran alumni hebat kami."
          </p>
          <div>
            <p className="font-bold font-display text-slate-800">Latiri, S.Pd</p>
            <p className="text-slate-400 text-sm">Kepala Sekolah SMKN 5 Pulau Taliabu</p>
          </div>
        </div>
      </section>

      {/* Majors / Program Keahlian */}
      <section className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-display text-slate-800">Program Keahlian Terakreditasi</h2>
          <p className="text-slate-500 max-w-xl mx-auto">Pilih kompetensi keahlian yang sesuai dengan minat dan bakatmu untuk meraih kesuksesan kompetitif abad ini.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {MAJORS.map((m) => (
            <div key={m.id} className="bg-white hover:shadow-md transition-shadow duration-300 rounded-2xl border border-slate-100 overflow-hidden group flex flex-col">
              <div className="p-6 space-y-4 flex-grow">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-school-blue-50 text-school-blue-600 font-extrabold rounded-lg font-mono text-sm">
                    {m.code}
                  </span>
                  <span className="text-slate-400 text-xs">
                    Kuota: <strong>{m.quota} Siswa</strong>
                  </span>
                </div>
                <h3 className="text-xl font-bold font-display text-slate-800 group-hover:text-school-blue-500 transition-colors">
                  {m.name}
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  {m.description}
                </p>
              </div>
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Sertifikasi Kompetensi
                </span>
                <span className="text-school-blue-600 font-semibold group-hover:underline cursor-pointer flex items-center gap-1" onClick={() => onNavigate('daftar')}>
                  Daftar <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alur PPDB & Syarat */}
      <div className="grid lg:grid-cols-5 gap-8 max-w-5xl mx-auto">
        {/* Syarat Pendaftaran */}
        <div className="lg:col-span-2 bg-gradient-to-b from-slate-900 to-school-blue-900 text-white rounded-2xl p-6 shadow-sm space-y-6">
          <h3 className="text-xl font-bold font-display flex items-center gap-2 text-school-gold-500 border-b border-white/10 pb-3">
            <BookOpen className="w-5 h-5" /> Persyaratan Berkas
          </h3>
          <p className="text-slate-300 text-xs">Calon siswa harap mempersiapkan berkas softcopy (atau fotokopi saat verifikasi offline):</p>
          
          <ul className="space-y-4">
            <li className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-school-gold-500/20 text-school-gold-500 flex items-center justify-center font-bold text-xs">1</span>
              <div>
                <strong className="block text-white font-medium">Ijazah SMP/MTs (atau SKL)</strong>
                <span className="text-slate-400 text-xs">Asli untuk pencocokan & scan photocopy 1 lembar berkas.</span>
              </div>
            </li>
            <li className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-school-gold-500/20 text-school-gold-500 flex items-center justify-center font-bold text-xs">2</span>
              <div>
                <strong className="block text-white font-medium">Kartu Keluarga & Akta Lahir</strong>
                <span className="text-slate-400 text-xs">Bagi verifikasi keabsahan umur dan kependudukan.</span>
              </div>
            </li>
            <li className="flex gap-3 text-sm">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-school-gold-500/20 text-school-gold-500 flex items-center justify-center font-bold text-xs">3</span>
              <div>
                <strong className="block text-white font-medium">Pas Foto Terbaru 3x4</strong>
                <span className="text-slate-400 text-xs">Berwarna ukuran 3x4 (2 lembar berlatar biru/merah).</span>
              </div>
            </li>
          </ul>
        </div>

        {/* Alur Pendaftaran */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-6">
          <h3 className="text-xl font-bold font-display text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-school-blue-500" /> Alur Pendaftaran Digital
          </h3>
          <div className="relative border-l-2 border-slate-100 ml-4 pl-6 space-y-6">
            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-school-blue-600 ring-4 ring-white" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">1. Registrasi Akun & Pengisian Data</h4>
                <p className="text-slate-500 text-xs">Isi lengkap biodata, SMP asal, alamat, pilihan kompetensi keahlian dan info orang tua pada tombol pendaftaran.</p>
              </div>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-[#38bdf8] ring-4 ring-white" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">2. Cetak Dokumen & Verifikasi Sekolah</h4>
                <p className="text-slate-500 text-xs">Panitia akan memotong dan melakukan cross-check data NISN/NIK secara berkala di portal Admin SMK Negeri 5.</p>
              </div>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-school-gold-500 ring-4 ring-white" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">3. Pemantauan Status Seleksi</h4>
                <p className="text-slate-500 text-xs">Lihat pengumuman kelulusan administratif Anda kapan saja secara realtime menggunakan fitur 'Cek Status Pendaftaran'.</p>
              </div>
            </div>
            
            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex items-center justify-center w-4.5 h-4.5 rounded-full bg-emerald-500 ring-4 ring-white" />
              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 text-sm">4. Daftar Ulang Offline</h4>
                <p className="text-slate-500 text-xs">Calon siswa yang berstatus lulus (Approved) datang ke sekolah menyetor berkas fisik pendaftaran untuk penandatanganan SK.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Narahubung & Footer */}
      <section className="bg-slate-100 rounded-2xl p-8 max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex gap-4 items-start">
          <div className="p-3 bg-school-blue-50 text-school-blue-600 rounded-xl">
            <MapPin className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 font-display">Lokasi Sekolah</h4>
            <p className="text-slate-500 text-sm">Jalan Kali Ndufang, Desa Wolio, Kecamatan Tabona, Pulau Taliabu, Maluku Utara</p>
            <p className="text-xs text-slate-400">Kode Pos 97794</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="bg-white px-5 py-3 rounded-xl shadow-xs border border-slate-200">
            <span className="block text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Sekretariat PPDB</span>
            <span className="font-bold text-slate-800 text-sm">+62 821-1234-5678</span>
          </div>
          <div className="bg-white px-5 py-3 rounded-xl shadow-xs border border-slate-200">
            <span className="block text-[10px] uppercase text-slate-400 font-semibold tracking-wider">Jam Layanan</span>
            <span className="font-bold text-slate-800 text-sm">Senin - Sabtu (08.00 - 14.00 WIT)</span>
          </div>
        </div>
      </section>
    </div>
  );
}
