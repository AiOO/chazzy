import { FormEvent, memo, ReactElement, useCallback, useEffect, useState } from 'react';
import { getProfileUrl, Profile } from '@/app/chat/profiles';
import clsx from 'clsx';
import { dividerClassName, menuGroupLabelClassName, primaryButtonClassName, textInputClassName } from './classNames';

const loadLinkClassName = 'min-w-0 flex-1 truncate p-2 leading-[1.5em] no-underline hover:bg-white/[.125]';

export interface ProfileMenuProps {
  profiles: Profile[];
  currentProfile: Profile | null;
  isProfileChanged: boolean;
  isProfileMissing: boolean;
  onSaveAsProfile: (name: string) => void;
  onSaveProfile: (name: string) => void;
  onDeleteProfile: (profileUid: string) => void;
}

function ProfileMenu(props: ProfileMenuProps): ReactElement {
  const {
    profiles,
    currentProfile,
    isProfileChanged,
    isProfileMissing,
    onSaveAsProfile,
    onSaveProfile,
    onDeleteProfile,
  } = props;

  const currentProfileName = currentProfile?.name ?? '';
  const [profileName, setProfileName] = useState<string>(currentProfileName);
  const [deletingProfileUid, setDeletingProfileUid] = useState<string | null>(null);

  useEffect(() => {
    setProfileName(currentProfileName);
  }, [currentProfileName]);

  const trimmedProfileName = profileName.trim();
  const isSaved = currentProfile != null && !isProfileChanged && trimmedProfileName === currentProfileName;

  const handleSave = useCallback(
    (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      if (trimmedProfileName === '' || isSaved) return;
      if (currentProfile == null) {
        onSaveAsProfile(trimmedProfileName);
      } else {
        onSaveProfile(trimmedProfileName);
      }
    },
    [currentProfile, isSaved, onSaveAsProfile, onSaveProfile, trimmedProfileName],
  );

  return (
    <div className="flex flex-col gap-1">
      <div className={clsx(menuGroupLabelClassName, 'break-words')}>
        {currentProfile != null
          ? `현재 구성: ${currentProfile.name}`
          : isProfileMissing
            ? '구성을 찾을 수 없어 저장 전 상태로 열었습니다.'
            : '저장되지 않은 구성'}
      </div>
      <form className="flex gap-1" onSubmit={handleSave}>
        <input
          type="text"
          className={clsx(textInputClassName, 'min-w-0 flex-1 p-[7px] leading-[1.5em]')}
          value={profileName}
          placeholder="구성 이름"
          autoFocus
          onChange={(e) => setProfileName(e.target.value)}
        />
        <button
          type="submit"
          className={clsx(primaryButtonClassName, 'p-2 leading-[1.5em] disabled:cursor-default disabled:opacity-50')}
          disabled={trimmedProfileName === '' || isSaved}
        >
          저장
        </button>
      </form>
      <div className={dividerClassName} />
      <div className="flex flex-col">
        {profiles.map((profile) => (
          <div key={profile.uid} className="flex items-center">
            <a
              className={clsx(loadLinkClassName, 'text-white', profile.uid === currentProfile?.uid && 'font-bold')}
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
            새 빈 구성 열기
          </a>
        </div>
      </div>
    </div>
  );
}

export default memo(ProfileMenu);
