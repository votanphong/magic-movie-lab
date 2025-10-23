# Azure Speech Service Integration

This project integrates Azure Speech Services for automatic video transcription with multi-language support.

## Setup Instructions

### 1. Create Azure Speech Service

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a new "Speech Services" resource
3. Note down your **Subscription Key** and **Region**

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_AZURE_SPEECH_KEY=your_subscription_key_here
VITE_AZURE_SPEECH_REGION=your_region_here
```

### 3. Supported Languages

The integration supports the following languages:
- English (US, UK)
- Spanish (Spain)
- French (France)
- German (Germany)
- Italian (Italy)
- Portuguese (Brazil)
- Japanese (Japan)
- Korean (South Korea)
- Chinese (Simplified)
- Arabic (Saudi Arabia)
- Hindi (India)
- Russian (Russia)

## Features

### Video Transcription
- Upload video files and extract audio using FFmpeg WASM
- Generate transcripts with timestamps and confidence scores
- Support for multiple languages with easy selection

### Subtitle Display
- Real-time subtitle overlay on video player
- Toggle subtitles on/off
- Clickable transcript segments for video navigation

### Export Options
- Export transcripts as text files
- Timestamped format for easy reference

## Usage

1. **Upload Video**: Use the video upload button in the timeline
2. **Configure Azure Speech**: Enter your subscription key and region in the Transcription panel
3. **Select Language**: Choose the appropriate language for your video
4. **Generate Transcript**: Click "Generate Transcript" to start the process
5. **View Results**: See the transcript with timestamps and confidence scores
6. **Enable Subtitles**: Toggle the CC button on the video player

## Technical Implementation

### Components
- `TranscriptionPanel`: Main UI for transcription controls
- `SubtitleOverlay`: Displays subtitles on video
- `VideoPlayer`: Enhanced with subtitle support

### Services
- `azureSpeechService`: Handles Azure Speech SDK integration
- `ffmpegService`: Extracts audio from video files

### State Management
- Redux store manages transcription state
- Real-time updates during transcription process

## Troubleshooting

### Common Issues

1. **"FFmpeg not initialized"**
   - Ensure video is uploaded before attempting transcription
   - Check browser console for WASM loading errors

2. **"Azure Speech service not initialized"**
   - Verify subscription key and region are correct
   - Check Azure portal for service status

3. **Poor transcription quality**
   - Ensure audio quality is good
   - Select the correct language
   - Check if the video has clear speech

### Browser Compatibility

- Requires modern browsers with WASM support
- Chrome, Firefox, Safari, Edge (latest versions)
- HTTPS required for microphone access (if added later)

## Cost Considerations

Azure Speech Services pricing:
- Standard tier: $1 per hour of audio processed
- Free tier: 5 hours per month
- See [Azure Pricing](https://azure.microsoft.com/pricing/details/cognitive-services/speech-services/) for details