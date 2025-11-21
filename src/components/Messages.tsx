import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MessageSquare, Send, CheckCircle, Circle } from 'lucide-react';

interface Message {
  id: string;
  title: string;
  content: string;
  message_type: string;
  related_payment_id: string | null;
  related_property_id: string | null;
  sender_id: string | null;
  is_read: boolean;
  created_at: string;
}

interface Profile {
  id: string;
  full_name: string;
}

export default function Messages() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    message_type: 'general'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [messagesRes, profilesRes] = await Promise.all([
        supabase
          .from('messages')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('profiles')
          .select('id, full_name')
      ]);

      if (messagesRes.error) throw messagesRes.error;
      if (profilesRes.error) throw profilesRes.error;

      setMessages(messagesRes.data || []);
      setProfiles(profilesRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          ...formData,
          sender_id: user?.id
        });

      if (error) throw error;

      setShowModal(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('id', messageId);

      if (error) throw error;
      loadData();
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      message_type: 'general'
    });
  };

  const getSenderName = (senderId: string | null) => {
    if (!senderId) return 'System';
    return profiles.find(p => p.id === senderId)?.full_name || 'Unknown';
  };

  const viewMessage = (message: Message) => {
    setSelectedMessage(message);
    if (!message.is_read) {
      markAsRead(message.id);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Messages & Notifications</h1>
          <p className="text-slate-600 mt-2">Internal communication and system alerts</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 transition"
        >
          <Send className="w-5 h-5" />
          New Message
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-4 max-h-[600px] overflow-y-auto">
          <h3 className="font-semibold text-slate-900 mb-4">All Messages</h3>
          <div className="space-y-2">
            {messages.map((message) => (
              <button
                key={message.id}
                onClick={() => viewMessage(message)}
                className={`w-full text-left p-3 rounded-lg transition ${
                  selectedMessage?.id === message.id
                    ? 'bg-slate-900 text-white'
                    : message.is_read
                    ? 'bg-slate-50 hover:bg-slate-100'
                    : 'bg-blue-50 hover:bg-blue-100'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className={`font-medium text-sm truncate ${
                    selectedMessage?.id === message.id ? 'text-white' : 'text-slate-900'
                  }`}>
                    {message.title}
                  </span>
                  {!message.is_read && selectedMessage?.id !== message.id && (
                    <Circle className="w-2 h-2 fill-blue-600 text-blue-600 flex-shrink-0 mt-1" />
                  )}
                </div>
                <p className={`text-xs ${
                  selectedMessage?.id === message.id ? 'text-slate-300' : 'text-slate-500'
                }`}>
                  {getSenderName(message.sender_id)} - {new Date(message.created_at).toLocaleDateString()}
                </p>
                <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded-full ${
                  message.message_type === 'payment_confirmation'
                    ? selectedMessage?.id === message.id
                      ? 'bg-green-900 text-green-200'
                      : 'bg-green-100 text-green-700'
                    : message.message_type === 'system_alert'
                    ? selectedMessage?.id === message.id
                      ? 'bg-red-900 text-red-200'
                      : 'bg-red-100 text-red-700'
                    : selectedMessage?.id === message.id
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  {message.message_type.replace('_', ' ')}
                </span>
              </button>
            ))}
          </div>
          {messages.length === 0 && (
            <p className="text-center text-slate-500 py-8">No messages yet</p>
          )}
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          {selectedMessage ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between pb-4 border-b border-slate-200">
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">{selectedMessage.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <span>From: {getSenderName(selectedMessage.sender_id)}</span>
                    <span>Date: {new Date(selectedMessage.created_at).toLocaleString()}</span>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                  selectedMessage.message_type === 'payment_confirmation'
                    ? 'bg-green-100 text-green-700'
                    : selectedMessage.message_type === 'system_alert'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-200 text-slate-700'
                }`}>
                  {selectedMessage.message_type.replace('_', ' ')}
                </span>
              </div>

              <div className="py-4">
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{selectedMessage.content}</p>
              </div>

              {selectedMessage.is_read && (
                <div className="flex items-center gap-2 text-sm text-green-600 pt-4 border-t border-slate-200">
                  <CheckCircle className="w-4 h-4" />
                  <span>Read</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <MessageSquare className="w-16 h-16 text-slate-300 mb-4" />
              <p className="text-slate-600">Select a message to view its content</p>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full">
            <div className="p-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Send New Message</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Message Type
                </label>
                <select
                  value={formData.message_type}
                  onChange={(e) => setFormData({ ...formData, message_type: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                >
                  <option value="general">General</option>
                  <option value="system_alert">System Alert</option>
                  <option value="payment_confirmation">Payment Confirmation</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  placeholder="Message title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Content
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  placeholder="Type your message here..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
