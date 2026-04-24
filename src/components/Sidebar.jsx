import { useState } from 'react';
import { User, Ear, Plus, X } from 'lucide-react';

export default function Sidebar({ contacts, selectedContactId, onSelectContact, onAddContact }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('normal');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newName.trim()) {
      onAddContact(newName.trim(), newType);
      setNewName('');
      setNewType('normal');
      setShowAddModal(false);
    }
  };

  return (
    <div className="w-[30%] min-w-[300px] bg-[#111b21] border-r border-[#222d34] flex flex-col h-full relative">
      <div className="h-16 bg-[#202c33] flex items-center justify-between px-4 font-bold text-[#e9edef] text-xl">
        <span>WhatsApp ISL</span>
        <button 
          onClick={() => setShowAddModal(true)}
          className="p-2 hover:bg-[#2a3942] rounded-full transition-colors text-[#00a884]"
          title="Add New Contact"
        >
          <Plus size={24} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto bg-[#111b21]">
        {contacts.map(contact => (
          <div 
            key={contact.id}
            onClick={() => onSelectContact(contact.id)}
            className={`flex items-center px-4 py-3 cursor-pointer hover:bg-[#202c33] transition-colors border-b border-[#222d34] ${selectedContactId === contact.id ? 'bg-[#2a3942]' : ''}`}
          >
            <div className="w-12 h-12 rounded-full bg-gray-600 flex items-center justify-center mr-4 relative">
              {contact.type === 'normal' ? (
                <User size={24} className="text-gray-300" />
              ) : (
                <Ear size={24} className="text-gray-300" />
              )}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#111b21]"></div>
            </div>
            <div className="flex-1">
              <h2 className="text-[#e9edef] text-base font-medium">{contact.name}</h2>
              <p className="text-[#8696a0] text-sm truncate">
                {contact.type === 'normal' ? 'Normal User' : 'Hearing-Impaired'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Add Contact Modal */}
      {showAddModal && (
        <div className="absolute inset-0 bg-[#111b21] z-50 flex flex-col animate-in slide-in-from-left duration-300">
          <div className="h-16 bg-[#202c33] flex items-center px-4">
            <button onClick={() => setShowAddModal(false)} className="mr-4 text-[#8696a0]">
              <X size={24} />
            </button>
            <h2 className="text-[#e9edef] font-bold">New Contact</h2>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-[#00a884] text-sm font-bold mb-2">Name</label>
              <input 
                type="text" 
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-[#2a3942] border-b-2 border-[#00a884] p-2 text-[#e9edef] outline-none"
                placeholder="Enter contact name"
              />
            </div>

            <div>
              <label className="block text-[#00a884] text-sm font-bold mb-2">User Type</label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setNewType('normal')}
                  className={`flex-1 p-3 rounded-lg flex flex-col items-center border-2 transition-all ${
                    newType === 'normal' ? 'border-[#00a884] bg-[#00a884]/10' : 'border-[#222d34] bg-transparent'
                  }`}
                >
                  <User size={32} className={newType === 'normal' ? 'text-[#00a884]' : 'text-[#8696a0]'} />
                  <span className={`mt-2 text-sm ${newType === 'normal' ? 'text-white font-bold' : 'text-[#8696a0]'}`}>Normal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNewType('hearing_impaired')}
                  className={`flex-1 p-3 rounded-lg flex flex-col items-center border-2 transition-all ${
                    newType === 'hearing_impaired' ? 'border-[#00a884] bg-[#00a884]/10' : 'border-[#222d34] bg-transparent'
                  }`}
                >
                  <Ear size={32} className={newType === 'hearing_impaired' ? 'text-[#00a884]' : 'text-[#8696a0]'} />
                  <span className={`mt-2 text-sm ${newType === 'hearing_impaired' ? 'text-white font-bold' : 'text-[#8696a0]'}`}>Hearing Impaired</span>
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={!newName.trim()}
              className="w-full bg-[#00a884] hover:bg-[#008f6f] text-white font-bold py-3 rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all mt-8"
            >
              CREATE CONTACT
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
