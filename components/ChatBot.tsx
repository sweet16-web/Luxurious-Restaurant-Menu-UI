import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { Button } from './ui/button';

interface ChatBotProps {
  t: any;
  language: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

const restaurantInfo = {
  en: {
    welcomeMessage: "Welcome to Luxe Bistro! I'm here to help you learn about our exquisite dining experience. How can I assist you today?",
    quickReplies: [
      "Tell me about your menu",
      "What are your opening hours?",
      "What are today's specials?",
      "Do you take reservations?",
      "Where are you located?",
      "What makes Luxe Bistro special?"
    ],
    responses: {
      menu: "Our menu features carefully crafted dishes from around the world. We offer exquisite appetizers, premium main courses, decadent desserts, and a curated selection of beverages. Each dish is prepared with the finest ingredients by our award-winning chefs.",
      hours: "We're open Tuesday through Sunday: 5:00 PM - 11:00 PM. We're closed on Mondays for preparation and staff training. We recommend making reservations for the best experience.",
      specials: "Today's specials include our signature Truffle Risotto, Pan-Seared Duck Breast with cherry gastrique, and our famous Chocolate Soufflé. Our sommelier has also selected exceptional wine pairings for each dish.",
      reservations: "Yes, we highly recommend reservations! You can book a table through our website, call us directly, or use our reservation system. We accommodate special dietary requirements and can arrange private dining experiences.",
      location: "Luxe Bistro is located in the heart of the city's cultural district. We're easily accessible by public transport and offer valet parking for our guests. Our elegant dining room features panoramic city views.",
      special: "What sets Luxe Bistro apart is our commitment to culinary excellence and exceptional service. Our chefs use only the finest seasonal ingredients, our sommelier curates an extensive wine collection, and our team provides personalized attention to every guest."
    },
    placeholder: "Ask me about Luxe Bistro...",
    sendButton: "Send"
  },
  tr: {
    welcomeMessage: "Luxe Bistro'ya hoş geldiniz! Olağanüstü yemek deneyimimiz hakkında bilgi almanıza yardımcı olmak için buradayım. Size nasıl yardımcı olabilirim?",
    quickReplies: [
      "Menünüz hakkında bilgi verin",
      "Çalışma saatleriniz nedir?",
      "Bugünün özel menüsü nedir?",
      "Rezervasyon alıyor musunuz?",
      "Neredesiniz?",
      "Luxe Bistro'yu özel kılan nedir?"
    ],
    responses: {
      menu: "Menümüz dünyanın dört bir yanından özenle hazırlanmış yemekler içerir. Seçkin mezeler, premium ana yemekler, lezzetli tatlılar ve özenle seçilmiş içecekler sunuyoruz.",
      hours: "Salı-Pazar 17:00-23:00 saatleri arasında açığız. Pazartesi günleri hazırlık ve personel eğitimi için kapalıyız. En iyi deneyim için rezervasyon öneriyoruz.",
      specials: "Bugünün özel menüsünde ünlü Trüf Risotto'muz, kiraz soslu Ördek Göğsü ve meşhur Çikolata Soufflé'miz var. Sommelierimiz her yemek için özel şarap eşleştirmeleri seçti.",
      reservations: "Evet, rezervasyon yapmanızı öneriyoruz! Web sitemizden, direkt arayarak veya rezervasyon sistemimizi kullanarak masa ayırtabilirsiniz.",
      location: "Luxe Bistro şehrin kültür bölgesinin kalbinde yer alıyor. Toplu taşıma ile kolayca ulaşılabilir ve misafirlerimiz için vale park hizmeti sunuyoruz.",
      special: "Luxe Bistro'yu özel kılan mutfak mükemmeliyeti ve istisnai hizmet anlayışımızdır. Şeflerimiz sadece en kaliteli mevsimlik malzemeleri kullanır."
    },
    placeholder: "Luxe Bistro hakkında sorun...",
    sendButton: "Gönder"
  },
  ar: {
    welcomeMessage: "مرحباً بكم في مطعم لوكس بيسترو! أنا هنا لمساعدتكم في التعرف على تجربة الطعام الاستثنائية لدينا. كيف يمكنني مساعدتكم؟",
    quickReplies: [
      "أخبرني عن القائمة",
      "ما هي ساعات العمل؟",
      "ما هي عروض اليوم الخاصة؟",
      "هل تقبلون الحجوزات؟",
      "أين موقعكم؟",
      "ما الذي يميز لوكس بيسترو؟"
    ],
    responses: {
      menu: "تتضمن قائمتنا أطباقاً مُعدة بعناية من جميع أنحاء العالم. نقدم مقبلات رائعة وأطباقاً رئيسية فاخرة وحلويات شهية ومجموعة مختارة من المشروبات.",
      hours: "نحن مفتوحون من الثلاثاء إلى الأحد: 5:00 مساءً - 11:00 مساءً. مغلق يوم الاثنين للتحضير وتدريب الموظفين.",
      specials: "عروض اليوم الخاصة تشمل ريزوتو الكمأة المميز، صدر البط المحمر مع صلصة الكرز، وسوفليه الشوكولاتة الشهير.",
      reservations: "نعم، ننصح بشدة بالحجز! يمكنكم حجز طاولة عبر موقعنا أو الاتصال بنا مباشرة أو استخدام نظام الحجز لدينا.",
      location: "يقع لوكس بيسترو في قلب المنطقة الثقافية بالمدينة. يمكن الوصول إليه بسهولة بالمواصلات العامة ونوفر خدمة صف السيارات.",
      special: "ما يميز لوكس بيسترو هو التزامنا بالتميز في الطبخ والخدمة الاستثنائية. يستخدم طهاتنا أجود المكونات الموسمية."
    },
    placeholder: "اسأل عن لوكس بيسترو...",
    sendButton: "إرسال"
  },
  fr: {
    welcomeMessage: "Bienvenue au Luxe Bistro ! Je suis là pour vous aider à découvrir notre expérience culinaire exceptionnelle. Comment puis-je vous aider aujourd'hui ?",
    quickReplies: [
      "Parlez-moi de votre menu",
      "Quelles sont vos heures d'ouverture ?",
      "Quelles sont les spécialités du jour ?",
      "Prenez-vous les réservations ?",
      "Où êtes-vous situés ?",
      "Qu'est-ce qui rend Luxe Bistro spécial ?"
    ],
    responses: {
      menu: "Notre menu propose des plats soigneusement élaborés du monde entier. Nous offrons des entrées exquises, des plats principaux premium, des desserts décadents et une sélection de boissons raffinées.",
      hours: "Nous sommes ouverts du mardi au dimanche : 17h00 - 23h00. Fermé le lundi pour la préparation et la formation du personnel.",
      specials: "Les spécialités d'aujourd'hui incluent notre Risotto aux Truffes signature, Magret de Canard poêlé avec gastrique de cerise, et notre fameux Soufflé au Chocolat.",
      reservations: "Oui, nous recommandons vivement les réservations ! Vous pouvez réserver une table via notre site web, nous appeler directement ou utiliser notre système de réservation.",
      location: "Luxe Bistro est situé au cœur du quartier culturel de la ville. Facilement accessible en transports publics et nous offrons un service de voiturier.",
      special: "Ce qui distingue Luxe Bistro, c'est notre engagement envers l'excellence culinaire et un service exceptionnel. Nos chefs utilisent uniquement les meilleurs ingrédients de saison."
    },
    placeholder: "Posez une question sur Luxe Bistro...",
    sendButton: "Envoyer"
  }
};

export function ChatBot({ t, language }: ChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(true);

  const info = restaurantInfo[language as keyof typeof restaurantInfo] || restaurantInfo.en;

  const addMessage = (text: string, sender: 'user' | 'bot') => {
    const newMessage: Message = {
      id: Date.now().toString(),
      text,
      sender,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleQuickReply = (reply: string) => {
    addMessage(reply, 'user');
    setShowQuickReplies(false);
    
    // Generate bot response based on the question
    setTimeout(() => {
      let response = "";
      const lowerReply = reply.toLowerCase();
      
      if (lowerReply.includes('menu') || lowerReply.includes('menü') || lowerReply.includes('القائمة')) {
        response = info.responses.menu;
      } else if (lowerReply.includes('hour') || lowerReply.includes('saat') || lowerReply.includes('ساعات')) {
        response = info.responses.hours;
      } else if (lowerReply.includes('special') || lowerReply.includes('özel') || lowerReply.includes('spécial') || lowerReply.includes('خاصة')) {
        response = info.responses.specials;
      } else if (lowerReply.includes('reservation') || lowerReply.includes('rezervasyon') || lowerReply.includes('réservation') || lowerReply.includes('حجز')) {
        response = info.responses.reservations;
      } else if (lowerReply.includes('location') || lowerReply.includes('nerede') || lowerReply.includes('situé') || lowerReply.includes('موقع')) {
        response = info.responses.location;
      } else if (lowerReply.includes('makes') || lowerReply.includes('kılan') || lowerReply.includes('rend') || lowerReply.includes('يميز')) {
        response = info.responses.special;
      } else {
        response = info.responses.menu; // Default response
      }
      
      addMessage(response, 'bot');
    }, 1000);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    
    addMessage(inputValue, 'user');
    setInputValue('');
    setShowQuickReplies(false);
    
    // Simple keyword-based response
    setTimeout(() => {
      const lowerInput = inputValue.toLowerCase();
      let response = "";
      
      if (lowerInput.includes('menu') || lowerInput.includes('food') || lowerInput.includes('dish')) {
        response = info.responses.menu;
      } else if (lowerInput.includes('hour') || lowerInput.includes('open') || lowerInput.includes('time')) {
        response = info.responses.hours;
      } else if (lowerInput.includes('special') || lowerInput.includes('today')) {
        response = info.responses.specials;
      } else if (lowerInput.includes('reservation') || lowerInput.includes('book') || lowerInput.includes('table')) {
        response = info.responses.reservations;
      } else if (lowerInput.includes('location') || lowerInput.includes('where') || lowerInput.includes('address')) {
        response = info.responses.location;
      } else {
        response = "Thank you for your question! For detailed information about our menu, reservations, or location, please select from the options above or visit our website.";
      }
      
      addMessage(response, 'bot');
    }, 1000);
  };

  const handleOpen = () => {
    setIsOpen(true);
    if (messages.length === 0) {
      setTimeout(() => {
        addMessage(info.welcomeMessage, 'bot');
      }, 500);
    }
  };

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
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-gray-900/95 backdrop-blur-xl border border-yellow-500/20 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-500/10 to-yellow-600/10 border-b border-yellow-500/20">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Luxe Bistro Assistant</h3>
                  <p className="text-xs text-yellow-300">Online</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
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
                  </div>
                </motion.div>
              ))}

              {/* Quick Replies */}
              {showQuickReplies && messages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-2"
                >
                  <p className="text-xs text-gray-400 text-center">Quick replies:</p>
                  <div className="grid grid-cols-1 gap-2">
                    {info.quickReplies.map((reply, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => handleQuickReply(reply)}
                        className="text-left p-2 text-xs bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700 rounded-lg text-yellow-300 transition-colors"
                      >
                        {reply}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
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
                  className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-yellow-500"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim()}
                  size="sm"
                  className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}