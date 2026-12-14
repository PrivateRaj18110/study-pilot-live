import React, { useState } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  Award,
  CheckCircle2,
  Clock,
  Plus,
  TrendingUp,
  Shield,
  Eye,
  EyeOff,
  Video,
  FileCheck,
  Send,
  Sparkles,
  Search,
  Filter,
  Layers,
  ChevronDown,
  Download,
  Printer,
  FileText,
  X,
} from 'lucide-react';
import { Classroom, ClassroomStudent, ClassroomAssignment, SubjectType } from '../../types';
import { storageService } from '../../services/storageService';

interface TeacherDashboardProps {
  onLaunchLiveWhiteboard: (roomCode: string) => void;
  onGoHome: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  onLaunchLiveWhiteboard,
  onGoHome,
}) => {
  const currentUser = storageService.getCurrentUser();
  const classrooms = storageService.getClassrooms(currentUser.id);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>(
    classrooms[0]?.id || 'cls-math-7a'
  );
  const [activeTab, setActiveTab] = useState<'ROSTER' | 'ASSIGNMENTS' | 'DISTRICT_SEATS'>('ROSTER');
  
  // FERPA / COPPA student privacy masking
  const [isPrivacyMasked, setIsPrivacyMasked] = useState<boolean>(false);
  
  // Search / filter within classroom
  const [searchQuery, setSearchQuery] = useState('');

  // Create assignment modal
  const [isCreateAsgModalOpen, setIsCreateAsgModalOpen] = useState(false);
  const [newAsgTitle, setNewAsgTitle] = useState('');
  const [newAsgType, setNewAsgType] = useState<'TOPIC_PRACTICE' | 'UNIT_TEST' | 'WEEKLY_CHECKPOINT'>('TOPIC_PRACTICE');
  const [newAsgDueDate, setNewAsgDueDate] = useState('Friday, 5:00 PM');
  const [asgSuccessNotice, setAsgSuccessNotice] = useState<string | null>(null);

  // New classroom modal
  const [isCreateClassModalOpen, setIsCreateClassModalOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassSubject, setNewClassSubject] = useState<SubjectType>('MATH');

  const selectedClassroom: Classroom =
    classrooms.find((c) => c.id === selectedClassroomId) ||
    classrooms[0] || {
      id: 'cls-math-7a',
      teacherId: currentUser.id,
      teacherName: currentUser.name,
      name: 'Stage 7 Mathematics - Section 7A',
      subject: 'MATH',
      gradeLevel: 7,
      studentCount: 24,
      averageMasteryScore: 82,
      classCode: 'CAM-7A',
      createdAt: new Date().toISOString(),
    };

  const students: ClassroomStudent[] = storageService.getClassroomStudents(selectedClassroom.id);
  const assignments: ClassroomAssignment[] = storageService.getClassroomAssignments(selectedClassroom.id);
  const school = storageService.getSchool();

  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    return s.studentName.toLowerCase().includes(q) || s.studentEmail.toLowerCase().includes(q);
  });

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAsgTitle.trim()) return;

    storageService.createClassroomAssignment(
      selectedClassroom.id,
      newAsgTitle.trim(),
      newAsgType,
      'target-stage7',
      newAsgDueDate
    );

    setAsgSuccessNotice(`Assignment "${newAsgTitle}" assigned to ${selectedClassroom.name}!`);
    setTimeout(() => {
      setAsgSuccessNotice(null);
      setIsCreateAsgModalOpen(false);
      setNewAsgTitle('');
    }, 1500);
  };

  const handleCreateClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newCls = storageService.createClassroom(
      newClassName.trim(),
      newClassSubject,
      currentUser.id,
      currentUser.name
    );
    setSelectedClassroomId(newCls.id);
    setIsCreateClassModalOpen(false);
    setNewClassName('');
  };

  // District PDF Analytics Modal
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  const handleExportCSV = () => {
    const headers = [
      'Student Identifier',
      'Student Name',
      'Email',
      'Math Mastery (%)',
      'Science Mastery (%)',
      'English Mastery (%)',
      'Total XP',
      'Weekly Exam Status',
    ];
    const rows = filteredStudents.map((st, idx) => [
      isPrivacyMasked ? `STU-70${idx + 1}` : st.studentId,
      isPrivacyMasked ? `"Student #${700 + idx + 1}"` : `"${st.studentName}"`,
      isPrivacyMasked ? `"stg7_${idx + 1}@mask.studypilot.edu"` : `"${st.studentEmail}"`,
      st.mathMastery,
      st.scienceMastery,
      st.englishMastery,
      st.totalXp,
      `"${st.weeklyExamStatus}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `studypilot-section-${selectedClassroom.classCode}-roster-${isPrivacyMasked ? 'ferpa-masked' : 'full'}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Teacher Console Hero Header */}
      <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-indigo-200 border border-white/20">
                Cambridge Faculty & School District Console
              </span>
              <span className="text-xs text-white/40">•</span>
              <span className="text-xs text-indigo-300 font-semibold">{school.name}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black">
              {currentUser.name}’s Academic Studio
            </h1>
            <p className="text-xs sm:text-sm text-indigo-200 mt-1 max-w-2xl">
              Monitor Stage 7 student cohort progress, schedule weekly Checkpoint exams, launch live collaborative whiteboards, and inspect syllabus mastery.
            </p>
          </div>

          {/* Quick Header Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Collaborative Whiteboard Launch */}
            <button
              onClick={() => onLaunchLiveWhiteboard(selectedClassroom.classCode)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg transition-all active:scale-95"
            >
              <Video className="w-4 h-4 text-slate-950" />
              <span>Launch Live Room ({selectedClassroom.classCode})</span>
            </button>

            {/* Privacy Mask Toggle */}
            <button
              onClick={() => setIsPrivacyMasked((prev) => !prev)}
              className={`px-3 py-2.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                isPrivacyMasked
                  ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-indigo-200 border-white/20'
              }`}
              title="Mask student names and emails for FERPA/COPPA presentations"
            >
              {isPrivacyMasked ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {isPrivacyMasked ? 'FERPA Masked' : 'Mask PII'}
              </span>
            </button>

            {/* Export CSV Roster */}
            <button
              onClick={handleExportCSV}
              className="px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
              title="Download section mastery roster as CSV"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* District PDF Analytics Report */}
            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="px-3 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
              title="Generate printable District Board Performance Report"
            >
              <FileText className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">District Report</span>
            </button>
          </div>
        </div>

        {/* Section Metrics Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">{selectedClassroom.studentCount}</div>
            <div className="text-xs text-indigo-200">Enrolled Students</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black text-emerald-400">
              {selectedClassroom.averageMasteryScore}%
            </div>
            <div className="text-xs text-indigo-200">Class Average Mastery</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black text-amber-300">15 / 24</div>
            <div className="text-xs text-indigo-200">Weekly Exams Done</div>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
            <div className="text-2xl font-black">{school.seatsUsed} / {school.totalSeatsAllocated}</div>
            <div className="text-xs text-indigo-200">District Seats Used</div>
          </div>
        </div>

        {/* Classroom Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-indigo-300 mr-1 shrink-0">Class Section:</span>
            {classrooms.map((cls) => (
              <button
                key={cls.id}
                onClick={() => setSelectedClassroomId(cls.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  selectedClassroomId === cls.id
                    ? 'bg-white text-[#0b2149] shadow-md'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <span>{cls.name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/20 font-mono">
                  {cls.classCode}
                </span>
              </button>
            ))}
            <button
              onClick={() => setIsCreateClassModalOpen(true)}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-200 hover:text-white transition"
              title="Add new class section"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('ROSTER')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'ROSTER' ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-white/10'
              }`}
            >
              Student Roster & Heatmap
            </button>
            <button
              onClick={() => setActiveTab('ASSIGNMENTS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'ASSIGNMENTS' ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-white/10'
              }`}
            >
              Assignments ({assignments.length})
            </button>
            <button
              onClick={() => setActiveTab('DISTRICT_SEATS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'DISTRICT_SEATS' ? 'bg-indigo-600 text-white' : 'text-indigo-200 hover:bg-white/10'
              }`}
            >
              District Licensing
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          TAB 1: ROSTER & MASTERY HEATMAP
          ========================================================================= */}
      {activeTab === 'ROSTER' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {selectedClassroom.name} • Student Mastery Heatmap
              </h2>
              <p className="text-xs text-slate-500">
                Real-time curriculum progression across Cambridge Mathematics, Science, and English.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Filter student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-48 bg-slate-50"
                />
              </div>

              <button
                onClick={() => setIsCreateAsgModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Assign Task</span>
              </button>
            </div>
          </div>

          {/* Roster Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Math Mastery</th>
                  <th className="py-3 px-4">Science Mastery</th>
                  <th className="py-3 px-4">English Mastery</th>
                  <th className="py-3 px-4">XP & Level</th>
                  <th className="py-3 px-4">Weekly Exam Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredStudents.map((st, idx) => {
                  const displayName = isPrivacyMasked
                    ? `Student #${700 + idx + 1}`
                    : st.studentName;
                  const displayEmail = isPrivacyMasked
                    ? `stg7_${idx + 1}@mask.cambridge.edu`
                    : st.studentEmail;

                  return (
                    <tr key={st.studentId} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center uppercase shrink-0 text-xs">
                            {displayName.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{displayName}</div>
                            <div className="text-[11px] text-slate-400">{displayEmail}</div>
                          </div>
                        </div>
                      </td>

                      {/* Math Mastery */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                st.mathMastery >= 80
                                  ? 'bg-emerald-500'
                                  : st.mathMastery >= 65
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${st.mathMastery}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700">{st.mathMastery}%</span>
                        </div>
                      </td>

                      {/* Science Mastery */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                st.scienceMastery >= 80
                                  ? 'bg-emerald-500'
                                  : st.scienceMastery >= 65
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${st.scienceMastery}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700">{st.scienceMastery}%</span>
                        </div>
                      </td>

                      {/* English Mastery */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                st.englishMastery >= 80
                                  ? 'bg-emerald-500'
                                  : st.englishMastery >= 65
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                              style={{ width: `${st.englishMastery}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-700">{st.englishMastery}%</span>
                        </div>
                      </td>

                      {/* XP */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-purple-700 font-mono">
                          {st.totalXp.toLocaleString()} XP
                        </div>
                      </td>

                      {/* Weekly Exam Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            st.weeklyExamStatus === 'SUBMITTED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : st.weeklyExamStatus === 'IN_PROGRESS'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {st.weeklyExamStatus === 'SUBMITTED'
                            ? 'Submitted (Distinction)'
                            : st.weeklyExamStatus === 'IN_PROGRESS'
                            ? 'In Progress'
                            : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: ASSIGNMENTS & HOMEWORK
          ========================================================================= */}
      {activeTab === 'ASSIGNMENTS' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">
                Curriculum Tasks & Weekly Assessments
              </h2>
              <p className="text-xs text-slate-500">
                Push targeted practice questions, chapter tests, or timed weekly checkpoint papers to this section.
              </p>
            </div>

            <button
              onClick={() => setIsCreateAsgModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-[#0b2149] hover:bg-[#12336e] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Assignment</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {assignments.map((asg) => {
              const percent = Math.round((asg.completedCount / asg.totalStudents) * 100);

              return (
                <div
                  key={asg.id}
                  className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 space-y-3 hover:border-blue-400 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                      {asg.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">{asg.dueDate}</span>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm">{asg.title}</h3>

                  <div className="space-y-1 pt-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Completed:</span>
                      <span className="font-bold text-slate-900">
                        {asg.completedCount} / {asg.totalStudents} ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: DISTRICT LICENSING & SEAT POOL
          ========================================================================= */}
      {activeTab === 'DISTRICT_SEATS' && (
        <div className="bg-slate-900 text-slate-100 rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold">
                  School District Seat Licensing & Governance
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Institutional subscription deployed across {school.name}.
              </p>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono font-bold">
              COPPA & FERPA AUDITED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700">
              <div className="text-xs text-slate-400">Total Allocated Seats</div>
              <div className="text-3xl font-black text-white mt-1">
                {school.totalSeatsAllocated} Seats
              </div>
              <div className="text-[11px] text-emerald-400 mt-1">
                Enterprise District Plan ($4.99/seat/mo)
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700">
              <div className="text-xs text-slate-400">Active Student Enrollments</div>
              <div className="text-3xl font-black text-white mt-1">
                {school.seatsUsed} Active
              </div>
              <div className="text-[11px] text-blue-300 mt-1">
                Across Sections 7A, 7B, and 7C
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700">
              <div className="text-xs text-slate-400">Available Headroom</div>
              <div className="text-3xl font-black text-white mt-1">
                {school.totalSeatsAllocated - school.seatsUsed} Remaining
              </div>
              <div className="text-[11px] text-purple-300 mt-1">
                Add students instantly without re-licensing
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE ASSIGNMENT MODAL */}
      {isCreateAsgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6 sm:p-8 border border-slate-200">
            <h3 className="text-lg font-black text-slate-900 mb-1">
              Assign Curriculum Task to {selectedClassroom.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Select task type and deadline for all 24 enrolled students.
            </p>

            {asgSuccessNotice ? (
              <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{asgSuccessNotice}</span>
              </div>
            ) : (
              <form onSubmit={handleCreateAssignment} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                    Assignment Title:
                  </label>
                  <input
                    type="text"
                    required
                    value={newAsgTitle}
                    onChange={(e) => setNewAsgTitle(e.target.value)}
                    placeholder="e.g. Stage 7 Directed Numbers & LCM Practice"
                    className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                      Task Type:
                    </label>
                    <select
                      value={newAsgType}
                      onChange={(e) => setNewAsgType(e.target.value as any)}
                      className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="TOPIC_PRACTICE">Topic Practice</option>
                      <option value="UNIT_TEST">Chapter Unit Test</option>
                      <option value="WEEKLY_CHECKPOINT">Weekly Checkpoint Exam</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                      Due Date:
                    </label>
                    <input
                      type="text"
                      value={newAsgDueDate}
                      onChange={(e) => setNewAsgDueDate(e.target.value)}
                      placeholder="e.g. Sunday, 11:59 PM"
                      className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsCreateAsgModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow transition"
                  >
                    Publish to Class
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CREATE CLASSROOM MODAL */}
      {isCreateClassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 border border-slate-200">
            <h3 className="text-lg font-black text-slate-900 mb-1">
              Add New Classroom Section
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Create an additional Stage 7 section under {school.name}.
            </p>

            <form onSubmit={handleCreateClassroom} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Section Name:
                </label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="e.g. Stage 7 Mathematics - Section 7D"
                  className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">
                  Subject:
                </label>
                <select
                  value={newClassSubject}
                  onChange={(e) => setNewClassSubject(e.target.value as SubjectType)}
                  className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="MATH">Mathematics</option>
                  <option value="SCIENCE">Science</option>
                  <option value="ENGLISH">English</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateClassModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow transition"
                >
                  Create Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DISTRICT BOARD ANALYTICS & COMPLIANCE PDF MODAL */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in print:p-0 print:bg-white">
          <div
            className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto border border-slate-200 print:shadow-none print:border-none print:max-h-none print:w-full"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Controls (Hidden in Print) */}
            <div className="p-4 sm:p-5 bg-[#0b2149] text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm sm:text-base font-black">
                  Official District Board Performance Report
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center gap-1.5 shadow-sm transition active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setIsPdfModalOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable District Report Document */}
            <div className="p-6 sm:p-10 space-y-6 text-slate-800">
              {/* Document Letterhead */}
              <div className="border-b-2 border-[#0b2149] pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-[#0b2149] tracking-tight">
                      STUDY PILOT
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300">
                      FERPA & COPPA AUDITED
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-semibold mt-1">
                    District Academic Board Analytics & Cohort Performance Document
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-2">
                    {school.name}
                  </div>
                </div>

                <div className="text-xs sm:text-right space-y-1 text-slate-600">
                  <div>
                    <strong>Date Generated:</strong> {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                  <div>
                    <strong>Instructor:</strong> {currentUser.name}
                  </div>
                  <div>
                    <strong>Section:</strong> {selectedClassroom.name} ({selectedClassroom.classCode})
                  </div>
                  <div>
                    <strong>Compliance Masking:</strong>{' '}
                    <span className={isPrivacyMasked ? 'text-purple-700 font-bold' : 'text-slate-600'}>
                      {isPrivacyMasked ? 'Active (Anonymized Identifiers)' : 'Standard Roster'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Executive Summary Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Total Cohort</div>
                  <div className="text-2xl font-black text-[#0b2149] mt-0.5">
                    {selectedClassroom.studentCount} Students
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Class Average</div>
                  <div className="text-2xl font-black text-emerald-600 mt-0.5">
                    {selectedClassroom.averageMasteryScore}%
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Exam Submissions</div>
                  <div className="text-2xl font-black text-blue-600 mt-0.5">
                    62.5% Complete
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Syllabus Alignment</div>
                  <div className="text-2xl font-black text-purple-600 mt-0.5">
                    Stage 7 Core
                  </div>
                </div>
              </div>

              {/* Student Mastery Breakdown Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                  Student Cohort Mastery & Exam Breakdown
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Student Identifier</th>
                        <th className="py-2.5 px-3">Math Mastery</th>
                        <th className="py-2.5 px-3">Science Mastery</th>
                        <th className="py-2.5 px-3">English Mastery</th>
                        <th className="py-2.5 px-3">Total XP</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredStudents.map((st, idx) => {
                        const displayName = isPrivacyMasked
                          ? `Student #${700 + idx + 1}`
                          : st.studentName;
                        const displayEmail = isPrivacyMasked
                          ? `stg7_${idx + 1}@mask.studypilot.edu`
                          : st.studentEmail;

                        return (
                          <tr key={st.studentId} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-slate-900">{displayName}</span>
                              <span className="block text-[10px] text-slate-400">{displayEmail}</span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-700">
                              {st.mathMastery}%
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-700">
                              {st.scienceMastery}%
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-700">
                              {st.englishMastery}%
                            </td>
                            <td className="py-2.5 px-3 font-mono font-bold text-purple-700">
                              {st.totalXp} XP
                            </td>
                            <td className="py-2.5 px-3 font-bold text-[10px]">
                              {st.weeklyExamStatus === 'SUBMITTED' ? (
                                <span className="text-emerald-700">Distinction</span>
                              ) : st.weeklyExamStatus === 'IN_PROGRESS' ? (
                                <span className="text-amber-700">In Progress</span>
                              ) : (
                                <span className="text-slate-500">Pending</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Certification Signoff */}
              <div className="pt-8 border-t border-slate-200 grid grid-cols-2 gap-8 text-xs text-slate-600">
                <div>
                  <div className="border-b border-slate-300 pb-1 font-semibold text-slate-800">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">Lead Academic Faculty Signature</div>
                </div>
                <div>
                  <div className="border-b border-slate-300 pb-1 font-semibold text-slate-800">
                    Dr. Alastair Duncombe
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">District Examination Board Superintendent</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
