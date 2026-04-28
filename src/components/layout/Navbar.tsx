'use client';

import React, { useState, useSyncExternalStore, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Film,
  Trophy,
  Star,
  Shield,
  Gamepad2,
  Newspaper,
  Search,
  Menu,
  X,
  Heart,
  Sun,
  Moon,
  Play
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { CATEGORIES, VideoCategory } from '@/types/youtube';
import { useVideoStore } from '@/store/videoStore';
import { cn } from '@/lib/utils';

const categoryIcons: Record<VideoCategory, React.ReactNode> = {
  movies: <Film className="w-4 h-4" />,
  sports: <Trophy className="w-4 h-4" />,
  entertainment: <Star className="w-4 h-4" />,
  war: <Shield className="w-4 h-4" />,
  games: <Gamepad2 className="w-4 h-4" />,
  news: <Newspaper className="w-4 h-4" />,
};

// Custom hook for mounting state
function useMounted() {
  return useSyncExternalStore(
    useCallback(() => () => {}, []),
    () => true,
    () => false
  );
}

export function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const mounted = useMounted();
  const { theme, setTheme } = useTheme();
  const { favorites } = useVideoStore();
  const activeCategory = searchParams.get('category') as VideoCategory | null;
  const activeVideo = searchParams.get('video');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/?search=${encodeURIComponent(searchQuery.trim())}`;
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
              <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent hidden sm:inline">
              VideoHub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/?category=${category.id}`}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                  activeCategory === category.id && !activeVideo && !searchParams.get('search')
                    ? `bg-gradient-to-r ${category.color} text-white`
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {categoryIcons[category.id]}
                <span>{category.label}</span>
              </Link>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Search Toggle */}
            <AnimatePresence>
              {isSearchOpen && (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 'auto', opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  onSubmit={handleSearch}
                  className="relative overflow-hidden"
                >
                  <Input
                    type="search"
                    placeholder="Search videos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 md:w-64 h-9"
                    autoFocus
                  />
                </motion.form>
              )}
            </AnimatePresence>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
            >
              {isSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </Button>

            {/* Favorites */}
            <Link href="/?favorites=true">
              <Button variant="ghost" size="icon" className="h-9 w-9 relative">
                <Heart className="w-4 h-4" />
                {favorites.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {favorites.length > 9 ? '9+' : favorites.length}
                  </span>
                )}
              </Button>
            </Link>

            {/* Theme Toggle */}
            {mounted && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 lg:hidden">
                  <Menu className="w-4 h-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <div className="flex flex-col gap-4 mt-8">
                  <h3 className="font-semibold text-sm text-muted-foreground px-3">Categories</h3>
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category.id}
                      href={`/?category=${category.id}`}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                        activeCategory === category.id
                          ? `bg-gradient-to-r ${category.color} text-white`
                          : "text-foreground hover:bg-muted"
                      )}
                    >
                      {categoryIcons[category.id]}
                      <span>{category.label}</span>
                    </Link>
                  ))}

                  <div className="border-t my-4" />

                  <h3 className="font-semibold text-sm text-muted-foreground px-3">Quick Links</h3>
                  <Link
                    href="/?favorites=true"
                    className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    <span>Favorites ({favorites.length})</span>
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Category Tabs */}
        <nav className="lg:hidden flex items-center gap-2 overflow-x-auto pb-3 -mx-4 px-4 scrollbar-hide">
          {CATEGORIES.map((category) => (
            <Link
              key={category.id}
              href={`/?category=${category.id}`}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all",
                activeCategory === category.id
                  ? `bg-gradient-to-r ${category.color} text-white`
                  : "bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {categoryIcons[category.id]}
              <span>{category.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
