import { Download, FileText, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { ApiHttpError } from '../../api/errors';
import { chatService, formatChatError } from '../../services/chatService';
import type { ChatAttachment } from '../../types/chatApi';

interface AttachmentDownloadProps {
  attachment: ChatAttachment;
  isDemo: boolean;
  onResourceInvalidated: () => void;
}

export function AttachmentDownload({
  attachment,
  isDemo,
  onResourceInvalidated,
}: AttachmentDownloadProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState('');

  async function downloadAttachment() {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    setError('');
    let objectUrl = '';

    try {
      const blob = await chatService.download(attachment.download_url);
      objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = attachment.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
    } catch (downloadError) {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
      setError(formatChatError(downloadError));
      if (downloadError instanceof ApiHttpError && downloadError.status === 404) {
        onResourceInvalidated();
      }
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div className="chat-attachment">
      <button
        type="button"
        disabled={isDownloading}
        onClick={() => void downloadAttachment()}
      >
        <span className="chat-attachment__icon">
          {isDownloading ? (
            <LoaderCircle className="spin" size={16} aria-hidden="true" />
          ) : (
            <FileText size={16} aria-hidden="true" />
          )}
        </span>
        <span>
          <strong>{attachment.filename}</strong>
          <small>{isDemo ? '本地演示附件' : '带鉴权下载'}</small>
        </span>
        <Download size={15} aria-hidden="true" />
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
