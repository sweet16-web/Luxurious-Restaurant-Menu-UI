import { useState } from 'react';
import { motion } from 'motion/react';

// Components
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { MenuSection } from './components/MenuSection';
import { SpecialsSection } from './components/SpecialsSection';
import { Footer } from './components/Footer';
import { LanguageToggle } from './components/LanguageToggle';
import { FloatingCart } from './components/FloatingCart';
import { EnhancedChatBot } from './components/EnhancedChatBot';
import { AdminDashboard } from './components/AdminDashboard';
import { CapacityMonitor } from './components/CapacityMonitor';
import { ToastContainer, useToast } from './components/Toast';

// Hooks and Constants
import { translations, type Language } from './constants/translations';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useScrollNavigation } from './hooks/useScrollNavigation';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [cartItems, setCartItems] = useState(0);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showCapacityMonitor, setShowCapacityMonitor] = useState(false);
  
  const { toasts, addToast, removeToast } = useToast();
  const t = translations[language];
  const activeSection = useScrollNavigation();

  // Keyboard shortcuts for admin features
  useKeyboardShortcuts({
    onAdminDashboard: () => setShowAdminDashboard(true),
    onCapacityMonitor: () => setShowCapacityMonitor(true)
  });

  const addToCart = (itemName?: string, itemPrice?: string) => {
    setCartItems(prev => prev + 1);
    
    // Show success toast
    addToast({
      type: 'success',
      title: 'Added to Cart!',
      message: itemName 
        ? `${itemName} ${itemPrice ? `(${itemPrice})` : ''} has been added to your cart.`
        : 'Item has been added to your cart.',
      duration: 3000
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white overflow-x-hidden">
      {/* Background gradients */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(184,134,11,0.1),transparent_50%)] pointer-events-none z-0" />
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(234,179,8,0.05),transparent_50%)] pointer-events-none z-0" />
      
      <div className="relative z-10">
        {/* Navigation and UI Elements */}
        <Navigation activeSection={activeSection} t={t} />
        <LanguageToggle language={language} setLanguage={setLanguage} />
        <FloatingCart cartItems={cartItems} onClick={() => {}} />
        <EnhancedChatBot t={t} language={language} />
        
        {/* Admin Dashboards */}
        <AdminDashboard 
          isOpen={showAdminDashboard} 
          onClose={() => setShowAdminDashboard(false)} 
        />
        <CapacityMonitor
          isVisible={showCapacityMonitor}
          onClose={() => setShowCapacityMonitor(false)}
        />
        
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <Header t={t} />
          <MenuSection t={t} addToCart={addToCart} />
          <SpecialsSection t={t} addToCart={addToCart} />
          <Footer t={t} />
        </motion.div>

        {/* Toast Notifications */}
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </div>
    </div>
  );
}