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
import clsx from 'clsx';
import {
  barIconButtonClassName,
  dividerClassName,
  popoverClassName,
  primaryButtonClassName,
  textInputClassName,
} from './classNames';
import StarIcon from './StarIcon';

const loadLinkClassName = 'min-w-0 flex-1 truncate p-2 leading-[1.5em] no-underline hover:bg-white/[.125]';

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
    <div className="h-10">
      <button
        type="button"
        ref={refs.setReference}
        className={clsx(barIconButtonClassName, 'px-1', isOpened && 'bg-white/[.125]')}
        aria-label={isSaved ? '프로필 (저장됨)' : '프로필 (저장되지 않음)'}
        {...getReferenceProps()}
      >
        <StarIcon filled={isSaved} />
      </button>
      {isOpened && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className={clsx(
              popoverClassName,
              'box-border flex w-[260px] max-w-[calc(100vw-32px)] flex-col gap-1 p-2 text-[14px]',
            )}
            {...getFloatingProps()}
          >
            <div className="flex gap-2 px-2 py-1 leading-[1.5em]">
              {currentProfile != null ? (
                <>
                  <span className="text-white/60">프로필</span>
                  <span className="min-w-0 flex-1 truncate font-bold">{currentProfile.name}</span>
                </>
              ) : (
                <span className="text-white/60">
                  {isProfileMissing ? '프로필을 찾을 수 없어 저장 전 상태로 열었습니다.' : '저장되지 않은 구성'}
                </span>
              )}
            </div>
            {currentProfile == null ? (
              <form className="flex gap-1" onSubmit={handleSaveAsProfile}>
                <input
                  type="text"
                  className={clsx(textInputClassName, 'min-w-0 flex-1 px-2 py-1.5')}
                  value={profileName}
                  placeholder="프로필 이름"
                  autoFocus
                  onChange={(e) => setProfileName(e.target.value)}
                />
                <button
                  type="submit"
                  className={clsx(primaryButtonClassName, 'px-2 py-1.5 disabled:cursor-default disabled:opacity-50')}
                  disabled={profileName.trim() === ''}
                >
                  저장
                </button>
              </form>
            ) : (
              <button
                type="button"
                className={clsx(primaryButtonClassName, 'px-2 py-1.5 disabled:cursor-default disabled:opacity-50')}
                disabled={!isProfileChanged}
                onClick={onSaveProfile}
              >
                {isProfileChanged ? '변경 사항 저장' : '저장됨'}
              </button>
            )}
            <div className={dividerClassName} />
            <div className="flex flex-col">
              {profiles.map((profile) => (
                <div key={profile.uid} className="flex items-center">
                  <a
                    className={clsx(
                      loadLinkClassName,
                      'text-white',
                      profile.uid === currentProfile?.uid && 'font-bold',
                    )}
                    href={getProfileUrl(profile.uid)}
                  >
                    {profile.name}
                  </a>
                  <button
                    type="button"
                    className={clsx(
                      'px-2 py-1 text-[12px]',
                      profile.uid === deletingProfileUid ? 'font-bold text-danger' : 'text-white/50 hover:text-white',
                    )}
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
              <div className="flex items-center">
                <a className={clsx(loadLinkClassName, 'text-white/70')} href={getProfileUrl(null)}>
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
