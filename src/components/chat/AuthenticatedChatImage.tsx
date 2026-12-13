import { Image as ImageIcon, LoaderCircle, Maximize2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ApiHttpError } from '../../api/errors';
import { chatService, formatChatError } from '../../services/chatService';
import type { ChatImage } from '../../types/chatApi';

interface AuthenticatedChatImageProps {
  image: ChatImage;
  isDemo: boolean;
  onResourceInvalidated: () => void;
}

export function AuthenticatedChatImage({
  image,
  isDemo,
  onResourceInvalidated,
}: AuthenticatedChatImageProps) {
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [fullUrl, setFullUrl] = useState('');
  const [isThumbnailLoading, setIsThumbnailLoading] = useState(true);
  const [isFullLoading, setIsFullLoading] = useState(false);
  const [error, setError] = useState('');
  const fullObjectUrlRef = useRef('');
  const fullControllerRef = useRef<AbortController | null>(null);
  const invalidatedRef = useRef(false);

  function handleLoadError(loadError: unknown) {
    if (loadError instanceof DOMException && loadError.name === 'AbortError') {
      return;
    }
    setError(formatChatError(loadError));
    if (
      !invalidatedRef.current &&
      loadError instanceof ApiHttpError &&
      loadError.status === 404
    ) {
      invalidatedRef.current = true;
      onResourceInvalidated();
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = '';
    let active = true;

    setIsThumbnailLoading(true);
    setError('');

    void chatService
      .image(image.thumbnail_url, controller.signal)
      .then((blob) => {
        if (!active) {
          return;
        }
        objectUrl = URL.createObjectURL(blob);
        setThumbnailUrl(objectUrl);
      })
      .catch((loadError: unknown) => {
        if (active) {
          handleLoadError(loadError);
        }
      })
      .finally(() => {
        if (active) {
          setIsThumbnailLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [image.thumbnail_url]);

  useEffect(() => {
    return () => {
      fullControllerRef.current?.abort();
      if (fullObjectUrlRef.current) {
        URL.revokeObjectURL(fullObjectUrlRef.current);
      }
    };
  }, []);

  async function loadFullImage() {
    if (fullUrl || isFullLoading) {
      return;
    }

    const controller = new AbortController();
    fullControllerRef.current?.abort();
    fullControllerRef.current = controller;
    setIsFullLoading(true);
    setError('');

    try {
      const blob = await chatService.image(image.full_url, controller.signal);
      const objectUrl = URL.createObjectURL(blob);
      fullObjectUrlRef.current = objectUrl;
      setFullUrl(objectUrl);
    } catch (loadError) {
      handleLoadError(loadError);
    } finally {
      setIsFullLoading(false);
    }
  }

  const displayUrl = fullUrl || thumbnailUrl;

  return (
    <figure className="authenticated-chat-image">
      <button
        className="authenticated-chat-image__preview"
        type="button"
        onClick={() => void loadFullImage()}
        disabled={isThumbnailLoading || isFullLoading}
        aria-label={`查看大图：${image.caption}`}
      >
        {displayUrl ? (
          <img src={displayUrl} alt={image.caption} />
        ) : (
          <span>
            {isThumbnailLoading ? (
              <LoaderCircle className="spin" size={24} aria-hidden="true" />
            ) : (
              <ImageIcon size={24} aria-hidden="true" />
            )}
            {isThumbnailLoading ? '正在读取演示图片…' : '图片暂不可用'}
          </span>
        )}

        {displayUrl && !fullUrl && (
          <span className="authenticated-chat-image__zoom">
            <Maximize2 size={15} aria-hidden="true" />
            {isFullLoading ? '正在读取' : '查看大图'}
          </span>
        )}
      </button>
      <figcaption>
        <span>{image.caption}</span>
        {isDemo && <small>Mock 演示图片</small>}
        {error && <small className="authenticated-chat-image__error">{error}</small>}
      </figcaption>
    </figure>
  );
}
