import React, { useState, useMemo } from 'react';
import { Person } from '../types';
import { parseNames, readFileContent, generateMockData } from '../utils';
import { Upload, Trash2, UserPlus, Wand2, AlertTriangle, ShieldAlert } from 'lucide-react';

interface InputSectionProps {
  people: Person[];
  setPeople: (people: Person[]) => void;
}

const InputSection: React.FC<InputSectionProps> = ({ people, setPeople }) => {
  const [inputText, setInputText] = useState('');

  // 計算重複的姓名
  const { nameCounts, hasDuplicates } = useMemo(() => {
    const counts: Record<string, number> = {};
    people.forEach(p => {
      counts[p.name] = (counts[p.name] || 0) + 1;
    });
    const hasDup = Object.values(counts).some(count => count > 1);
    return { nameCounts: counts, hasDuplicates: hasDup };
  }, [people]);

  const handleManualAdd = () => {
    if (!inputText.trim()) return;
    const newPeople = parseNames(inputText);
    setPeople([...people, ...newPeople]);
    setInputText('');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileContent(file);
      const newPeople = parseNames(content);
      setPeople([...people, ...newPeople]);
    } catch (error) {
      console.error("Error reading file:", error);
      alert("無法讀取檔案，請確認格式是否正確");
    }
    event.target.value = '';
  };

  const handleGenerateMock = () => {
    if (people.length > 0 && !window.confirm("這將會加入模擬名單到現有名單中，確定嗎？")) {
      return;
    }
    const mockData = generateMockData();
    setPeople([...people, ...mockData]);
  };

  const handleClear = () => {
    if (window.confirm('確定要清空所有名單嗎？')) {
      setPeople([]);
    }
  };

  const handleRemoveDuplicates = () => {
    const seen = new Set<string>();
    const uniquePeople = people.filter(p => {
      if (seen.has(p.name)) return false;
      seen.add(p.name);
      return true;
    });
    setPeople(uniquePeople);
  };

  const removePerson = (id: string) => {
    setPeople(people.filter(p => p.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* 操作區塊 */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-slate-800 flex items-center">
            <Upload className="w-6 h-6 mr-2 text-indigo-500" />
            匯入名單
          </h2>
          <button
            onClick={handleGenerateMock}
            className="text-sm px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100 transition-colors flex items-center border border-amber-200"
          >
            <Wand2 className="w-4 h-4 mr-1.5" />
            產生模擬名單
          </button>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {/* Manual Input */}
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              手動輸入 (一行一個姓名)
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full h-40 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
              placeholder="王大明&#10;李小美&#10;陳志豪"
            />
            <button
              onClick={handleManualAdd}
              className="w-full py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center font-medium"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              加入名單
            </button>
          </div>

          {/* File Upload & Actions */}
          <div className="space-y-4 flex flex-col justify-between">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                上傳 CSV 或文字檔
              </label>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-slate-400" />
                    <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">點擊上傳</span> 或拖曳檔案至此</p>
                    <p className="text-xs text-slate-500">支援 .csv, .txt</p>
                  </div>
                  <input type="file" className="hidden" accept=".csv,.txt" onChange={handleFileUpload} />
                </label>
              </div>
            </div>

            <button
              onClick={handleClear}
              disabled={people.length === 0}
              className="w-full py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors flex items-center justify-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              清空名單
            </button>
          </div>
        </div>
      </div>

      {/* 重複名單警告 */}
      {hasDuplicates && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center justify-between animate-fade-in">
          <div className="flex items-center text-orange-800">
            <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
            <span className="font-medium">偵測到名單中有重複的姓名，建議處理。</span>
          </div>
          <button
            onClick={handleRemoveDuplicates}
            className="px-4 py-2 bg-white border border-orange-300 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors text-sm font-bold shadow-sm flex items-center"
          >
            <ShieldAlert className="w-4 h-4 mr-2" />
            移除重複
          </button>
        </div>
      )}

      {/* Preview List */}
      {people.length > 0 && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-slate-800">
              目前名單 ({people.length} 人)
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 max-h-96 overflow-y-auto">
            {people.map((person) => {
              const isDuplicate = (nameCounts[person.name] || 0) > 1;
              return (
                <div 
                  key={person.id} 
                  className={`group relative p-2 rounded border flex justify-between items-center transition-colors
                    ${isDuplicate 
                      ? 'bg-orange-50 border-orange-300 hover:border-orange-500' 
                      : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                    }`}
                >
                  <span className={`truncate text-sm font-medium pl-1 ${isDuplicate ? 'text-orange-700' : 'text-slate-700'}`}>
                    {person.name}
                    {isDuplicate && <span className="ml-1 text-xs text-orange-500 font-normal">(重複)</span>}
                  </span>
                  <button
                    onClick={() => removePerson(person.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-500 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default InputSection;