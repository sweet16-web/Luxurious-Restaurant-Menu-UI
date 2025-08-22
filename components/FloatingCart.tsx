import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useEffect, useState } from 'react';

interface FloatingCartProps {
  cartItems: number;
  onClick: () => void;
}

export function FloatingCart({ cartItems, onClick }: FloatingCartProps) {
  const [recentlyAdded, setRecentlyAdded] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<string>('');

  useEffect(() => {
    const handleItemAdded = (event: CustomEvent) => {
      setLastAddedItem(event.detail.item);
      setRecentlyAdded(true);
      setTimeout(() => setRecentlyAdded(false), 2000);
    };

    window.addEventListener('menuItemAdded', handleItemAdded as EventListener);
    return () => {
      window.removeEventListener('menuItemAdded', handleItemAdded as EventListener);
    };
  }, []);

  return (
    <motion.div
      className="fixed bottom-6 right-6 z-50"
      initial={{ opacity: 0, scale: 0, rotate: 180 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 0.5, delay: 1 }}
    >
      {/* Recent addition notification */}
      <AnimatePresence>
        {recentlyAdded && (
          <motion.div
            className="absolute bottom-20 right-0 bg-green-600 text-white p-3 rounded-lg shadow-lg mb-2 whitespace-nowrap max-w-xs"
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-2">
              <motion.div
                className="w-4 h-4 bg-white rounded-full flex items-center justify-center"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5 }}
              >
                <span className="text-green-600 text-xs font-bold">+</span>
              </motion.div>
              <span className="text-sm font-medium">Added {lastAddedItem}!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        className="relative"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Button
          onClick={onClick}
          size="lg"
          className={`bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black p-4 rounded-full shadow-2xl hover:shadow-yellow-500/40 transition-all duration-300 relative overflow-hidden ${
            recentlyAdded ? 'animate-bounce' : ''
          }`}
        >
          <motion.svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ 
              rotate: cartItems > 0 ? [0, 10, -10, 0] : 0 
            }}
            transition={{ duration: 0.5 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5-5M7 13l-2.5 5M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
          </motion.svg>

          {/* Ripple effect */}
          <motion.div
            className="absolute inset-0 bg-white/30 rounded-full"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </Button>

        {/* Cart count badge */}
        <AnimatePresence>
          {cartItems > 0 && (
            <motion.div
              className="absolute -top-2 -right-2"
              initial={{ scale: 0, rotate: 180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <Badge className="bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                <motion.span
                  key={cartItems}
                  initial={{ scale: 1.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  {cartItems}
                </motion.span>
              </Badge>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating animation */}
        <motion.div
          className="absolute inset-0 -z-10"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="w-full h-full bg-yellow-500/20 rounded-full blur-xl" />
        </motion.div>
      </motion.div>

      {/* Cart tooltip */}
      <motion.div
        className="absolute bottom-full right-0 mb-2 bg-black/80 backdrop-blur-sm text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap opacity-0 pointer-events-none hover:opacity-100 transition-opacity duration-300"
      >
        {cartItems > 0 ? `${cartItems} items in cart` : 'Your cart is empty'}
        <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/80" />
      </motion.div>
    </motion.div>
  );
}