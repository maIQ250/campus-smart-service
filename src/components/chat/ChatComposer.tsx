import { ArrowUp, LoaderCircle, Square } from 'lucide-react';
import type {
  FormEvent,
  KeyboardEvent,
  RefObject,
} from 'react';

interface ChatComposerProps {
  input: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  disabled: boolean;
  isSending: boolean;
  isStopping: boolean;
  isDemo: boolean;
  onInputChange: (value: string) => void;
  onSend: (message: string) => void;
  onStop: () => void;
}

export function ChatComposer({
  input,
  inputRef,
  disabled,
  isSending,
  isStopping,
  isDemo,
  onInputChange,
  onSend,
  onStop,
}: ChatComposerProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSend(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      onSend(input);
    }
  }

  return (
    <div className="chat-composer">
      {isSending && (
        <button
          className="chat-stop"
          type="button"
          disabled={isStopping}
          onClick={onStop}
        >
          {isStopping ? (
            <LoaderCircle className="spin" size={15} aria-hidden="true" />
          ) : (
            <Square size={14} aria-hidden="true" />
          )}
          {isStopping ? '正在停止…' : '停止本次生成'}
        </button>
      )}
      <form onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="chat-input">
          输入校园服务问题
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={2}
          maxLength={2000}
          value={input}
          disabled={disabled || isSending}
          onChange={(event) => onInputChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isDemo
              ? '例如：校园卡丢了，去哪里补办？'
              : '请输入校园办事问题，避免填写敏感个人信息'
          }
        />
        <button
          className="chat-send"
          type="submit"
          aria-label="发送问题"
          disabled={disabled || isSending || !input.trim()}
        >
          <ArrowUp size={19} aria-hidden="true" />
        </button>
      </form>
      <p>
        Enter 发送 · Shift + Enter 换行 ·{' '}
        {isDemo ? '当前使用本地 Mock' : '当前连接本机后端'}
      </p>
    </div>
  );
}
