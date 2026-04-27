import Modal from './Modal';
import { SHORTCUT_LIST } from '../../hooks/useShortcuts';

const KeyBadge = ({ k }) => (
  <span className="inline-flex items-center gap-1">
    {k.split('+').map((part, i) => (
      <span key={i} className="inline-block bg-secondary border border-border rounded px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
        {part}
      </span>
    ))}
  </span>
);

export default function ShortcutPanel({ open, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title="Keyboard Shortcuts" size="md">
      <div className="grid grid-cols-1 gap-6">
        {SHORTCUT_LIST.map(group => (
          <div key={group.group}>
            <p className="text-xs text-slate-500 uppercase tracking-widest mb-3">{group.group}</p>
            <div className="space-y-2">
              {group.keys.map(s => (
                <div key={s.keys} className="flex items-center justify-between py-1.5 border-b border-border/50">
                  <span className="text-sm text-slate-300">{s.desc}</span>
                  <KeyBadge k={s.keys} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
