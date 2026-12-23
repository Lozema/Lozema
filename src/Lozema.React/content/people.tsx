/** @jsxImportSource react */
import { initials } from '@lozema/core';
import { useState, type ReactNode } from 'react';
import { useTexts } from '../index';
import { classes } from '../shared/styles';

export interface AvatarProps {
  /** A person or a company. Its first letters show when there is no picture, or when the picture cannot be loaded. */
  name: string;
  image?: string | undefined;
  size?: 'md' | 'lg' | undefined;
  /** Set it when the name is not written beside it. */
  alone?: boolean | undefined;
}

export function Avatar({ name, image, size = 'md', alone = false }: AvatarProps) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <>
      <span className={classes('lz-avatar', size === 'lg' && 'lz-avatar-lg')} aria-hidden="true">
        {image && image !== failed ? <img src={image} alt="" onError={() => setFailed(image)} /> : initials(name)}
      </span>
      {alone ? <span className="lz-sr">{name}</span> : null}
    </>
  );
}

export interface PersonProps extends Omit<AvatarProps, 'alone'> {
  /** Such as the role or the email address. */
  detail?: ReactNode;
  href?: string | undefined;
  /** The account does not exist any more: the name stays and leads nowhere. */
  gone?: boolean | undefined;
}

/** A name with its avatar. */
export function Person({ detail, href, gone = false, ...avatar }: PersonProps) {
  const texts = useTexts();
  const name = <bdi>{avatar.name}</bdi>;
  const under = gone ? texts.accountGone : detail;
  return (
    <span className="lz-person">
      <Avatar {...avatar} />
      <span>
        {href && !gone ? <a href={href}>{name}</a> : name}
        {under ? <span className="lz-muted">{under}</span> : null}
      </span>
    </span>
  );
}
