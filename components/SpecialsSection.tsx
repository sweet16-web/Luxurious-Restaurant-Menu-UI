import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface SpecialsSectionProps {
  t: any;
  addToCart: (itemName?: string, itemPrice?: string) => void;
}

const specialsData = [
  {
    id: 1,
    title: "Chef's Tasting Menu",
    description: "7-course culinary journey featuring seasonal ingredients with wine pairings",
    originalPrice: "$120",
    specialPrice: "$89",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop&crop=center",
    discount: "25% OFF",
    validUntil: "Limited Time",
    features: ["7 courses", "Wine pairings", "Amuse-bouche", "Palate cleansers"],
    availability: "Limited to 20 guests per evening"
  },
  {
    id: 2,
    title: "Weekend Brunch Special",
    description: "Bottomless mimosas with artisanal breakfast selection and live jazz",
    originalPrice: "$45",
    specialPrice: "$35",
    image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&h=600&fit=crop&crop=center",
    discount: "22% OFF",
    validUntil: "Weekends Only",
    features: ["Bottomless mimosas", "Live jazz music", "Artisanal pastries", "Fresh fruit selection"],
    availability: "Saturday & Sunday 10AM-3PM"
  },
  {
    id: 3,
    title: "Truffle Experience Package",
    description: "Black truffle tasting menu featuring our signature truffle dishes",
    originalPrice: "$180",
    specialPrice: "$135",
    image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&crop=center",
    discount: "25% OFF",
    validUntil: "Truffle Season",
    features: ["5 truffle courses", "Truffle hunting story", "Wine pairing", "Take-home truffle oil"],
    availability: "September through March"
  },
  {
    id: 4,
    title: "Romance Package",
    description: "Intimate dinner for two with champagne and personalized service",
    originalPrice: "$200",
    specialPrice: "$150",
    image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=800&h=600&fit=crop&crop=center",
    discount: "25% OFF",
    validUntil: "Year-round",
    features: ["Private table", "Dom Pérignon", "Rose petals", "Personal sommelier"],
    availability: "By reservation only"
  }
];

export function SpecialsSection({ t, addToCart }: SpecialsSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  return (
    <section id="specials" className="py-20 px-6 relative overflow-hidden" ref={containerRef}>
      {/* Parallax Background */}
      <motion.div
        className="absolute inset-0 z-0"
        style={{ y }}
      >
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&h=1080&fit=crop"
          alt="Restaurant interior"
          className="w-full h-[120%] object-cover"
        />
        <div className="absolute inset-0 bg-black/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-transparent to-black" />
      </motion.div>

      <motion.div 
        className="max-w-7xl mx-auto relative z-10"
        style={{ opacity }}
      >
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-block mb-4"
            animate={{ 
              rotateY: [0, 5, 0, -5, 0],
              scale: [1, 1.02, 1, 1.02, 1]
            }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Badge className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-6 py-2 text-lg">
              🔥 HOT DEALS
            </Badge>
          </motion.div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
            {t.todaysSpecials}
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Exclusive offers that elevate your dining experience
          </p>
        </motion.div>

        {/* Specials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-8">
          {specialsData.map((special, index) => (
            <motion.div
              key={special.id}
              initial={{ 
                opacity: 0, 
                x: index % 2 === 0 ? -100 : 100,
                rotateY: index % 2 === 0 ? -15 : 15
              }}
              whileInView={{ 
                opacity: 1, 
                x: 0,
                rotateY: 0
              }}
              viewport={{ once: true }}
              transition={{ 
                duration: 0.8, 
                delay: index * 0.2,
                type: "spring",
                stiffness: 100
              }}
              whileHover={{ 
                scale: 1.05,
                rotateY: 5,
                rotateX: 5,
                z: 50
              }}
              className="group cursor-pointer"
              style={{ transformStyle: "preserve-3d" }}
            >
              <Card className="bg-gradient-to-br from-gray-900/90 via-gray-800/90 to-gray-900/90 border-gray-700 overflow-hidden backdrop-blur-lg hover:border-orange-500/50 transition-all duration-300 relative">
                {/* Discount Badge */}
                <div className="absolute top-4 left-4 z-20">
                  <motion.div
                    className="bg-gradient-to-r from-red-500 to-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 2, -2, 0]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {special.discount}
                  </motion.div>
                </div>

                {/* Validity Badge */}
                <div className="absolute top-4 right-4 z-20">
                  <Badge variant="outline" className="border-yellow-400 text-yellow-400 bg-black/50">
                    {special.validUntil}
                  </Badge>
                </div>

                <div className="aspect-video relative overflow-hidden">
                  <ImageWithFallback
                    src={special.image}
                    alt={special.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  
                  {/* Animated overlay */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-transparent to-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    animate={{ 
                      background: [
                        "linear-gradient(45deg, rgba(249,115,22,0.1), transparent, rgba(239,68,68,0.1))",
                        "linear-gradient(135deg, rgba(239,68,68,0.1), transparent, rgba(249,115,22,0.1))",
                        "linear-gradient(225deg, rgba(249,115,22,0.1), transparent, rgba(239,68,68,0.1))"
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                </div>

                <div className="p-6">
                  <h3 className="text-2xl font-bold text-orange-400 mb-2 group-hover:text-orange-300 transition-colors duration-300">
                    {special.title}
                  </h3>
                  <p className="text-gray-300 mb-4 text-sm leading-relaxed">{special.description}</p>
                  
                  {/* Features List */}
                  <motion.div
                    className="mb-4 opacity-0 group-hover:opacity-100 transition-all duration-300"
                    initial={{ height: 0 }}
                    whileHover={{ height: "auto" }}
                  >
                    <div className="bg-gray-800/50 rounded-lg p-3">
                      <p className="text-yellow-400 text-xs font-semibold mb-2">Includes:</p>
                      <ul className="text-xs text-gray-300 space-y-1">
                        {(special as any).features?.map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-center">
                            <span className="w-1 h-1 bg-orange-400 rounded-full mr-2"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-gray-400 mt-2 italic">{(special as any).availability}</p>
                    </div>
                  </motion.div>
                  
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl font-bold text-orange-400">{special.specialPrice}</span>
                      <span className="text-lg text-gray-500 line-through">{special.originalPrice}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-green-400 font-semibold">
                        Save ${parseInt(special.originalPrice.slice(1)) - parseInt(special.specialPrice.slice(1))}
                      </p>
                    </div>
                  </div>

                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      onClick={() => {
                        addToCart(special.title, special.specialPrice);
                        // Add visual feedback
                        const button = document.activeElement as HTMLElement;
                        if (button) {
                          button.style.transform = 'scale(0.95)';
                          setTimeout(() => {
                            button.style.transform = 'scale(1)';
                          }, 150);
                        }
                        
                        // Custom event for floating cart animation
                        const event = new CustomEvent('menuItemAdded', { 
                          detail: { item: special.title, price: special.specialPrice } 
                        });
                        window.dispatchEvent(event);
                      }}
                      className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-3 rounded-full transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-orange-500/25 relative overflow-hidden group"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <span>Reserve Special</span>
                        <motion.span
                          animate={{ x: [0, 3, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          →
                        </motion.span>
                      </span>
                      <motion.div
                        className="absolute inset-0 bg-white/20"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.5 }}
                      />
                    </Button>
                  </motion.div>
                </div>

                {/* Animated border glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 via-transparent to-red-500/20 rounded-lg animate-pulse" />
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <p className="text-lg text-gray-400 mb-6">
            Don't miss out on these exclusive offers
          </p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-black px-8 py-3 rounded-full shadow-xl hover:shadow-yellow-500/25 transform hover:scale-105 transition-all duration-300"
          >
            View All Specials
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}