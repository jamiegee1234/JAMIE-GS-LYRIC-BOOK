# 🎵 LyricBook AI - Professional Lyric Writing App

A sleek, modern lyric writing application with AI integration for flawless song creation. Write lyrics, generate AI vocals, and create complete songs with the power of artificial intelligence.

## ✨ Features

### 🖊️ **Smart Writing Interface**
- **Section-based organization** (Verse, Chorus, Bridge, etc.)
- **Real-time AI suggestions** for lyrics, rhymes, and structure
- **Mobile-responsive design** that works on all devices
- **Auto-save functionality** to never lose your work
- **Rich text formatting** with notes and highlights

### 🤖 **AI Integration**
- **Suno AI & Zona AI** vocal generation
- **DeepSeek** for intelligent lyric suggestions
- **Genre-specific** song generation
- **Custom voice models** for unique vocal styles
- **No prompt cheating** - uses your own lyrics as input

### 🎤 **Vocal Studio**
- **Voice recording** with high-quality audio capture
- **AI vocal generation** from your lyrics
- **Multiple voice styles** (Natural, Powerful, Soft, Raspy)
- **Real-time audio processing** and visualization

### 📚 **Song Library**
- **Organized song management**
- **Export functionality** for lyrics and audio
- **Version control** for different song iterations
- **Collaborative features** for team writing

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd lyricbook-ai
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   Add your AI API keys to `.env.local`

4. **Start the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS, Radix UI
- **Animations**: Motion (Framer Motion)
- **Icons**: Lucide React
- **AI Integration**: Custom API services
- **Audio**: Web Audio API, MediaRecorder

## 📱 Mobile & Web Ready

The app is fully responsive and works seamlessly on:
- 📱 **Mobile phones** (iOS/Android)
- 📱 **Tablets** (iPad/Android tablets)
- 💻 **Desktop computers** (Windows/Mac/Linux)
- 🌐 **Web browsers** (Chrome, Safari, Firefox, Edge)

## 🎯 Key Features Breakdown

### Writing Tab
- **Section Management**: Organize your song into verses, choruses, bridges
- **Line-by-line editing**: Write lyrics with real-time feedback
- **AI Suggestions**: Get intelligent suggestions for rhymes and completions
- **Notes & Annotations**: Add context and notes to your lyrics

### AI Studio Tab
- **Genre Selection**: Choose from Pop, Rock, Hip Hop, Country, Jazz
- **Vocal Style**: Natural, Powerful, Soft, or Raspy vocals
- **Song Generation**: Create complete songs from your lyrics
- **Generated Library**: Manage and play your AI-generated songs

### Vocals Tab
- **Voice Recording**: High-quality audio recording interface
- **AI Vocal Generation**: Generate vocals using Suno/Zona AI
- **Voice Model Selection**: Choose from different AI voice models
- **Audio Processing**: Real-time audio visualization and editing

### Library Tab
- **Song Organization**: Manage all your songs and sections
- **Export Options**: Export lyrics as text or audio files
- **Version Control**: Track different versions of your songs
- **Collaboration**: Share and collaborate on songs

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with the following variables:

```env
# AI API Keys
NEXT_PUBLIC_SUNO_API_KEY=your_suno_api_key
NEXT_PUBLIC_ZONA_API_KEY=your_zona_api_key
NEXT_PUBLIC_DEEPSEEK_API_KEY=your_deepseek_api_key

# Audio Settings
NEXT_PUBLIC_AUDIO_SAMPLE_RATE=44100
NEXT_PUBLIC_AUDIO_CHANNELS=2

# App Settings
NEXT_PUBLIC_APP_NAME="LyricBook AI"
NEXT_PUBLIC_APP_VERSION="1.0.0"
```

## 🎨 Customization

### Themes
The app uses a dark theme with purple/pink gradients. You can customize colors in:
- `tailwind.config.js` - Tailwind configuration
- `LyricBookApp.tsx` - Main component styling

### AI Models
Add new AI models by updating the AI integration functions in:
- `LyricBookApp.tsx` - AI suggestion generation
- `aiMusicAPI.ts` - API service functions

## 📦 Build & Deploy

### Development
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
pnpm start
```

### Docker Deployment
```bash
docker build -t lyricbook-ai .
docker run -p 3000:3000 lyricbook-ai
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Suno AI** for vocal generation capabilities
- **Zona AI** for additional voice models
- **DeepSeek** for intelligent lyric suggestions
- **Radix UI** for accessible components
- **Tailwind CSS** for beautiful styling
- **Motion** for smooth animations

## 📞 Support

- **Documentation**: [Wiki](link-to-wiki)
- **Issues**: [GitHub Issues](link-to-issues)
- **Discussions**: [GitHub Discussions](link-to-discussions)
- **Email**: support@lyricbook.ai

---

**Built with ❤️ for musicians, songwriters, and creators everywhere.**

*Write. Create. Inspire.* 