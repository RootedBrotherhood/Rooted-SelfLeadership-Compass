import { useState } from 'react';
import { Sheet } from './ui';
import { useTexts } from './texts';

export function Feedback() {
  const { copy } = useTexts();
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const text = message.trim();
  const canShare = typeof navigator.share === 'function';

  async function share() {
    setNotice('');
    try {
      await navigator.share({ title: copy.brand, text });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setNotice(copy.shareFailed);
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(copy.copied);
    } catch {
      setNotice(copy.copyManually);
    }
  }

  return <Sheet title={copy.feedback}>
    <label>{copy.feedbackQuestion}
      <textarea rows={5} maxLength={1200} value={message} onChange={event => {
        setMessage(event.target.value);
        setNotice('');
      }}/>
    </label>
    <small>{copy.feedbackHint}</small>
    {canShare && <button className="primary" disabled={!text} onClick={share}>{copy.shareText}</button>}
    <button className={canShare ? undefined : 'primary'} disabled={!text} onClick={copyMessage}>{copy.copyText}</button>
    <p role="status">{notice}</p>
  </Sheet>;
}
