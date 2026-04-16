import React, { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const AiAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string}[]>([
    { role: 'model', text: 'Hi! I am Bee, your FixBee assistant. How can I help you with home services in Cyberjaya today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction: "You are Bee, a helpful assistant for FixBee, an on-demand home services marketplace in Cyberjaya, Malaysia. You help users book cleaning, plumbing, electrical, and AC services. Keep answers short, polite, and focused on home services in Cyberjaya."
        }
      });
      
      if (response.text) {
        setMessages(prev => [...prev, { role: 'model', text: response.text || '' }]);
      }
    } catch (error) {
      console.error("AI Error", error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I am having trouble connecting right now. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <div className={`fixed bottom-8 right-8 z-40 ${isOpen ? 'hidden' : 'flex items-center'}`}>
        <div className="absolute right-[72px] bg-white text-black px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shadow-lg">
          Ask Bee!
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary text-[#050505] w-14 h-14 rounded-2xl flex items-center justify-center font-extrabold shadow-[0_8px_24px_rgba(250,204,21,0.2)] hover:scale-105 transition-transform"
        >
          BEE
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-8 right-8 w-80 sm:w-96 h-[500px] max-h-[80vh] bg-card border border-border rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden">
          {/* Header */}
          <div className="bg-base border-b border-border p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-primary font-bold">🐝</span>
              <span className="font-medium text-text-primary">Bee Assistant</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-text-secondary hover:text-text-primary">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-base">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-[#050505] rounded-tr-sm' 
                    : 'bg-card border border-border text-text-primary rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border text-text-primary rounded-2xl rounded-tl-sm px-4 py-2 text-sm flex gap-1">
                  <span className="animate-bounce">.</span><span className="animate-bounce delay-100">.</span><span className="animate-bounce delay-200">.</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-border bg-card">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask Bee..."
                className="flex-1 bg-base border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary text-text-primary"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || loading}
                className="w-10 h-10 bg-primary text-[#050505] rounded-lg flex items-center justify-center hover:bg-primary/90 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AiAssistant;
