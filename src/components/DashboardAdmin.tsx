/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Award, FileSpreadsheet, LogIn, LogOut, Search, Filter, 
  CheckCircle2, Clock, AlertCircle, Eye, RefreshCw, X, ShieldAlert,
  ChevronRight, CheckCircle, HelpCircle, Edit3, MessageSquare, Download,
  Trash2, Settings
} from 'lucide-react';
import { Student } from '../types';
import { MAJORS } from '../data';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import * as XLSX from 'xlsx';

interface DashboardAdminProps {
  students: Student[];
  onUpdateStudentStatus: (id: string, status: Student['status'], notes: string) => void;
  onDeleteStudent: (id: string) => void;
}

export function DashboardAdmin({ students, onUpdateStudentStatus, onDeleteStudent }: DashboardAdminProps) {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // Persisted admin credentials state with custom fallbacks
  const [adminUsername, setAdminUsername] = useState<string>(() => {
    return localStorage.getItem('smkn5_admin_username') || 'admin';
  });
  const [adminPassword, setAdminPassword] = useState<string>(() => {
    return localStorage.getItem('smkn5_admin_password') || '123456';
  });

  // Settings State Managers
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [newAdminUsername, setNewAdminUsername] = useState<string>('');
  const [newAdminPassword, setNewAdminPassword] = useState<string>('');
  const [settingsSuccessMsg, setSettingsSuccessMsg] = useState<string>('');

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [majorFilter, setMajorFilter] = useState<string>('ALL');

  // Selected Student for Detail Modal
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [modifyingStatus, setModifyingStatus] = useState<Student['status']>('Pending');
  const [modifierNotes, setModifierNotes] = useState<string>('');

  // Student to confirm deletion
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  // Handle Simulated Admin Login with local custom credentials
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === adminUsername && password === adminPassword) {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Username atau Password Panitia/Admin salah. Silakan coba lagi.');
    }
  };

  // Open settings overlay with current credentials
  const handleOpenSettings = () => {
    setNewAdminUsername(adminUsername);
    setNewAdminPassword(adminPassword);
    setSettingsSuccessMsg('');
    setShowSettingsModal(true);
  };

  // Update credentials and persist inside localStorage
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminUsername.trim()) {
      alert('Username tidak boleh kosong!');
      return;
    }
    if (!newAdminPassword.trim()) {
      alert('Password tidak boleh kosong!');
      return;
    }
    setAdminUsername(newAdminUsername.trim());
    setAdminPassword(newAdminPassword.trim());
    localStorage.setItem('smkn5_admin_username', newAdminUsername.trim());
    localStorage.setItem('smkn5_admin_password', newAdminPassword.trim());
    setSettingsSuccessMsg('Kredensial administrator berhasil diperbarui!');
    
    // Auto-close modal after brief showing of success banner
    setTimeout(() => {
      setSettingsSuccessMsg('');
      setShowSettingsModal(false);
    }, 1500);
  };

  // Log Out Handler
  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername('');
    setPassword('');
  };

  // Filter students based on state
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch = 
        s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.nisn.includes(searchQuery) ||
        s.registrationNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.previousSchool.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchesMajor = majorFilter === 'ALL' || s.firstChoiceMajor === majorFilter;

      return matchesSearch && matchesStatus && matchesMajor;
    });
  }, [students, searchQuery, statusFilter, majorFilter]);

  // Analytical Counts
  const metrics = useMemo(() => {
    const total = students.length;
    const pending = students.filter(s => s.status === 'Pending').length;
    const verified = students.filter(s => s.status === 'Verified').length;
    const approved = students.filter(s => s.status === 'Approved').length;
    const rejected = students.filter(s => s.status === 'Rejected').length;

    return { total, pending, verified, approved, rejected };
  }, [students]);

  // Recharts Chart 1: Major Preferences Distribution
  const majorChartData = useMemo(() => {
    return MAJORS.map((m) => {
      const count = students.filter(s => s.firstChoiceMajor === m.name).length;
      return {
        name: m.code,
        fullName: m.name,
        Pendaftar: count
      };
    });
  }, [students]);

  // Recharts Chart 2: Status Breakdown Distribution
  const statusChartData = useMemo(() => {
    return [
      { name: 'Pending', value: metrics.pending, color: '#f59e0b' },
      { name: 'Verified', value: metrics.verified, color: '#0ea5e9' },
      { name: 'Approved', value: metrics.approved, color: '#10b981' },
      { name: 'Rejected', value: metrics.rejected, color: '#f43f5e' }
    ].filter(item => item.value > 0);
  }, [metrics]);

  // Open Edit Details Drawer
  const handleOpenDetails = (student: Student) => {
    setSelectedStudent(student);
    setModifyingStatus(student.status);
    setModifierNotes(student.notes || '');
  };

  // Save changes done inside modal
  const handleSaveChanges = () => {
    if (selectedStudent) {
      onUpdateStudentStatus(selectedStudent.id, modifyingStatus, modifierNotes);
      setSelectedStudent(null);
    }
  };

  // Excel Export Handler using direct xlsx package in Indonesian
  const handleExportToExcel = () => {
    try {
      // Structure headers clearly for administrative operations
      const rows = filteredStudents.map((s, index) => ({
        'No': index + 1,
        'No. Registrasi': s.registrationNo,
        'Nama Lengkap': s.fullName,
        'Jenis Kelamin': s.gender,
        'NISN': s.nisn,
        'NIK': s.nik,
        'Tempat Lahir': s.birthPlace,
        'Tanggal Lahir': s.birthDate,
        'Agama': s.religion,
        'No, HP Siswa': s.phone,
        'Email': s.email || '-',
        'Sekolah Asal': s.previousSchool,
        'Tahun Lulus': s.graduationYear,
        'Pilihan Jurusan 1': s.firstChoiceMajor,
        'Pilihan Jurusan 2': s.secondChoiceMajor,
        'Kecamatan': s.subdistrict,
        'Desa': s.village,
        'Alamat Lengkap': s.address,
        'Nama Ayah': s.fatherName || '-',
        'Nama Ibu': s.motherName || '-',
        'No, HP Orangtua': s.parentPhone,
        'Pekerjaan Orangtua': s.parentOccupation,
        'Tanggal Daftar': s.registrationDate,
        'Status Seleksi': s.status === 'Approved' ? 'Lulus / Approved' : s.status === 'Verified' ? 'Lolos Admin / Verified' : s.status === 'Rejected' ? 'Ditolak / Rejected' : 'Dalam Antrian / Pending',
        'Catatan Panitia': s.notes || '-'
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data PPDB SMKN5 Taliabu');

      // Set elegant layout column widths so excel fits perfectly
      const wscols = [
        { wch: 5 },   // No
        { wch: 18 },  // No. Registrasi
        { wch: 25 },  // Nama Lengkap
        { wch: 12 },  // Jenis Kelamin
        { wch: 12 },  // NISN
        { wch: 18 },  // NIK
        { wch: 15 },  // Tempat Lahir
        { wch: 12 },  // Tanggal Lahir
        { wch: 10 },  // Agama
        { wch: 14 },  // No. HP Siswa
        { wch: 22 },  // Email
        { wch: 25 },  // Sekolah Asal
        { wch: 11 },  // Tahun Lulus
        { wch: 28 },  // Pilihan Jurusan 1
        { wch: 28 },  // Pilihan Jurusan 2
        { wch: 20 },  // Kecamatan
        { wch: 18 },  // Desa
        { wch: 35 },  // Alamat Lengkap
        { wch: 20 },  // Ayah
        { wch: 20 },  // Ibu
        { wch: 14 },  // No HP Ortu
        { wch: 18 },  // Pekerjaan Ortu
        { wch: 14 },  // Tanggal Daftar
        { wch: 18 },  // Status Seleksi
        { wch: 35 }   // Catatan Panitia
      ];
      worksheet['!cols'] = wscols;

      // Final download
      const fileName = `PPDB_SMKN5_PULAU_TALIABU_${new Date().getFullYear()}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (err) {
      console.error('Export error: ', err);
    }
  };

  return (
    <div className="space-y-6">
      {!isLoggedIn ? (
        // Premium Login Form Screen
        <div className="max-w-md mx-auto my-12">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-slate-100 shadow-md p-8 space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-school-blue-50 text-school-blue-600 rounded-2xl mb-1">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display text-slate-800">Login Administrator PPDB</h2>
              <p className="text-slate-400 text-xs">Akses terbatas kepala sekolah & panitia pendaftaran SMKN 5 Pulau Taliabu.</p>
            </div>

            {loginError && (
              <div className="p-3.5 bg-rose-50 border border-rose-150 text-rose-700 rounded-xl text-xs flex gap-2">
                <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />
                <p className="leading-relaxed">{loginError}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-school-blue-500 text-slate-800"
                  placeholder="Masukkan username"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-school-blue-500 text-slate-800"
                  placeholder="Masukkan password"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-school-blue-600 hover:bg-school-blue-700 text-white font-bold font-display rounded-xl transition text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-95"
              >
                Atur Masuk <LogIn className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        </div>
      ) : (
        // Full Analytical Dashboard Panel
        <div className="space-y-8">
          {/* Header Dashboard Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs">
            <div className="space-y-1 text-left">
              <h2 className="text-2xl font-bold font-display text-slate-800 flex items-center gap-2">
                Dasbor Kontrol Administrasi PPDB <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-mono font-medium">Sesi Live</span>
              </h2>
              <p className="text-slate-400 text-xs">SMK Negeri 5 Pulau Taliabu • Tahun Ajaran 2026/2027</p>
            </div>
            
            <div className="flex items-center gap-3 self-start md:self-auto">
              <button
                onClick={handleOpenSettings}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5 animate-spin-slow" /> Pengaturan
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-rose-150 hover:bg-rose-50 text-rose-600 font-semibold rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                Log Out <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Core Analytics Numeric Row */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs text-left space-y-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold font-mono tracking-wider">Total Pendaftar</span>
              <p className="text-3xl font-extrabold font-display text-slate-800">{metrics.total}</p>
              <span className="text-[10px] text-slate-400 block">Siswa Terekam</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs text-left space-y-1 border-l-4 border-l-amber-500">
              <span className="text-slate-400 text-[10px] uppercase font-bold font-mono tracking-wider">Belum Diverifikasi</span>
              <p className="text-3xl font-extrabold font-display text-amber-600">{metrics.pending}</p>
              <span className="text-[10px] text-slate-400 block">Status: Pending</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs text-left space-y-1 border-l-4 border-l-sky-500">
              <span className="text-slate-400 text-[10px] uppercase font-bold font-mono tracking-wider">Lolos Admin</span>
              <p className="text-3xl font-extrabold font-display text-sky-600">{metrics.verified}</p>
              <span className="text-[10px] text-slate-400 block">Status: Verified</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs text-left space-y-1 border-l-4 border-l-emerald-500">
              <span className="text-slate-400 text-[10px] uppercase font-bold font-mono tracking-wider">Diterima (Lulus)</span>
              <p className="text-3xl font-extrabold font-display text-emerald-600">{metrics.approved}</p>
              <span className="text-[10px] text-slate-400 block">Status: Approved</span>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs text-left space-y-1 border-l-4 border-l-rose-500 col-span-2 lg:col-span-1">
              <span className="text-slate-400 text-[10px] uppercase font-bold font-mono tracking-wider">Ditolak / Batal</span>
              <p className="text-3xl font-extrabold font-display text-rose-600">{metrics.rejected}</p>
              <span className="text-[10px] text-slate-400 block">Status: Rejected</span>
            </div>
          </div>

          {/* Recharts Visual Charts Section Split */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chart 1: Bar Chart of Major Preferences (colspan 2) */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4 text-left">
              <h3 className="font-bold text-slate-800 font-display text-sm">Peminatan Kompetensi Pilihan Utama (Ke-1)</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={majorChartData}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} fontWeight={600} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} width={25} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#071f3f', color: '#fff', borderRadius: '12px', border: 'none', fontSize: '12px' }}
                      labelFormatter={(label) => {
                        const full = majorChartData.find(d => d.name === label)?.fullName;
                        return `${label} - ${full}`;
                      }}
                    />
                    <Bar dataKey="Pendaftar" fill="#0a4387" radius={[6, 6, 0, 0]} barSize={45} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Status Breakdown Pie */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4 text-left flex flex-col justify-between">
              <h3 className="font-bold text-slate-800 font-display text-sm">Komposisi Status Kelulusan</h3>
              <div className="h-48 w-full relative flex items-center justify-center">
                {statusChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-slate-400 text-xs">Belum ada data visual pendaftar.</div>
                )}
                <div className="absolute text-center">
                  <p className="text-2xl font-extrabold font-display text-slate-800">{metrics.total}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Berkas</p>
                </div>
              </div>

              {/* Status Legends */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending ({metrics.pending})
                </div>
                <div className="flex items-center gap-1.5 font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500" /> Verified ({metrics.verified})
                </div>
                <div className="flex items-center gap-1.5 font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Approved ({metrics.approved})
                </div>
                <div className="flex items-center gap-1.5 font-medium text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Rejected ({metrics.rejected})
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Applicant Database Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden text-left space-y-4 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-bold font-display text-lg text-slate-800">Bank Data Registrasi Calon Siswa</h3>
                <p className="text-slate-400 text-xs">Pencarian, filterisasi terpusat, dan rekapitulasi data pendaftar.</p>
              </div>

              {/* Action: Export to Excel */}
              <button
                onClick={handleExportToExcel}
                className="self-start lg:self-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold font-display rounded-xl text-xs transition cursor-pointer flex items-center gap-2 group shadow-xs shadow-emerald-500/10"
              >
                <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                Ekspor Ke Excel (.xlsx)
              </button>
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
              {/* Search input */}
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Nama, NISN, atau Sekolah Asal..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-school-blue-500 text-xs text-slate-700"
                />
              </div>

              {/* Major Filter */}
              <div>
                <select
                  value={majorFilter}
                  onChange={(e) => setMajorFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-school-blue-500 text-xs text-slate-700"
                >
                  <option value="ALL">Semua Jurusan Pilihan 1</option>
                  {MAJORS.map((m) => (
                    <option key={m.id} value={m.name}>{m.code}</option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-school-blue-500 text-xs text-slate-700"
                >
                  <option value="ALL">Semua Status Seleksi</option>
                  <option value="Pending">Pending (Dalam Antrian)</option>
                  <option value="Verified">Verified (Berkas Lengkap)</option>
                  <option value="Approved">Approved (Lulus Seleksi)</option>
                  <option value="Rejected">Rejected (Ditangguhkan)</option>
                </select>
              </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                    <th scope="col" className="px-4 py-3 text-center">No</th>
                    <th scope="col" className="px-4 py-3">Nama Lengkap & Registrasi</th>
                    <th scope="col" className="px-4 py-3">NISN</th>
                    <th scope="col" className="px-4 py-3">Pilihan Jurusan (1)</th>
                    <th scope="col" className="px-4 py-3">Asal Sekolah</th>
                    <th scope="col" className="px-4 py-3 text-center">Status</th>
                    <th scope="col" className="px-4 py-3 text-center">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((s, index) => (
                      <tr 
                        key={s.id} 
                        className="hover:bg-slate-50/70 transition-colors"
                      >
                        <td className="px-4 py-3 text-center text-slate-400 font-medium">
                          {index + 1}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-800">{s.fullName}</div>
                          <div className="font-mono text-[10px] text-school-blue-600">{s.registrationNo}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600 font-medium">
                          {s.nisn}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-700 block">
                            {s.firstChoiceMajor}
                          </span>
                          <span className="text-[10px] text-slate-400">Cadangan: {s.secondChoiceMajor}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-medium">
                          {s.previousSchool}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] inline-block ${
                            s.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-250'
                              : s.status === 'Verified'
                              ? 'bg-sky-50 text-sky-700 border border-sky-250'
                              : s.status === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 border border-rose-250'
                              : 'bg-amber-50 text-amber-700 border border-amber-250'
                          }`}>
                            {s.status === 'Approved' ? 'Approved' : s.status === 'Verified' ? 'Verified' : s.status === 'Rejected' ? 'Rejected' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleOpenDetails(s)}
                              className="p-1 px-2.5 bg-slate-100 hover:bg-school-blue-50 hover:text-school-blue-700 text-slate-600 font-bold rounded-lg transition cursor-pointer inline-flex items-center gap-1 text-[11px]"
                            >
                              <Eye className="w-3.5 h-3.5" /> Reviu
                            </button>
                            <button
                              onClick={() => setStudentToDelete(s)}
                              className="p-1 px-2.5 bg-rose-50 hover:bg-rose-100 hover:text-rose-700 text-rose-600 font-bold rounded-lg transition cursor-pointer inline-flex items-center gap-1 text-[11px]"
                              title="Hapus data registrasi"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-400 italic">
                        Belum ada data pendaftar yang cocok dengan filter pencarian Anda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DETAIL MODAL & REVIEW COMPONENT DRAWER */}
      <AnimatePresence>
        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-100"
            >
              {/* Modal Header */}
              <div className="bg-school-blue-900 text-white p-5 flex justify-between items-center border-b-4 border-school-gold-500">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-school-gold-200 tracking-wider">Lembar Reviu Berkas Registrasi</span>
                  <h3 className="text-xl font-bold font-display text-white">{selectedStudent.fullName}</h3>
                </div>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="p-1.5 hover:bg-white/10 rounded-lg text-white/80 hover:text-white transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Core Contents */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6 text-left flex-grow">
                {/* Visual Metadata grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Personal Student Info */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">Info Calon Siswa</h4>
                    <dl className="grid grid-cols-3 gap-y-1.5 text-xs">
                      <dt className="text-slate-500">NIK / NISN:</dt>
                      <dd className="col-span-2 font-mono font-bold text-slate-800">{selectedStudent.nik} / {selectedStudent.nisn}</dd>

                      <dt className="text-slate-500">Jenis Kelamin:</dt>
                      <dd className="col-span-2 font-semibold text-slate-800">{selectedStudent.gender}</dd>

                      <dt className="text-slate-500">TTL:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.birthPlace}, {selectedStudent.birthDate}</dd>

                      <dt className="text-slate-500">Agama:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.religion}</dd>

                      <dt className="text-slate-500">Ponsel / WA:</dt>
                      <dd className="col-span-2 font-bold text-school-blue-600">{selectedStudent.phone}</dd>

                      <dt className="text-slate-500">Email:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.email || '-'}</dd>
                    </dl>
                  </div>

                  {/* Address & Origin SMP */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">Kontak & Riwayat SLTP</h4>
                    <dl className="grid grid-cols-3 gap-y-1.5 text-xs">
                      <dt className="text-slate-500">Asal SMP/MTs:</dt>
                      <dd className="col-span-2 font-bold text-slate-850">{selectedStudent.previousSchool}</dd>

                      <dt className="text-slate-500">Tahun Lulus:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.graduationYear}</dd>

                      <dt className="text-slate-500">Kecamatan:</dt>
                      <dd className="col-span-2 text-slate-800 font-semibold">{selectedStudent.subdistrict}</dd>

                      <dt className="text-slate-500">Desa:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.village}</dd>

                      <dt className="text-slate-500">Alamat:</dt>
                      <dd className="col-span-2 text-slate-700 leading-relaxed">{selectedStudent.address}</dd>
                    </dl>
                  </div>
                </div>

                {/* Major Choices & Parents Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">Pilihan Program Keahlian</h4>
                    <dl className="grid grid-cols-3 gap-y-1.5 text-xs">
                      <dt className="text-slate-500">Pilihan Ke-1:</dt>
                      <dd className="col-span-2 font-extrabold text-school-blue-700">{selectedStudent.firstChoiceMajor}</dd>

                      <dt className="text-slate-500">Pilihan Ke-2:</dt>
                      <dd className="col-span-2 font-bold text-slate-750">{selectedStudent.secondChoiceMajor}</dd>
                    </dl>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-1.5">Informasi Orang Tua / Wali</h4>
                    <dl className="grid grid-cols-3 gap-y-1.5 text-xs">
                      <dt className="text-slate-500">Ayah / Ibu:</dt>
                      <dd className="col-span-2 font-semibold text-slate-800">
                        {selectedStudent.fatherName || '-'} / {selectedStudent.motherName || '-'}
                      </dd>

                      <dt className="text-slate-500">Hp Ortu:</dt>
                      <dd className="col-span-2 text-slate-800 font-bold">{selectedStudent.parentPhone}</dd>

                      <dt className="text-slate-500">Pekerjaan:</dt>
                      <dd className="col-span-2 text-slate-800">{selectedStudent.parentOccupation}</dd>
                    </dl>
                  </div>
                </div>

                <hr className="border-slate-100" />

                {/* Decisive Action Form: Change Status & Reviewer Note */}
                <div className="bg-slate-50/85 border border-slate-150 rounded-2xl p-5 space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5 font-display">
                    <Edit3 className="w-4 h-4 text-slate-600" /> Keputusan Status Kelayakan Seleksi
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    {[
                      { key: 'Pending', label: 'Pending', desc: 'Dalam antrian', color: 'border-amber-250 bg-amber-50 text-amber-700' },
                      { key: 'Verified', label: 'Verified', desc: 'Berkas Lengkap', color: 'border-sky-250 bg-sky-50 text-sky-700' },
                      { key: 'Approved', label: 'Approved', desc: 'Lulus Seleksi', color: 'border-emerald-250 bg-emerald-50 text-emerald-700' },
                      { key: 'Rejected', label: 'Rejected', desc: 'Ditangguhkan', color: 'border-rose-250 bg-rose-50 text-rose-700' },
                    ].map((st) => (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => setModifyingStatus(st.key as Student['status'])}
                        className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col justify-center items-center ${
                          modifyingStatus === st.key
                            ? `${st.color} ring-2 ring-school-blue-500/30 font-bold shadow-xs`
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs block">{st.label}</span>
                        <span className="text-[9px] block opacity-75">{st.desc}</span>
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-slate-400" /> Catatan Resmi Panitia / Detail Kurang Syarat
                    </label>
                    <textarea
                      value={modifierNotes}
                      onChange={(e) => setModifierNotes(e.target.value)}
                      rows={2}
                      placeholder="Contoh: Berkas asli lengkap, pasfoto 4x3 oke / Dokumen fotokopi akta belum terlampir harap lengkapi saat daftar ulang..."
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:border-school-blue-500 text-slate-700"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Controls */}
              <div className="bg-slate-50 border-t border-slate-100 p-4 px-6 flex justify-between items-center">
                <p className="text-[10px] text-slate-400 uppercase font-mono">ID: {selectedStudent.id}</p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-white font-semibold rounded-xl text-xs transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSaveChanges}
                    className="px-5 py-2 bg-school-blue-600 hover:bg-school-blue-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Custom Confirmation Dialog for Student Deletion (to bypass iframe window.confirm restriction) */}
        {studentToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-full max-w-md overflow-hidden flex flex-col shadow-2xl border border-slate-150 p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl flex-shrink-0 animate-pulse">
                  <Trash2 className="w-6 h-6 animate-bounce" />
                </div>
                <div className="space-y-1 text-left">
                  <h3 className="text-lg font-bold font-display text-slate-800">Hapus Data Registrasi</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Apakah Anda yakin ingin menghapus data registrasi pendaftaran calon siswa atas nama:
                  </p>
                  <p className="font-bold text-slate-800 text-sm py-1 border-b border-rose-100">
                    {studentToDelete.fullName}
                  </p>
                  <p className="text-[10px] text-slate-450 font-mono pt-1">
                    No. Registrasi: {studentToDelete.registrationNo}
                  </p>
                </div>
              </div>

              <div className="text-rose-600 text-[11px] bg-rose-50/50 p-2.5 rounded-xl border border-rose-100 flex gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                <p className="leading-normal">Tindakan ini tidak dapat dibatalkan. Seluruh data calon siswa tersebut akan terhapus secara permanen dari sistem.</p>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setStudentToDelete(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-xs transition cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    onDeleteStudent(studentToDelete.id);
                    setStudentToDelete(null);
                  }}
                  className="px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-sm active:scale-95"
                >
                  Ya, Hapus Data
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Custom Dialog for Credentials Editing to fulfill user request */}
        {showSettingsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden flex flex-col shadow-2xl border border-slate-150 p-6 space-y-4 text-left"
            >
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="p-2.5 bg-school-blue-50 text-school-blue-600 rounded-xl">
                  <Settings className="w-5 h-5 animate-spin-slow" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-display text-slate-800">Pengaturan Kredensial</h3>
                  <p className="text-slate-400 text-[10px]">Perbarui username & password administrator.</p>
                </div>
              </div>

              {settingsSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-150 text-emerald-800 rounded-xl text-xs flex gap-2 font-medium">
                  <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{settingsSuccessMsg}</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Username Baru</label>
                  <input
                    type="text"
                    required
                    value={newAdminUsername}
                    onChange={(e) => setNewAdminUsername(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-school-blue-500 text-slate-700"
                    placeholder="Masukkan username baru"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password Baru</label>
                  <input
                    type="text"
                    required
                    value={newAdminPassword}
                    onChange={(e) => setNewAdminPassword(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs outline-none focus:border-school-blue-500 text-slate-700"
                    placeholder="Masukkan password baru"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSettingsModal(false)}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold rounded-xl text-xs transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-school-blue-600 hover:bg-school-blue-700 text-white font-bold rounded-xl text-xs transition cursor-pointer shadow-xs active:scale-95"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
