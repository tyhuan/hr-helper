import React, { useState, useEffect } from 'react';
import { Person, Group } from '../types';
import { shuffleArray } from '../utils';
import { Users, Shuffle, Download } from 'lucide-react';

interface GroupGeneratorProps {
  people: Person[];
}

const GroupGenerator: React.FC<GroupGeneratorProps> = ({ people }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupSize, setGroupSize] = useState<number>(4);
  const [isGenerated, setIsGenerated] = useState(false);

  // Initialize with empty groups on mount or people change
  useEffect(() => {
    setIsGenerated(false);
    setGroups([]);
  }, [people]);

  const generateGroups = () => {
    if (people.length === 0) return;
    
    // Logic: Shuffle people then slice
    const shuffled = shuffleArray(people);
    const newGroups: Group[] = [];
    let currentGroup: Person[] = [];

    shuffled.forEach((person, index) => {
      currentGroup.push(person);
      
      // If group is full or it's the last person
      if (currentGroup.length === groupSize || index === shuffled.length - 1) {
        newGroups.push({
          id: newGroups.length + 1,
          members: currentGroup
        });
        currentGroup = [];
      }
    });

    setGroups(newGroups);
    setIsGenerated(true);
  };

  const downloadResults = () => {
    if (groups.length === 0) return;
    
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Add BOM for Chinese char support
    csvContent += "組別,姓名\n";
    
    groups.forEach(group => {
      group.members.forEach(member => {
        csvContent += `第 ${group.id} 組,${member.name}\n`;
      });
    });

    const timestamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `grouping_results_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Controls */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-end gap-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              每組人數
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="number"
                min="2"
                max={people.length || 100}
                value={groupSize}
                onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
                className="pl-10 w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              總人數: {people.length} 人 | 預計組數: {Math.ceil(people.length / groupSize)} 組
            </p>
          </div>

          <button
            onClick={generateGroups}
            disabled={people.length < 2}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow-md transition-transform active:scale-95 flex items-center justify-center disabled:bg-slate-300 disabled:cursor-not-allowed"
          >
            <Shuffle className="w-5 h-5 mr-2" />
            開始分組
          </button>
        </div>
      </div>

      {/* Results Grid */}
      {isGenerated && (
        <div className="animate-fade-in">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-800">分組結果</h2>
            <button 
              onClick={downloadResults}
              className="flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors border border-indigo-200 shadow-sm"
            >
              <Download className="w-4 h-4 mr-2" />
              匯出 CSV 結果
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {groups.map((group) => (
              <div key={group.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">第 {group.id} 組</h3>
                  <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                    {group.members.length} 人
                  </span>
                </div>
                <div className="p-4">
                  <ul className="space-y-2">
                    {group.members.map((member) => (
                      <li key={member.id} className="flex items-center text-slate-600">
                        <div className="w-2 h-2 rounded-full bg-indigo-400 mr-2"></div>
                        {member.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isGenerated && people.length > 0 && (
         <div className="text-center py-20 text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
           <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
           <p>調整人數設定並點擊「開始分組」</p>
         </div>
      )}
    </div>
  );
};

export default GroupGenerator;