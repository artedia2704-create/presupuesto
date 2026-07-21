/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2, AlertCircle, CheckCircle2, Image as ImageIcon, Mic, Paperclip, StopCircle, Trash2 } from 'lucide-react';
import { Expense, BudgetSummary } from '../types';

interface Attachment {
  mimeType: string;
  data: string; // base64
  url?: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isFunctionCall?: boolean;
  attachments?: Attachment[];
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => void;
  summary: BudgetSummary;
  userName?: string;
}

export function AssistantDrawer({ isOpen, onClose, onRegisterExpense, summary, userName = "Usuario" }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: '¡Hola! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes decirme algo como "Gasté 50.000 en almuerzo hoy".' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && attachments.length === 0 || isLoading) return;

    const userMessage: Message = { 
      role: 'user', 
      content: input,
      attachments: attachments.length > 0 ? attachments : undefined
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setAttachments([]);
    setIsLoading(true);
    setError(null);

    const userContext = {
      userName,
      availableBalance: summary.availableBalance,
      currentDate: new Date().toLocaleDateString('es-CO')
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, userMessage],
          userContext
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.status === 503) {
          throw new Error('El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.');
        } else if (data.status === 429) {
          throw new Error('He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.');
        } else {
          throw new Error(data.error || 'Error al conectar con el asistente.');
        }
      }

      if (data.functionCall && data.functionCall.name === 'registerExpense') {
        const { amount, date, description, category } = data.functionCall.args;
        
        // Call the parent handler
        onRegisterExpense({
          amount,
          date,
          name: description,
          category,
          time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false }),
          type: 'Necesidad', // Default or derived
          status: 'Pagado'
        });

        setMessages(prev => [
          ...prev, 
          { 
            role: 'assistant', 
            content: data.text || `Entendido. He registrado el gasto de $${new Intl.NumberFormat('es-CO').format(amount)} por "${description}" el ${date}.`,
            isFunctionCall: true 
          }
        ]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const base64 = await fileToBase64(file);
      newAttachments.push({
        mimeType: file.type,
        data: base64.split(',')[1],
        url: URL.createObjectURL(file)
      });
    }
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const startRecording = async (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (isRecording) return;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Tu navegador no soporta grabación de audio.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Select supported MIME type
      const mimeTypes = ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/wav', 'audio/aac'];
      const supportedType = mimeTypes.find(type => MediaRecorder.isTypeSupported(type)) || '';
      
      const mediaRecorder = new MediaRecorder(stream, supportedType ? { mimeType: supportedType } : {});
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: supportedType || 'audio/webm' });
        const file = new File([audioBlob], `recording-${Date.now()}.webm`, { type: supportedType || 'audio/webm' });
        const base64 = await fileToBase64(file);
        
        setAttachments(prev => [...prev, {
          mimeType: supportedType || 'audio/webm',
          data: base64.split(',')[1],
          url: URL.createObjectURL(audioBlob)
        }]);
        
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
    } catch (err: any) {
      console.error('Error starting recording:', err);
      let msg = 'No se pudo acceder al micrófono.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Permiso denegado. Por favor, abre la app en una nueva pestaña y permite el uso del micrófono.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'No se encontró ningún micrófono conectado.';
      }
      setError(msg);
      setIsRecording(false);
    }
  };

  const stopRecording = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => {
      const newAtt = [...prev];
      if (newAtt[index].url) {
        URL.revokeObjectURL(newAtt[index].url!);
      }
      return newAtt.filter((_, i) => i !== index);
    });
  };

  const [activeTab, setActiveTab] = useState<'upload' | 'record'>('upload');

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-[#0d0d0d] border-l border-white/5 z-[70] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#1a1b1e]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <Bot size={24} className="text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Asistente AI</h3>
                  <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">En línea • Inteligente</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm ${
                      msg.role === 'user' ? 'bg-indigo-500/20' : 'bg-slate-800'
                    }`}>
                      {msg.role === 'user' ? <User size={16} className="text-indigo-400" /> : <Bot size={16} className="text-slate-400" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm ${
                      msg.role === 'user' 
                        ? 'bg-indigo-500 text-white rounded-tr-none' 
                        : 'bg-[#1a1b1e] text-slate-300 border border-white/5 rounded-tl-none'
                    }`}>
                      {msg.attachments && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {msg.attachments.map((att, idx) => (
                            <div key={idx} className="relative group">
                              {att.mimeType.startsWith('image/') ? (
                                <img 
                                  src={att.url} 
                                  alt="attachment" 
                                  className="w-20 h-20 object-cover rounded-lg border border-white/10" 
                                />
                              ) : (
                                <div className="w-20 h-20 bg-slate-800 rounded-lg flex flex-col items-center justify-center p-2 text-center gap-1">
                                  <Mic size={20} className="text-indigo-400" />
                                  <span className="text-[8px] font-black uppercase text-slate-500">Audio</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      {msg.content}
                      {msg.isFunctionCall && (
                        <div className="mt-2 pt-2 border-t border-white/10 flex items-center gap-2 text-emerald-400 text-xs font-bold">
                          <CheckCircle2 size={12} />
                          Gasto registrado
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center shrink-0">
                      <Bot size={16} className="text-slate-400" />
                    </div>
                    <div className="bg-[#1a1b1e] p-4 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-2">
                      <div className="flex gap-1">
                        <motion.span
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                          className="w-1 h-1 bg-slate-500 rounded-full"
                        />
                        <motion.span
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                          className="w-1 h-1 bg-slate-500 rounded-full"
                        />
                        <motion.span
                          animate={{ opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                          className="w-1 h-1 bg-slate-500 rounded-full"
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Analizando modelos...</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-start gap-3"
                >
                  <AlertCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-rose-500 uppercase tracking-widest mb-1">Error del Asistente</p>
                    <p className="text-sm text-rose-200/80 leading-relaxed">{error}</p>
                    {error.includes('Permiso denegado') && (
                      <button 
                        onClick={() => window.open(window.location.href, '_blank')}
                        className="mt-3 text-[10px] font-black uppercase tracking-widest bg-rose-500 text-white px-3 py-1.5 rounded-lg hover:bg-rose-400 transition-colors"
                      >
                        Abrir en nueva pestaña
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-[#1a1b1e] border-t border-white/5 space-y-4">
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att, i) => (
                    <div key={i} className="relative group">
                      {att.mimeType.startsWith('image/') ? (
                        <img src={att.url} className="w-16 h-16 object-cover rounded-lg border border-white/10" />
                      ) : (
                        <div className="w-16 h-16 bg-slate-800 rounded-lg flex items-center justify-center">
                          <Mic size={20} className="text-indigo-400" />
                        </div>
                      )}
                      <button 
                        type="button"
                        onClick={() => removeAttachment(i)}
                        className="absolute -top-1 -right-1 p-1 bg-rose-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 p-1 bg-white/[0.02] border border-white/10 rounded-2xl">
                <button 
                  type="button"
                  onClick={() => setActiveTab('upload')}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'upload' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Subir Archivo
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('record')}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'record' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  Grabar Audio
                </button>
              </div>

              {activeTab === 'upload' ? (
                <div className="flex gap-2">
                  <input 
                    type="file" 
                    hidden 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*,audio/*"
                    multiple
                  />
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 p-4 bg-white/5 border border-white/10 rounded-2xl text-slate-400 hover:text-white hover:bg-white/10 transition-all flex flex-col items-center gap-1 group"
                  >
                    <ImageIcon size={20} className="group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Imagen / Audio</span>
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button 
                    type="button"
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                    onMouseLeave={stopRecording}
                    className={`flex-1 p-4 border rounded-2xl transition-all flex flex-col items-center gap-1 group ${
                      isRecording 
                        ? 'bg-rose-500/20 border-rose-500 text-rose-500 animate-pulse' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isRecording ? <StopCircle size={20} /> : <Mic size={20} className="group-hover:scale-110 transition-transform" />}
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {isRecording ? 'Grabando...' : 'Mantén para hablar'}
                    </span>
                  </button>
                </div>
              )}

              <div className="relative">
                <input
                  type="text"
                  placeholder="Escribe un mensaje..."
                  className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-4 pr-12 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={(!input.trim() && attachments.length === 0) || isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-400 disabled:opacity-50 disabled:hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20"
                >
                  {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
              <p className="text-[10px] text-slate-600 text-center font-medium">
                Usa lenguaje natural, imágenes o audio para registrar gastos
              </p>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
