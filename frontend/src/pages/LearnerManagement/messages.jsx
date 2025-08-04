import React, { useState } from 'react';
import { 
  FiMessageSquare, 
  FiSearch, 
  FiPaperclip, 
  FiSend,
  FiChevronLeft,
  FiMoreVertical,
  FiClock,
  FiCheck,
  FiCheckCircle
} from 'react-icons/fi';
import { IoMdNotifications } from 'react-icons/io';
import { formatDistanceToNow } from 'date-fns';

const MessagesComponent = () => {
  const [activeConversation, setActiveConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Sample data
  const conversations = [
    {
      id: 1,
      name: "Prof. Sarah Johnson",
      avatar: "SJ",
      role: "Instructor - Circuit Theory",
      lastMessage: "Your project submission was excellent!",
      time: "2023-10-25T09:30:00",
      unread: 2,
      messages: [
        { id: 1, sender: "them", text: "Hi John, how's your project coming along?", time: "2023-10-24T14:30:00" },
        { id: 2, sender: "me", text: "Going well! I'm finishing up the final calculations.", time: "2023-10-24T15:45:00" },
        { id: 3, sender: "them", text: "Great! Let me know if you need any help.", time: "2023-10-24T16:20:00" },
        { id: 4, sender: "me", text: "I just submitted the project files.", time: "2023-10-25T08:15:00" },
        { id: 5, sender: "them", text: "Your project submission was excellent!", time: "2023-10-25T09:30:00" }
      ]
    },
    {
      id: 2,
      name: "Academic Support",
      avatar: "AS",
      role: "Student Services",
      lastMessage: "Your accommodation request has been approved",
      time: "2023-10-23T11:20:00",
      unread: 0,
      messages: [
        { id: 1, sender: "them", text: "We've received your accommodation request.", time: "2023-10-22T10:15:00" },
        { id: 2, sender: "me", text: "Thank you! When can I expect a response?", time: "2023-10-22T14:30:00" },
        { id: 3, sender: "them", text: "Your accommodation request has been approved", time: "2023-10-23T11:20:00" }
      ]
    },
    {
      id: 3,
      name: "Dr. Michael Chen",
      avatar: "MC",
      role: "Course Coordinator",
      lastMessage: "Reminder: Exam next Wednesday",
      time: "2023-10-20T16:45:00",
      unread: 0,
      messages: [
        { id: 1, sender: "them", text: "Reminder: Exam next Wednesday", time: "2023-10-20T16:45:00" }
      ]
    }
  ];

  const filteredConversations = conversations.filter(conv => 
    conv.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    conv.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSendMessage = () => {
    if (newMessage.trim() && activeConversation) {
      const updatedConversations = conversations.map(conv => {
        if (conv.id === activeConversation.id) {
          return {
            ...conv,
            messages: [
              ...conv.messages,
              {
                id: conv.messages.length + 1,
                sender: "me",
                text: newMessage,
                time: new Date().toISOString()
              }
            ],
            lastMessage: newMessage,
            time: new Date().toISOString()
          };
        }
        return conv;
      });
      setNewMessage('');
      // In a real app, you would update state or make an API call here
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-green-100 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-green-800 flex items-center">
            <FiMessageSquare className="mr-2 text-green-600" />
            Messages
          </h1>
          <button className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-200">
            <IoMdNotifications />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Conversation List */}
        <div className={`w-full md:w-80 border-r border-green-100 bg-white ${activeConversation ? 'hidden md:block' : 'block'}`}>
          {/* Search */}
          <div className="p-3 border-b border-green-100">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search messages..."
                className="w-full pl-10 pr-4 py-2 text-gray-500 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-300 text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Conversations */}
          <div className="overflow-y-auto h-[calc(100vh-130px)]">
            {filteredConversations.length > 0 ? (
              filteredConversations.map(conv => (
                <div 
                  key={conv.id}
                  onClick={() => setActiveConversation(conv)}
                  className={`p-3 border-b border-green-100 cursor-pointer hover:bg-green-50 transition-colors ${
                    activeConversation?.id === conv.id ? 'bg-green-50' : ''
                  }`}
                >
                  <div className="flex items-start rounded-2xl p-1 ">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-medium mr-3">
                      {conv.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h3 className="text-sm font-medium text-gray-800 truncate">{conv.name}</h3>
                        <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                          {formatDistanceToNow(new Date(conv.time), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 truncate">{conv.role}</p>
                      <div className="flex justify-between items-center mt-1">
                        <p className={`text-xs truncate ${
                          conv.unread > 0 ? 'font-medium text-gray-800' : 'text-gray-500'
                        }`}>
                          {conv.lastMessage}
                        </p>
                        {conv.unread > 0 && (
                          <span className="bg-green-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                            {conv.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center">
                <FiMessageSquare className="mx-auto text-3xl text-gray-300 mb-2" />
                <p className="text-sm text-gray-500">No conversations found</p>
              </div>
            )}
          </div>
        </div>

        {/* Message View */}
        {activeConversation ? (
          <div className="flex-1 flex flex-col bg-white ">
            {/* Message Header */}
            <div className="p-3 border-b border-green-100 flex items-center justify-between">
              <div className="flex items-center">
                <button 
                  onClick={() => setActiveConversation(null)}
                  className="md:hidden mr-2 p-1 rounded-full hover:bg-gray-100"
                >
                  <FiChevronLeft />
                </button>
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-800 font-medium mr-3">
                  {activeConversation.avatar}
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-800">{activeConversation.name}</h3>
                  <p className="text-xs text-gray-500">{activeConversation.role}</p>
                </div>
              </div>
              <button className="p-1 rounded-full hover:bg-gray-100">
                <FiMoreVertical />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
              <div className="space-y-3">
                {activeConversation.messages.map(msg => (
                  <div 
                    key={msg.id}
                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-xs md:max-w-md rounded-lg px-4 py-2 text-sm ${
                        msg.sender === 'me' 
                          ? 'bg-green-600 text-white rounded-br-none' 
                          : 'bg-white text-gray-500 border border-green-100 rounded-bl-none'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <div className={`flex items-center justify-end mt-1 text-xs ${
                        msg.sender === 'me' ? 'text-white/80' : 'text-gray-400'
                      }`}>
                        {formatDistanceToNow(new Date(msg.time), { addSuffix: true })}
                        {msg.sender === 'me' && (
                          <span className="ml-1">
                            {msg.id === activeConversation.messages.length ? (
                              <FiClock size={12} />
                            ) : (
                              <FiCheckCircle size={12} />
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Message Input */}
            <div className="p-3 border-t border-green-100 bg-white">
              <div className="flex items-center">
                <button className="p-2 text-gray-500 hover:text-green-600">
                  <FiPaperclip />
                </button>
                <input
                  type="text"
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 mx-2 text-gray-500 border border-green-200 rounded-full focus:ring-2 focus:ring-green-300 text-sm"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className={`p-2 rounded-full ${
                    newMessage.trim() 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  <FiSend />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50">
            <div className="text-center p-6">
              <FiMessageSquare className="mx-auto text-4xl text-gray-300 mb-3" />
              <h3 className="text-lg font-medium text-gray-700">Select a conversation</h3>
              <p className="text-gray-500 text-sm mt-1">
                Choose from your existing messages or start a new one
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesComponent;