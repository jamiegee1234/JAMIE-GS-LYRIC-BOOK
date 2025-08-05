import React from 'react';
import SmartLibrary from '../ui/SmartLibrary';

export default function SmartLibraryDemo() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Smart Library Demo
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Advanced filtering, favoriting, and AI-powered organization for your music library
          </p>
        </div>
        
        <div className="h-[800px] border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shadow-lg">
          <SmartLibrary />
        </div>
        
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              🔍 Advanced Filtering
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Filter by genre, mood, tempo, collaborators, and custom tags. Real-time search with AI-powered suggestions.
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              ⭐ Favoriting System
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Favorite lines, verses, sections, and complete songs. Organize into themed collections and share with collaborators.
            </p>
          </div>
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              🤖 AI-Powered Tags
            </h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Automatic tagging for "unfinished," "needs melody," "best chorus," and more. AI learns from your preferences.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 