import { useState } from 'react';
import ChatPanel from './components/ChatPanel';
import Sidebar from './components/Sidebar';

const INITIAL_MESSAGES = {
  'normal-user': [
    {
      id: 1,
      sender: 'normal',
      type: 'text',
      text: 'Hello! This is a normal user.',
      timestamp: 1713876000000 // Fixed timestamp to avoid impure Date.now() in render
    }
  ],
  'hi-user': [
    {
      id: 1,
      sender: 'normal',
      type: 'text',
      text: 'Hello! How are you today?',
      timestamp: 1713876000000
    },
    {
      id: 2,
      sender: 'hearing_impaired',
      type: 'text',
      text: 'I am doing well, thank you!',
      timestamp: 1713876030000
    }
  ]
};

function App() {
  const [contacts, setContacts] = useState([
    { id: 'normal-user', name: 'Normal User', type: 'normal' },
    { id: 'hi-user', name: 'Hearing-Impaired User', type: 'hearing_impaired' }
  ]);

  const [selectedContactId, setSelectedContactId] = useState('hi-user');
  const [messagesByContact, setMessagesByContact] = useState(INITIAL_MESSAGES);
  const [activeRole, setActiveRole] = useState('normal');

  const handleSendMessage = (msg) => {
    const newMessage = { ...msg, id: Date.now(), timestamp: Date.now() };
    setMessagesByContact(prev => ({
      ...prev,
      [selectedContactId]: [...(prev[selectedContactId] || []), newMessage]
    }));
  };

  const handleAddContact = (name, type) => {
    const newId = `contact-${Date.now()}`;
    const newContact = { id: newId, name, type };
    setContacts(prev => [...prev, newContact]);
    setMessagesByContact(prev => ({
      ...prev,
      [newId]: []
    }));
  };

  const selectedContact = contacts.find(c => c.id === selectedContactId) || contacts[0];

  return (
    <div className="flex flex-col h-screen bg-[#000000] text-white">
      {/* Top Toggle Bar */}
      <div className="bg-[#202c33] p-3 flex justify-center items-center space-x-4 border-b border-[#0b141a] z-10">
        <span className="text-[#e9edef] font-semibold">You are chatting as:</span>
        <div className="flex space-x-2 bg-[#111b21] p-1 rounded-lg">
          <button 
            onClick={() => setActiveRole('normal')}
            className={`px-4 py-1 rounded-md transition-colors ${
              activeRole === 'normal' ? 'bg-[#00a884] text-white font-bold' : 'text-[#8696a0] hover:text-[#e9edef]'
            }`}
          >
            Normal User
          </button>
          <button 
            onClick={() => setActiveRole('hearing_impaired')}
            className={`px-4 py-1 rounded-md transition-colors ${
              activeRole === 'hearing_impaired' ? 'bg-[#00a884] text-white font-bold' : 'text-[#8696a0] hover:text-[#e9edef]'
            }`}
          >
            Hearing-Impaired User
          </button>
        </div>
      </div>
      
      {/* WhatsApp Web Layout */}
      <div className="flex flex-1 min-h-0 w-full max-w-[1600px] mx-auto bg-[#0a1628] shadow-2xl">
        <Sidebar 
          contacts={contacts}
          selectedContactId={selectedContactId}
          onSelectContact={setSelectedContactId}
          onAddContact={handleAddContact}
        />
        <ChatPanel 
          userType={activeRole} 
          recipient={selectedContact}
          messages={messagesByContact[selectedContactId] || []} 
          onSendMessage={handleSendMessage} 
        />
      </div>
    </div>
  );
}

export default App;
