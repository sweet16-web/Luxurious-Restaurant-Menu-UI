import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles, Calendar, Phone, User, Mail, Clock, Users, MapPin, Ticket, Wifi, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface ChatBotProps {
  t: any;
  language: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  action?: string;
  data?: any;
  type?: string;
}

interface Reservation {
  date: string;
  time: string;
  partySize: number;
  specialRequests: string;
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
}

interface SupportTicket {
  subject: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  contactInfo: {
    name: string;
    email: string;
    phone: string;
  };
}

const translations = {
  en: {
    chatTitle: "Luxe Bistro Assistant",
    online: "Online",
    placeholder: "Ask me about Luxe Bistro...",
    send: "Send",
    makeReservation: "Make Reservation",
    contactSupport: "Contact Support",
    selectDate: "Select Date",
    selectTime: "Select Time",
    partySize: "Party Size",
    specialRequests: "Special Requests",
    fullName: "Full Name",
    email: "Email",
    phone: "Phone",
    confirmReservation: "Confirm Reservation",
    cancel: "Cancel",
    subject: "Subject",
    priority: "Priority",
    low: "Low",
    medium: "Medium",
    high: "High",
    message: "Message",
    submitTicket: "Submit Ticket",
    reservationSuccess: "Reservation request submitted successfully!",
    ticketSuccess: "Support ticket created successfully!",
    loading: "Processing...",
    availableSlots: "Available time slots"
  },
  tr: {
    chatTitle: "Luxe Bistro Asistanı",
    online: "Çevrimiçi",
    placeholder: "Luxe Bistro hakkında sorun...",
    send: "Gönder",
    makeReservation: "Rezervasyon Yap",
    contactSupport: "Destek İletişim",
    selectDate: "Tarih Seçin",
    selectTime: "Saat Seçin",
    partySize: "Kişi Sayısı",
    specialRequests: "Özel İstekler",
    fullName: "Ad Soyad",
    email: "E-posta",
    phone: "Telefon",
    confirmReservation: "Rezervasyonu Onayla",
    cancel: "İptal",
    subject: "Konu",
    priority: "Öncelik",
    low: "Düşük",
    medium: "Orta",
    high: "Yüksek",
    message: "Mesaj",
    submitTicket: "Talep Gönder",
    reservationSuccess: "Rezervasyon talebiniz başarıyla gönderildi!",
    ticketSuccess: "Destek talebi başarıyla oluşturuldu!",
    loading: "İşleniyor...",
    availableSlots: "Uygun saatler"
  },
  ar: {
    chatTitle: "مساعد لوكس بيسترو",
    online: "متصل",
    placeholder: "اسأل عن لوكس بيسترو...",
    send: "إرسال",
    makeReservation: "احجز طاولة",
    contactSupport: "اتصل بالدعم",
    selectDate: "اختر التاريخ",
    selectTime: "اختر الوقت",
    partySize: "عدد الأشخاص",
    specialRequests: "طلبات خاصة",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    confirmReservation: "تأكيد الحجز",
    cancel: "إلغاء",
    subject: "الموضوع",
    priority: "الأولوية",
    low: "منخفض",
    medium: "متوسط",
    high: "عالي",
    message: "الرسالة",
    submitTicket: "إرسال التذكرة",
    reservationSuccess: "تم إرسال طلب الحجز بنجاح!",
    ticketSuccess: "تم إنشاء تذكرة الدعم بنجاح!",
    loading: "جاري المعالجة...",
    availableSlots: "الأوقات المتاحة"
  },
  fr: {
    chatTitle: "Assistant Luxe Bistro",
    online: "En ligne",
    placeholder: "Posez une question sur Luxe Bistro...",
    send: "Envoyer",
    makeReservation: "Faire une Réservation",
    contactSupport: "Contacter le Support",
    selectDate: "Sélectionner la Date",
    selectTime: "Sélectionner l'Heure",
    partySize: "Nombre de Personnes",
    specialRequests: "Demandes Spéciales",
    fullName: "Nom Complet",
    email: "Email",
    phone: "Téléphone",
    confirmReservation: "Confirmer la Réservation",
    cancel: "Annuler",
    subject: "Sujet",
    priority: "Priorité",
    low: "Faible",
    medium: "Moyen",
    high: "Élevé",
    message: "Message",
    submitTicket: "Soumettre le Ticket",
    reservationSuccess: "Demande de réservation soumise avec succès!",
    ticketSuccess: "Ticket de support créé avec succès!",
    loading: "Traitement...",
    availableSlots: "Créneaux disponibles"
  }
};

export function EnhancedChatBot({ t, language }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [currentView, setCurrentView] = useState<'chat' | 'reservation' | 'support'>('chat');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [isRealTimeConnected, setIsRealTimeConnected] = useState(false);
  const [lastMessageTimestamp, setLastMessageTimestamp] = useState(0);
  const realTimeInterval = useRef<NodeJS.Timeout | null>(null);

  // Reservation form state
  const [reservation, setReservation] = useState<Reservation>({
    date: '',
    time: '',
    partySize: 2,
    specialRequests: '',
    contactInfo: { name: '', email: '', phone: '' }
  });

  // Support ticket form state
  const [ticket, setTicket] = useState<SupportTicket>({
    subject: '',
    message: '',
    priority: 'medium',
    contactInfo: { name: '', email: '', phone: '' }
  });

  const info = translations[language as keyof typeof translations] || translations.en;

  const addMessage = (text: string, sender: 'user' | 'bot', action?: string, data?: any, type?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date(),
      action,
      data,
      type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const sendMessageToBackend = async (message: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          message,
          language,
          sessionId
        })
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      addMessage(data.response, 'bot', data.action, data.data);

      // Handle specific actions
      if (data.action === 'start_reservation') {
        setTimeout(() => setCurrentView('reservation'), 1000);
      } else if (data.action === 'create_ticket') {
        setTimeout(() => setCurrentView('support'), 1000);
      }

    } catch (error) {
      console.error('Chat error:', error);
      addMessage('I apologize, but I\'m having trouble connecting right now. Please try again.', 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!inputValue.trim() || isLoading) return;
    
    addMessage(inputValue, 'user');
    sendMessageToBackend(inputValue);
    setInputValue('');
  };

  const checkAvailability = async (date: string) => {
    if (!date) return;
    
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/reservations/availability/${date}?partySize=${reservation.partySize}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableSlots(data.availability.filter((slot: any) => slot.available));
      }
    } catch (error) {
      console.error('Availability check error:', error);
    }
  };

  // Real-time message polling
  const startRealTimeUpdates = () => {
    setIsRealTimeConnected(true);
    realTimeInterval.current = setInterval(async () => {
      try {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/chat/realtime/${sessionId}?since=${lastMessageTimestamp}`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          if (data.messages && data.messages.length > 0) {
            data.messages.forEach((msg: any) => {
              addMessage(msg.message, msg.sender, msg.action, msg.data, msg.type);
              setLastMessageTimestamp(Date.now());
            });
          }
        }
      } catch (error) {
        console.error('Real-time update error:', error);
        setIsRealTimeConnected(false);
      }
    }, 2000);
  };

  const stopRealTimeUpdates = () => {
    setIsRealTimeConnected(false);
    if (realTimeInterval.current) {
      clearInterval(realTimeInterval.current);
      realTimeInterval.current = null;
    }
  };

  const handleReservation = async () => {
    if (!reservation.date || !reservation.time || !reservation.contactInfo.name || !reservation.contactInfo.email) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/chat/reservation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          ...reservation,
          sessionId
        })
      });

      if (!response.ok) throw new Error('Failed to create reservation');

      const data = await response.json();
      addMessage(info.reservationSuccess, 'bot', 'reservation_confirmed', data.reservation);
      setCurrentView('chat');
      
      // Reset form
      setReservation({
        date: '',
        time: '',
        partySize: 2,
        specialRequests: '',
        contactInfo: { name: '', email: '', phone: '' }
      });

    } catch (error) {
      console.error('Reservation error:', error);
      addMessage('Sorry, there was an error processing your reservation. Please try again.', 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSupportTicket = async () => {
    if (!ticket.subject || !ticket.message || !ticket.contactInfo.name || !ticket.contactInfo.email) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-7cb8096c/support/ticket`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          ...ticket,
          sessionId
        })
      });

      if (!response.ok) throw new Error('Failed to create ticket');

      const data = await response.json();
      addMessage(info.ticketSuccess, 'bot', 'ticket_created', data.ticket);
      setCurrentView('chat');
      
      // Reset form
      setTicket({
        subject: '',
        message: '',
        priority: 'medium',
        contactInfo: { name: '', email: '', phone: '' }
      });

    } catch (error) {
      console.error('Support ticket error:', error);
      addMessage('Sorry, there was an error creating your support ticket. Please try again.', 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    startRealTimeUpdates();
    if (messages.length === 0) {
      setTimeout(() => {
        addMessage(`Hello! I'm the Luxe Bistro assistant. I can help you with information about our restaurant, make reservations, or create support tickets. How can I assist you today?`, 'bot');
      }, 500);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    stopRealTimeUpdates();
  };

  useEffect(() => {
    if (reservation.date) {
      checkAvailability(reservation.date);
    }
  }, [reservation.date, reservation.partySize]);

  // Cleanup real-time updates on unmount
  useEffect(() => {
    return () => {
      stopRealTimeUpdates();
    };
  }, []);

  return (
    <>
      {/* Chat Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2, duration: 0.5 }}
      >
        <Button
          onClick={handleOpen}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 shadow-2xl shadow-yellow-500/25 border border-yellow-400/20"
        >
          <MessageCircle className="h-6 w-6 text-black" />
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-24 right-6 w-96 h-[600px] bg-gray-900/95 backdrop-blur-xl border border-yellow-500/20 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border-b border-yellow-500/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{info.chatTitle}</h3>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-yellow-300">{info.online}</p>
                    <div className="flex items-center gap-1">
                      <Wifi className={`h-3 w-3 ${isRealTimeConnected ? 'text-green-400' : 'text-red-400'}`} />
                      <span className={`text-xs ${isRealTimeConnected ? 'text-green-400' : 'text-red-400'}`}>
                        {isRealTimeConnected ? 'Live' : 'Offline'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                {currentView !== 'chat' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentView('chat')}
                    className="text-gray-400 hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-gray-700">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView('chat')}
                className={`flex-1 rounded-none ${currentView === 'chat' ? 'bg-yellow-500/10 text-yellow-300' : 'text-gray-400'}`}
              >
                <MessageCircle className="h-4 w-4 mr-2" />
                Chat
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView('reservation')}
                className={`flex-1 rounded-none ${currentView === 'reservation' ? 'bg-yellow-500/10 text-yellow-300' : 'text-gray-400'}`}
              >
                <Calendar className="h-4 w-4 mr-2" />
                Reserve
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView('support')}
                className={`flex-1 rounded-none ${currentView === 'support' ? 'bg-yellow-500/10 text-yellow-300' : 'text-gray-400'}`}
              >
                <Ticket className="h-4 w-4 mr-2" />
                Support
              </Button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden">
              {currentView === 'chat' && (
                <>
                  {/* Messages */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-4 h-[400px]">
                    {messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] p-3 rounded-2xl ${
                            message.sender === 'user'
                              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black'
                              : 'bg-gray-800 text-white border border-gray-700'
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                          {message.type === 'reservation_confirmation' && (
                            <div className="mt-2 space-y-1">
                              <Badge className="bg-green-600">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Confirmed
                              </Badge>
                              {message.data?.tableAssignment && (
                                <div className="text-xs text-gray-300 bg-gray-700 p-2 rounded">
                                  <Users className="h-3 w-3 inline mr-1" />
                                  Table: {message.data.tableAssignment.type.replace('_', ' ')} #{message.data.tableAssignment.number}
                                </div>
                              )}
                            </div>
                          )}
                          {message.type === 'ticket_confirmation' && (
                            <Badge className="mt-2 bg-blue-600">
                              <Ticket className="h-3 w-3 mr-1" />
                              Created
                            </Badge>
                          )}
                          {message.type === 'staff_message' && (
                            <Badge className="mt-2 bg-purple-600">
                              <User className="h-3 w-3 mr-1" />
                              Staff
                            </Badge>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-gray-800 p-3 rounded-2xl border border-gray-700">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Input */}
                  <div className="p-4 border-t border-gray-700">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={info.placeholder}
                        disabled={isLoading}
                        className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                      />
                      <Button
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isLoading}
                        size="sm"
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {currentView === 'reservation' && (
                <div className="p-4 space-y-4 overflow-y-auto h-[480px]">
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-yellow-400 flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        {info.makeReservation}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.selectDate}</label>
                          <Input
                            type="date"
                            value={reservation.date}
                            onChange={(e) => setReservation(prev => ({ ...prev, date: e.target.value }))}
                            min={new Date().toISOString().split('T')[0]}
                            className="bg-gray-700 border-gray-600 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.partySize}</label>
                          <Select value={reservation.partySize.toString()} onValueChange={(value) => setReservation(prev => ({ ...prev, partySize: parseInt(value) }))}>
                            <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {[1,2,3,4,5,6,7,8,9,10].map(num => (
                                <SelectItem key={num} value={num.toString()}>{num} {num === 1 ? 'Person' : 'People'}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {availableSlots.length > 0 && (
                        <div>
                          <label className="text-sm text-gray-300 mb-2 block">{info.availableSlots}</label>
                          <div className="grid grid-cols-2 gap-2">
                            {availableSlots.map((slot) => (
                              <Button
                                key={slot.time}
                                variant={reservation.time === slot.time ? "default" : "outline"}
                                size="sm"
                                onClick={() => setReservation(prev => ({ ...prev, time: slot.time }))}
                                className={`text-xs relative ${reservation.time === slot.time ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-white border-gray-600'}`}
                              >
                                <div className="flex flex-col items-center">
                                  <div className="flex items-center">
                                    <Clock className="h-3 w-3 mr-1" />
                                    {slot.time}
                                  </div>
                                  {slot.recommended && (
                                    <span className="text-xs text-green-400">Recommended</span>
                                  )}
                                  {slot.totalAvailableSeats && (
                                    <span className="text-xs opacity-70">
                                      {slot.totalAvailableSeats} seats
                                    </span>
                                  )}
                                </div>
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="text-sm text-gray-300 mb-1 block">{info.fullName}</label>
                        <Input
                          value={reservation.contactInfo.name}
                          onChange={(e) => setReservation(prev => ({ 
                            ...prev, 
                            contactInfo: { ...prev.contactInfo, name: e.target.value }
                          }))}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Enter your full name"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.email}</label>
                          <Input
                            type="email"
                            value={reservation.contactInfo.email}
                            onChange={(e) => setReservation(prev => ({ 
                              ...prev, 
                              contactInfo: { ...prev.contactInfo, email: e.target.value }
                            }))}
                            className="bg-gray-700 border-gray-600 text-white"
                            placeholder="your@email.com"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.phone}</label>
                          <Input
                            type="tel"
                            value={reservation.contactInfo.phone}
                            onChange={(e) => setReservation(prev => ({ 
                              ...prev, 
                              contactInfo: { ...prev.contactInfo, phone: e.target.value }
                            }))}
                            className="bg-gray-700 border-gray-600 text-white"
                            placeholder="+1 (555) 123-4567"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 mb-1 block">{info.specialRequests}</label>
                        <Textarea
                          value={reservation.specialRequests}
                          onChange={(e) => setReservation(prev => ({ ...prev, specialRequests: e.target.value }))}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Any dietary restrictions or special occasions..."
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={handleReservation}
                          disabled={isLoading || !reservation.date || !reservation.time || !reservation.contactInfo.name || !reservation.contactInfo.email}
                          className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black"
                        >
                          {isLoading ? info.loading : info.confirmReservation}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setCurrentView('chat')}
                          className="border-gray-600 text-gray-300"
                        >
                          {info.cancel}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {currentView === 'support' && (
                <div className="p-4 space-y-4 overflow-y-auto h-[480px]">
                  <Card className="bg-gray-800 border-gray-700">
                    <CardHeader>
                      <CardTitle className="text-yellow-400 flex items-center gap-2">
                        <Ticket className="h-5 w-5" />
                        {info.contactSupport}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.fullName}</label>
                          <Input
                            value={ticket.contactInfo.name}
                            onChange={(e) => setTicket(prev => ({ 
                              ...prev, 
                              contactInfo: { ...prev.contactInfo, name: e.target.value }
                            }))}
                            className="bg-gray-700 border-gray-600 text-white"
                            placeholder="Enter your full name"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.priority}</label>
                          <Select value={ticket.priority} onValueChange={(value: 'low' | 'medium' | 'high') => setTicket(prev => ({ ...prev, priority: value }))}>
                            <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">{info.low}</SelectItem>
                              <SelectItem value="medium">{info.medium}</SelectItem>
                              <SelectItem value="high">{info.high}</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.email}</label>
                          <Input
                            type="email"
                            value={ticket.contactInfo.email}
                            onChange={(e) => setTicket(prev => ({ 
                              ...prev, 
                              contactInfo: { ...prev.contactInfo, email: e.target.value }
                            }))}
                            className="bg-gray-700 border-gray-600 text-white"
                            placeholder="your@email.com"
                          />
                        </div>
                        <div>
                          <label className="text-sm text-gray-300 mb-1 block">{info.phone}</label>
                          <Input
                            type="tel"
                            value={ticket.contactInfo.phone}
                            onChange={(e) => setTicket(prev => ({ 
                              ...prev, 
                              contactInfo: { ...prev.contactInfo, phone: e.target.value }
                            }))}
                            className="bg-gray-700 border-gray-600 text-white"
                            placeholder="+1 (555) 123-4567"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 mb-1 block">{info.subject}</label>
                        <Input
                          value={ticket.subject}
                          onChange={(e) => setTicket(prev => ({ ...prev, subject: e.target.value }))}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Brief description of your issue"
                        />
                      </div>

                      <div>
                        <label className="text-sm text-gray-300 mb-1 block">{info.message}</label>
                        <Textarea
                          value={ticket.message}
                          onChange={(e) => setTicket(prev => ({ ...prev, message: e.target.value }))}
                          className="bg-gray-700 border-gray-600 text-white"
                          placeholder="Please provide details about your issue or question..."
                          rows={4}
                        />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={handleSupportTicket}
                          disabled={isLoading || !ticket.subject || !ticket.message || !ticket.contactInfo.name || !ticket.contactInfo.email}
                          className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black"
                        >
                          {isLoading ? info.loading : info.submitTicket}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setCurrentView('chat')}
                          className="border-gray-600 text-gray-300"
                        >
                          {info.cancel}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}