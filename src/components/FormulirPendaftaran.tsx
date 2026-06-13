/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, MapPin, Award, ShieldCheck, ArrowRight, ArrowLeft, Send, CheckCircle2, Bookmark } from 'lucide-react';
import { Student } from '../types';
import { MAJORS, TALIABU_SUBDISTRICTS } from '../data';

interface FormulirPendaftaranProps {
  onAddStudent: (newStudent: Omit<Student, 'id' | 'registrationNo' | 'registrationDate' | 'status'>) => Student;
  onNavigate: (view: 'beranda' | 'daftar' | 'status' | 'admin') => void;
}

export function FormulirPendaftaran({ onAddStudent, onNavigate }: FormulirPendaftaranProps) {
  const [step, setStep] = useState<number>(1);
  const [submittedStudent, setSubmittedStudent] = useState<Student | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    nisn: '',
    nik: '',
    fullName: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    birthPlace: '',
    birthDate: '',
    religion: 'Islam',
    phone: '',
    email: '',
    address: '',
    village: '',
    subdistrict: TALIABU_SUBDISTRICTS[0],
    previousSchool: '',
    graduationYear: '2026',
    firstChoiceMajor: MAJORS[0]?.name || '',
    secondChoiceMajor: MAJORS[1]?.name || '',
    fatherName: '',
    motherName: '',
    parentPhone: '',
    parentOccupation: 'Petani'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
    // Clear validation error when editing
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateStep = (currentStep: number) => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.fullName.trim()) newErrors.fullName = 'Nama lengkap wajib diisi.';
      if (!formData.nisn || formData.nisn.length !== 10 || isNaN(Number(formData.nisn))) {
        newErrors.nisn = 'NISN harus berisi 10 digit angka valid.';
      }
      if (!formData.nik || formData.nik.length !== 16 || isNaN(Number(formData.nik))) {
        newErrors.nik = 'NIK harus berisi 16 digit angka valid.';
      }
      if (!formData.birthPlace.trim()) newErrors.birthPlace = 'Tempat lahir wajib diisi.';
      if (!formData.birthDate) newErrors.birthDate = 'Tanggal lahir wajib diisi.';
      if (!formData.phone || formData.phone.length < 10) newErrors.phone = 'Nomor ponsel tidak valid.';
    }

    if (currentStep === 2) {
      if (!formData.address.trim()) newErrors.address = 'Alamat lengkap tempat tinggal wajib diisi.';
      if (!formData.village.trim()) newErrors.village = 'Desa/Kelurahan wajib diisi.';
      if (!formData.previousSchool.trim()) newErrors.previousSchool = 'Nama sekolah asal (SMP/MTs) wajib diisi.';
    }

    if (currentStep === 3) {
      if (formData.firstChoiceMajor === formData.secondChoiceMajor) {
        newErrors.secondChoiceMajor = 'Pilihan ke-1 dan ke-2 tidak boleh sama.';
      }
      if (!formData.fatherName.trim() && !formData.motherName.trim()) {
        newErrors.fatherName = 'Nama ayah atau nama ibu setidaknya salah satu harus diisi.';
      }
      if (!formData.parentPhone || formData.parentPhone.length < 10) {
        newErrors.parentPhone = 'Nomor HP orang tua/wali wajib diisi secara valid.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((p) => p + 1);
    }
  };

  const handleBack = () => {
    setStep((p) => Math.max(1, p - 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateStep(3)) {
      try {
        const student = onAddStudent(formData);
        setSubmittedStudent(student);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const religiousList = ['Islam', 'Kristen Protestan', 'Katolik', 'Hindu', 'Budha', 'Konghucu'];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Set Header */}
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold font-display text-slate-800">Formulir Pendaftaran Siswa</h1>
        <p className="text-slate-500 text-sm">Penerimaan Peserta Didik Baru (PPDB) SMK Negeri 5 Pulau Taliabu</p>
      </div>

      {!submittedStudent ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Step Progress Indicators */}
          <div className="flex bg-slate-50/70 border-b border-slate-100 p-4">
            {[
              { num: 1, name: 'Identitas Diri', icon: User },
              { num: 2, name: 'Asal & Alamat', icon: MapPin },
              { num: 3, name: 'Pilihan Jurusan', icon: Award }
            ].map((s) => (
              <div
                key={s.num}
                className={`flex-1 flex items-center justify-center gap-2 py-2 border-b-2 text-xs md:text-sm font-medium transition-colors ${
                  step === s.num
                    ? 'border-school-blue-600 text-school-blue-600 font-bold'
                    : step > s.num
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-slate-400'
                }`}
              >
                <s.icon className={`w-4 h-4 ${step >= s.num ? 'text-school-blue-500' : 'text-slate-400'}`} />
                <span className="hidden md:inline">{s.name}</span>
                <span className="md:hidden">Langkah {s.num}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            {/* STEP 1: Biodata Siswa */}
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
                  <User className="w-5 h-5 text-school-blue-500" /> Informasi Pribadi Calon Siswa
                </h3>
                <p className="text-slate-400 text-xs mt-1">Harap isi sesuai dengan akta kelahiran dan kartu keluarga asli Anda.</p>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Lengkap</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    placeholder="Contoh: Fatmawati Ode"
                  />
                  {errors.fullName && <p className="text-red-500 text-[11px] font-medium">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">NISN (Nomor Induk Siswa Nasional)</label>
                    <input
                      type="text"
                      name="nisn"
                      maxLength={10}
                      value={formData.nisn}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm font-mono"
                      placeholder="10 Digit NISN"
                    />
                    {errors.nisn && <p className="text-red-500 text-[11px] font-medium">{errors.nisn}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">NIK (Sesuai Kartu Keluarga)</label>
                    <input
                      type="text"
                      name="nik"
                      maxLength={16}
                      value={formData.nik}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm font-mono"
                      placeholder="16 Digit NIK"
                    />
                    {errors.nik && <p className="text-red-500 text-[11px] font-medium">{errors.nik}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Jenis Kelamin</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Agama</label>
                    <select
                      name="religion"
                      value={formData.religion}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      {religiousList.map((rel) => (
                        <option key={rel} value={rel}>{rel}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">No. HP / WA Aktif</label>
                    <input
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Contoh: 0812XXXXXXXX"
                    />
                    {errors.phone && <p className="text-red-500 text-[11px] font-medium">{errors.phone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Tempat Lahir</label>
                    <input
                      type="text"
                      name="birthPlace"
                      value={formData.birthPlace}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Contoh: Bobong"
                    />
                    {errors.birthPlace && <p className="text-red-500 text-[11px] font-medium">{errors.birthPlace}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Tanggal Lahir</label>
                    <input
                      type="date"
                      name="birthDate"
                      value={formData.birthDate}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    />
                    {errors.birthDate && <p className="text-red-500 text-[11px] font-medium">{errors.birthDate}</p>}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Email Siswa (Opsional)</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    placeholder="Contoh: m.siswa@belajar.id"
                  />
                </div>
              </motion.div>
            )}

            {/* STEP 2: Alamat & Sekolah Asal */}
            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-school-blue-505" /> Alamat Domisili & Riwayat Sekolah
                </h3>
                <p className="text-slate-400 text-xs mt-1">Isi data domisili saat ini beserta dengan asal sekolah tingkat menengah pertama Anda.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Kecamatan (Di Pulau Taliabu)</label>
                    <select
                      name="subdistrict"
                      value={formData.subdistrict}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      {TALIABU_SUBDISTRICTS.map((sub) => (
                        <option key={sub} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Desa / Kelurahan</label>
                    <input
                      type="text"
                      name="village"
                      value={formData.village}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Contoh: Desa Wayo / Desa Bobong"
                    />
                    {errors.village && <p className="text-red-500 text-[11px] font-medium">{errors.village}</p>}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Alamat Lengkap (Dusun / Jalan / RT / RW)</label>
                  <textarea
                    name="address"
                    rows={2}
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    placeholder="Contoh: Dusun IV, Samping Lapangan Pancasila RT 01/RW 02"
                  />
                  {errors.address && <p className="text-red-500 text-[11px] font-medium">{errors.address}</p>}
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-3 space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Sekolah Asal SLTP/MTs</label>
                    <input
                      type="text"
                      name="previousSchool"
                      value={formData.previousSchool}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Contoh: SMP Negeri 1 Taliabu Barat"
                    />
                    {errors.previousSchool && <p className="text-red-500 text-[11px] font-medium">{errors.previousSchool}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Tahun Lulus</label>
                    <select
                      name="graduationYear"
                      value={formData.graduationYear}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      <option value="2026">2026</option>
                      <option value="2025">2025</option>
                      <option value="2024">2024</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Pilihan Jurusan & Orang Tua */}
            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
                  <Award className="w-5 h-5 text-school-blue-500" /> Pilihan Program Studi & Data Keluarga
                </h3>
                <p className="text-slate-400 text-xs mt-1">Tentukan prioritas program keahlian Anda dan isi nomor koordinasi orang tua.</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Pilihan Jurusan Utama (Ke-1)</label>
                    <select
                      name="firstChoiceMajor"
                      value={formData.firstChoiceMajor}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      {MAJORS.map((m) => (
                        <option key={m.id} value={m.name}>{m.name} ({m.code})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Pilihan Jurusan Alternatif (Ke-2)</label>
                    <select
                      name="secondChoiceMajor"
                      value={formData.secondChoiceMajor}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      {MAJORS.map((m) => (
                        <option key={m.id} value={m.name}>{m.name} ({m.code})</option>
                      ))}
                    </select>
                    {errors.secondChoiceMajor && <p className="text-red-500 text-[11px] font-medium">{errors.secondChoiceMajor}</p>}
                  </div>
                </div>

                <hr className="border-slate-100" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Ayah Kandung</label>
                    <input
                      type="text"
                      name="fatherName"
                      value={formData.fatherName}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Nama ayah kandung"
                    />
                    {errors.fatherName && <p className="text-red-500 text-[11px] font-medium">{errors.fatherName}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Nama Ibu Kandung</label>
                    <input
                      type="text"
                      name="motherName"
                      value={formData.motherName}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="Nama ibu kandung"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">No. HP Orang Tua / Wali</label>
                    <input
                      type="text"
                      name="parentPhone"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                      placeholder="No HP aktif orang tua"
                    />
                    {errors.parentPhone && <p className="text-red-500 text-[11px] font-medium">{errors.parentPhone}</p>}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Pekerjaan Utama Orang Tua</label>
                    <select
                      name="parentOccupation"
                      value={formData.parentOccupation}
                      onChange={handleChange}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-school-blue-500 bg-slate-50/50 text-sm text-slate-800"
                    >
                      <option value="Petani">Petani</option>
                      <option value="Nelayan">Nelayan</option>
                      <option value="PNS / ASN">PNS / ASN</option>
                      <option value="TNI / POLRI">TNI / POLRI</option>
                      <option value="Karyawan Swasta">Karyawan Swasta</option>
                      <option value="Pedagang / Wiraswasta">Pedagang / Wiraswasta</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>
                </div>
                
                <div className="p-4 bg-school-blue-50 rounded-xl flex gap-3 text-xs text-school-blue-700 leading-relaxed mt-2 border border-school-blue-100">
                  <ShieldCheck className="w-5 h-5 text-school-blue-500 flex-shrink-0" />
                  <p>
                    Saya menyetujui seluruh aturan PPDB SMKN 5 Pulau Taliabu dan menyatakan bahwa berkas administrasi beserta data yang diisikan benar, jujur, serta sah demi hukum.
                  </p>
                </div>
              </motion.div>
            )}

            {/* Button Controls */}
            <div className="flex justify-between items-center pt-4 border-t border-slate-100">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-5 py-2.5 border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 rounded-xl transition cursor-pointer flex items-center gap-1.5 text-sm"
                >
                  <ArrowLeft className="w-4 h-4" /> Kembali
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-2.5 bg-school-blue-600 hover:bg-school-blue-700 text-white font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 text-sm font-display shadow-xs"
                >
                  Lanjut <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-8 py-3 bg-school-gold-500 hover:bg-school-gold-600 active:scale-95 text-slate-950 font-extrabold rounded-xl transition cursor-pointer flex items-center gap-2 text-sm font-display shadow-md animate-pulse"
                >
                  <Send className="w-4 h-4" /> Kirim Pendaftaran
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        // Successfully Submitted Screen
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border-t-8 border-t-emerald-500 border border-slate-100 p-8 shadow-md space-y-6 text-center"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full mb-2">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold font-display text-slate-800">Pendaftaran Berhasil Terkirim!</h2>
            <p className="text-slate-500 text-sm max-w-lg mx-auto">
              Terima kasih, data calon siswa atas nama <strong className="text-slate-800">{submittedStudent.fullName}</strong> telah berhasil didaftarkan di pangkalan data sekolah kami.
            </p>
          </div>

          {/* Registration Summary Card */}
          <div className="bg-slate-50 rounded-xl p-6 max-w-md mx-auto border border-slate-100 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200/60 pb-3">
              <span className="text-xs uppercase text-slate-400 font-bold tracking-wider">No. Pendaftaran</span>
              <span className="font-mono text-school-blue-600 font-bold bg-school-blue-50 px-2.5 py-1 rounded text-sm">
                {submittedStudent.registrationNo}
              </span>
            </div>

            <div className="space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>NISN:</span>
                <span className="font-semibold text-slate-800 font-mono">{submittedStudent.nisn}</span>
              </div>
              <div className="flex justify-between">
                <span>Sekolah Asal:</span>
                <span className="font-semibold text-slate-800">{submittedStudent.previousSchool}</span>
              </div>
              <div className="flex justify-between">
                <span>Pilihan Utama (Ke-1):</span>
                <span className="font-semibold text-school-teal-600">{submittedStudent.firstChoiceMajor}</span>
              </div>
              <div className="flex justify-between">
                <span>Pilihan Alternatif (Ke-2):</span>
                <span className="font-semibold text-slate-700">{submittedStudent.secondChoiceMajor}</span>
              </div>
              <div className="flex justify-between">
                <span>Status Berkas:</span>
                <span className="px-2 py-0.5 rounded text-xs bg-amber-50 text-amber-700 font-semibold border border-amber-200">
                  {submittedStudent.status}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-150 inline-block text-left max-w-md">
            <strong className="text-slate-800 block mb-1">💡 Langkah Selanjutnya:</strong>
            <ul className="list-disc pl-4 space-y-1.5 font-sans leading-relaxed">
              <li>Catat atau Screenshoot halaman ini terutama <strong className="text-school-blue-600">Nomor Pendaftaran</strong>.</li>
              <li>Gunakan nomor pendaftaran di atas pada menu <strong className="text-slate-700">Cek Status Pendaftaran</strong> untuk melihat verifikasi panitia.</li>
              <li>Siapkan dokumen kelengkapan fisik asli dan fotokopi untuk diserahkan saat pengumuman verifikasi dokumen.</li>
            </ul>
          </div>

          <div className="flex gap-4 justify-center pt-2">
            <button
              onClick={() => onNavigate('status')}
              className="px-6 py-2.5 bg-school-blue-600 hover:bg-school-blue-700 text-white font-bold rounded-xl text-sm transition cursor-pointer"
            >
              Cek Status Sekarang
            </button>
            <button
              onClick={() => onNavigate('beranda')}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-sm transition cursor-pointer"
            >
              Kembali ke Beranda
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
