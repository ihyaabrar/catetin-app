import React from 'react';
import {
  Utensils, Car, ShoppingBag, Zap, Gamepad2, HeartPulse,
  BookOpen, MoreHorizontal, Briefcase, Laptop, TrendingUp,
  Gift, Wallet, Landmark, Smartphone, Coffee, Music,
  Plane, Home, Shirt, Dumbbell, Baby, PawPrint,
  Droplets, Wifi, Phone, CreditCard, Package, Star,
  ShoppingCart, Bus, Bike, Pizza, Film, Camera,
  Globe, Flower, Hammer, Wrench, Scissors, Watch, PiggyBank,
} from 'lucide-react';

const ICONS: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  utensils: Utensils, car: Car, 'shopping-bag': ShoppingBag, zap: Zap,
  'gamepad-2': Gamepad2, 'heart-pulse': HeartPulse, 'book-open': BookOpen,
  'more-horizontal': MoreHorizontal, briefcase: Briefcase, laptop: Laptop,
  'trending-up': TrendingUp, gift: Gift, wallet: Wallet, landmark: Landmark,
  smartphone: Smartphone, coffee: Coffee, music: Music, plane: Plane,
  home: Home, shirt: Shirt, dumbbell: Dumbbell, baby: Baby, 'paw-print': PawPrint,
  droplets: Droplets, wifi: Wifi, phone: Phone, 'credit-card': CreditCard,
  package: Package, star: Star, 'shopping-cart': ShoppingCart, bus: Bus,
  bike: Bike, pizza: Pizza, film: Film, camera: Camera, globe: Globe,
  flower: Flower, hammer: Hammer, wrench: Wrench, scissors: Scissors, watch: Watch,
  'piggy-bank': PiggyBank,
};

interface CategoryIconProps {
  icon: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({ icon, size = 20, color = 'white', strokeWidth = 2 }) => {
  const IconComp = ICONS[icon] || MoreHorizontal;
  return <IconComp size={size} color={color} strokeWidth={strokeWidth} />;
};

export default CategoryIcon;
export { ICONS };
