import React from 'react';
import { resolveVideoSource } from '../utils/media';

interface VideoPlayerProps {
  url: string;
  title?: string;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  url,
  title = 'Vídeo Royal Car Manaus',
  className = 'w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#252525]',
}) => {
  const resolved = resolveVideoSource(url);

  if (resolved.kind === 'invalid') {
    return null;
  }

  if (resolved.kind === 'embed') {
    return (
      <div className={className}>
        <iframe
          src={resolved.src}
          title={title}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <video
        src={resolved.src}
        controls
        playsInline
        preload="metadata"
        aria-label={title}
        className="w-full h-full object-contain bg-black"
      />
    </div>
  );
};
