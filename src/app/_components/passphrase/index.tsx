import { useId, useState, type ReactNode } from 'react';
import { Eye, EyeOff } from '@/app/_components/icons';

export function Passphrase({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}): ReactNode {
  const id = useId();

  const [visible, setVisible] = useState(false);

  return (
    <div className="passphrase">
      <label htmlFor={id}>
        BIP39 passphrase <span>(optional)</span>
      </label>
      <div>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          aria-label={visible ? 'Hide passphrase' : 'Show passphrase'}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </div>
    </div>
  );
}
