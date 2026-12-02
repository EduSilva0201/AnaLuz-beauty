import type { ReactNode } from 'react';

export default function HaloCard({ children, image, title }: {
  children: ReactNode;
  image?: string;
  title: string;
}) {
  return (
    <article className="halo-card">
      {image && <img className="halo-photo" src={image} alt={title} loading="lazy" />}
      <div className="halo-body">{children}</div>
    </article>
  );
}
