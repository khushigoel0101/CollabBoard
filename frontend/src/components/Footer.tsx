import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, Heart } from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-black border-t border-neutral-800 mt-auto">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-8">

        <div className="flex flex-col sm:flex-row items-center justify-between gap-5">

          <Link
            to="/"
            className="flex items-center gap-3 hover:opacity-80 transition"
          >
            <div className="bg-white p-2 rounded-md text-black">
              <LayoutGrid size={16} />
            </div>

            <div>
              <h2 className="font-bold text-sm uppercase tracking-wider font-mono text-white">
                CollabBoard
              </h2>

              <p className="text-xs text-neutral-500 mt-1">
                Built for better collaboration.
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-5">
            <a
              href="https://github.com/YOUR_USERNAME"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-neutral-500 hover:text-white transition-colors"
            >
              <FaGithub size={20} />
            </a>

            <a
              href="https://www.linkedin.com/in/YOUR_USERNAME/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-neutral-500 hover:text-white transition-colors"
            >
              <FaLinkedin size={20} />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">

          <p className="text-xs text-neutral-500 font-mono">
            © {new Date().getFullYear()} CollabBoard
          </p>

          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            Engineered with

            <Heart size={12} className="text-neutral-400" />

            by

            <span className="font-medium text-white">
              Khushi Goel
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};