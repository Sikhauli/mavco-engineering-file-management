import React, { useState } from 'react';
import { IoIosSend } from 'react-icons/io';

const ChatTab = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Teacher', content: 'Remember to submit your assignments by Friday!', time: '10:00 AM' },
    { id: 2, sender: 'Student 1', content: 'Will do, thanks for the reminder!', time: '10:05 AM' },
  ]);
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    
    const message = {
      id: messages.length + 1,
      sender: 'You',
      content: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([...messages, message]);
    setNewMessage('');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Group Chat</h2>
      
      <div className="border border-gray-200 rounded-lg h-64 overflow-y-auto p-3 mb-3 bg-gray-50">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className={`mb-2 ${message.sender === 'You' ? 'text-right' : ''}`}
          >
            <div className={`inline-block px-3 py-2 rounded-lg max-w-xs text-xs ${
              message.sender === 'You' 
                ? 'bg-green-500 text-white' 
                : 'bg-white text-gray-800 border border-gray-200'
            }`}>
              <div className="font-medium">{message.sender}</div>
              <div>{message.content}</div>
              <div className="text-xxs mt-1 opacity-70">{message.time}</div>
            </div>
          </div>
        ))}
      </div>
      
      <form onSubmit={handleSendMessage} className="flex">
        <input
          type="text"
          className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-1 focus:ring-green-500 text-xs"
          placeholder="Type your message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button
          type="submit"
          className="px-3 py-2 bg-green-500 text-white rounded-r-lg hover:bg-green-600 text-xs flex items-center"
        >
          <IoIosSend size={16} className="mr-1" />
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatTab;