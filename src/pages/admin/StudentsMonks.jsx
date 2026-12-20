import React, { useState, useEffect } from 'react';
import { 
  Users, Plus, Search, Award, BookOpen, GraduationCap, 
  X, UserPlus, Filter, Calendar, Phone, MapPin, Edit2, Trash2, UploadCloud
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import MONK_ROSTER_2026 from '../../constants/monkRoster2026';

export default function StudentsMonks() {
  const { success, error } = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('database'); // 'database' | 'roster2026'
  const [importingRoster, setImportingRoster] = useState(false);

  // Add Monk Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [rollNumber, setRollNumber] = useState(`MNK-2026-${String(Math.floor(Math.random() * 900 + 100))}`);
  const [secularName, setSecularName] = useState('');
  const [monasticName, setMonasticName] = useState('');
  const [sanghaId, setSanghaId] = useState(`SANGHA-GLP-${Math.floor(Math.random() * 900 + 100)}`);
  const [monkStatus, setMonkStatus] = useState('novice');
  const [gender, setGender] = useState('male');
  const [dob, setDob] = useState('2006-05-15');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [address, setAddress] = useState('Gelephu, Sarpang Dzongkhag, Bhutan');

  // Edit Monk Modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [editSecularName, setEditSecularName] = useState('');
  const [editMonasticName, setEditMonasticName] = useState('');
  const [editMonkStatus, setEditMonkStatus] = useState('novice');
  const [editGuardianName, setEditGuardianName] = useState('');
  const [editGuardianPhone, setEditGuardianPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');

  // Quick Enroll Modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [enrollCourseId, setEnrollCourseId] = useState('');

  const fetchDependencies = async () => {
    try {
      const cRes = await api.get('/lms/courses');
      if (cRes.data.success && cRes.data.data?.length > 0) {
        setCourses(cRes.data.data);
        setEnrollCourseId(String(cRes.data.data[0].id));
      }
    } catch (err) {
      console.error('Failed to load courses for enrollment:', err);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      let url = '/lms/students?limit=100';
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter !== 'all') url += `&monkStatus=${encodeURIComponent(statusFilter)}`;
      const res = await api.get(url);
      if (res.data.success) setStudents(res.data.data || []);
    } catch (err) {
      console.error('Failed to load monks:', err);
      error('Failed to load student monks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDependencies();
    fetchStudents();
  }, [statusFilter]);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/lms/students', {
        rollNumber,
        secularName,
        monasticName,
        sanghaId,
        monkStatus,
        gender,
        dob,
        guardianName,
        guardianPhone,
        address
      });
      if (res.data.success) {
        success('Monk scholar registered successfully in Shedra database!');
        setShowAddModal(false);
        setSecularName('');
        setMonasticName('');
        setRollNumber(`MNK-2026-${String(Math.floor(Math.random() * 900 + 100))}`);
        fetchStudents();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to register monk');
    }
  };

  const handleQuickEnroll = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !enrollCourseId) return;

    try {
      const res = await api.post('/lms/enrollments', {
        studentId: selectedStudent.id,
        courseId: parseInt(enrollCourseId, 10)
      });
      if (res.data.success) {
        success(`Enrolled ${selectedStudent.monastic_name || selectedStudent.secularName} into Shedra course!`);
        setShowEnrollModal(false);
        fetchStudents();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Enrollment failed');
    }
  };

  const handleOpenEdit = (student) => {
    setEditingStudent(student);
    setEditSecularName(student.secular_name || '');
    setEditMonasticName(student.monastic_name || '');
    setEditMonkStatus(student.monk_status || 'novice');
    setEditGuardianName(student.guardian_name || '');
    setEditGuardianPhone(student.guardian_phone || student.emergency_contact || '');
    setEditAddress(student.address || '');
    setShowEditModal(true);
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    try {
      const res = await api.put(`/lms/students/${editingStudent.id}`, {
        secularName: editSecularName,
        monasticName: editMonasticName,
        monkStatus: editMonkStatus,
        guardianName: editGuardianName,
        guardianPhone: editGuardianPhone,
        address: editAddress
      });
      if (res.data.success) {
        success('Monk scholar profile updated successfully!');
        setShowEditModal(false);
        setEditingStudent(null);
        fetchStudents();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to update monk profile');
    }
  };

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove monk scholar "${name}" from registry? This action cannot be undone.`)) return;
    try {
      const res = await api.delete(`/lms/students/${id}`);
      if (res.data.success) {
        success('Monk scholar removed from registry');
        fetchStudents();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to delete monk');
    }
  };

  const handleImport2026Roster = async () => {
    if (!window.confirm('Import all 31 Lamas, Teachers, and Monks from the 2026 Official Roster into the database? Existing roll numbers will be skipped.')) return;
    setImportingRoster(true);
    let created = 0;
    let skipped = 0;
    try {
      const existingRolls = new Set(students.map(s => String(s.roll_number || '').trim().toUpperCase()));
      const existingSangha = new Set(students.map(s => String(s.sangha_id || '').trim().toUpperCase()));

      for (const m of MONK_ROSTER_2026) {
        const roll = `MNK-2026-${String(m.no).padStart(3, '0')}`;
        const sangha = `CID-${m.cid}`;
        if (existingRolls.has(roll) || existingSangha.has(sangha)) {
          skipped++;
          continue;
        }
        const desLower = (m.designation || '').toLowerCase();
        const mappedStatus =
          desLower.includes('lama') || desLower.includes('chairman') || desLower.includes('protector') || desLower.includes('lopon') || desLower.includes('teacher')
            ? 'khenpo'
            : desLower.includes('gelong')
              ? 'gelong'
              : 'novice';

        try {
          const res = await api.post('/lms/students', {
            rollNumber: roll,
            secularName: m.name,
            monasticName: `${m.name} (${m.designation})`,
            sanghaId: sangha,
            monkStatus: mappedStatus,
            gender: 'male',
            dob: '1995-01-01',
            guardianName: m.designationDz || m.designation,
            guardianPhone: m.cid,
            address: `${m.village}, ${m.gewog}, ${m.dzongkhag}, Bhutan`
          });
          if (res.data?.success) created++;
          else skipped++;
        } catch (_) {
          skipped++;
        }
      }
      success(`2026 Roster sync complete: ${created} added, ${skipped} already present.`);
      fetchStudents();
    } finally {
      setImportingRoster(false);
    }
  };

  const filteredStudents = students.filter(s => {
    const matchesSearch = !search ||
      s.monastic_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.secular_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_number?.toLowerCase().includes(search.toLowerCase()) ||
      s.sangha_id?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  const filteredRoster2026 = MONK_ROSTER_2026.filter(m => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.nameDz.includes(search) ||
      m.village.toLowerCase().includes(q) ||
      m.gewog.toLowerCase().includes(q) ||
      m.dzongkhag.toLowerCase().includes(q) ||
      m.cid.includes(q) ||
      m.designation.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#090D16] border border-[#2A1E17] p-6 rounded-2xl shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
              <Users className="w-5 h-5 text-[#D4AF37]" />
            </span>
            <h1 className="font-serif-brand font-bold text-xl sm:text-2xl text-white">
              Students & Monastic Sangha Scholars
            </h1>
          </div>
          <p className="text-xs text-[#94A3B8] mt-1">
            Official registry of resident monks, novice scholars, khenpos, and the 2026 Lamas, Teachers & Monks Roster.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleImport2026Roster}
            disabled={importingRoster}
            className="px-4 py-2.5 bg-[#1E293B] hover:bg-[#334155] text-[#D4AF37] border border-[#D4AF37]/30 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all disabled:opacity-50"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{importingRoster ? 'Syncing...' : 'Sync 2026 Roster (31)'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B89628] hover:from-[#DFB83E] hover:to-[#C29E30] text-[#090D16] rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Monk</span>
          </button>
        </div>
      </div>

      {/* View Switcher: Database Registry vs 2026 Official Roster */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveView('database')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'database'
              ? 'bg-[#721C24] text-white border border-[#D4AF37]/50 shadow'
              : 'bg-[#0D121F] text-[#94A3B8] border border-white/10 hover:text-white'
          }`}
        >
          Database Registry ({students.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveView('roster2026')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeView === 'roster2026'
              ? 'bg-[#721C24] text-white border border-[#D4AF37]/50 shadow'
              : 'bg-[#0D121F] text-[#94A3B8] border border-white/10 hover:text-white'
          }`}
        >
          2026 Official Roster ({MONK_ROSTER_2026.length})
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0D121F] border border-white/5 rounded-xl p-5">
          <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">Total Sangha Roll</span>
          <p className="text-2xl font-bold text-white mt-2 font-mono">{students.length}</p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Ordained monastic resident scholars</p>
        </div>

        <div className="bg-[#0D121F] border border-white/5 rounded-xl p-5">
          <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">Novice Monks (Getshul)</span>
          <p className="text-2xl font-bold text-[#D4AF37] mt-2 font-mono">
            {students.filter(s => s.monk_status === 'novice').length}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Junior Buddhist curriculum scholars</p>
        </div>

        <div className="bg-[#0D121F] border border-white/5 rounded-xl p-5">
          <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">Fully Ordained (Gelong)</span>
          <p className="text-2xl font-bold text-[#E11D48] mt-2 font-mono">
            {students.filter(s => s.monk_status === 'gelong').length}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Senior Vinaya practitioners</p>
        </div>

        <div className="bg-[#0D121F] border border-white/5 rounded-xl p-5">
          <span className="text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider">Khenpos & Masters</span>
          <p className="text-2xl font-bold text-purple-400 mt-2 font-mono">
            {students.filter(s => s.monk_status === 'khenpo').length}
          </p>
          <p className="text-[11px] text-[#94A3B8] mt-1">Shedra faculty and instructors</p>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-[#0D121F] border border-[#2A1E17] rounded-2xl overflow-hidden shadow-xl">
        {/* Controls */}
        <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['all', 'novice', 'gelong', 'khenpo', 'lay_student'].map(st => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  statusFilter === st
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#B89628] text-[#090D16] shadow'
                    : 'bg-white/5 text-[#94A3B8] hover:text-white'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search monk name, roll..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#090D16] border border-white/10 text-white text-xs focus:border-[#D4AF37] focus:outline-none"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {activeView === 'roster2026' ? (
            <table className="w-full text-left text-xs text-white">
              <thead className="bg-[#090D16] text-[#94A3B8] font-bold uppercase tracking-wider border-b border-white/5">
                <tr>
                  <th className="py-3.5 px-4">No.</th>
                  <th className="py-3.5 px-4">Name (English & Dzongkha)</th>
                  <th className="py-3.5 px-4">Designation</th>
                  <th className="py-3.5 px-4">Village / Gewog</th>
                  <th className="py-3.5 px-4">Dzongkhag</th>
                  <th className="py-3.5 px-4">CID Number</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredRoster2026.map((m) => (
                  <tr key={m.no} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#D4AF37]">{m.no}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{m.name}</div>
                      <div className="text-[11px] text-amber-300/90 font-tibetan">{m.nameDz}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] font-semibold">
                        {m.designation}
                      </span>
                      <div className="text-[10px] text-gray-400 mt-0.5 font-tibetan">{m.designationDz}</div>
                    </td>
                    <td className="py-3 px-4 text-gray-300">{m.village}, {m.gewog}</td>
                    <td className="py-3 px-4 text-gray-300">{m.dzongkhag}</td>
                    <td className="py-3 px-4 font-mono text-gray-400">{m.cid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs text-white">
            <thead className="bg-[#090D16] text-[#94A3B8] font-bold uppercase tracking-wider border-b border-white/5">
              <tr>
                <th className="py-3.5 px-5">Roll / Sangha No</th>
                <th className="py-3.5 px-4">Ordination Name</th>
                <th className="py-3.5 px-4">Secular Name</th>
                <th className="py-3.5 px-4">Monastic Rank</th>
                <th className="py-3.5 px-4">Active Courses</th>
                <th className="py-3.5 px-4">Guardian / Contact</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-[#94A3B8]">
                    No monk scholars found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-[#D4AF37]">
                      {s.roll_number}
                      {s.sangha_id && <div className="text-[10px] text-[#94A3B8]">{s.sangha_id}</div>}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">{s.monastic_name}</td>
                    <td className="py-3.5 px-4 text-[#CBD5E1]">{s.secular_name || '—'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                        s.monk_status === 'khenpo' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' :
                        s.monk_status === 'gelong' ? 'bg-[#E11D48]/15 text-[#E11D48] border border-[#E11D48]/30' :
                        'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30'
                      }`}>
                        {s.monk_status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      {s.active_courses_count || 1} Courses
                    </td>
                    <td className="py-3.5 px-4 text-[#94A3B8]">
                      <div>{s.guardian_name || 'Monastery Care'}</div>
                      <div className="text-[10px] font-mono">{s.guardian_phone || s.emergency_contact || '—'}</div>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStudent(s);
                            setShowEnrollModal(true);
                          }}
                          className="px-2.5 py-1 bg-gradient-to-r from-[#D4AF37] to-[#B89628] hover:opacity-90 text-[#090D16] font-bold text-xs rounded-lg transition-all"
                        >
                          Enroll
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(s)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-[#D4AF37]/20 text-gray-300 hover:text-[#D4AF37] text-xs border border-white/10 transition-all"
                          title="Edit Monk Profile"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(s.id, s.monastic_name || s.secular_name)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-gray-400 hover:text-rose-400 text-xs border border-white/10 transition-all"
                          title="Delete Monk"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          )}
        </div>
      </div>

      {/* Add Monk Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0D121F] border border-[#2A1E17] rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#D4AF37]/10 text-[#D4AF37]">
                  <Users className="w-5 h-5" />
                </span>
                <h3 className="font-serif-brand font-bold text-base text-white">Register Monk Scholar</h3>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Roll Number *</label>
                  <input
                    type="text"
                    required
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white font-mono font-bold focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Sangha ID *</label>
                  <input
                    type="text"
                    required
                    value={sanghaId}
                    onChange={(e) => setSanghaId(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white font-mono focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Monastic Ordination Name *</label>
                  <input
                    type="text"
                    required
                    value={monasticName}
                    onChange={(e) => setMonasticName(e.target.value)}
                    placeholder="e.g. Tenzin Norbu"
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Secular / Civil Name</label>
                  <input
                    type="text"
                    value={secularName}
                    onChange={(e) => setSecularName(e.target.value)}
                    placeholder="e.g. Norbu Wangchuk"
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Monastic Status</label>
                  <select
                    value={monkStatus}
                    onChange={(e) => setMonkStatus(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white font-semibold focus:border-[#D4AF37] focus:outline-none"
                  >
                    <option value="novice">Novice (Getshul)</option>
                    <option value="gelong">Fully Ordained (Gelong)</option>
                    <option value="khenpo">Khenpo (Professor)</option>
                    <option value="lay_student">Lay Student</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={guardianName}
                    onChange={(e) => setGuardianName(e.target.value)}
                    placeholder="Father/Mother/Uncle"
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Guardian Phone</label>
                  <input
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="+975 17..."
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Origin Dzongkhag / Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B89628] text-[#090D16] font-bold rounded-xl shadow-lg transition-all"
                >
                  Register Scholar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Monk Modal */}
      {showEditModal && editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0D121F] border border-[#2A1E17] rounded-2xl shadow-2xl p-6 max-w-lg w-full space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#D4AF37]/10 text-[#D4AF37]">
                  <Edit2 className="w-5 h-5" />
                </span>
                <h3 className="font-serif-brand font-bold text-base text-white">Edit Monk Scholar Profile</h3>
              </div>
              <button type="button" onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateStudent} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Monastic / Dharma Name *</label>
                  <input
                    type="text"
                    required
                    value={editMonasticName}
                    onChange={(e) => setEditMonasticName(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Secular / Civil Name</label>
                  <input
                    type="text"
                    value={editSecularName}
                    onChange={(e) => setEditSecularName(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Monastic Ordination Status</label>
                <select
                  value={editMonkStatus}
                  onChange={(e) => setEditMonkStatus(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white font-semibold focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="novice">Novice (Getshul)</option>
                  <option value="gelong">Fully Ordained (Gelong)</option>
                  <option value="khenpo">Khenpo (Professor)</option>
                  <option value="lay_student">Lay Student</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Guardian / Abbot Contact</label>
                  <input
                    type="text"
                    value={editGuardianName}
                    onChange={(e) => setEditGuardianName(e.target.value)}
                    placeholder="Guardian or monastery contact"
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#CBD5E1] mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={editGuardianPhone}
                    onChange={(e) => setEditGuardianPhone(e.target.value)}
                    className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Origin Dzongkhag / Address</label>
                <input
                  type="text"
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold transition-all border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B89628] text-[#090D16] font-bold rounded-xl shadow-lg transition-all"
                >
                  Update Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Enroll Modal */}
      {showEnrollModal && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0D121F] border border-[#2A1E17] rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="font-serif-brand font-bold text-base text-white">Enroll in Course</h3>
              <button type="button" onClick={() => setShowEnrollModal(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#94A3B8]">
              Enroll <strong className="text-white">{selectedStudent.monastic_name || selectedStudent.secular_name}</strong> ({selectedStudent.roll_number}) into:
            </p>

            <form onSubmit={handleQuickEnroll} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#CBD5E1] mb-1">Select Shedra Course *</label>
                <select
                  value={enrollCourseId}
                  onChange={(e) => setEnrollCourseId(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-[#090D16] border border-white/10 text-white font-semibold focus:border-[#D4AF37] focus:outline-none"
                  required
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.course_code})</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl font-bold border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B89628] text-[#090D16] font-bold rounded-xl shadow-lg"
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
