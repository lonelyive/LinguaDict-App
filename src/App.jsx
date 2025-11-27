import React, { useState, useEffect, useRef } from 'react';
import { 
  Book, 
  Brain, 
  Home, 
  Volume2, 
  ChevronRight, 
  Check, 
  X, 
  Trophy, 
  Flame, 
  Search,
  ArrowLeft,
  AlertCircle,
  Zap,
  Loader2,
  ExternalLink,
  Cloud,
  Globe,
  Medal,
  Star,
  Quote
} from 'lucide-react';

// --- 1. 初始数据与常量 ---

const INITIAL_VOCAB_DATA = {
  mistakes: {
    id: 'mistakes',
    title: "我的错题本",
    icon: <AlertCircle size={20} />,
    color: "bg-red-500",
    description: "需要重点复习的单词",
    words: [] 
  },
  achievements: {
    id: 'achievements',
    title: "我的成就",
    icon: <Medal size={20} />,
    color: "bg-yellow-500",
    description: "挑战中征服的单词",
    words: []
  }
};

const DAILY_QUOTE = {
  text: "Success is the sum of small efforts repeated day in and day out.",
  author: "Robert Collier",
  translation: "成功是日复一日积累的小努力的总和。"
};

// 难度分级题库
const CHALLENGE_POOL = [
  // Level 1: 初级 (日常/CET-4)
  { word: "Ambition", trans: "雄心，野心", level: 1 },
  { word: "Benefit", trans: "利益，好处", level: 1 },
  { word: "Courage", trans: "勇气", level: 1 },
  { word: "Diligent", trans: "勤勉的", level: 1 },
  { word: "Emotion", trans: "情绪，情感", level: 1 },
  { word: "Fortune", trans: "财富，运气", level: 1 },
  { word: "Genuine", trans: "真实的，真诚的", level: 1 },
  { word: "Harvest", trans: "收获", level: 1 },
  { word: "Inspire", trans: "鼓舞，灵感", level: 1 },
  { word: "Journey", trans: "旅程", level: 1 },
  { word: "Knowledge", trans: "知识", level: 1 },
  { word: "Liberty", trans: "自由", level: 1 },
  { word: "Modest", trans: "谦虚的", level: 1 },
  { word: "Nervous", trans: "紧张的", level: 1 },
  { word: "Optimist", trans: "乐观主义者", level: 1 },
  { word: "Passion", trans: "激情", level: 1 },
  { word: "Reliable", trans: "可靠的", level: 1 },
  { word: "Sensible", trans: "明智的", level: 1 },
  { word: "Talent", trans: "天赋", level: 1 },
  { word: "Unique", trans: "独特的", level: 1 },
  
  // Level 2: 中级 (雅思/CET-6)
  { word: "Resilience", trans: "韧性，恢复力", level: 2 },
  { word: "Serendipity", trans: "意外发现珍宝的运气", level: 2 },
  { word: "Ephemeral", trans: "短暂的", level: 2 },
  { word: "Ebullient", trans: "热情奔放的", level: 2 },
  { word: "Kinetic", trans: "运动的，活跃的", level: 2 },
  { word: "Ubiquitous", trans: "无所不在的", level: 2 },
  { word: "Benevolent", trans: "仁慈的", level: 2 },
  { word: "Candid", trans: "坦率的，公正的", level: 2 },
  { word: "Empathy", trans: "同理心", level: 2 },
  { word: "Frugal", trans: "节俭的", level: 2 },
  { word: "Ambiguous", trans: "模棱两可的", level: 2 },
  { word: "Aesthetic", trans: "审美的", level: 2 },
  { word: "Alacrity", trans: "乐意，敏捷", level: 2 },
  { word: "Articulate", trans: "清晰表达的", level: 2 },
  { word: "Coherent", trans: "连贯的", level: 2 },
  
  // Level 3: 高级 (GRE/专八)
  { word: "Obfuscate", trans: "使模糊，使困惑", level: 3 },
  { word: "Cacophony", trans: "刺耳的声音，杂音", level: 3 },
  { word: "Garrulous", trans: "絮叨的，多嘴的", level: 3 },
  { word: "Harangue", trans: "高谈阔论，长篇大论", level: 3 },
  { word: "Iconoclast", trans: "特立独行的人", level: 3 },
  { word: "Juxtapose", trans: "把…并列", level: 3 },
  { word: "Laconic", trans: "简洁的，言简意赅的", level: 3 },
  { word: "Mellifluous", trans: "声音甜美的，悦耳的", level: 3 },
  { word: "Nefarious", trans: "邪恶的，穷凶极恶的", level: 3 },
  { word: "Obsequious", trans: "谄媚的，奉承的", level: 3 },
  { word: "Pernicious", trans: "有害的，恶性的", level: 3 },
  { word: "Quixotic", trans: "堂吉诃德式的", level: 3 },
  { word: "Recalcitrant", trans: "顽抗的，不顺从的", level: 3 },
  { word: "Sycophant", trans: "马屁精", level: 3 },
  { word: "Taciturn", trans: "沉默寡言的", level: 3 },
  { word: "Vacillate", trans: "犹豫不决，摇摆", level: 3 }
];

// --- 2. 工具函数 ---

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }
};

const getAchievementLevel = (count) => {
  if (count >= 50) return { title: "单词大师", color: "text-purple-600", bg: "bg-purple-100" };
  if (count >= 20) return { title: "黄金学者", color: "text-yellow-600", bg: "bg-yellow-100" };
  if (count >= 10) return { title: "白银猎手", color: "text-gray-600", bg: "bg-gray-200" };
  if (count >= 1) return { title: "青铜新手", color: "text-orange-600", bg: "bg-orange-100" };
  return { title: "初出茅庐", color: "text-gray-400", bg: "bg-gray-100" };
};

// --- 3. 主应用组件 ---

export default function EnglishApp() {
  const [view, setView] = useState('home'); 
  const [activeCategory, setActiveCategory] = useState('mistakes');
  
  // 数据持久化
  const [vocabData, setVocabData] = useState(() => {
    const savedData = localStorage.getItem('english_app_data_final');
    return savedData ? JSON.parse(savedData) : INITIAL_VOCAB_DATA;
  });

  const [userStats, setUserStats] = useState(() => {
    const saved = localStorage.getItem('english_app_stats_final');
    return saved ? JSON.parse(saved) : { coins: 120, streak: 5, learned: 14 };
  });

  useEffect(() => {
    localStorage.setItem('english_app_data_final', JSON.stringify(vocabData));
    localStorage.setItem('english_app_stats_final', JSON.stringify(userStats));
  }, [vocabData, userStats]);

  const addCoins = (amount) => {
    setUserStats(prev => ({ ...prev, coins: prev.coins + amount }));
  };

  // 添加到错题本
  const addMistake = (wordObj) => {
    setVocabData(prev => {
      const currentMistakes = prev.mistakes.words;
      // 避免重复添加
      if (currentMistakes.some(w => w.word === wordObj.word)) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          words: [wordObj, ...currentMistakes]
        }
      };
    });
  };

  // 从错题本移除
  const removeMistake = (wordId) => {
    setVocabData(prev => ({
      ...prev,
      mistakes: {
        ...prev.mistakes,
        words: prev.mistakes.words.filter(w => w.id !== wordId)
      }
    }));
  };

  // 添加到成就
  const addAchievement = (wordObj) => {
    setVocabData(prev => {
      const currentAchievements = prev.achievements?.words || [];
      // 避免重复添加
      if (currentAchievements.some(w => w.word === wordObj.word)) return prev;
      return {
        ...prev,
        achievements: {
          ...prev.achievements || INITIAL_VOCAB_DATA.achievements,
          words: [wordObj, ...currentAchievements]
        }
      };
    });
  };

  // 视图路由
  const renderView = () => {
    switch (view) {
      case 'home':
        return <HomeView setView={setView} setActiveCategory={setActiveCategory} userStats={userStats} vocabData={vocabData} />;
      case 'flashcard':
        return (
          <FlashcardView 
            category={activeCategory} 
            vocabData={vocabData} 
            onBack={() => setView('home')} 
            removeMistake={removeMistake} 
          />
        );
      case 'quiz':
        return <OnlineQuizView onBack={() => setView('home')} addCoins={addCoins} addMistake={addMistake} addAchievement={addAchievement} />;
      case 'library':
        return <LibraryView onBack={() => setView('home')} />;
      default:
        return <HomeView setView={setView} userStats={userStats} vocabData={vocabData} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans max-w-md mx-auto shadow-2xl overflow-hidden relative border-x border-gray-200">
      {/* 顶部状态栏 */}
      <header className="bg-white px-4 py-3 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center space-x-1 text-orange-500 font-bold">
          <Flame size={20} fill="currentColor" />
          <span>{userStats.streak} 天</span>
        </div>
        <div className="font-bold text-lg text-blue-600 tracking-tight flex items-center">
          <Globe size={18} className="mr-1" /> LinguaDict
        </div>
        <div className="flex items-center space-x-1 text-yellow-500 font-bold bg-yellow-50 px-2 py-1 rounded-full">
          <Trophy size={16} fill="currentColor" />
          <span>{userStats.coins}</span>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="pb-20 h-[calc(100vh-130px)] overflow-y-auto hide-scrollbar">
        {renderView()}
      </main>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-gray-200 flex justify-around py-3 pb-5 z-20">
        <NavButton icon={<Home size={24} />} label="首页" active={view === 'home'} onClick={() => setView('home')} />
        <NavButton icon={<Book size={24} />} label="在线词典" active={view === 'library'} onClick={() => setView('library')} />
        <NavButton icon={<Brain size={24} />} label="挑战" active={view === 'quiz'} onClick={() => setView('quiz')} />
      </nav>
    </div>
  );
}

// --- 4. 子视图组件 ---

// 首页
function HomeView({ setView, setActiveCategory, userStats, vocabData }) {
  const mistakeCount = vocabData.mistakes.words.length;
  const achievements = vocabData.achievements?.words || [];
  const achievementCount = achievements.length;
  const achievementLevel = getAchievementLevel(achievementCount);

  return (
    <div className="p-4 space-y-6">
      {/* 每日一句 */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Daily Quote</h3>
          <button onClick={() => speak(DAILY_QUOTE.text)} className="p-1 hover:bg-white/20 rounded-full transition">
            <Volume2 size={18} />
          </button>
        </div>
        <p className="text-lg font-medium leading-relaxed mb-2">"{DAILY_QUOTE.text}"</p>
        <p className="text-sm text-indigo-100 opacity-90">{DAILY_QUOTE.translation}</p>
      </div>

      {/* 学习入口 */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-3">我的学习</h2>
        
        <div className="grid gap-3">
            {/* 错题本 */}
            <div 
              onClick={() => { setActiveCategory('mistakes'); setView('flashcard'); }}
              className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-red-100 text-red-500 flex items-center justify-center shadow-sm shrink-0 group-hover:bg-red-500 group-hover:text-white transition-colors">
                  <AlertCircle size={24} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-800 truncate">错题本</h3>
                  {mistakeCount > 0 ? (
                    <p className="text-xs text-red-500 font-medium truncate">待复习: {mistakeCount} 个生词</p>
                  ) : (
                    <p className="text-xs text-green-500 font-medium truncate">真棒！暂无错题</p>
                  )}
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                <ChevronRight size={18} />
              </div>
            </div>

            {/* 成就 */}
            <div 
              onClick={() => { setActiveCategory('achievements'); setView('flashcard'); }}
              className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between cursor-pointer hover:shadow-md transition group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center shadow-sm shrink-0 group-hover:bg-yellow-500 group-hover:text-white transition-colors">
                  <Medal size={24} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-gray-800 truncate">我的成就</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${achievementLevel.bg} ${achievementLevel.color}`}>
                          {achievementLevel.title}
                      </span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">已征服 {achievementCount} 个单词</p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0">
                <ChevronRight size={18} />
              </div>
            </div>
        </div>

        {/* 空状态引导 */}
        {mistakeCount === 0 && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-400 mb-4">想要获得更多勋章？去参加挑战吧！</p>
            <button 
              onClick={() => setView('quiz')}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold shadow-lg active:scale-95 transition flex items-center justify-center mx-auto"
            >
              <Zap size={18} className="mr-2" /> 开始挑战
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// 单词卡片 (复习错题 / 查看成就)
function FlashcardView({ category, vocabData, onBack, removeMistake }) {
  const isMistakeMode = category === 'mistakes';
  const data = vocabData[category] || { words: [] };
  const words = data.words;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (words.length > 0 && words[currentIndex]) {
        const timer = setTimeout(() => {
            speak(words[currentIndex].word);
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [currentIndex, words]);
  
  if (!words || words.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 ${isMistakeMode ? 'bg-green-100 text-green-500' : 'bg-gray-100 text-gray-400'}`}>
           {isMistakeMode ? <Check size={40} /> : <Star size={40} />}
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">
            {isMistakeMode ? "太棒了！" : "暂无成就"}
        </h2>
        <p className="text-gray-500 mb-8">
            {isMistakeMode ? "目前没有错题需要复习。" : "去参加挑战积累你的成就吧！"}
        </p>
        <button onClick={onBack} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg active:scale-95 transition">
            返回首页
        </button>
      </div>
    );
  }

  const currentWord = words[currentIndex];

  const handleKnown = () => {
    if (isMistakeMode) {
        removeMistake(currentWord.id);
        setIsFlipped(false);
    } else {
        handleNext();
    }
  };

  const handleUnknown = () => {
    handleNext();
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < words.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        alert(isMistakeMode ? "本轮复习结束！" : "浏览结束！");
        onBack();
      }
    }, 300);
  };

  return (
    <div className="flex flex-col h-full p-4 relative">
      <div className="flex items-center mb-4">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={24} />
        </button>
        <div className="ml-2 flex-1">
          <h2 className="font-bold text-lg">{isMistakeMode ? "复习错题" : "我的成就"}</h2>
          <div className="w-full bg-gray-200 h-1.5 rounded-full mt-1">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${isMistakeMode ? 'bg-red-500' : 'bg-yellow-500'}`}
              style={{ width: `${((currentIndex + 1) / words.length) * 100}%` }}
            ></div>
          </div>
        </div>
        <span className="ml-3 text-sm font-medium text-gray-500">{currentIndex + 1}/{words.length}</span>
      </div>

      <div className="flex-1 flex items-center justify-center perspective-1000 my-4">
        <div 
          className={`relative w-full h-[400px] transition-all duration-500 transform preserve-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
          onClick={() => setIsFlipped(!isFlipped)}
        >
          {/* 正面 */}
          <div className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-xl border border-gray-100 flex flex-col items-center justify-center p-8 text-center">
            {isMistakeMode && (
                <div className="absolute top-4 right-4 bg-red-100 text-red-500 text-[10px] font-bold px-2 py-1 rounded-full">
                    复习中
                </div>
            )}
            {!isMistakeMode && (
                <div className="absolute top-4 right-4 bg-yellow-100 text-yellow-600 text-[10px] font-bold px-2 py-1 rounded-full flex items-center">
                    <Medal size={12} className="mr-1" /> 已掌握
                </div>
            )}
            
            <h1 className="text-4xl font-bold text-gray-800 mb-3">{currentWord.word}</h1>
            <p className="text-gray-500 text-lg mb-8 font-mono">{currentWord.phonetic || " "}</p>
            
            <button 
              onClick={(e) => { e.stopPropagation(); speak(currentWord.word); }}
              className="w-16 h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition active:scale-90 shadow-sm"
            >
              <Volume2 size={32} />
            </button>
            <p className="mt-8 text-xs text-gray-400">点击翻转查看释义</p>
          </div>

          {/* 背面 */}
          <div className={`absolute w-full h-full backface-hidden rotate-y-180 bg-gradient-to-br rounded-3xl shadow-xl border flex flex-col items-center justify-center p-8 text-center ${isMistakeMode ? 'from-red-50 to-white border-red-100' : 'from-yellow-50 to-white border-yellow-100'}`}>
             <h2 className="text-3xl font-bold text-gray-800 mb-4">{currentWord.meaning}</h2>
             
             {/* 背面显示例句 */}
             {currentWord.example && (
                <div className="w-full bg-white/60 p-4 rounded-xl mb-4 border border-opacity-50 border-gray-200">
                    <p className="text-gray-600 font-medium text-sm italic leading-relaxed">
                        "{currentWord.example}"
                    </p>
                </div>
             )}
             
             <button 
               onClick={(e) => { e.stopPropagation(); speak(currentWord.word); }}
               className="mt-2 p-2 text-blue-400 hover:text-blue-600 transition"
             >
               <Volume2 size={20} />
             </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-auto">
        {isMistakeMode ? (
            <>
                <button 
                  onClick={handleUnknown}
                  className="bg-red-50 text-red-500 font-bold py-4 rounded-xl border border-red-100 hover:bg-red-100 active:scale-95 transition flex items-center justify-center"
                >
                  <X size={20} className="mr-2" />
                  还需记忆
                </button>
                <button 
                  onClick={handleKnown}
                  className="bg-green-50 text-green-600 font-bold py-4 rounded-xl border border-green-100 hover:bg-green-100 active:scale-95 transition flex items-center justify-center"
                >
                  <Check size={20} className="mr-2" />
                  我记住了
                </button>
            </>
        ) : (
            <button 
              onClick={handleNext} 
              className="col-span-2 bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-blue-700 active:scale-95 transition"
            >
              下一个
            </button>
        )}
      </div>
    </div>
  );
}

// 在线挑战 (带分级 & 例句)
function OnlineQuizView({ onBack, addCoins, addMistake, addAchievement }) {
  const [level, setLevel] = useState(null); // null 表示在选择界面

  // 1. 难度选择界面
  if (!level) {
    return (
      <div className="h-full p-6 flex flex-col">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        
        <h1 className="text-2xl font-bold text-gray-800 mb-2">选择挑战难度</h1>
        <p className="text-gray-500 mb-8">选择适合你的词汇等级开启挑战</p>

        <div className="space-y-4 flex-1">
          {[
            { id: 1, label: "初级挑战", sub: "日常 / CET-4", color: "bg-green-500", shadow: "shadow-green-200" },
            { id: 2, label: "中级挑战", sub: "雅思 / CET-6", color: "bg-blue-500", shadow: "shadow-blue-200" },
            { id: 3, label: "高级挑战", sub: "GRE / 专八", color: "bg-purple-600", shadow: "shadow-purple-200" }
          ].map((l) => (
            <button
              key={l.id}
              onClick={() => setLevel(l.id)}
              className={`w-full p-6 rounded-2xl text-left text-white shadow-lg ${l.color} ${l.shadow} active:scale-95 transition transform hover:-translate-y-1`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold">{l.label}</h3>
                  <p className="text-white/80 text-sm mt-1">{l.sub}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                  <ChevronRight size={24} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 2. 游戏界面
  return <QuizGame level={level} onBack={onBack} onChangeLevel={() => setLevel(null)} addCoins={addCoins} addMistake={addMistake} addAchievement={addAchievement} />;
}

// 游戏逻辑组件
function QuizGame({ level, onBack, onChangeLevel, addCoins, addMistake, addAchievement }) {
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const fetchNewQuestion = async () => {
    setLoading(true);
    setSelectedOption(null);
    setIsCorrect(null);
    setFeedbackMsg("");

    try {
      const levelPool = CHALLENGE_POOL.filter(w => w.level === level);
      const poolToUse = levelPool.length > 0 ? levelPool : CHALLENGE_POOL;
      const targetItem = poolToUse[Math.floor(Math.random() * poolToUse.length)];
      
      let phonetic = "";
      let fetchedExample = "";

      try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${targetItem.word}`);
        if (response.ok) {
           const data = await response.json();
           phonetic = data[0]?.phonetic || "";
           
           // 提取例句
           const allExamples = [];
           if (data[0]?.meanings) {
              data[0].meanings.forEach(m => {
                 m.definitions.forEach(d => {
                    if (d.example) allExamples.push(d.example);
                 });
              });
           }
           if (allExamples.length > 0) {
              fetchedExample = allExamples[Math.floor(Math.random() * allExamples.length)];
           }
        }
      } catch (e) {}

      const distractors = CHALLENGE_POOL
        .filter(i => i.word !== targetItem.word)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3)
        .map(i => i.trans);

      const options = [
        { id: 'correct', text: targetItem.trans },
        { id: 'wrong1', text: distractors[0] },
        { id: 'wrong2', text: distractors[1] },
        { id: 'wrong3', text: distractors[2] },
      ].sort(() => 0.5 - Math.random());

      setCurrentQuestion({
        word: targetItem.word,
        phonetic: phonetic,
        example: fetchedExample, 
        correctId: 'correct',
        options: options,
        fullData: { 
          id: Date.now(),
          word: targetItem.word,
          phonetic: phonetic,
          meaning: targetItem.trans, 
          example: fetchedExample, 
          translation: "" 
        }
      });
      
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewQuestion();
  }, []);

  const handleAnswer = (optionId) => {
    if (selectedOption) return;
    
    setSelectedOption(optionId);
    const correct = optionId === currentQuestion.correctId;
    setIsCorrect(correct);

    if (correct) {
      setScore(s => s + 10);
      setStreak(s => s + 1);
      setFeedbackMsg("正确! 已加入成就 +10");
      addCoins(10);
      addAchievement(currentQuestion.fullData);
      speak("Correct");
      setTimeout(fetchNewQuestion, 1200);
    } else {
      setStreak(0);
      setFeedbackMsg("错误，已加入错题本");
      speak("Incorrect");
      addMistake(currentQuestion.fullData);
      setTimeout(fetchNewQuestion, 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <Loader2 size={48} className="text-blue-500 animate-spin mb-4" />
        <p className="text-gray-500 font-medium">正在生成题目...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4 relative">
      <div className="flex justify-between items-center mb-6">
        <button onClick={onBack}><X size={24} className="text-gray-400" /></button>
        <div className="flex items-center space-x-4">
            <div className="flex items-center text-orange-500 font-bold text-sm">
                <Flame size={16} className="mr-1" /> {streak}
            </div>
            <div className="flex items-center text-yellow-500 font-bold text-sm">
                <Trophy size={16} className="mr-1" /> {score}
            </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center justify-center mb-2 space-x-2">
            <button onClick={onChangeLevel} className="flex items-center px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-500 hover:bg-gray-200 transition">
              <Zap size={14} className="mr-1 text-purple-500" />
              Level {level} (切换)
            </button>
        </div>
        
        <h1 className="text-center text-4xl font-bold text-gray-800 mb-2">{currentQuestion.word}</h1>
        <p className="text-center text-gray-400 font-mono mb-4">{currentQuestion.phonetic}</p>
        
        {/* 展示随机例句 */}
        {currentQuestion.example && (
           <div className="bg-blue-50/60 p-3 rounded-xl mb-6 mx-2 border border-blue-100">
              <div className="flex justify-center mb-1">
                 <Quote size={12} className="text-blue-300" />
              </div>
              <p className="text-center text-sm text-blue-800 italic leading-relaxed">
                "{currentQuestion.example}"
              </p>
           </div>
        )}
        
        <button 
           onClick={() => speak(currentQuestion.word)}
           className="mx-auto w-12 h-12 flex items-center justify-center bg-blue-50 text-blue-500 rounded-full mb-8 hover:bg-blue-100 transition"
        >
          <Volume2 size={24} />
        </button>

        <div className="space-y-3">
          {currentQuestion.options.map((option) => {
            let stateClass = "bg-white border-gray-200 hover:border-blue-300";
            if (selectedOption) {
               if (option.id === currentQuestion.correctId) {
                   stateClass = "bg-green-100 border-green-500 text-green-800 font-bold";
               } else if (option.id === selectedOption) {
                   stateClass = "bg-red-100 border-red-500 text-red-800";
               } else {
                   stateClass = "bg-gray-50 border-gray-100 opacity-50";
               }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleAnswer(option.id)}
                disabled={!!selectedOption}
                className={`w-full p-4 rounded-xl border-2 text-center text-base font-medium transition-all duration-200 ${stateClass} ${!selectedOption && 'active:scale-98 shadow-sm'}`}
              >
                {option.text}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-12 mt-4 flex items-center justify-center">
          {feedbackMsg && (
              <div className={`text-sm font-bold px-4 py-2 rounded-full animate-in zoom-in ${isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
                  {feedbackMsg}
              </div>
          )}
      </div>
    </div>
  );
}

// 在线词典
function LibraryView({ onBack }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [onlineData, setOnlineData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const searchOnline = async (term = searchTerm) => {
    if (!term) return;
    setLoading(true);
    setError(null);
    setOnlineData(null);
    
    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${term}`);
      if (!response.ok) throw new Error("Not Found");
      const data = await response.json();
      setOnlineData(data[0]);
    } catch (err) {
      setError("未找到该单词，请检查拼写。");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') searchOnline();
  };

  const playAudio = (phonetics) => {
    const audioSrc = phonetics.find(p => p.audio)?.audio;
    if (audioSrc) new Audio(audioSrc).play();
    else speak(onlineData.word);
  };

  return (
    <div className="p-4 h-full flex flex-col">
       <div className="mb-4">
         <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            在线词典 <Cloud size={20} className="ml-2 text-blue-500" />
         </h1>
         <p className="text-xs text-gray-400">实时接入 Free Dictionary API</p>
       </div>
       
       <div className="relative mb-6 flex space-x-2">
         <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="输入单词查询 (例如: serendipity)..."
              className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:border-blue-500 transition shadow-sm text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
            />
         </div>
         <button 
           onClick={() => searchOnline()}
           className="bg-blue-600 text-white rounded-xl px-4 flex items-center justify-center active:scale-95 transition shadow-sm hover:bg-blue-700 disabled:opacity-50"
           disabled={!searchTerm}
         >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
         </button>
       </div>

       <div className="flex-1 overflow-y-auto hide-scrollbar pb-20 space-y-4">
         {loading && (
            <div className="text-center py-20 text-blue-400">
                <Loader2 size={40} className="animate-spin mx-auto mb-4" />
                <p className="text-sm">正在查询...</p>
            </div>
         )}

         {error && (
            <div className="text-center py-10 bg-red-50 rounded-xl border border-red-100">
                <p className="text-red-400 text-sm">{error}</p>
            </div>
         )}

         {onlineData && !loading && (
            <div className="bg-white border border-gray-100 shadow-md rounded-2xl p-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="flex justify-between items-start mb-4 border-b border-gray-100 pb-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 tracking-tight">{onlineData.word}</h2>
                  <span className="text-blue-500 font-mono text-base">{onlineData.phonetic || onlineData.phonetics?.[0]?.text}</span>
                </div>
                <button 
                  onClick={() => playAudio(onlineData.phonetics)}
                  className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center hover:bg-blue-100 transition shadow-sm active:scale-95"
                >
                  <Volume2 size={24} />
                </button>
              </div>

              <div className="space-y-4">
                {onlineData.meanings.map((meaning, idx) => (
                  <div key={idx} className="bg-gray-50 rounded-xl p-4">
                     <span className="inline-block px-2 py-1 bg-gray-200 rounded text-[10px] font-bold text-gray-600 uppercase mb-2">
                        {meaning.partOfSpeech}
                     </span>
                     <div className="space-y-3">
                        {meaning.definitions.slice(0, 2).map((def, dIdx) => (
                            <div key={dIdx}>
                                <p className="text-gray-800 text-sm leading-relaxed font-medium">
                                    {dIdx + 1}. {def.definition}
                                </p>
                            </div>
                        ))}
                     </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                  <a href={onlineData.sourceUrls?.[0]} target="_blank" rel="noreferrer" className="text-[10px] text-gray-400 hover:text-blue-400 flex items-center justify-center">
                    Source: Wiktionary <ExternalLink size={10} className="ml-1" />
                  </a>
              </div>
            </div>
         )}
       </div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-16 transition-all duration-300 ${active ? 'text-blue-600' : 'text-gray-400'}`}>
      <div className={`mb-1 transition-transform ${active ? 'scale-110 -translate-y-1' : ''}`}>{icon}</div>
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}