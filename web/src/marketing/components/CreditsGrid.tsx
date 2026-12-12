import { Code2, FlaskConical, Lightbulb } from 'lucide-react';
import { credits, developer, site } from '../../site/config';
import { Github } from './BrandIcons';

const iconFor = (role: string) => {
  if (role.includes('developer')) return Code2;
  if (role.includes('Logic')) return Lightbulb;
  return FlaskConical;
};

export const CreditsGrid = () => (
  <ul className="mk-credits">
    {credits.map((person) => {
      const Icon = iconFor(person.role);
      const isDeveloper = person.name === developer.name;

      return (
        <li className="mk-credit" key={person.name}>
          <div className="mk-credit__head">
            {isDeveloper ? (
              <img
                className="mk-credit__photo"
                src={developer.photo}
                alt={`Portrait of ${person.name}`}
                width={120}
                height={120}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <span className="mk-credit__initials" aria-hidden="true">
                {person.initials}
              </span>
            )}
            <div>
              <h3>{person.name}</h3>
              <span className="mk-credit__role">
                <Icon aria-hidden="true" /> {person.role}
              </span>
            </div>
          </div>
          <p>{person.detail}</p>
          {isDeveloper && (
            <div className="mk-credit__links">
              <a href={site.githubUser} target="_blank" rel="noreferrer noopener">
                <Github aria-hidden="true" /> GitHub
              </a>
              <a href={site.linkedin} target="_blank" rel="noreferrer noopener">
                LinkedIn
              </a>
            </div>
          )}
        </li>
      );
    })}
  </ul>
);
