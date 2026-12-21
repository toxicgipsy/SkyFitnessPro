import useCatalog from '@/hooks/useCatalog';
import type { UserPreview } from '@/types/user';
import HomePage from './HomePage';

type ConnectedHomeProps = {
  isPreview: boolean;
  user?: UserPreview;
  onSignOut: () => void;
  onProfile: () => void;
  onSignIn: () => void;
  onAddCourse: (id: string) => void;
  selectedCourseIds?: string[];
  addingCourseId?: string;
  sessionLoading?: boolean;
};

export default function ConnectedHome({
  isPreview,
  user,
  onSignOut,
  onProfile,
  onSignIn,
  onAddCourse,
  selectedCourseIds,
  addingCourseId,
  sessionLoading,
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
      onSignIn={onSignIn}
      onAddCourse={onAddCourse}
      selectedCourseIds={selectedCourseIds}
      addingCourseId={addingCourseId}
      sessionLoading={sessionLoading}
    />
  );
}
