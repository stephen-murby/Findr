'use client';

import { signIn } from 'next-auth/react';

const providers = [
  { id: 'google', name: 'Google' },
  { id: 'azure-ad', name: 'Microsoft' },
  { id: 'email', name: 'Email link' }
];

export default function SignInPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-6 px-6 py-10">
      <h1 className="text-3xl font-semibold text-slate-100">Sign in to Findr</h1>
      <p className="text-sm text-slate-400 text-center">
        Authenticate to host events, attend with friends, and sync your profile across devices.
      </p>
      <div className="w-full space-y-3">
        {providers.map((provider) => (
          <button
            key={provider.id}
            type="button"
            onClick={() => signIn(provider.id)}
            className="w-full rounded-full border border-slate-700 bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-100 shadow-card hover:border-primary hover:text-primary"
          >
            Continue with {provider.name}
          </button>
        ))}
      </div>
    </div>
  );
}
