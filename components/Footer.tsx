import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';

interface FooterProps {
  t: any;
}

export function Footer({ t }: FooterProps) {
  const socialLinks = [
    { name: 'Facebook', icon: '📘', href: '#', color: 'hover:text-blue-400' },
    { name: 'Instagram', icon: '📸', href: '#', color: 'hover:text-pink-400' },
    { name: 'Twitter', icon: '🐦', href: '#', color: 'hover:text-blue-300' },
    { name: 'TikTok', icon: '🎵', href: '#', color: 'hover:text-red-400' },
  ];

  const quickLinks = [
    { label: 'Reservations', href: '#' },
    { label: 'Private Events', href: '#' },
    { label: 'Catering', href: '#' },
    { label: 'Gift Cards', href: '#' },
    { label: 'Careers', href: '#' },
    { label: 'Press', href: '#' },
  ];

  return (
    <footer id="contact" className="bg-gradient-to-t from-black via-gray-900 to-gray-800 text-white py-20 px-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_80%,rgba(234,179,8,0.1),transparent_50%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(249,115,22,0.05),transparent_50%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Restaurant Info */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center">
                <span className="text-2xl">🍽️</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
                Luxe Bistro
              </span>
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Where culinary artistry meets exceptional dining experience. Indulge in our carefully crafted dishes made with the finest ingredients.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  className={`w-12 h-12 bg-gray-800/50 rounded-full flex items-center justify-center transition-all duration-300 ${social.color} hover:bg-gray-700/50 hover:scale-110`}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -3 }}
                >
                  <span className="text-xl">{social.icon}</span>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Opening Hours */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h3 className="text-xl font-bold text-yellow-400 mb-6">{t.openingHours}</h3>
            <div className="space-y-3">
              {[
                { day: 'Monday - Thursday', hours: '5:00 PM - 11:00 PM' },
                { day: 'Friday - Saturday', hours: '5:00 PM - 12:00 AM' },
                { day: 'Sunday', hours: '4:00 PM - 10:00 PM' },
                { day: 'Brunch (Sat-Sun)', hours: '10:00 AM - 3:00 PM' },
              ].map((schedule, index) => (
                <motion.div
                  key={schedule.day}
                  className="flex justify-between items-center py-2 border-b border-gray-700/30"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                >
                  <span className="text-gray-300">{schedule.day}</span>
                  <span className="text-yellow-400 font-medium">{schedule.hours}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h3 className="text-xl font-bold text-yellow-400 mb-6">Contact Info</h3>
            <div className="space-y-4">
              <motion.div
                className="flex items-start space-x-3"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-yellow-400 mt-1">📍</span>
                <div>
                  <p className="text-gray-300 font-medium">Address</p>
                  <p className="text-gray-400 text-sm">123 Culinary Street<br />Gourmet District, GD 12345</p>
                </div>
              </motion.div>
              
              <motion.div
                className="flex items-start space-x-3"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-yellow-400 mt-1">📞</span>
                <div>
                  <p className="text-gray-300 font-medium">Phone</p>
                  <p className="text-gray-400 text-sm">+1 (555) 123-4567</p>
                </div>
              </motion.div>
              
              <motion.div
                className="flex items-start space-x-3"
                whileHover={{ x: 5 }}
                transition={{ duration: 0.2 }}
              >
                <span className="text-yellow-400 mt-1">✉️</span>
                <div>
                  <p className="text-gray-300 font-medium">Email</p>
                  <p className="text-gray-400 text-sm">hello@luxebistro.com</p>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h3 className="text-xl font-bold text-yellow-400 mb-6">Quick Links</h3>
            <div className="space-y-3">
              {quickLinks.map((link, index) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  className="block text-gray-400 hover:text-yellow-400 transition-colors duration-300"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + index * 0.05 }}
                  whileHover={{ x: 5 }}
                >
                  {link.label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Google Maps Embed */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <Card className="bg-gray-800/50 border-gray-700 p-6">
            <h3 className="text-xl font-bold text-yellow-400 mb-4">Find Us</h3>
            <div className="aspect-video bg-gray-700 rounded-lg overflow-hidden relative group">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3024.2219901290355!2d-74.00369368400567!3d40.71312937933185!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25a316ca6b4df%3A0xb9df1f7387a94119!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1620000000000!5m2!1sen!2s"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="filter grayscale group-hover:grayscale-0 transition-all duration-500"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all duration-500" />
            </div>
          </Card>
        </motion.div>

        {/* Newsletter Signup */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Card className="bg-gradient-to-r from-gray-800/50 to-gray-700/50 border-gray-600 p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-yellow-400 mb-4">Stay Updated</h3>
            <p className="text-gray-400 mb-6">Subscribe to our newsletter for exclusive offers and culinary insights</p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-yellow-400 transition-colors duration-300"
              />
              <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black px-6 py-3 rounded-lg transform hover:scale-105 transition-all duration-300">
                Subscribe
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Bottom Bar */}
        <motion.div
          className="border-t border-gray-700 pt-8 text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400">
              © 2025 Luxe Bistro. All rights reserved. Crafted with ❤️ for food lovers.
            </p>
            <div className="flex space-x-6 text-sm">
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-300">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-300">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors duration-300">
                Accessibility
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}