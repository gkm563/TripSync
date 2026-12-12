import { Plus } from 'lucide-react';
import { faqs } from '../../site/config';

interface FAQListProps {
  items?: { q: string; a: string }[];
  limit?: number;
}

export const FAQList = ({ items = faqs, limit }: FAQListProps) => (
  <div className="mk-faq">
    {items.slice(0, limit ?? items.length).map((item) => (
      <details className="mk-faq__item" key={item.q}>
        <summary className="mk-faq__q">
          {item.q}
          <Plus aria-hidden="true" className="mk-faq__icon" />
        </summary>
        <div className="mk-faq__a">{item.a}</div>
      </details>
    ))}
  </div>
);
