import React from 'react';
import { ViewState } from '../types';
import { Users, Gift, FileInput } from 'lucide-react';

interface NavbarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  participantCount: number;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView, participantCount }) => {
  const navItems = [
    { id: ViewState.INPUT, label: '名單管理', icon: FileInput },
    { id: ViewState.DRAW, label: '幸運抽獎', icon: Gift },
    { id: ViewState.GROUP, label: '自動分組', icon: Users },
  ];

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
              <Users className="w-6 h-6" />
              HR 小幫手
            </h1>
          </div>
          <div className="flex space-x-4 items-center">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                  currentView === item.id
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <item.icon className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
            <div className="ml-4 px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-500">
              {participantCount} 人
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;