import { useEffect, useState } from 'react';
import Modal from './Modal';
import { Spinner } from './Spinner';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Please confirm',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  noteLabel,
  notePlaceholder = 'Add an internal note (optional)',
}) {
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open) setNote('');
  }, [open]);

  const handleConfirm = () => onConfirm?.(note.trim());

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`btn ${variant === 'danger' ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? <Spinner size={16} /> : null}
            {loading ? 'Working…' : confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-muted">{description}</p>
      {noteLabel ? (
        <div className="mt-4">
          <label className="label" htmlFor="confirm-note">
            {noteLabel}
          </label>
          <textarea
            id="confirm-note"
            className="textarea min-h-[80px]"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={notePlaceholder}
            maxLength={1000}
          />
        </div>
      ) : null}
    </Modal>
  );
}
