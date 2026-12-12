import { useState } from 'react';
import { Film, Mail, Play } from 'lucide-react';
import { site, video } from '../../site/config';

export const VideoSection = () => {
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState(false);

  const start = () => {
    if (video.youtubeId) {
      setPlaying(true);
    } else {
      setNotice(true);
    }
  };

  return (
    <section className="mk-section" id="film">
      <div className="mk-container mk-video">
        <div className="mk-video__copy">
          <div className="mk-eyebrow" style={{ marginBottom: 16 }}>
            <Film aria-hidden="true" /> Launch film
          </div>
          <h2 className="mk-h2">See a trip settle itself in 90 seconds.</h2>
          <p className="mk-lead">
            A short walkthrough of a real trip: add the pool, approve the spend, and watch the ledger balance out.
          </p>
          <div className="mk-video__meta">
            <span className="mk-badge mk-badge--light">In production</span>
            <span>Filmed on the real app, not a mockup</span>
          </div>
          {notice && (
            <p className="mk-video__notice" role="status">
              The launch film is still in the edit. Want the link the moment it's live?{' '}
              <a href={`mailto:${site.email}?subject=TripSync%20launch%20film`}>
                Email me <Mail aria-hidden="true" />
              </a>
              .
            </p>
          )}
        </div>

        <div className="mk-video__stage">
          {playing && video.youtubeId ? (
            <iframe
              className="mk-video__iframe"
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <button type="button" className="mk-video__facade" onClick={start} aria-label="Play the TripSync launch film">
              <img src={video.poster} alt="" width={810} height={1440} loading="lazy" decoding="async" />
              <span className="mk-video__scrim" aria-hidden="true" />
              <span className="mk-video__play">
                <Play aria-hidden="true" />
              </span>
              <span className="mk-video__tag">
                <Film aria-hidden="true" /> 90-second walkthrough
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
