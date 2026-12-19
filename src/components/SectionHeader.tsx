import type { ReactNode } from 'react';

type Props = {
  tag: string;
  title: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  id?: string;
};

/** Consistent heading block used by every section. */
export default function SectionHeader({ tag, title, sub, aside, id }: Props) {
  return (
    <div className="sec-head">
      <div className="sec-head-main">
        <p className="sec-tag reveal">{tag}</p>
        <h2 className="sec-title reveal" id={id}>
          {title}
        </h2>
        {sub && <p className="sec-sub reveal">{sub}</p>}
      </div>
      {aside && <div className="sec-head-aside reveal">{aside}</div>}
    </div>
  );
}
