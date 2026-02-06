import React, { useState, useEffect, useCallback } from 'react';
import { Person, DrawHistory } from '../types';
import { shuffleArray } from '../utils';
import { Play, RotateCcw, Award, Check } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface LuckyDrawProps {
  people: Person[];
}

const COLORS = ['#818cf8', '#e2e8f0']; // Indigo-400, Slate-200

const LuckyDraw: React.FC<LuckyDrawProps> = ({ people }) => {
  const [currentWinner, setCurrentWinner] = useState<Person | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<DrawHistory[]>([]);
  const [allowRepeat, setAllowRepeat] = useState(false);
  const [displayCandidate, setDisplayCandidate] = useState<string>('準備抽獎');

  // Pool calculation based on repeat setting
  const getEligibleCandidates = useCallback(() => {
    if (allowRepeat) return people;
    const winnerIds = new Set(history.map(h => h.winner.id));
    return people.filter(p => !winnerIds.has(p.id));
  }, [people, history, allowRepeat]);

  const candidates = getEligibleCandidates();

  const startDraw = () => {
    if (candidates.length === 0) {
      alert("所有人都已經中獎了！");
      return;
    }
    
    setIsRolling(true);
    setCurrentWinner(null);

    let counter = 0;
    const maxIterations = 25; // How many name flashes
    const intervalDuration = 100; // Speed of flash

    const interval = setInterval(() => {
      // Pick a random name for visual effect
      const randomPerson = candidates[Math.floor(Math.random() * candidates.length)];
      setDisplayCandidate(randomPerson.name);
      
      counter++;
      if (counter >= maxIterations) {
        clearInterval(interval);
        finalizeDraw();
      }
    }, intervalDuration);
  };

  const finalizeDraw = () => {
    // Actually pick the winner securely
    const shuffled = shuffleArray(candidates);
    const winner = shuffled[0];
    
    setDisplayCandidate(winner.name);
    setCurrentWinner(winner);
    setHistory(prev => [{ winner, timestamp: new Date() }, ...prev]);
    setIsRolling(false);
  };

  const resetHistory = () => {
    if (window.confirm("確定要清除所有中獎紀錄嗎？")) {
      setHistory([]);
      setCurrentWinner(null);
      setDisplayCandidate('準備抽獎');
    }
  };

  // Data for chart
  const data = [
    { name: '已中獎', value: history.length },
    { name: '未中獎', value: people.length - (allowRepeat ? 0 : history.length) },
  ];

  if (allowRepeat) {
     // If repeats allowed, the chart concept changes slightly or is less relevant, 
     // but we can show Total Draws vs Total People for scale
     data[0].name = "抽獎次數";
     data[1].value = people.length;
     data[1].name = "總人數";
  }

  return (
    <div className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-8">
      {/* Left Panel: Controls & Animation */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          <div className="h-64 bg-gradient-to-br from-indigo-600 to-purple-700 flex flex-col items-center justify-center p-8 relative">
             {/* Decorative Background Circles */}
             <div className="absolute top-0 left-0 w-32 h-32 bg-white opacity-10 rounded-full -translate-x-10 -translate-y-10"></div>
             <div className="absolute bottom-0 right-0 w-40 h-40 bg-white opacity-10 rounded-full translate-x-10 translate-y-10"></div>

            <div className={`text-5xl md:text-6xl font-black text-white tracking-wider transition-all duration-100 ${isRolling ? 'scale-110 blur-sm' : 'scale-100'}`}>
              {displayCandidate}
            </div>
            {currentWinner && !isRolling && (
              <div className="mt-4 px-4 py-1 bg-yellow-400 text-yellow-900 rounded-full text-sm font-bold shadow-lg animate-bounce">
                恭喜中獎！
              </div>
            )}
          </div>
          
          <div className="p-6">
             <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <div 
                    onClick={() => setAllowRepeat(!allowRepeat)}
                    className={`cursor-pointer flex items-center p-1 rounded-full w-12 h-6 transition-colors ${allowRepeat ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${allowRepeat ? 'translate-x-7' : 'translate-x-1'}`}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-700">
                    {allowRepeat ? '允許重複中獎' : '中獎後移除'}
                  </span>
                </div>
                
                <div className="text-sm text-slate-500">
                  候選人數: <span className="font-bold text-indigo-600">{candidates.length}</span>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <button
                 onClick={startDraw}
                 disabled={isRolling || candidates.length === 0}
                 className="col-span-1 py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl shadow-lg font-bold text-lg flex items-center justify-center transition-all active:scale-95"
               >
                 <Play className="w-5 h-5 mr-2 fill-current" />
                 {isRolling ? '抽獎中...' : '開始抽獎'}
               </button>
               <button
                 onClick={resetHistory}
                 disabled={isRolling || history.length === 0}
                 className="col-span-1 py-4 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl font-bold text-lg flex items-center justify-center transition-all"
               >
                 <RotateCcw className="w-5 h-5 mr-2" />
                 重置紀錄
               </button>
             </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Stats & History */}
      <div className="space-y-6">
        {/* Chart Card */}
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <Award className="w-5 h-5 mr-2 text-yellow-500" />
            活動統計
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Winner History List */}
        <div className="bg-white rounded-xl shadow-md border border-slate-100 flex flex-col max-h-[400px]">
          <div className="p-4 border-b border-slate-100 bg-slate-50 rounded-t-xl">
             <h3 className="font-bold text-slate-700">中獎名單 ({history.length})</h3>
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {history.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-sm">
                尚未產生中獎者
              </div>
            ) : (
              history.map((record, index) => (
                <div key={`${record.winner.id}-${index}`} className="flex items-center p-3 bg-white border border-slate-100 rounded-lg hover:shadow-sm transition-shadow animate-fade-in-down">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs mr-3">
                    {history.length - index}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{record.winner.name}</p>
                    <p className="text-xs text-slate-400">{record.timestamp.toLocaleTimeString()}</p>
                  </div>
                  <Check className="w-4 h-4 text-green-500" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LuckyDraw;