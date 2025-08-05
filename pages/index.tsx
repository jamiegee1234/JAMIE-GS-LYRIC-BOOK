import dynamic from 'next/dynamic';
import Head from 'next/head';

// Dynamically import the LyricBookApp to avoid SSR issues with motion/react
const LyricBookApp = dynamic(() => import('../LyricBookApp'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500 mx-auto"></div>
        <p className="text-purple-400 mt-4 text-lg">Loading LyricBook AI...</p>
      </div>
    </div>
  )
});

export default function Home() {
  return (
    <>
      <Head>
        <title>LyricBook AI - Write Lyrics Flawlessly</title>
        <meta name="description" content="Professional lyric writing app with AI integration. Write, create, and inspire with the power of AI." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <LyricBookApp />
    </>
  );
} 