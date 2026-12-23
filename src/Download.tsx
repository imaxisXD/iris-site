// /download/: pick your computer. No guessing which one this is: three computers stand in the
// landing page's own meadow, each with what it needs and its own file. A phone or tablet, which
// can't use any of them, sends the page to a computer instead. The words are in content.ts, the
// styles in sections.css and the butterfly in download-client.ts. The menu and the footer are the
// other pages' own (ContentChrome.tsx).
import { ContentHeader, ContentSheet, StaticFooter } from './ContentChrome';
import { downloads, type Computer } from './content';
import { Butterfly, Doodle, torn } from './doodle';
import { BetaStamp, BrushButton, OnMac, OnTouch, PageTitle, SendToComputer } from './parts';
import { markerMask, Printed } from './pen';

const d = downloads;

/** "Windows ARM" with its ARM on a marker swipe, so nobody takes it for the plain one. */
const Name = ({ c }: { c: Computer }) =>
  c.key === 'arm' ? (
    <>
      Windows{' '}
      <span className="pick-marked">
        <Printed mask={markerMask(5)} color="pink" />
        ARM
      </span>
    </>
  ) : (
    c.name
  );

function Pick({ c, i }: { c: Computer; i: number }) {
  return (
    <li className={`pick pick-${c.key}`} data-pick>
      <OnMac>
        {/* The drawing downloads too. The button under it says what it does, so the keyboard and screen readers only meet that. */}
        <a className="pick-pic" href={c.href} download tabIndex={-1} aria-hidden data-get="picture">
          <i className="pick-shade" />
          <span className="pick-rig" data-pick-rig>
            <Doodle name={c.key} now />
            <span className="pick-note">
              <span style={{ clipPath: torn(90 + i, 4, 10) }}>
                <s>{c.fix[0]}</s>
                {c.fix[1]}
              </span>
            </span>
          </span>
        </a>
      </OnMac>
      <OnTouch>
        <span className="pick-pic">
          <Doodle name={`${c.key}-s`} now />
        </span>
      </OnTouch>
      <div className="pick-words">
        <h2 className="pick-name">
          <Name c={c} />
        </h2>
        <p>
          <b>{c.chip}</b>
          <br />
          {c.os}
        </p>
        <OnMac>
          <span className="pick-get">
            <BrushButton href={c.href} download data={{ 'data-get': 'page' }}>
              Download for {c.name}
            </BrushButton>
          </span>
        </OnMac>
        <small>
          {c.size}
          {c.beta && (
            <>
              {' '}
              <BetaStamp seed={20 + i} />
            </>
          )}
        </small>
      </div>
    </li>
  );
}

/** Words with a [link](address) in them. */
const Linked = ({ text }: { text: string }) => (
  <>
    {text.split(/(\[[^\]]+\]\([^)]+\))/).map((bit, i) => {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(bit);
      return link ? (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      ) : (
        bit
      );
    })}
  </>
);

export function DownloadPage() {
  return (
    <>
      <ContentHeader current="download" />
      <ContentSheet edge="paper" under={false}>
        <main className="doo doo-paper pick-page">
          <div className="doo-plate pick-sky">
            {/* The cover's clouds at dusk. */}
            <Doodle name="cloud-left" className="pick-cloud pick-cloud-left" now />
            <Doodle name="cloud-sun" className="pick-cloud pick-cloud-right" now />
            <div className="doo-wrap pick-head">
              <PageTitle level={1} lines={d.title} small />
              <div>
                <p>{d.intro}</p>
                <OnTouch>
                  <div className="pick-send">
                    <SendToComputer />
                    <p>{d.onPhone}</p>
                  </div>
                </OnTouch>
              </div>
            </div>
            <i className="pick-land" />
            <span className="pick-far" aria-hidden>
              <span className="doo-fly">
                <Doodle name="far-wings" className="doo-wings" now />
                <Doodle name="far-body" now />
              </span>
            </span>
            <i className="pick-lens pick-lens-left" />
            <i className="pick-lens pick-lens-right" />
          </div>
          <ul className="pick-row" data-picks>
            {d.computers.map((c, i) => (
              <Pick key={c.key} c={c} i={i} />
            ))}
            <li className="pick-visitor" aria-hidden data-pick-visitor data-landed="">
              <Butterfly kind="gold" />
            </li>
          </ul>
          <div className="doo-wrap pick-help">
            {d.help.map(({ q, a }) => (
              <div key={q}>
                <h2>{q}</h2>
                <p>
                  <Linked text={a} />
                </p>
              </div>
            ))}
          </div>
        </main>
      </ContentSheet>
      <StaticFooter title={['Write with', 'Iris']} current="download" />
    </>
  );
}
