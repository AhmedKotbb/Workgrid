import { FormEvent, useEffect, useState } from 'react';
import { trpc } from '../../lib/trpc';
import { getErrorMessage } from '../auth/api-error';
import { useAuth } from '../auth/AuthProvider';

export function ProfilePage() {
  const { user, refetch } = useAuth();
  const updateProfile = trpc.user.updateProfile.useMutation();
  const changePassword = trpc.auth.changePassword.useMutation();
  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  async function onUpdateProfile(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setProfileMessage(null);

    try {
      await updateProfile.mutateAsync({ name });
      await refetch();
      setProfileMessage('Profile updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function onChangePassword(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPasswordMessage(null);

    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setPasswordMessage('Password updated.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="mt-2 text-sm text-slate-600">Email: {user?.email}</p>
        <p className="text-sm text-slate-600">
          Verification: {user?.emailVerifiedAt ? 'Verified' : 'Not verified'}
        </p>
        <form className="mt-6 space-y-4" onSubmit={onUpdateProfile}>
          <label className="block text-sm font-medium">
            Name
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>
          <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
            Save name
          </button>
        </form>
        {profileMessage ? <p className="mt-3 text-sm text-slate-700">{profileMessage}</p> : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Change password</h2>
        <form className="mt-4 space-y-4" onSubmit={onChangePassword}>
          <label className="block text-sm font-medium">
            Current password
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              type="password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            New password
            <input
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>
          <button className="rounded-md bg-slate-900 px-4 py-2 text-white" type="submit">
            Update password
          </button>
        </form>
        {passwordMessage ? <p className="mt-3 text-sm text-slate-700">{passwordMessage}</p> : null}
      </section>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
