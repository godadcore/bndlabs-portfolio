import { useState } from "react";

function XIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.879L1.254 2.25H8.08l4.258 5.686L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function WaIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2Zm0 1.8a8.1 8.1 0 0 1 6.9 12.2l-.3.47.56 2.05-2.11-.55-.46.28a8.1 8.1 0 1 1-4.59-14.45Zm-3.3 3.4c-.2-.46-.42-.47-.62-.48h-.53c-.18 0-.48.07-.73.35s-.96.94-.96 2.3.98 2.67 1.12 2.85c.14.18 1.9 3.04 4.7 4.14 2.32.9 2.8.72 3.3.68.5-.05 1.63-.67 1.86-1.31.23-.64.23-1.19.16-1.31-.07-.12-.26-.19-.55-.33-.28-.14-1.63-.8-1.88-.9-.25-.09-.44-.14-.62.14-.18.28-.71.9-.87 1.08-.16.18-.32.2-.6.07-.28-.14-1.17-.43-2.23-1.37-.82-.73-1.38-1.64-1.54-1.92-.16-.28-.02-.43.12-.57.13-.13.28-.33.42-.5.14-.16.18-.28.28-.47.09-.18.05-.35-.02-.49-.07-.14-.62-1.5-.85-2.05Z" />
    </svg>
  );
}

function TgIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M21.9 4.3 2.9 11.5c-1.3.5-1.3 1.2-.2 1.5l4.9 1.5 1.9 5.8c.2.7.4.9 1 .9.6 0 .9-.3 1.2-.6l2.9-2.8 5.9 4.4c1.1.6 1.8.3 2.1-1l3.4-16c.3-1.3-.5-1.9-1.6-1.5Z" />
    </svg>
  );
}

function LiIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.34h4.52V24H.24V8.34zM8.34 8.34h4.33v2.13h.06c.6-1.14 2.08-2.34 4.28-2.34 4.58 0 5.42 3.01 5.42 6.93V24h-4.52v-7.72c0-1.84-.03-4.21-2.57-4.21-2.57 0-2.96 2-2.96 4.07V24H8.34V8.34z" />
    </svg>
  );
}

function FbIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5v-11Zm2.2-.3 7.3 5.3a.8.8 0 0 0 1 0l7.3-5.3a.7.7 0 0 0-.5-.2h-15a.7.7 0 0 0-.1.2Z" />
    </svg>
  );
}

/** Pinterest-style share sheet with channel logos. */
export default function ShareSheet({ title, url, image, onClose }) {
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState(`Check this case study: ${title}`);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(note);

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  };

  const channels = [
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`, Icon: XIcon },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`, Icon: WaIcon },
    { label: "Telegram", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`, Icon: TgIcon },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, Icon: LiIcon },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, Icon: FbIcon },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodedText}%20${encodedUrl}`, Icon: MailIcon },
  ];

  return (
    <div className="shareSheet" role="dialog" aria-label="Share case study">
      <button type="button" className="shareScrim" aria-label="Close share" onClick={onClose} />
      <div className="shareCard is-pin">
        <header className="shareHead">
          <div>
            <p className="meta">Share</p>
            <strong>{title}</strong>
          </div>
          <button type="button" className="shareClose" aria-label="Close" onClick={onClose} data-cursor="hover">
            <i className="fi fi-rs-cross" aria-hidden />
          </button>
        </header>

        <div className="sharePreview">
          {image ? <img src={image} alt="" /> : null}
        </div>

        <label className="shareNote">
          <span className="meta">Message</span>
          <textarea
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            data-cursor="text"
          />
        </label>

        <div className="shareCopyRow">
          <input type="text" readOnly value={url} data-cursor="text" />
          <button type="button" className="liquid is-solid" onClick={copy} data-cursor="hover">
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="shareLinks is-grid is-logos">
          {channels.map((item) => (
            <a key={item.label} href={item.href} target="_blank" rel="noreferrer" data-cursor="hover" aria-label={item.label} title={item.label}>
              <item.Icon />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
