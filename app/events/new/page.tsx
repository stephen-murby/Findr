import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';

import { CreateEventForm } from '@/components/forms/create-event-form';
import { authOptions } from '@/lib/auth';

export default async function NewEventPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/signin');
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-semibold text-slate-100">Create a new event</h1>
      <p className="mt-2 text-sm text-slate-400">
        Share what&apos;s happening. Events appear instantly on the map once published.
      </p>
      <div className="mt-8">
        <CreateEventForm />
      </div>
    </div>
  );
}
