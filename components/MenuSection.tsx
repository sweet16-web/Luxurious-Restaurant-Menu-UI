import { useState } from 'react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';

interface MenuSectionProps {
  t: any;
  addToCart: (itemName?: string, itemPrice?: string) => void;
}

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: string;
  image: string;
  ingredients: string;
  chefRecommendation: string;
  category: 'appetizers' | 'mainCourses' | 'desserts' | 'beverages';
}

const menuItems: MenuItem[] = [
  {
    id: 1,
    name: "Truffle Arancini",
    description: "Crispy risotto balls with black truffle and aged parmesan",
    price: "$24",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800&h=600&fit=crop&crop=center",
    ingredients: "Arborio rice, black truffle, aged parmesan, fresh herbs, truffle oil",
    chefRecommendation: "Perfect start to your culinary journey - a true delicacy",
    category: 'appetizers'
  },
  {
    id: 2,
    name: "Wagyu Beef Tenderloin",
    description: "Premium cut with roasted vegetables and red wine jus",
    price: "$89",
    image: "https://images.unsplash.com/photo-1558030006-450675393462?w=400&h=300&fit=crop",
    ingredients: "A5 Wagyu, seasonal vegetables, red wine reduction",
    chefRecommendation: "Our signature dish, aged to perfection",
    category: 'mainCourses'
  },
  {
    id: 3,
    name: "Chocolate Soufflé",
    description: "Warm chocolate soufflé with vanilla bean ice cream",
    price: "$18",
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop",
    ingredients: "Belgian chocolate, vanilla bean, farm eggs",
    chefRecommendation: "Made to order, allow 15 minutes",
    category: 'desserts'
  },
  {
    id: 4,
    name: "Vintage Wine Selection",
    description: "Curated selection of rare vintages from our cellar",
    price: "$45-$250",
    image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop",
    ingredients: "French, Italian, and Spanish varietals",
    chefRecommendation: "Ask our sommelier for pairing suggestions",
    category: 'beverages'
  },
  {
    id: 5,
    name: "Lobster Bisque",
    description: "Creamy lobster bisque with cognac and herbs",
    price: "$28",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop",
    ingredients: "Fresh lobster, cream, cognac, fine herbs",
    chefRecommendation: "Rich and indulgent, a classic favorite",
    category: 'appetizers'
  },
  {
    id: 6,
    name: "Sea Bass en Papillote",
    description: "Mediterranean sea bass baked in parchment with herbs",
    price: "$52",
    image: "https://images.unsplash.com/photo-1544943910-4c1dc44aab44?w=400&h=300&fit=crop",
    ingredients: "Fresh sea bass, Mediterranean herbs, olive oil",
    chefRecommendation: "Light yet flavorful, cooked to perfection",
    category: 'mainCourses'
  }
];

export function MenuSection({ t, addToCart }: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<string>('appetizers');
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  const categories = [
    { id: 'appetizers', label: t.appetizers },
    { id: 'mainCourses', label: t.mainCourses },
    { id: 'desserts', label: t.desserts },
    { id: 'beverages', label: t.beverages },
  ];

  const filteredItems = menuItems.filter(item => item.category === activeCategory);

  return (
    <section id="menu" className="py-20 px-6 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 to-yellow-300 bg-clip-text text-transparent">
            Our Menu
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Crafted with passion, served with excellence
          </p>
        </motion.div>

        {/* Category Tabs */}
        <motion.div
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {categories.map((category, index) => (
            <motion.button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`px-6 py-3 rounded-full transition-all duration-300 relative ${
                activeCategory === category.id
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black'
                  : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 hover:text-yellow-400'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {category.label}
              {activeCategory === category.id && (
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 rounded-full"
                  layoutId="categoryBg"
                />
              )}
            </motion.button>
          ))}
        </motion.div>

        {/* Menu Items Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          layout
        >
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -50 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ 
                y: -10,
                rotateX: 5,
                rotateY: 5,
                z: 50
              }}
              style={{ transformStyle: "preserve-3d" }}
              className="group cursor-pointer"
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
            >
              <Card className="bg-gray-900/50 border-gray-700 overflow-hidden backdrop-blur-sm hover:border-yellow-500/50 transition-all duration-300 h-full relative">
                <div className="aspect-video relative overflow-hidden">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Special Badge for Truffle */}
                  {item.name.toLowerCase().includes('truffle') && (
                    <div className="absolute top-4 left-4">
                      <motion.div
                        className="bg-gradient-to-r from-purple-600 to-purple-800 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                        animate={{ 
                          scale: [1, 1.05, 1],
                          rotate: [0, 1, -1, 0]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        ✨ LUXURY
                      </motion.div>
                    </div>
                  )}
                  
                  {/* Price Badge */}
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-yellow-500 text-black font-bold px-3 py-1 shadow-lg">
                      {item.price}
                    </Badge>
                  </div>

                  {/* Hover Overlay */}
                  <motion.div
                    className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: hoveredItem === item.id ? 1 : 0 }}
                  >
                    <motion.div
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ 
                        y: hoveredItem === item.id ? 0 : 20, 
                        opacity: hoveredItem === item.id ? 1 : 0 
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <Button
                        onClick={() => {
                          addToCart(item.name, item.price);
                          // Visual feedback for floating cart
                          const event = new CustomEvent('menuItemAdded', { 
                            detail: { item: item.name, price: item.price } 
                          });
                          window.dispatchEvent(event);
                        }}
                        className="bg-yellow-500 hover:bg-yellow-600 text-black px-6 py-3 rounded-full transition-all duration-300 shadow-lg hover:shadow-yellow-500/50 transform hover:scale-105"
                      >
                        Add to Cart
                      </Button>
                    </motion.div>
                  </motion.div>
                </div>

                <div className="p-6">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-xl font-bold text-yellow-400">{item.name}</h3>
                    {item.name.toLowerCase().includes('truffle') && (
                      <motion.span 
                        className="text-lg"
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        🏆
                      </motion.span>
                    )}
                  </div>
                  <p className="text-gray-300 mb-4 line-clamp-2">{item.description}</p>
                  
                  {/* Always visible quick info */}
                  <div className="mb-4 p-3 bg-gray-800/30 rounded-lg border border-gray-700/50">
                    <p className="text-xs text-gray-400">
                      <span className="text-yellow-400 font-medium">Quick Info:</span>
                    </p>
                    <p className="text-xs text-gray-300 mt-1">
                      {item.ingredients.split(',').slice(0, 3).join(', ')}
                      {item.ingredients.split(',').length > 3 && '...'}
                    </p>
                  </div>
                  
                  {/* Hover Details */}
                  <motion.div
                    className="overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ 
                      height: hoveredItem === item.id ? 'auto' : 0,
                      opacity: hoveredItem === item.id ? 1 : 0
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="pt-4 border-t border-gray-700 space-y-3">
                      <div className="bg-gray-800/50 p-3 rounded-lg">
                        <p className="text-sm text-gray-400 mb-2">
                          <span className="text-yellow-400 font-medium">Full Ingredients:</span>
                        </p>
                        <p className="text-sm text-gray-300">{item.ingredients}</p>
                      </div>
                      
                      <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 p-3 rounded-lg border border-yellow-500/20">
                        <p className="text-sm text-gray-400 mb-1">
                          <span className="text-yellow-400 font-medium">{t.chefsRecommendation}:</span>
                        </p>
                        <p className="text-sm text-gray-300 italic">"{item.chefRecommendation}"</p>
                      </div>

                      {/* Special note for truffle items */}
                      {item.name.toLowerCase().includes('truffle') && (
                        <motion.div 
                          className="bg-purple-900/20 p-3 rounded-lg border border-purple-500/30"
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: 0.1 }}
                        >
                          <p className="text-xs text-purple-300 font-medium mb-1">🍄 Truffle Fact:</p>
                          <p className="text-xs text-gray-300">
                            Our black truffles are sourced directly from Périgord, France, 
                            and shaved fresh at your table for maximum aroma and flavor.
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                </div>

                {/* Glow Effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 via-transparent to-yellow-600/10 rounded-lg" />
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}