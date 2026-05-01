8. ជួយយកពាក្យខាងក្រោមនេះជាបម្រាមហាមគោលមានន័យថា ឲតែខ្ញុំឲ gemini update ត្រូចមើលខាងក្រោមផងថាឲតែមានពាក្យនេះខ្ញុំដាក់ដាច់ខាតហាមប៉ះពាល់អ្វីដែលខ្ញុំមិនបានឲកែ មានន័យថា update បន្ថែមហើយរក្សារទុកទាំងអាចាស់ដាក់អាថ្មីចូលហើយរក្សារទុកទាំងអស់ "បម្រាមហាមដាច់ខាត  <<ទម្រង web site color animation effic ស្អីដែលមានឥលូវដាច់ខាត់កុំកែ   update តែតាមការណែនាំខ្ញុំបានហើយ>>  ។[ខ្ញុំសូមកុំឲពេល update ហើយកន្លែងមួយចំនួនត្រូវបាត់បង់ ត្រូវបានផ្លាសប្តូ  ជួយរក្សារឲនៅដូចដើមហាមប្រែលប្រួលឲសោះ OK GEMINI !]"

import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, ChevronRight, ChevronLeft, User as UserIcon, Globe, 
  GraduationCap, LogOut, ShieldCheck, Send, 
  Activity, Plus, Trash2, X, Edit2,
  BookOpen, Sparkles, MessageCircle, KeyRound, UserCircle, 
  Heart, Code, Cpu, Lightbulb, Zap, HelpCircle, BarChart3, MessageSquareShare, Share2,
  Home, Book, Layout, FileText, Camera,
  GlobeIcon
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';

// --- Firebase Configuration ---
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'school-gz-innovation-2026';

// --- Interactive Particle Background (Repel logic) ---
const InteractiveBackground = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: null, y: null, radius: 120 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();
    
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.density = (Math.random() * 30) + 1;
        this.color = `rgba(59, 130, 246, ${Math.random() * 0.5 + 0.3})`;
      }
      draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < mouse.radius) {
          let force = (mouse.radius - distance) / mouse.radius;
          let directionX = dx / distance;
          let directionY = dy / distance;
          this.x -= directionX * force * this.density;
          this.y -= directionY * force * this.density;
        }

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }
    }

    const init = () => {
      particles = [];
      const count = Math.min(Math.floor((window.innerWidth * window.innerHeight) / 9000), 150);
      for (let i = 0; i < count; i++) particles.push(new Particle());
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.draw(); p.update(); });
      requestAnimationFrame(animate);
    };
    init(); animate();
    return () => window.removeEventListener('resize', resize);
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 bg-[#020617]" />;
};

export default function App() {
  const [user, setUser] = useState(null);
  const [appMode, setAppMode] = useState('landing'); 
  const [adminTab, setAdminTab] = useState('home'); 
  const [studentTab, setStudentTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  
  const [adminUser, setAdminUser] = useState('');
  const [adminId, setAdminId] = useState('');
  const [studentNameInput, setStudentNameInput] = useState(''); 
  const [studentIdInput, setStudentIdInput] = useState('');
  const [currentStudent, setCurrentStudent] = useState(null);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const [msgChannel, setMsgChannel] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({ name: '', gender: 'ប្រុស', grade: '', studentId: '', absentCount: 0 });
  const [isSaving, setIsSaving] = useState(false);
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'artifacts', appId, 'public', 'data', 'ramit');
    const unsubscribe = onSnapshot(q, (snap) => {
      setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => console.error(err));
    return () => unsubscribe();
  }, [user]);

  const handleAdminLogin = () => {
    if (adminUser === 'ict' && adminId === 'ict168') setAppMode('admin_dashboard');
    else alert("ខុសព័ត៌មាន!");
  };

  const handleStudentLogin = () => {
    const found = students.find(s => s.studentId === studentIdInput && s.name === studentNameInput);
    if (found) { 
      setCurrentStudent(found);
      setAppMode('student_portal'); 
    }
    else alert("រកមិនឃើញសិស្ស!");
  };

  const handleAddOrUpdateStudent = async (e) => {
    e.preventDefault();
    if (!user || isSaving) return;
    setIsSaving(true);
    const ref = collection(db, 'artifacts', appId, 'public', 'data', 'ramit');
    try {
      if (editingStudent) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ramit', editingStudent.id), newStudent);
      } else {
        await addDoc(ref, { ...newStudent, createdAt: new Date().toISOString() });
      }
      // Reset immediately for smooth feel
      setShowAddModal(false);
      setEditingStudent(null);
      setNewStudent({ name: '', gender: 'ប្រុស', grade: '', studentId: '', absentCount: 0 });
    } catch (error) {
      console.error("Error saving student:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!user) return;
    if (!window.confirm("តើអ្នកពិតជាចង់លុបទិន្នន័យសិស្សនេះមែនទេ?")) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'ramit', id));
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setNewStudent({ ...student });
    setShowAddModal(true);
  };

  const handleSendMessage = () => {
    alert(`សារត្រូវបានផ្ញើទៅកាន់ ${msgChannel}: ${messageContent}`);
    setShowMsgModal(false);
    setMessageContent('');
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  if (loading) return null;

  return (
    <div className="relative min-h-screen bg-[#020617] font-siemreap text-white selection:bg-blue-500/30 overflow-x-hidden flex flex-col">
      <InteractiveBackground />
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Moul&family=Siemreap&display=swap');
        .font-muol { font-family: 'Moul', serif; }
        
        .text-clear { text-shadow: 0 0 1px rgba(255,255,255,0.1); font-weight: 500; }
        
        .portal-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(59, 130, 246, 0.1);
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
          overflow: hidden;
          position: relative;
          z-index: 10;
        }
        .portal-card:hover {
          transform: translateY(-15px);
          background: rgba(59, 130, 246, 0.08);
          border-color: rgba(59, 130, 246, 0.5);
          box-shadow: 0 20px 40px rgba(59, 130, 246, 0.15);
        }
        .portal-card::after {
          content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
          background: conic-gradient(transparent, rgba(59, 130, 246, 0.1), transparent 30%);
          animation: rotate 6s linear infinite; opacity: 0; transition: 0.5s;
        }
        .portal-card:hover::after { opacity: 1; }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .btn-digital-login {
          position: relative; background: #000; color: #fff; padding: 15px; border-radius: 12px;
          font-family: 'Moul', serif; font-size: 11px; overflow: hidden;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border: 2px solid transparent;
        }
        .btn-digital-login:hover { transform: scale(1.02); box-shadow: 0 0 20px rgba(59, 130, 246, 0.4); }
        .border-running {
          position: absolute; inset: 0; padding: 2px; border-radius: 12px;
          background: linear-gradient(90deg, #3b82f6, #000, #3b82f6, #000);
          background-size: 300% 100%; animation: moveGradient 3s linear infinite;
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
        }
        @keyframes moveGradient { 0% { background-position: 0% 50%; } 100% { background-position: 100% 50%; } }

        .digital-input { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px; font-size: 12px; color: #fff; outline: none; transition: 0.3s; }
        .digital-input:focus { border-color: #3b82f6; background: rgba(59, 130, 246, 0.05); }

        .btn-social {
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          transition: all 0.4s ease;
        }
        .btn-social:hover { transform: translateY(-3px) scale(1.05); background: rgba(59, 130, 246, 0.1); border-color: #3b82f6; }

        .btn-msg {
          background: #000; border: 1.5px solid rgba(59, 130, 246, 0.3);
          transition: all 0.3s ease;
        }
        .btn-msg:hover { border-color: #3b82f6; box-shadow: 0 0 15px rgba(59, 130, 246, 0.3); }

        .glass-container {
          background: rgba(15, 23, 42, 0.85);
          backdrop-blur: 30px;
          border: 1px solid rgba(59, 130, 246, 0.2);
        }
        
        .sidebar-item {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          color: rgba(255,255,255,0.5);
        }
        .sidebar-item:hover {
          color: #fff;
          background: rgba(255,255,255,0.03);
          padding-left: 36px;
        }
        .sidebar-item.active {
          background: rgba(59, 130, 246, 0.15);
          color: #60a5fa;
          padding-left: 36px;
          text-shadow: 0 0 10px rgba(59, 130, 246, 0.5);
        }
        .sidebar-item.active::before {
          content: ''; position: absolute; left: 0; top: 15%; bottom: 15%; width: 4px; 
          background: #3b82f6; border-radius: 0 4px 4px 0;
          box-shadow: 0 0 15px #3b82f6;
        }
        
        .header-underline {
          height: 2px;
          width: 0;
          background: linear-gradient(90deg, #3b82f6, transparent);
          transition: width 0.8s ease;
          border-radius: 2px;
          margin-top: 2px;
          box-shadow: 0 0 8px rgba(59, 130, 246, 0.6);
        }
        .header-group:hover .header-underline {
          width: 100%;
        }

        .avatar-glow {
          box-shadow: 0 0 20px rgba(59, 130, 246, 0.3);
          transition: all 0.3s ease;
        }
        .avatar-glow:hover {
          box-shadow: 0 0 30px rgba(59, 130, 246, 0.6);
          border-color: #60a5fa;
        }
      `}</style>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* LANDING */}
        {appMode === 'landing' && (
          <div className="relative z-10 flex flex-col items-center justify-center flex-1 p-6">
            <h1 className="font-muol text-4xl mb-12 text-center drop-shadow-[0_0_15px_rgba(59,130,246,0.5)] text-clear">វិទ្យាល័យ ស្ដៅសន្តិភាព</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl">
              <div onClick={() => setAppMode('admin_login')} className="portal-card relative p-10 rounded-[2rem] flex flex-col items-center cursor-pointer group">
                <ShieldCheck size={48} className="text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="font-muol text-lg text-clear">ប្រព័ន្ធគ្រប់គ្រង</h3>
                <p className="text-[9px] opacity-40 mt-2 tracking-widest uppercase">Admin System</p>
              </div>
              <div onClick={() => setAppMode('student_login')} className="portal-card relative p-10 rounded-[2rem] flex flex-col items-center cursor-pointer group">
                <Users size={48} className="text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
                <h3 className="font-muol text-lg text-clear">ផ្នែកសិស្សានុសិស្ស</h3>
                <p className="text-[9px] opacity-40 mt-2 tracking-widest uppercase">Student Portal</p>
              </div>
            </div>
          </div>
        )}

        {/* LOGIN (Admin & Student) */}
        {(appMode === 'admin_login' || appMode === 'student_login') && (
          <div className="relative z-10 flex items-center justify-center flex-1 p-6">
            <div className="w-full max-w-sm bg-black/60 backdrop-blur-3xl p-10 rounded-[2.5rem] border border-white/5 relative shadow-2xl">
              <button onClick={() => setAppMode('landing')} className="absolute top-8 left-8 text-white/30 hover:text-white transition-colors"><ChevronLeft/></button>
              <h2 className="font-muol text-center text-xl mb-10 text-clear">ចូលប្រើប្រាស់</h2>
              <div className="space-y-5">
                {appMode === 'admin_login' ? (
                  <>
                    <input type="text" placeholder="Username" value={adminUser} onChange={e=>setAdminUser(e.target.value)} className="digital-input w-full" />
                    <input type="password" placeholder="Password" value={adminId} onChange={e=>setAdminId(e.target.value)} className="digital-input w-full" />
                    <button onClick={handleAdminLogin} className="btn-digital-login w-full mt-4">
                      <div className="border-running"></div>
                      ចូលគ្រប់គ្រង
                    </button>
                  </>
                ) : (
                  <>
                    <input type="text" placeholder="ឈ្មោះសិស្ស" value={studentNameInput} onChange={e=>setStudentNameInput(e.target.value)} className="digital-input w-full" />
                    <input type="text" placeholder="អត្តសញ្ញាណ ID" value={studentIdInput} onChange={e=>setStudentIdInput(e.target.value)} className="digital-input w-full" />
                    <button onClick={handleStudentLogin} className="btn-digital-login w-full mt-4">
                      <div className="border-running"></div>
                      ចូលប្រើប្រាស់
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* STUDENT PORTAL */}
        {appMode === 'student_portal' && (
          <div className="relative z-20 flex flex-col items-center justify-center flex-1 p-4 md:p-8">
            <div className="w-full max-w-6xl glass-container rounded-[2.5rem] overflow-hidden flex flex-col h-[82vh] shadow-[0_0_50px_rgba(0,0,0,0.5)] mb-4">
              {/* Header */}
              <div className="h-20 border-b border-white/10 px-8 flex items-center justify-between bg-white/5">
                <div className="header-group cursor-default">
                  <h2 className="font-muol text-lg text-blue-400 text-clear">វិទ្យាល័យស្តៅសន្តិភាព</h2>
                  <div className="header-underline"></div>
                </div>
                <div className="flex items-center gap-4 relative">
                  <div 
                    onClick={() => setShowProfilePopup(!showProfilePopup)}
                    className="flex items-center gap-3 cursor-pointer group p-2 rounded-full hover:bg-white/5 transition-all"
                  >
                    <div className="text-right hidden sm:block">
                      <div className="text-[12px] font-muol text-white text-clear">{currentStudent?.name}</div>
                      <div className="text-[10px] text-white/50">ID: {currentStudent?.studentId}</div>
                    </div>
                    <div className="w-11 h-11 rounded-full border-2 border-blue-500/50 overflow-hidden bg-blue-500/10 flex items-center justify-center avatar-glow">
                      <UserCircle size={28} className="text-blue-400" />
                    </div>
                  </div>

                  {/* Profile Popup */}
                  {showProfilePopup && (
                    <div className="absolute top-14 right-0 w-72 bg-[#0a0f1e]/95 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 z-50 shadow-[0_20px_50px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in-95">
                      <div className="flex flex-col items-center gap-5">
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" />
                        <div 
                          onClick={triggerFilePicker}
                          className="w-24 h-24 rounded-full border-4 border-blue-500/30 overflow-hidden relative group cursor-pointer shadow-lg"
                        >
                          <UserCircle size={80} className="text-blue-400/30 mt-1" />
                          <div className="absolute inset-0 bg-blue-600/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                            <Camera size={24} className="text-white" />
                          </div>
                        </div>
                        <div className="text-center space-y-1">
                          <div className="font-muol text-sm text-white text-clear">{currentStudent?.name}</div>
                          <div className="text-[11px] text-white/40">Student ID: {currentStudent?.studentId}</div>
                          <div className="inline-block px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] text-emerald-400 font-bold mt-2">ថ្នាក់៖ {currentStudent?.grade}</div>
                        </div>
                        <div className="w-full h-px bg-white/5 my-2"></div>
                        <button onClick={() => setAppMode('landing')} className="w-full py-3 bg-rose-500/10 text-rose-500 rounded-xl text-[10px] font-muol flex items-center justify-center gap-2 hover:bg-rose-500 hover:text-white transition-all shadow-lg">
                          ចាកចេញពីប្រព័ន្ធ <LogOut size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Main Area */}
              <div className="flex flex-1 overflow-hidden">
                {/* Sidebar Menu */}
                <div className="w-64 border-r border-white/10 flex flex-col py-8 bg-black/10">
                  {[
                    { id: 'home', label: 'ទំព័រដើម', icon: <Home size={20} /> },
                    { id: 'curriculum', label: 'កម្មវិធីសិក្សា', icon: <Book size={20} /> },
                    { id: 'youth', label: 'កម្មវិធីយុវជន', icon: <Layout size={20} /> },
                    { id: 'results', label: 'លទ្ធផលសិក្សា', icon: <FileText size={20} /> }
                  ].map((item) => (
                    <button 
                      key={item.id}
                      onClick={() => setStudentTab(item.id)}
                      className={`sidebar-item flex items-center gap-4 px-8 py-5 font-muol text-[11px] text-clear ${studentTab === item.id ? 'active' : ''}`}
                    >
                      <span className={studentTab === item.id ? 'text-blue-400' : 'text-inherit'}>{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Content Panel */}
                <div className="flex-1 overflow-y-auto p-10 relative">
                  {studentTab === 'home' && (
                    <div className="space-y-8 animate-in slide-in-from-right-10 duration-500">
                      <div className="space-y-1">
                         <h3 className="font-muol text-lg text-white text-clear tracking-wide opacity-90">សូមស្វាគម៍មកកាន់ប្រព័ន្ធសិក្សា DIGITAL</h3>
                         <div className="w-16 h-0.5 bg-blue-600 rounded-full shadow-[0_0_10px_#3b82f6]"></div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
                        <div className="p-8 bg-blue-600/10 border border-blue-500/20 rounded-[2rem] hover:bg-blue-600/15 transition-all group">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-blue-500/20 rounded-2xl group-hover:scale-110 transition-transform"><Activity className="text-blue-400" /></div>
                            <h4 className="font-muol text-xs text-white text-clear">វត្តមានសរុបរបស់អ្នក</h4>
                          </div>
                          <p className="text-[13px] text-white/70">ចំនួនអវត្តមានបច្ចុប្បន្ន៖ <span className="text-rose-500 font-bold text-lg ml-2">{currentStudent?.absentCount || 0} ដង</span></p>
                        </div>
                        <div className="p-8 bg-emerald-600/10 border border-emerald-500/20 rounded-[2rem] hover:bg-emerald-600/15 transition-all group">
                          <div className="flex items-center gap-4 mb-6">
                            <div className="p-3 bg-emerald-500/20 rounded-2xl group-hover:scale-110 transition-transform"><Sparkles className="text-emerald-400" /></div>
                            <h4 className="font-muol text-xs text-white text-clear">ពិន្ទុអាកប្បកិរិយា</h4>
                          </div>
                          <p className="text-[13px] text-white/70">ស្ថានភាពសិក្សា៖ <span className="text-emerald-400 font-bold text-lg ml-2">ល្អប្រសើរ</span></p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Placeholder for other tabs */}
                  {studentTab !== 'home' && (
                     <div className="flex flex-col items-center justify-center h-full space-y-6 text-center animate-in fade-in duration-500 pb-20">
                        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                          <Zap size={32} className="text-blue-400 animate-pulse" />
                        </div>
                        <h3 className="font-muol text-lg text-white/40">ទិន្នន័យកំពុងត្រូវបានរៀបចំ...</h3>
                     </div>
                  )}
                </div>
              </div>
            </div>

            {/* EXTERNAL FOOTER FOR STUDENT PORTAL */}
            <div className="w-full max-w-6xl flex flex-col items-center pb-8 animate-in fade-in duration-700">
               <div className="flex gap-6 mb-4">
                 <button className="btn-social p-3 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all"><Share2 size={22} className="text-white"/></button>
                 <button className="btn-social p-3 rounded-2xl border border-white/5 bg-white/5 hover:bg-sky-500/20 transition-all"><Send size={22} className="text-sky-400"/></button>
               </div>
               <div className="text-center">
                 <p className="font-muol text-[11px] text-white/50 tracking-wider mb-2">
                   " នវានុវត្តន៍ឌីជីថល៖ បង្កើតអនាគតគ្មានដែនកំណត់ជាមួយបច្ចេកវិទ្យា ២០២៧ "
                 </p>
                 <p className="font-muol text-[10px] text-blue-500/60 uppercase">រៀបចំដោយយុវជន VMC វិសស</p>
               </div>
            </div>
          </div>
        )}

        {/* ADMIN DASHBOARD (ORIGINAL STYLE) */}
        {appMode === 'admin_dashboard' && (
          <div className="relative z-10 p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 flex-1">
            <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/10 backdrop-blur-xl shadow-2xl">
               <div className="flex items-center gap-4">
                 <div className="p-3 bg-blue-600 rounded-xl shadow-[0_0_15px_rgba(59,130,246,0.5)]"><ShieldCheck size={24}/></div>
                 <h2 className="font-muol text-sm text-clear">Dashboard គ្រប់គ្រង</h2>
               </div>
               
               <div className="flex bg-white/5 p-1 rounded-xl relative overflow-hidden">
                  <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-blue-600 rounded-lg transition-transform duration-300 ${adminTab === 'list' ? 'translate-x-full' : 'translate-x-0'}`}></div>
                  <button onClick={()=>setAdminTab('home')} className={`relative z-10 px-6 py-2 font-muol text-[10px] transition-colors ${adminTab === 'home' ? 'text-white' : 'text-white/40'}`}>ទំព័រដើម</button>
                  <button onClick={()=>setAdminTab('list')} className={`relative z-10 px-6 py-2 font-muol text-[10px] transition-colors ${adminTab === 'list' ? 'text-white' : 'text-white/40'}`}>បញ្ជីសិស្ស</button>
               </div>

               <button onClick={()=>setAppMode('landing')} className="p-3 bg-rose-500/20 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all"><LogOut size={20}/></button>
            </div>

            {adminTab === 'home' ? (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'សិស្សសរុប', val: students.length },
                    { label: 'សិស្សប្រុស', val: students.filter(s=>s.gender==='ប្រុស').length },
                    { label: 'សិស្សស្រី', val: students.filter(s=>s.gender==='ស្រី').length },
                    { label: 'អនឡាញ', val: 'សកម្ម' }
                  ].map((s, i) => (
                    <div key={i} className="bg-white/5 p-6 rounded-2xl border border-white/5 hover:border-blue-500/20 transition-all">
                      <div className="text-white/40 text-[10px] font-bold uppercase mb-2 text-clear">{s.label}</div>
                      <div className="text-3xl font-muol text-clear">{s.val}</div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white/5 p-8 rounded-[2rem] border border-white/5">
                    <h3 className="font-muol text-xs mb-8 flex items-center gap-2 text-clear"><BarChart3 size={16}/> ស្ថិតិវត្តមានប្រចាំសប្តាហ៍</h3>
                    <div className="flex items-end justify-between h-48 px-4 gap-4">
                      {['ចន្ទ', 'អង្គារ', 'ពុធ', 'ព្រហ', 'សុក្រ', 'សៅរ៍', 'អាទិត្យ'].map((day, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-3 group">
                          <div className="w-full bg-blue-600/30 border-t-2 border-blue-400 rounded-t-md transition-all group-hover:bg-blue-600/60" style={{ height: `${[85, 65, 90, 75, 95, 30, 20][i]}%` }}></div>
                          <span className="text-[10px] text-white/40">{day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 flex flex-col justify-center">
                    <h3 className="font-muol text-xs mb-6 flex items-center gap-2 text-clear"><MessageCircle size={16}/> ផ្ញើសារជូនអាណាព្យាបាល</h3>
                    <div className="space-y-4">
                      <button onClick={()=>{setMsgChannel('Telegram'); setShowMsgModal(true)}} className="btn-msg w-full p-4 rounded-xl flex items-center justify-between text-blue-400 font-muol text-[10px]">
                        Telegram <Send size={18}/>
                      </button>
                      <button onClick={()=>{setMsgChannel('Messenger'); setShowMsgModal(true)}} className="btn-msg w-full p-4 rounded-xl flex items-center justify-between text-sky-400 font-muol text-[10px]">
                        Messenger <MessageSquareShare size={18}/>
                      </button>
                    </div>
                  </div>
                </div>

                {/* External Footer Logic for Admin Dashboard */}
                <div className="flex flex-col items-center pt-8 pb-12">
                   <div className="flex gap-4 mb-6">
                     <button className="btn-social p-3 rounded-2xl bg-white/5 border border-white/5"><Facebook size={20} className="text-blue-500"/></button>
                     <button className="btn-social p-3 rounded-2xl bg-white/5 border border-white/5"><Share2 size={20}/></button>
                     <button className="btn-social p-3 rounded-2xl bg-white/5 border border-white/5"><Send size={20} className="text-sky-400"/></button>
                   </div>
                   <div className="text-center">
                     <p className="font-muol text-[11px] text-white/40 tracking-widest mb-2">" នវានុវត្តន៍ឌីជីថល៖ បង្កើតអនាគតគ្មានដែនកំណត់ជាមួយបច្ចេកវិទ្យា ២០២៧ "</p>
                     <p className="font-muol text-[10px] text-blue-500/40 uppercase">រៀបចំដោយយុវជន VMC វិសស</p>
                   </div>
                </div>
              </div>
            ) : (
              <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 min-h-[500px] shadow-2xl backdrop-blur-xl">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="font-muol text-clear">បញ្ជីសិស្សានុសិស្ស</h2>
                  <button onClick={()=>{setEditingStudent(null); setNewStudent({name:'', gender:'ប្រុស', grade:'', studentId:'', absentCount:0}); setShowAddModal(true)}} className="px-6 py-3 bg-blue-600 rounded-xl font-muol text-[10px] flex items-center gap-2 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"><Plus size={16}/> បន្ថែមថ្មី</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="text-[10px] text-white/30 uppercase border-b border-white/10">
                      <tr>
                        <th className="pb-4 px-4">ឈ្មោះ</th>
                        <th className="pb-4 px-4">ID</th>
                        <th className="pb-4 px-4">ភេទ</th>
                        <th className="pb-4 px-4">ថ្នាក់</th>
                        <th className="pb-4 px-4 text-right">សកម្មភាព</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map(s => (
                        <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-4 px-4 font-bold text-clear">{s.name}</td>
                          <td className="py-4 px-4 text-blue-400 font-mono">{s.studentId}</td>
                          <td className="py-4 px-4">{s.gender}</td>
                          <td className="py-4 px-4 text-emerald-400">{s.grade || '---'}</td>
                          <td className="py-4 px-4 text-right space-x-2">
                            <button onClick={()=>openEditModal(s)} className="p-2 text-sky-400 hover:scale-110 transition-transform"><Edit2 size={16}/></button>
                            <button onClick={()=>handleDeleteStudent(s.id)} className="p-2 text-rose-500 hover:scale-110 transition-transform"><Trash2 size={16}/></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODALS */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
           <div className="bg-[#0a0f1e] p-10 rounded-[2.5rem] border border-white/10 w-full max-w-md animate-in zoom-in-95 duration-300 shadow-2xl">
              <h2 className="font-muol mb-8 text-blue-400 text-clear">{editingStudent ? 'កែសម្រួលព័ត៌មាន' : 'បញ្ចូលព័ត៌មានសិស្ស'}</h2>
              <form onSubmit={handleAddOrUpdateStudent} className="space-y-4">
                <input type="text" required placeholder="ឈ្មោះពេញ" value={newStudent.name} onChange={e=>setNewStudent({...newStudent, name:e.target.value})} className="digital-input w-full" />
                <input type="text" required placeholder="អត្តសញ្ញាណ ID" value={newStudent.studentId} onChange={e=>setNewStudent({...newStudent, studentId:e.target.value})} className="digital-input w-full" />
                <input type="text" required placeholder="ថ្នាក់ (ឧទាហរណ៍៖ ១២អា១)" value={newStudent.grade} onChange={e=>setNewStudent({...newStudent, grade:e.target.value})} className="digital-input w-full" />
                <select value={newStudent.gender} onChange={e=>setNewStudent({...newStudent, gender:e.target.value})} className="digital-input w-full appearance-none">
                  <option value="ប្រុស">ប្រុស</option>
                  <option value="ស្រី">ស្រី</option>
                </select>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={()=>{setShowAddModal(false); setEditingStudent(null);}} className="flex-1 p-4 bg-white/5 rounded-xl font-muol text-[10px]">បោះបង់</button>
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="flex-1 p-4 bg-blue-600 rounded-xl font-muol text-[10px] hover:shadow-[0_0_15px_rgba(59,130,246,0.5)] transition-all flex items-center justify-center gap-2"
                  >
                    {isSaving ? <Zap size={16} className="animate-spin" /> : 'រក្សាទុក'}
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}

      {showMsgModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
           <div className="bg-[#0a0f1e] p-10 rounded-[2.5rem] border border-white/10 w-full max-w-md animate-in slide-in-from-bottom-10 duration-300 shadow-2xl">
              <h2 className="font-muol mb-6 flex items-center gap-2 text-sky-400 text-clear"><Send size={20}/> ផ្ញើសារតាម {msgChannel}</h2>
              <textarea rows="5" placeholder="សរសេរអត្ថបទទីនេះ..." value={messageContent} onChange={e=>setMessageContent(e.target.value)} className="digital-input w-full resize-none h-40" />
              <div className="flex gap-4 mt-6">
                <button onClick={()=>setShowMsgModal(false)} className="flex-1 p-4 bg-white/5 rounded-xl font-muol text-[10px]">បិទ</button>
                <button onClick={handleSendMessage} className="flex-1 p-4 bg-blue-600 rounded-xl font-muol text-[10px] flex items-center justify-center gap-2"><Send size={16}/> បញ្ជូន</button>
              </div>
           </div>
        </div>
      )}

      {/* Global Footer (Subtle) */}
      <div className="fixed bottom-6 w-full text-center pointer-events-none opacity-20 z-0">
         <p className="font-muol text-[8px] tracking-[0.2em] uppercase">VMC Digital Innovation Platform v2.0</p>
      </div>
    </div>
  );
}