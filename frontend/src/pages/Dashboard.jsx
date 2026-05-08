import React, { useState } from 'react';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import ModuleGrid from '../components/modules/ModuleGrid';
import Chatbot from '../components/chatbot/Chatbot';
import FriendModal from '../components/friends/FriendModal';

const Dashboard = () => {
  const [isFriendModalOpen, setIsFriendModalOpen] = useState(false);
  const [activeModule, setActiveModule] = useState(null);

  return (
    <div className="dashboard-container">
      <Topbar />
      
      <Sidebar onConnectClick={() => setIsFriendModalOpen(true)} />
      
      <main className="main-content">
        <ModuleGrid activeModule={activeModule} setActiveModule={setActiveModule} />
      </main>
      
      <aside className="chatbot-panel">
        <Chatbot />
      </aside>

      {isFriendModalOpen && (
        <FriendModal onClose={() => setIsFriendModalOpen(false)} />
      )}
    </div>
  );
};

export default Dashboard;
