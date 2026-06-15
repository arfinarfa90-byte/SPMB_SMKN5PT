/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  MapPin, 
  ListCollapse, 
  Menu, 
  X, 
  Calendar, 
  Users, 
  ClipboardList 
} from 'lucide-react';
import { Student } from './types';
import { INITIAL_STUDENTS } from './data';
import { Beranda } from './components/Beranda';
import { FormulirPendaftaran } from './components/FormulirPendaftaran';
import { CekStatus } from './components/CekStatus';
import { DashboardAdmin } from './components/DashboardAdmin';

// Import Firebase dependencies
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export default function App() {
  const [activeView, setActiveView] = useState<'beranda' | 'daftar' | 'status' | 'admin'>('beranda');
  const [students, setStudents] = useState<Student[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initialize students state from Firebase Firestore (real-time synchronization)
  useEffect(() => {
    const studentsCollection = collection(db, 'students');
    const unsubscribe = onSnapshot(studentsCollection, (snapshot) => {
      if (snapshot.empty) {
        // Seed database atomically if empty so there is mock data to start with on build
        const batch = writeBatch(db);
        INITIAL_STUDENTS.forEach((student) => {
          const docRef = doc(db, 'students', student.id);
          batch.set(docRef, student);
        });
        batch.commit().catch((err) => {
          console.error("Failed to seed initial students to Firestore", err);
        });
      } else {
        const loadedStudents: Student[] = [];
        snapshot.forEach((doc) => {
          loadedStudents.push(doc.data() as Student);
        });
        // Keep sorted by registrationNo ascending
        loadedStudents.sort((a, b) => a.registrationNo.localeCompare(b.registrationNo));
        setStudents(loadedStudents);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'students');
    });

    return () => unsubscribe();
  }, []);

  // Add new student registrant
  const handleAddNewStudent = (
    newStudentData: Omit<Student, 'id' | 'registrationNo' | 'registrationDate' | 'status'>
  ): Student => {
    const currentYear = new Date().getFullYear();
    const nextNum = students.length + 1;
    const paddedNum = String(nextNum).padStart(3, '0');
    const regNo = `SMKN5T/${currentYear}/${paddedNum}`;
    const newStudentId = `std-${Math.random().toString(36).substring(2, 9)}`;

    const newStudentRecord: Student = {
      ...newStudentData,
      id: newStudentId,
      registrationNo: regNo,
      registrationDate: new Date().toISOString().substring(0, 10),
      status: 'Pending',
      notes: 'Berkas berhasil dikirim secara online. Menanti verifikasi awal.'
    };

    // Synchronously update local state for absolute responsive instant UI feed
    setStudents(prev => [...prev, newStudentRecord].sort((a, b) => a.registrationNo.localeCompare(b.registrationNo)));

    // Asynchronously write to central Firestore collection so any user/admin can see it
    setDoc(doc(db, 'students', newStudentId), newStudentRecord).catch((error) => {
      handleFirestoreError(error, OperationType.WRITE, `students/${newStudentId}`);
    });

    return newStudentRecord;
  };

  // Update applicant review status & comments from Admin Panel
  const handleUpdateStudentStatus = (id: string, status: Student['status'], notes: string) => {
    const studentRef = doc(db, 'students', id);
    const updateData = {
      status,
      notes: notes.trim() || ''
    };

    // Optimistically update local state
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status, notes: updateData.notes } : s));

    // Update in Firestore
    updateDoc(studentRef, updateData).catch((error) => {
      handleFirestoreError(error, OperationType.UPDATE, `students/${id}`);
    });
  };

  // Delete student registration
  const handleDeleteStudent = (id: string) => {
    const studentRef = doc(db, 'students', id);

    // Optimistically remove from local state
    setStudents(prev => prev.filter(s => s.id !== id));

    // Delete in Firestore
    deleteDoc(studentRef).catch((error) => {
      handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
    });
  };

  const handleNavigate = (view: typeof activeView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    // Scroll to top of preview viewport
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Institution Logo Branding */}
          <div 
            onClick={() => handleNavigate('beranda')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="p-2.5 bg-gradient-to-br from-school-blue-900 to-school-blue-700 text-school-gold-500 rounded-xl shadow-md border-b-2 border-school-gold-500 transition-transform group-hover:scale-105 duration-200">
              <GraduationCap className="w-6 h-6 text-school-gold-500" />
            </div>
            <div className="text-left">
              <h1 className="text-base sm:text-lg font-black tracking-tight text-school-blue-900 font-display uppercase leading-tight">
                SMK Negeri 5 <span className="text-school-gold-600 block sm:inline text-xs sm:text-base font-extrabold">Pulau Taliabu</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">Portal PPDB Online Resmi</p>
            </div>
          </div>

          {/* Desktop Navigation Menus */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { key: 'beranda', label: 'Beranda' },
              { key: 'daftar', label: 'Formulir Daftar' },
              { key: 'status', label: 'Cek Kelulusan' },
              { key: 'admin', label: 'Dahboard Admin' }
            ].map((menu) => (
              <button
                key={menu.key}
                onClick={() => handleNavigate(menu.key as typeof activeView)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold font-display cursor-pointer transition duration-150 ${
                  activeView === menu.key
                    ? 'bg-school-blue-900 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                {menu.label}
              </button>
            ))}
          </nav>

          {/* Hamburger Mobile Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-800 rounded-xl transition cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Dropdown Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden border-t border-slate-100 bg-white shadow-inner overflow-hidden text-left"
            >
              <div className="px-4 py-3 space-y-2">
                {[
                  { key: 'beranda', label: 'Beranda Berita' },
                  { key: 'daftar', label: 'Pengisian Formulir Baru' },
                  { key: 'status', label: 'Pantau Status Kelulusan' },
                  { key: 'admin', label: 'Dasbor Admin Panel' }
                ].map((menu) => (
                  <button
                    key={menu.key}
                    onClick={() => handleNavigate(menu.key as typeof activeView)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold font-display cursor-pointer transition ${
                      activeView === menu.key
                        ? 'bg-school-blue-900 text-white'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {menu.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main View Render Engine */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            {activeView === 'beranda' && (
              <Beranda 
                onNavigate={handleNavigate} 
                totalPendaftar={students.length} 
              />
            )}
            {activeView === 'daftar' && (
              <FormulirPendaftaran 
                onAddStudent={handleAddNewStudent} 
                onNavigate={handleNavigate} 
              />
            )}
            {activeView === 'status' && (
              <CekStatus 
                students={students} 
              />
            )}
            {activeView === 'admin' && (
              <DashboardAdmin 
                students={students} 
                onUpdateStudentStatus={handleUpdateStudentStatus} 
                onDeleteStudent={handleDeleteStudent}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Custom Clean School Footer */}
      <footer className="bg-school-blue-900 text-white border-t-4 border-school-gold-500 py-12 px-4 text-left">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Identity Info block */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/10 rounded-lg">
                <GraduationCap className="w-5 h-5 text-school-gold-500" />
              </div>
              <h4 className="font-extrabold font-display uppercase tracking-tight text-white">SMKN 5 Pulau Taliabu</h4>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Mendidih insan berbudaya kemitraan industri nasional, membina keterampilan vokasional kelautan, teknologi, pertanian, dan ekonomi secara global terintegrasi religi.
            </p>
          </div>

          {/* Quick links block */}
          <div className="space-y-3">
            <h5 className="font-bold font-display text-sm text-school-gold-500 border-b border-white/10 pb-2">Navigasi Pendaftaran</h5>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <button onClick={() => handleNavigate('beranda')} className="hover:text-school-gold-500 cursor-pointer">
                  Halaman Utama
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('daftar')} className="hover:text-school-gold-500 cursor-pointer">
                  Mendaftar Sebagai Siswa
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('status')} className="hover:text-school-gold-500 cursor-pointer">
                  Cek Status Administratif
                </button>
              </li>
              <li>
                <button onClick={() => handleNavigate('admin')} className="hover:text-school-gold-500 cursor-pointer">
                  Pusat Kendali Panitia (Admin)
                </button>
              </li>
            </ul>
          </div>

          {/* Location & Copyright info */}
          <div className="space-y-3">
            <h5 className="font-bold font-display text-sm text-school-gold-500 border-b border-white/10 pb-2">Informasi Kontak</h5>
            <p className="text-slate-300 text-xs leading-relaxed flex items-start gap-2">
              <MapPin className="w-4 h-4 text-school-gold-500 flex-shrink-0 mt-0.5" />
              <span>Jalan Kali Ndufang, Desa Wolio, Kecamatan Tabona, Kabupaten Pulau Taliabu, Provinsi Maluku Utara, 97794.</span>
            </p>
            <p className="text-slate-400 text-[10px] pt-4 font-mono">
              © {new Date().getFullYear()} SMK Negeri 5 Pulau Taliabu. Hak cipta dilindungi undang-undang.
            </p>
            <p className="text-slate-400 text-[10px] font-mono">
              Dikembangkan oleh: <span className="text-school-gold-500 font-semibold">Arfin Arfa, ST</span>
            </p>
          </div>
          
        </div>
      </footer>
    </div>
  );
}
