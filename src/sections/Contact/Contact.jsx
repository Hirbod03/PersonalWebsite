import { useEffect, useRef, useState } from 'react';
import Pigeon from './Pigeon.jsx';
import { OPENERS, PLACEHOLDERS, pickOther } from './letterText';
import styles from './ContactStyles.module.css';
import { sectionNumber } from '../../sections.config';

// Netlify stores what's posted here and emails it on. The file is public/__forms.html.
const ENDPOINT = '/__forms.html';
const LINKEDIN = 'https://www.linkedin.com/in/hirbod03/';
const EMPTY = { message: '', name: '', email: '' };
const HEAVY = 600;           // characters before the pigeon starts to complain
const MIN_FLIGHT_MS = 2600;  // long enough to watch the take-off
const TIMEOUT_MS = 20000;

const PET_LINES = [
  'Coo.',
  'Coo. (That one meant “thank you”.)',
  'I am on the clock, you know.',
  'Left a bit. Perfect.',
];

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const grams = text => Math.ceil(text.length / 10);

function pigeonLine({ phase, letter, checks }) {
  if (phase === 'flying') return 'Coo coo coo coo coo!';
  if (phase === 'delivered') return 'Nailed it. I accept payment in bread.';
  if (phase === 'returned') return 'I couldn’t get through. Your letter is safe.';
  if (letter.message.length > HEAVY) return 'Is this a letter or a novel? No, keep going. I lift.';
  if (checks.every(c => c.ok)) return 'Goggles on. Say the word.';
  if (!checks[0].ok) return 'Hi. You write it, I fly it.';
  if (!checks[1].ok) return 'Good stuff. Who do I say it’s from?';
  return 'And where does the reply go? I need an address.';
}

function Contact() {
  const [letter, setLetter] = useState(EMPTY);
  const [emailOk, setEmailOk] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | flying | delivered | returned
  const [receipt, setReceipt] = useState(null);
  const [pets, setPets] = useState(0);
  const [petLine, setPetLine] = useState(null);
  const [placeholder, setPlaceholder] = useState(() => pickOther(PLACEHOLDERS));
  const lastOpener = useRef({}); // the last text each opener used, by label
  const formRef = useRef(null);
  const messageRef = useRef(null);
  const receiptRef = useRef(null);
  const errorRef = useRef(null);
  const sceneRef = useRef(null);
  const wantsFocus = useRef(false);

  const flying = phase === 'flying';
  const checks = [
    { label: 'letter', ok: letter.message.trim() !== '' },
    { label: 'signature', ok: letter.name.trim() !== '' },
    { label: 'return address', ok: emailOk },
  ];
  const ready = phase === 'idle' && checks.every(c => c.ok);
  // Openers only ever replace an empty page or another untouched opener
  const canUseOpener = letter.message === '' || OPENERS.some(o => o.texts.includes(letter.message));

  // Focus follows the outcome: the receipt, the error, or a fresh page
  useEffect(() => {
    if (phase === 'delivered') {
      receiptRef.current?.focus();
    } else if (phase === 'returned') {
      errorRef.current?.focus();
    } else if (phase === 'idle' && wantsFocus.current) {
      wantsFocus.current = false;
      messageRef.current?.focus();
    }
  }, [phase]);

  const write = patch => {
    setLetter(prev => ({ ...prev, ...patch }));
    setPetLine(null);
    if (phase === 'returned') setPhase('idle');
  };

  const newPlaceholder = () => setPlaceholder(prev => pickOther(PLACEHOLDERS, prev));

  const applyOpener = ({ label, texts }) => {
    const text = pickOther(texts, lastOpener.current[label]);
    lastOpener.current[label] = text;
    write({ message: text });
    newPlaceholder(); // shows if they clear the page
    messageRef.current?.focus();
  };

  const pet = () => {
    setPetLine(PET_LINES[pets % PET_LINES.length]);
    setPets(pets + 1);
  };

  const send = async e => {
    e.preventDefault();
    if (flying) return;
    const body = new URLSearchParams(new FormData(formRef.current));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    setPetLine(null);
    setPhase('flying');
    // On phones the ledge is above the letter; don't let anyone miss the take-off
    sceneRef.current?.scrollIntoView({ block: 'nearest' });

    const [response] = await Promise.all([
      fetch(ENDPOINT, {
        method: 'POST',
        body, // sets the form content type, which Netlify needs
        signal: controller.signal,
      }).catch(() => null),
      sleep(reducedMotion() ? 0 : MIN_FLIGHT_MS),
    ]);
    clearTimeout(timer);

    if (response?.ok) {
      setReceipt({ name: letter.name.trim(), email: letter.email, weight: grams(letter.message) });
      setLetter(EMPTY);
      setEmailOk(false);
      setPhase('delivered');
    } else {
      setPhase('returned');
    }
  };

  const writeAnother = () => {
    wantsFocus.current = true;
    setPetLine(null);
    newPlaceholder();
    setPhase('idle');
  };

  return (
    <section id="contact" className="section" aria-label="Contact section">
      <div className="page">
        <div className="sectionHead">
          <span className="sectionIndex">{sectionNumber('contact')}</span>
          <h2 className="sectionTitle">Send a pigeon</h2>
          <span className="sectionRule" aria-hidden="true" />
        </div>
        <p className={styles.intro}>
          Write me a letter and the pigeon will fly it over.
        </p>

        <div className={styles.desk}>
          <Pigeon
            sceneRef={sceneRef}
            phase={phase}
            line={petLine ?? pigeonLine({ phase, letter, checks })}
            ready={ready}
            peck={letter.message.length % 2 === 1}
            load={Math.min(letter.message.length / (HEAVY * 2), 1)}
            onPet={pet}
          />
          <p className={styles.srOnly} role="status">
            {flying ? 'Sending your message' : petLine}
          </p>

          <div className={styles.letter}>
            <div className={styles.stamp} aria-hidden="true">
              <img src="/assets/hero.webp" alt="" width="320" height="320" loading="lazy" decoding="async" />
              {phase === 'delivered' && <span className={styles.postmark}>Flown</span>}
            </div>

            {phase === 'delivered' ? (
              <div className={styles.receipt}>
                <h3 ref={receiptRef} tabIndex={-1}>It landed, {receipt.name}.</h3>
                <p>
                  Your letter is in my inbox. When I write back, it will go
                  to <b>{receipt.email}</b> by ordinary email, because the pigeon is on a break.
                </p>
                <dl>
                  <div><dt>Carrier</dt><dd>Pigeon</dd></div>
                  <div><dt>Route</dt><dd>You to Toronto</dd></div>
                  <div><dt>Payload</dt><dd>{receipt.weight} g</dd></div>
                  <div><dt>Postage</dt><dd>1 breadcrumb</dd></div>
                </dl>
                <button type="button" className="btn btnGhost" onClick={writeAnother}>
                  Write another
                </button>
              </div>
            ) : (
              <form ref={formRef} name="contact" className={styles.form} action={ENDPOINT} method="POST" onSubmit={send}>
                <input type="hidden" name="form-name" value="contact" />
                <label className={styles.salutation} htmlFor="message">Dear Hirbod,</label>
                <textarea
                  ref={messageRef}
                  className={styles.message}
                  name="message"
                  id="message"
                  placeholder={placeholder}
                  rows={6}
                  required
                  readOnly={flying}
                  value={letter.message}
                  onChange={e => write({ message: e.target.value })}
                />
                <div className={styles.openers} role="group" aria-label="Opening lines">
                  <span>Stuck?</span>
                  {OPENERS.map(o => (
                    <button key={o.label} type="button" disabled={flying || !canUseOpener} onClick={() => applyOpener(o)}>
                      {o.label}
                    </button>
                  ))}
                </div>

                <div className={styles.row}>
                  <label className={styles.field}>
                    <span>Signed, your name</span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      readOnly={flying}
                      value={letter.name}
                      onChange={e => write({ name: e.target.value })}
                    />
                  </label>
                  <label className={styles.field}>
                    <span>Return address, your email</span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      readOnly={flying}
                      value={letter.email}
                      onChange={e => {
                        setEmailOk(e.target.validity.valid);
                        write({ email: e.target.value });
                      }}
                    />
                  </label>
                </div>

                {phase === 'returned' && (
                  <div ref={errorRef} className={styles.error} role="group" tabIndex={-1} aria-label="Delivery problem">
                    <p>I couldn’t confirm that your message was delivered. Nothing you wrote is lost.</p>
                    <button type="button" onClick={() => formRef.current.requestSubmit()}>Try again</button>
                    <a href={LINKEDIN} target="_blank" rel="noreferrer">Message me on LinkedIn</a>
                  </div>
                )}

                <div className={styles.dispatch}>
                  <ul className={styles.checks} aria-hidden="true">
                    {checks.map(c => (
                      <li key={c.label} className={c.ok ? styles.ok : ''}>
                        <span>{c.ok ? '✓' : '○'}</span> {c.label}
                      </li>
                    ))}
                    <li>payload: {grams(letter.message)} g</li>
                  </ul>
                  <button className="btn btnPrimary" type="submit" aria-disabled={flying}>
                    {flying ? 'In the air…' : 'Release the pigeon'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
