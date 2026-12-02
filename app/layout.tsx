import type { Metadata } from 'next';
import './style.css';
import './studio.css';
import './halo-card.css';

export const metadata: Metadata = {
  title: 'Studio Ana Luz Beauty | Nail Designer',
  description: 'Conheça o catálogo e solicite seu atendimento ou inscrição em um curso com Ana Luiza.',
};
export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
