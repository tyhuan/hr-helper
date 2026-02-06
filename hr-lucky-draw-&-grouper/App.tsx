import React, { useState } from 'react';
import Navbar from './components/Navbar';
import InputSection from './components/InputSection';
import LuckyDraw from './components/LuckyDraw';
import GroupGenerator from './components/GroupGenerator';
import { Person, ViewState } from './types';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.INPUT);
  const [people, setPeople] = useState<Person[]>([]);

  const renderContent = () => {
    switch (view) {
      case ViewState.INPUT:
        return <InputSection people={people} setPeople={setPeople} />;
      case ViewState.DRAW:
        return <LuckyDraw people={people} />;
      case ViewState.GROUP:
        return <GroupGenerator people={people} />;
      default:
        return <InputSection people={people} setPeople={setPeople} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar 
        currentView={view} 
        setView={setView} 
        participantCount={people.length} 
      />
      <main className="py-6">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;