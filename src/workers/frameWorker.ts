self.onmessage = async (e) => {
  const { type, file, frameCount, cacheKey } = e.data;
  
  if (type === 'extractFrames') {
    const canvas = new OffscreenCanvas(160, 90);
    const ctx = canvas.getContext('2d')!;
    const frames: Blob[] = [];
    
    try {
      const videoBlob = new Blob([file], { type: file.type });
      const imageBitmap = await createImageBitmap(videoBlob);
      
      for (let i = 0; i < frameCount; i++) {
        ctx.drawImage(imageBitmap, 0, 0, 160, 90);
        const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
        frames.push(blob);
      }
      
      imageBitmap.close();
    } catch (error) {
      // Fallback to placeholders
      for (let i = 0; i < frameCount; i++) {
        ctx.fillStyle = '#444';
        ctx.fillRect(0, 0, 160, 90);
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.fillText(`${i}s`, 10, 50);
        
        const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
        frames.push(blob);
      }
    }
    
    self.postMessage({ type: 'highQualityFrames', frames, cacheKey });
  }
}

export {};