import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onAuthRequired: () => void;
}

export function ReservationModal({ isOpen, onClose }: ReservationModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            className="relative w-full max-w-lg"
            initial={{ scale: 0.9, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 50 }}
          >
            <Card className="bg-gray-900/95 border-gray-700 backdrop-blur-lg shadow-2xl p-8">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                  <span className="text-3xl">📅</span>
                </div>
                <h2 className="text-2xl font-bold text-yellow-400 mb-4">Reservations Coming Soon</h2>
                <p className="text-gray-400 mb-6">Online reservation system will be available soon!</p>
                <div className="text-center text-sm text-gray-500 mb-6">
                  For now, please call us at: <br/>
                  <span className="text-yellow-400 font-semibold">+1 (555) 123-4567</span>
                </div>
                <Button onClick={onClose} className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black">
                  Close
                </Button>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}