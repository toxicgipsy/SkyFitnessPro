import { useState } from 'react';
import { getYouTubeId } from '@/utils/workout';
import styles from './VideoPlayer.module.css';

export default function VideoPlayer({
  video,
  title,
}: {
  video: string;
  title: string;
}) {
  const id = getYouTubeId(video);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  if (!id)
    return (
      <div className={styles.empty}>Для этой тренировки пока нет видео.</div>
    );
  if (isPlaying)
    return (
      <iframe
        className={styles.player}
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  return (
    <button
      type="button"
      className={styles.poster}
      onClick={() => setIsPlaying(true)}
      aria-label={`Воспроизвести видео: ${title}`}
    >
      {!imageFailed && (
        <img
          className={styles.image}
          src={`https://i.ytimg.com/vi/${id}/${fallback ? 'hqdefault' : 'maxresdefault'}.jpg`}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => (fallback ? setImageFailed(true) : setFallback(true))}
        />
      )}
      <img
        className={styles.play}
        src="/icons/play-video.svg"
        width="156"
        height="156"
        alt=""
      />
    </button>
  );
}
