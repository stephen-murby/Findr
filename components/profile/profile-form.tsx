'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

import { profileUpdateSchema } from '@/lib/validation/profile';

interface Props {
  defaultValues: {
    name: string;
    image: string;
  };
}

export function ProfileForm({ defaultValues }: Props) {
  const router = useRouter();
  const [name, setName] = useState(defaultValues.name);
  const [image, setImage] = useState(defaultValues.image);
  const [formErrors, setFormErrors] = useState<{ name?: string; image?: string }>({});
  const [status, setStatus] = useState<'idle' | 'saving' | 'success'>('idle');
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);
    setStatus('idle');

    const parsed = profileUpdateSchema.safeParse({ name, image });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setFormErrors({
        name: errors.name?.[0],
        image: errors.image?.[0]
      });
      return;
    }

    setFormErrors({});
    setStatus('saving');

    const response = await fetch('/api/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(parsed.data)
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setServerError(payload.error ?? 'Failed to update profile');
      setStatus('idle');
      return;
    }

    setStatus('success');
    setServerError(null);
    setName(parsed.data.name);
    setImage(parsed.data.image ?? '');
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/60 p-6">
      <header>
        <h2 className="text-lg font-semibold text-slate-100">Profile</h2>
        <p className="text-sm text-slate-400">Update how others see you on Findr.</p>
      </header>
      <label className="block text-xs uppercase tracking-wide text-slate-400">
        Display name
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
          placeholder="Your name"
        />
        {formErrors.name ? <span className="text-xs text-red-400">{formErrors.name}</span> : null}
      </label>
      <label className="block text-xs uppercase tracking-wide text-slate-400">
        Profile image URL
        <input
          type="url"
          value={image}
          onChange={(event) => setImage(event.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-primary focus:outline-none"
          placeholder="https://"
        />
        {formErrors.image ? <span className="text-xs text-red-400">{formErrors.image}</span> : null}
      </label>
      {serverError ? <p className="text-xs text-red-400">{serverError}</p> : null}
      {status === 'success' ? <p className="text-xs text-emerald-400">Profile updated.</p> : null}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-card hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'saving' ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
