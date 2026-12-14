import { FormEvent, memo, ReactElement, useCallback, useState } from 'react';
import {
  autoUpdate,
  FloatingPortal,
  offset,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
} from '@floating-ui/react';
import { getProfileUrl, Profile } from '@/app/chat/profiles';
import StarIcon from './StarIcon';

interface Props {
  profiles: Profile[];
  currentProfile: Profile | null;
  isProfileChanged: boolean;
  isProfileMissing: boolean;
  onSaveAsProfile: (name: string) => void;
  onSaveProfile: () => void;
  onDeleteProfile: (profileUid: string) => void;
}

function ProfileButton(props: Props): ReactElement {
  const {
    profiles,
    currentProfile,
    isProfileChanged,
    isProfileMissing,
    onSaveAsProfile,
    onSaveProfile,
    onDeleteProfile,
  } = props;

  const [isOpened, setOpened] = useState<boolean>(false);
  const [profileName, setProfileName] = useState<string>('');
  const [deletingProfileUid, setDeletingProfileUid] = useState<string | null>(null);

  const handleOpenChange = useCallback((open: boolean) => {
    setOpened(open);
    if (!open) {
      setProfileName('');
      setDeletingProfileUid(null);
    }
  }, []);

  const { refs, floatingStyles, context } = useFloating({
    placement: 'top-start',
    open: isOpened,
    onOpenChange: handleOpenChange,
    whileElementsMounted: autoUpdate,
    middleware: [offset(16)],
  });
  const click = useClick(context);
  const dismiss = useDismiss(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);

  const handleSaveAsProfile = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const name = profileName.trim();
      if (name === '') return;
      onSaveAsProfile(name);
      setProfileName('');
    },
    [onSaveAsProfile, profileName],
  );

  const isSaved = currentProfile != null && !isProfileChanged;

  return (
    <div id="profile-button">
      <button
        type="button"
        ref={refs.setReference}
        className={isOpened ? 'active' : ''}
        aria-label={isSaved ? '프로필 (저장됨)' : '프로필 (저장되지 않음)'}
        {...getReferenceProps()}
      >
        <StarIcon filled={isSaved} />
      </button>
      {isOpened && (
        <FloatingPortal>
          <div id="profile-container" ref={refs.setFloating} style={floatingStyles} {...getFloatingProps()}>
            <div className="current">
              {currentProfile != null ? (
                <>
                  <span className="label">프로필</span>
                  <span className="name">{currentProfile.name}</span>
                </>
              ) : (
                <span className="label">
                  {isProfileMissing ? '프로필을 찾을 수 없어 저장 전 상태로 열었습니다.' : '저장되지 않은 구성'}
                </span>
              )}
            </div>
            {currentProfile == null ? (
              <form className="save" onSubmit={handleSaveAsProfile}>
                <input
                  type="text"
                  value={profileName}
                  placeholder="프로필 이름"
                  autoFocus
                  onChange={(e) => setProfileName(e.target.value)}
                />
                <button type="submit" disabled={profileName.trim() === ''}>
                  저장
                </button>
              </form>
            ) : (
              <button type="button" className="save-changes" disabled={!isProfileChanged} onClick={onSaveProfile}>
                {isProfileChanged ? '변경 사항 저장' : '저장됨'}
              </button>
            )}
            <div className="divider" />
            <div className="profile-list">
              {profiles.map((profile) => (
                <div key={profile.uid} className="profile-item">
                  <a
                    className={profile.uid === currentProfile?.uid ? 'load current' : 'load'}
                    href={getProfileUrl(profile.uid)}
                  >
                    {profile.name}
                  </a>
                  <button
                    type="button"
                    className={profile.uid === deletingProfileUid ? 'delete confirm' : 'delete'}
                    onClick={() => {
                      if (profile.uid === deletingProfileUid) {
                        onDeleteProfile(profile.uid);
                        setDeletingProfileUid(null);
                      } else {
                        setDeletingProfileUid(profile.uid);
                      }
                    }}
                  >
                    {profile.uid === deletingProfileUid ? '삭제 확인' : '삭제'}
                  </button>
                </div>
              ))}
              <div className="profile-item">
                <a className="load new" href={getProfileUrl(null)}>
                  새 프로필로 열기
                </a>
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

export default memo(ProfileButton);
