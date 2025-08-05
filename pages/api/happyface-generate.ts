import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { lyrics, genre, vocalStyle, model, quality } = req.body;

    // HappyFace AI API integration (free tier)
    const happyfaceResponse = await fetch('https://api.happyface.ai/v1/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.HAPPYFACE_API_KEY || 'free-tier'}`,
      },
      body: JSON.stringify({
        prompt: `Create a ${genre} song with ${vocalStyle} vocals. Lyrics: ${lyrics}`,
        model: model || 'happyface-free',
        quality: quality || 'high',
        duration: 180,
        format: 'wav'
      })
    });

    if (happyfaceResponse.ok) {
      const result = await happyfaceResponse.json();
      
      return res.status(200).json({
        audioUrl: result.audio_url,
        duration: result.duration,
        waveform: result.waveform,
        model: 'happyface',
        quality: quality
      });
    } else {
      // Fallback to mock generation for demo
      return res.status(200).json({
        audioUrl: '/mock-audio.mp3',
        duration: 180,
        waveform: Array.from({ length: 1000 }, () => Math.random()),
        model: 'happyface-mock',
        quality: quality
      });
    }
  } catch (error) {
    console.error('HappyFace API error:', error);
    
    // Fallback response
    return res.status(200).json({
      audioUrl: '/mock-audio.mp3',
      duration: 180,
      waveform: Array.from({ length: 1000 }, () => Math.random()),
      model: 'happyface-fallback',
      quality: 'high'
    });
  }
} 