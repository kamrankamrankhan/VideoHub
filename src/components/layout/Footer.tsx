import Link from 'next/link';
import { Play, Github, Twitter, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/30">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Play className="w-5 h-5 text-white ml-0.5" fill="white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">
                VideoHub
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              Your destination for trending videos across Movies, Sports, Entertainment, Games, and more.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/?category=movies" className="text-muted-foreground hover:text-foreground transition-colors">Movies</Link></li>
              <li><Link href="/?category=sports" className="text-muted-foreground hover:text-foreground transition-colors">Sports</Link></li>
              <li><Link href="/?category=entertainment" className="text-muted-foreground hover:text-foreground transition-colors">Entertainment</Link></li>
              <li><Link href="/?category=war" className="text-muted-foreground hover:text-foreground transition-colors">War</Link></li>
              <li><Link href="/?category=games" className="text-muted-foreground hover:text-foreground transition-colors">Games</Link></li>
              <li><Link href="/?category=news" className="text-muted-foreground hover:text-foreground transition-colors">News</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/?favorites=true" className="text-muted-foreground hover:text-foreground transition-colors">Favorites</Link></li>
              <li><Link href="/?search=trending" className="text-muted-foreground hover:text-foreground transition-colors">Trending</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex gap-4">
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground text-center md:text-left">
            © {new Date().getFullYear()} VideoHub. Built with Next.js.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            Made with <Heart className="w-4 h-4 text-red-500" fill="currentColor" /> for video lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
