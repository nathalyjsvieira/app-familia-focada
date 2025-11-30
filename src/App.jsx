import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot, collection, addDoc, query } from 'firebase/firestore';
import { 
  CheckCircle, Trophy, Activity, BookOpen, Ban, Apple, Salad, Users, 
  Droplets, Moon, Lock, LogOut, Camera, Image as ImageIcon, Utensils, 
  ChevronRight, ChevronLeft, Sparkles, X, Calendar as CalendarIcon 
} from 'lucide-react';

// --- 1. CONFIGURAÇÃO DO FIREBASE ---
// Mantenha suas chaves aqui
const firebaseConfig = {
  apiKey: "AIzaSyDix-PBt5Hm2JRjtZvqIfRvhuYgyWjGxLQ",
  authDomain: "familiafocada.firebaseapp.com",
  projectId: "familiafocada",
  storageBucket: "familiafocada.firebasestorage.app",
  messagingSenderId: "807876162698",
  appId: "1:807876162698:web:23d04746acc32661642973",
  measurementId: "G-8TRLZZCEYY"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- 2. DADOS DOS USUÁRIOS E HÁBITOS ---
const USERS = [
  { id: 'samuel', name: 'Samuel', pass: 'samuka', avatar: '👨🏻', color: 'bg-blue-100 text-blue-600' },
  { id: 'isaac', name: 'Isaac', pass: 'poto', avatar: '🧒🏻', color: 'bg-orange-100 text-orange-600' },
  { id: 'celly', name: 'Celly', pass: 'yesvistos', avatar: '👩🏻', color: 'bg-purple-100 text-purple-600' },
  { id: 'nathaly', name: 'Nathaly', pass: 'nathvics', avatar: '👧🏻', color: 'bg-pink-100 text-pink-600' }
];

const HABITS = [
  { id: 'acucar', label: 'Zero Açúcar', sub: 'Sem doces/refri', icon: Ban, color: 'text-red-500', bg: 'bg-red-50' },
  { id: 'fruta', label: 'Comer Fruta', sub: 'Pelo menos 1 un.', icon: Apple, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { id: 'salada', label: 'Vegetais', sub: 'Salada no almoço', icon: Salad, color: 'text-green-600', bg: 'bg-green-50' },
  { id: 'agua', label: 'Hidratação', sub: 'Meta: 2 Litros', icon: Droplets, color: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'caminhada', label: 'Treino', sub: 'Caminhada/Exercício', icon: Activity, color: 'text-orange-500', bg: 'bg-orange-50' },
  { id: 'telas', label: 'Detox Telas', sub: 'Menos celular', icon: Lock, color: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'familia', label: 'Família', sub: 'Tempo juntos', icon: Users, color: 'text-pink-500', bg: 'bg-pink-50' },
  { id: 'leitura', label: 'Estudo', sub: '30 min leitura', icon: BookOpen, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'sono', label: 'Sono', sub: 'Dormir cedo', icon: Moon, color: 'text-slate-600', bg: 'bg-slate-100' },
];

// --- 3. FUNÇÕES UTILITÁRIAS ---
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = (err) => reject(err);
    };
  });
};

const formatDateKey = (date) => {
  return date.toLocaleDateString('pt-BR');
};

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [onClose]);
  
  const bgColor = type === 'success' ? 'bg-slate-800' : 'bg-red-500';
  
  return (
    <div className={`fixed top-4 left-1/2 -translate-x-1/2 ${bgColor} text-white px-6 py-3 rounded-full shadow-xl z-50 flex items-center gap-2 animate-fade-in-down transition-all`}>
      {type === 'success' ? <CheckCircle size={16} className="text-emerald-400" /> : <X size={16} />}
      <span className="text-sm font-semibold">{message}</span>
    </div>
  );
};

// --- 4. TELAS E COMPONENTES ---

const LoginScreen = ({ onLogin }) => {
  const [selectedUser, setSelectedUser] = useState(USERS[0]);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (selectedUser.pass === password.trim()) {
      onLogin(selectedUser);
    } else {
      setError('Senha incorreta!');
      setTimeout(() => setError(''), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-teal-800 flex flex-col items-center justify-center p-6 text-white font-sans">
      <div className="w-full max-w-sm bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="bg-white p-4 rounded-2xl shadow-lg">
            <Users className="text-emerald-600" size={40} />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-center mb-1">Família Focada</h1>
        <p className="text-emerald-100 text-center text-sm mb-8">Desafio de Dezembro</p>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-200 ml-1 mb-2 block">Quem é você?</label>
            <div className="grid grid-cols-4 gap-2 mb-4">
              {USERS.map(u => (
                <button
                  key={u.id}
                  onClick={() => { setSelectedUser(u); setError(''); setPassword(''); }}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    selectedUser.id === u.id ? 'bg-white text-emerald-800 scale-105 shadow-md' : 'hover:bg-white/10 text-emerald-100'
                  }`}
                >
                  <span className="text-2xl">{u.avatar}</span>
                  <span className="text-[10px] font-bold">{u.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <input
              type="password"
              placeholder={`Senha do ${selectedUser.name}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-emerald-200/50 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-all text-center tracking-widest"
            />
          </div>

          {error && <div className="text-red-300 text-xs font-bold text-center bg-red-900/30 py-2 rounded-lg animate-pulse">{error}</div>}

          <button
            onClick={handleLogin}
            className="w-full bg-white text-emerald-800 font-bold py-4 rounded-xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2 mt-4"
          >
            Entrar <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CalendarModal = ({ isOpen, onClose, history, onSelectDate, currentSelectedDate }) => {
  if (!isOpen) return null;

  const generateDecemberDays = () => {
    const days = [];
    const year = 2025;
    const month = 11; // Dezembro
    const date = new Date(year, month, 1);
    const startDay = date.getDay(); 
    
    for (let i = 0; i < startDay; i++) days.push(null);
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const days = generateDecemberDays();
  const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl scale-100" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon className="text-emerald-600" /> Dezembro 2025
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((d, i) => <div key={i} className="text-center text-xs font-bold text-slate-400 py-2">{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((date, idx) => {
            if (!date) return <div key={idx} />;
            const dateStr = formatDateKey(date);
            const dayData = history[dateStr] || {};
            const count = Object.values(dayData).filter(Boolean).length;
            const isSelected = dateStr === currentSelectedDate;
            const isFuture = date > new Date();

            return (
              <button
                key={idx}
                disabled={isFuture}
                onClick={() => { onSelectDate(dateStr); onClose(); }}
                className={`
                  relative h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all
                  ${isSelected ? 'bg-slate-800 text-white ring-2 ring-emerald-400' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'}
                  ${isFuture ? 'opacity-30 cursor-not-allowed' : ''}
                  ${count > 0 && !isSelected ? 'border border-emerald-200 bg-emerald-50 text-emerald-700' : ''}
                `}
              >
                {date.getDate()}
                {count > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] text-white shadow-sm">
                    {count}
                  </div>
                )}
              </button>
            );
          })}
        </div>
        
        <div className="mt-6 flex justify-between items-center text-xs text-slate-400 px-2">
          <div className="flex items-center gap-1"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> Check-in feito</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 bg-slate-800 rounded-full"></div> Visualizando</div>
        </div>
      </div>
    </div>
  );
};

// --- 5. COMPONENTE PRINCIPAL (APP) ---
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('family_user_v2');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState('hoje');
  const [todayKey, setTodayKey] = useState(formatDateKey(new Date()));
  const [allData, setAllData] = useState({});
  const [photos, setPhotos] = useState([]);
  const [notification, setNotification] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const fileInputRef = useRef(null);
  
  const [menu, setMenu] = useState({
    segunda: { cafe: '', almoco: '', jantar: '' },
    terca: { cafe: '', almoco: '', jantar: '' },
    quarta: { cafe: '', almoco: '', jantar: '' },
    quinta: { cafe: '', almoco: '', jantar: '' },
    sexta: { cafe: '', almoco: '', jantar: '' },
    sabado: { cafe: '', almoco: '', jantar: '' },
    domingo: { cafe: '', almoco: '', jantar: '' },
  });

  useEffect(() => {
    const unsubData = onSnapshot(collection(db, 'family_data_v2'), (snapshot) => {
      const data = {};
      snapshot.forEach(doc => { data[doc.id] = doc.data(); });
      setAllData(data);
      if (currentUser && data[currentUser.id]?.menu) {
        setMenu(data[currentUser.id].menu);
      }
    });

    const qPhotos = query(collection(db, 'family_photos_v2')); 
    const unsubPhotos = onSnapshot(qPhotos, (snapshot) => {
      const photoList = [];
      snapshot.forEach(doc => photoList.push({ id: doc.id, ...doc.data() }));
      photoList.sort((a, b) => b.timestamp - a.timestamp);
      setPhotos(photoList);
    });

    return () => { unsubData(); unsubPhotos(); };
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('family_user_v2', JSON.stringify(currentUser));
    else localStorage.removeItem('family_user_v2');
  }, [currentUser]);

  const navigateDay = (offset) => {
    const [day, month, year] = todayKey.split('/').map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + offset);
    setTodayKey(formatDateKey(date));
  };

  const getDayLabel = () => {
    const today = formatDateKey(new Date());
    const [day, month, year] = todayKey.split('/').map(Number);
    const viewDate = new Date(year, month - 1, day);
    const realDate = new Date();
    
    viewDate.setHours(0,0,0,0);
    const yesterday = new Date();
    yesterday.setDate(realDate.getDate() - 1);
    yesterday.setHours(0,0,0,0);

    if (todayKey === today) return 'Hoje';
    if (viewDate.getTime() === yesterday.getTime()) return 'Ontem';
    return todayKey.substring(0, 5); 
  };

  const isToday = todayKey === formatDateKey(new Date());

  const showToast = (msg, type = 'success') => {
    setNotification({ msg, type });
  };

  const saveData = async (newData, type) => {
    if (!currentUser) return;
    try {
      const userDocRef = doc(db, 'family_data_v2', currentUser.id);
      const payload = {
        name: currentUser.name,
        avatar: currentUser.avatar,
        [type]: newData
      };
      await setDoc(userDocRef, payload, { merge: true });
    } catch (error) {
      console.error("Erro ao salvar", error);
    }
  };

  // --- CORREÇÃO IMPORTANTE AQUI ---
  const toggleHabit = (habitId) => {
    const userHistory = allData[currentUser.id]?.history || {};
    const todayData = userHistory[todayKey] || {};
    
    // Inverte o estado
    const isDone = !!todayData[habitId];
    const newState = !isDone; 
    
    // CORREÇÃO: Não deletamos a chave, apenas setamos como false.
    // Isso garante que o 'merge' do Firestore sobrescreva o valor antigo.
    const newDayData = { ...todayData, [habitId]: newState };
    // LINHA REMOVIDA: if (!newState) delete newDayData[habitId];
    
    const newHistory = { ...userHistory, [todayKey]: newDayData };
    
    saveData(newHistory, 'history');
    
    if (newState) {
      showToast("Hábito concluído!", 'success');
    } else {
      showToast("Check-in desfeito", 'error'); 
    }
  };

  const handleMenuChange = (day, type, value) => {
    const newMenu = { ...menu, [day]: { ...menu[day], [type]: value } };
    setMenu(newMenu);
  };

  const saveMenu = () => {
    saveData(menu, 'menu');
    showToast("Cardápio salvo!");
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const compressedImage = await compressImage(file);
      await addDoc(collection(db, 'family_photos_v2'), {
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        image: compressedImage,
        date: formatDateKey(new Date()),
        timestamp: Date.now()
      });
      showToast("Foto publicada!");
      setActiveTab('galeria');
    } catch (err) {
      alert("Erro ao enviar. Tente uma foto menor.");
    } finally {
      setIsUploading(false);
    }
  };

  if (!currentUser) return <LoginScreen onLogin={setCurrentUser} />;

  const myData = allData[currentUser.id]?.history?.[todayKey] || {};
  const myDoneCount = Object.values(myData).filter(Boolean).length;
  const progress = Math.round((myDoneCount / HABITS.length) * 100);

  const renderHome = () => (
    <div className="space-y-6 pb-24 animate-fade-in">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-6 text-white shadow-xl shadow-emerald-200 relative overflow-hidden transition-all">
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4"><Trophy size={120} /></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1 bg-white/10 w-fit px-2 py-1 rounded-full backdrop-blur-sm border border-white/10">
                  <button onClick={() => navigateDay(-1)} className="hover:bg-white/20 rounded-full p-0.5 transition-colors"><ChevronLeft size={16} className="text-emerald-50" /></button>
                  <p className="text-white text-xs font-bold uppercase tracking-wider w-20 text-center select-none">{getDayLabel()}</p>
                  <button onClick={() => navigateDay(1)} disabled={isToday} className={`hover:bg-white/20 rounded-full p-0.5 transition-colors ${isToday ? 'opacity-30 cursor-not-allowed' : ''}`}><ChevronRight size={16} className="text-emerald-50" /></button>
                </div>
                <button onClick={() => setShowCalendar(true)} className="bg-white/20 hover:bg-white/30 p-1.5 rounded-full backdrop-blur-sm border border-white/10 transition-colors" title="Ver Calendário do Mês"><CalendarIcon size={16} className="text-emerald-50" /></button>
              </div>
              <h2 className="text-2xl font-bold">Olá, {currentUser.name}!</h2>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm"><span className="text-2xl font-bold">{progress}%</span></div>
            </div>
          </div>
          <div className="h-3 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm"><div className="h-full bg-white transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(255,255,255,0.5)]" style={{ width: `${progress}%` }} /></div>
          <div className="flex justify-between items-end mt-2">
             <p className="text-xs text-emerald-100">{myDoneCount} de {HABITS.length} hábitos concluídos</p>
             {!isToday && <button onClick={() => setTodayKey(formatDateKey(new Date()))} className="text-[10px] bg-white text-emerald-800 px-2 py-1 rounded-full font-bold shadow-sm hover:scale-105 transition-transform">Voltar para Hoje</button>}
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-bold text-slate-700 mb-3 px-2 flex justify-between items-center">
          <span>Metas de {getDayLabel()}</span>
          {!isToday && <span className="text-xs font-normal text-amber-600 bg-amber-50 px-2 py-1 rounded-md">Editando Histórico</span>}
        </h3>
        <div className="grid gap-3">
          {HABITS.map(habit => {
            const isDone = !!myData[habit.id];
            return (
              <button
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all duration-200 border-2 group ${
                  isDone 
                    ? 'bg-white border-emerald-500 shadow-emerald-100 shadow-md' 
                    : 'bg-white border-transparent hover:border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl transition-colors ${isDone ? 'bg-emerald-100 text-emerald-600' : `${habit.bg} ${habit.color}`}`}>
                    <habit.icon size={24} strokeWidth={2.5} />
                  </div>
                  <div className="text-left">
                    <div className={`font-bold text-sm ${isDone ? 'text-slate-800' : 'text-slate-600'}`}>{habit.label}</div>
                    <div className="text-xs text-slate-400 font-medium">{habit.sub}</div>
                  </div>
                </div>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isDone ? 'bg-emerald-500 scale-110 rotate-0' : 'bg-slate-100 scale-100 -rotate-90'
                }`}>
                  {isDone ? <CheckCircle size={18} className="text-white" /> : <div className="w-3 h-3 rounded-full bg-slate-300" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderMenu = () => (
    <div className="space-y-4 pb-24 animate-fade-in">
      <div className="flex justify-between items-center px-2">
        <h2 className="text-2xl font-bold text-slate-800">Cardápio Semanal</h2>
        <button onClick={saveMenu} className="text-xs font-bold bg-slate-800 text-white px-3 py-1.5 rounded-full active:scale-95 transition-transform">Salvar Alterações</button>
      </div>
      {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'].map(day => (
        <div key={day} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-bold text-emerald-700 capitalize mb-4 flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"/> {day}</h3>
          <div className="space-y-3">
            {['cafe', 'almoco', 'jantar'].map(meal => (
              <div key={meal} className="flex gap-3 items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase w-12 pt-2.5">{meal === 'cafe' ? 'Manhã' : meal}</span>
                <input value={menu[day][meal] || ''} onChange={(e) => handleMenuChange(day, meal, e.target.value)} placeholder="Planeje aqui..." className="flex-1 text-sm p-2 bg-slate-50 rounded-lg border-b-2 border-transparent focus:border-emerald-400 focus:bg-white outline-none transition-all"/>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderRanking = () => {
    const rankingData = USERS.map(user => {
      const userData = allData[user.id]?.history || {};
      let checks = 0;
      let walks = 0;
      Object.values(userData).forEach(day => {
        checks += Object.values(day).filter(Boolean).length; // Conta apenas true
        if (day.caminhada) walks++;
      });
      return { ...user, checks, walks };
    }).sort((a, b) => b.checks - a.checks);

    const leader = rankingData[0];

    return (
      <div className="space-y-6 pb-24 animate-fade-in">
        <h2 className="text-2xl font-bold text-slate-800 px-2">Placar da Família</h2>
        <div className="bg-yellow-50 border border-yellow-100 rounded-3xl p-6 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400" />
          <Sparkles className="absolute top-4 right-4 text-yellow-400 animate-pulse" />
          <div className="text-6xl mb-2">{leader.avatar}</div>
          <div className="font-bold text-yellow-800 text-lg">{leader.name} está liderando!</div>
          <div className="text-sm text-yellow-600 font-medium">{leader.checks} hábitos concluídos</div>
        </div>
        <div className="grid gap-3">
          {rankingData.map((user, idx) => (
            <div key={user.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
              <div className="font-bold text-slate-300 text-lg w-6">#{idx + 1}</div>
              <div className="text-3xl">{user.avatar}</div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1"><span className="font-bold text-slate-800">{user.name}</span><span className="text-emerald-600 font-bold">{user.checks} pts</span></div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${idx === 0 ? 'bg-yellow-400' : 'bg-emerald-500'}`} style={{ width: `${(user.checks / Math.max(1, leader.checks)) * 100}%` }} /></div>
                <div className="flex gap-3 mt-1 text-xs text-slate-400"><span className="flex items-center gap-1"><Activity size={10} /> {user.walks} treinos</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderGallery = () => (
    <div className="pb-24 animate-fade-in relative h-full">
      <div className="flex justify-between items-center mb-4 px-2"><h2 className="text-2xl font-bold text-slate-800">Galeria</h2></div>
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-slate-400"><ImageIcon size={48} className="mb-2 opacity-50" /><p>Nenhuma foto ainda.</p><p className="text-sm">Seja o primeiro a postar!</p></div>
      ) : (
        <div className="space-y-6">
          {photos.map(photo => (
            <div key={photo.id} className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
              <div className="p-3 flex items-center gap-3">
                <span className="text-2xl bg-slate-50 p-1 rounded-full">{photo.userAvatar}</span>
                <div><div className="font-bold text-sm text-slate-800 leading-tight">{photo.userName}</div><div className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">{photo.date}</div></div>
              </div>
              <img src={photo.image} alt="Post" className="w-full h-auto max-h-96 object-cover bg-slate-50" loading="lazy" />
              <div className="p-3"><p className="text-sm text-slate-600">Registro do desafio 📸</p></div>
            </div>
          ))}
        </div>
      )}
      <div className="fixed bottom-24 right-6 z-30">
        <button onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="bg-slate-900 text-white p-4 rounded-full shadow-2xl shadow-slate-900/50 hover:scale-110 active:scale-95 transition-all">
          {isUploading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : <Camera size={24} />}
        </button>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload}/>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 mx-auto max-w-md relative shadow-2xl flex flex-col overflow-hidden">
      {notification && <Toast message={notification.msg} type={notification.type} onClose={() => setNotification(null)} />}
      <CalendarModal isOpen={showCalendar} onClose={() => setShowCalendar(false)} history={allData[currentUser.id]?.history || {}} onSelectDate={(date) => setTodayKey(date)} currentSelectedDate={todayKey}/>
      <div className="bg-white px-5 py-3 flex justify-between items-center sticky top-0 z-20 border-b border-slate-100/50 backdrop-blur-md bg-white/80">
        <div className="flex items-center gap-2"><span className={`text-2xl p-1 rounded-lg ${currentUser.color || 'bg-slate-100'}`}>{currentUser.avatar}</span><span className="font-bold text-slate-800 text-sm">Família Focada</span></div>
        <button onClick={() => setCurrentUser(null)} className="p-2 text-slate-400 hover:text-red-500 transition-colors"><LogOut size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar p-4 bg-slate-50">
        {activeTab === 'hoje' && renderHome()}
        {activeTab === 'menu' && renderMenu()}
        {activeTab === 'ranking' && renderRanking()}
        {activeTab === 'galeria' && renderGallery()}
      </div>
      <div className="absolute bottom-0 w-full bg-white border-t border-slate-100 px-4 py-2 pb-6 flex justify-around items-center shadow-[0_-10px_40px_rgba(0,0,0,0.03)] z-20">
        {[
          { id: 'hoje', icon: CheckCircle, label: 'Hoje' },
          { id: 'menu', icon: Utensils, label: 'Menu' },
          { id: 'galeria', icon: ImageIcon, label: 'Fotos' },
          { id: 'ranking', icon: Trophy, label: 'Ranking' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`relative flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all duration-300 ${activeTab === tab.id ? 'text-emerald-600 -translate-y-2' : 'text-slate-300 hover:text-slate-400'}`}>
            <div className={`p-2 rounded-xl transition-all duration-300 ${activeTab === tab.id ? 'bg-emerald-50' : 'bg-transparent'}`}><tab.icon size={24} strokeWidth={activeTab === tab.id ? 2.5 : 2} /></div>
            <span className={`text-[10px] font-bold absolute -bottom-2 transition-all duration-300 ${activeTab === tab.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}