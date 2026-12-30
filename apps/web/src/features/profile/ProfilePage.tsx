import { FormEvent, useEffect, useState } from 'react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { ErrorState } from '../../components/ErrorState';
import { Input } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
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
      <PageHeader title="Profile" />
      <Card>
        <p className="text-muted">Email: {user?.email}</p>
        <p className="text-muted">
          Verification: {user?.emailVerifiedAt ? 'Verified' : 'Not verified'}
        </p>
        <form className="mt-6 space-y-4" onSubmit={onUpdateProfile}>
          <Input
            id="profile-name"
            label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
          <Button type="submit">Save name</Button>
        </form>
        {profileMessage ? <p className="mt-3 text-muted">{profileMessage}</p> : null}
      </Card>

      <Card>
        <h2 className="text-[length:var(--text-section)] font-semibold">Change password</h2>
        <form className="mt-4 space-y-4" onSubmit={onChangePassword}>
          <Input
            id="current-password"
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
          <Input
            id="new-password"
            label="New password"
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={8}
            required
          />
          <Button type="submit">Update password</Button>
        </form>
        {passwordMessage ? <p className="mt-3 text-muted">{passwordMessage}</p> : null}
      </Card>
      {error ? <ErrorState message={error} /> : null}
    </div>
  );
}
