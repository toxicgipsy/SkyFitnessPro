import useCatalog from '@/hooks/useCatalog';
import type { UserPreview } from '@/types/user';
import HomePage from './HomePage';

type ConnectedHomeProps = {
  isPreview: boolean;
  user?: UserPreview;
  onSignOut: () => void;
  onProfile: () => void;
};

export default function ConnectedHome({
  isPreview,
  user,
  onSignOut,
  onProfile,
}: ConnectedHomeProps) {
  const { courses, isLoading, error, retry } = useCatalog(isPreview);
  return (
    <HomePage
      courses={courses}
      isLoading={isLoading}
      error={error}
      onRetry={retry}
      user={user}
      onSignOut={onSignOut}
      onProfile={onProfile}
    />
  );
}
