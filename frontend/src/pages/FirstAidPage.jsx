import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  Bone,
  Droplets,
  Flame,
  HeartPulse,
  PhoneCall,
  Search,
  ShieldAlert,
  Wind,
  Zap,
  X,
} from 'lucide-react';

const FIRST_AID_TOPICS = [
  {
    id: 'minor-burns',
    title: 'Minor Burns',
    category: 'Thermal Injury',
    icon: Flame,
    tone: 'amber',
    steps: [
      'Cool the burned area under cool (not ice-cold) running water for 10 to 20 minutes.',
      'Gently remove rings, watches, or tight clothing near the burn before swelling starts, unless stuck to skin.',
      'Cover the burn loosely with a clean, non-stick sterile gauze or clean cloth.',
      'Do NOT apply ice, butter, toothpaste, oil, or pop any blisters.',
    ],
    seekHelp: 'Seek urgent medical care if the burn is larger than your palm, deep, blistered extensively, or on the face, hands, feet, or joints.',
  },
  {
    id: 'cuts-wounds',
    title: 'Cuts and Wounds',
    category: 'Wound Care',
    icon: ShieldAlert,
    tone: 'blue',
    steps: [
      'Wash your hands thoroughly with soap and water before touching the wound.',
      'Rinse the cut under clean running water to clear dirt and debris; clean around the wound with mild soap.',
      'Apply gentle pressure with clean gauze until minor oozing stops.',
      'Cover with a sterile adhesive bandage or clean dressing and change it daily or if wet.',
    ],
    seekHelp: 'Consult a doctor if the cut is deep, gaping, caused by a dirty/rusty object, shows redness/pus, or if tetanus immunization is outdated.',
  },
  {
    id: 'bleeding',
    title: 'Severe Bleeding',
    category: 'Trauma',
    icon: Droplets,
    tone: 'red',
    steps: [
      'Call 112 immediately if bleeding is heavy, spurting, or does not slow down.',
      'Apply firm, direct, continuous pressure over the wound using sterile gauze or a clean cloth.',
      'If blood soaks through the cloth, add another clean layer on top without lifting the first cloth.',
      'Help the injured person lie flat and stay warm while waiting for emergency responders.',
    ],
    seekHelp: 'Do not remove embedded objects from a wound; apply pressure around the object and wait for emergency professionals.',
  },
  {
    id: 'fractures',
    title: 'Suspected Fractures',
    category: 'Orthopedic',
    icon: Bone,
    tone: 'blue',
    steps: [
      'Keep the injured limb still and support it in the position you found it; do not try to straighten or realign the bone.',
      'Immobilize the joint above and below the injury using a padded splint or folded cloth sling if trained to do so safely.',
      'Apply an ice pack wrapped in a cloth for 15–20 minutes to help reduce swelling.',
      'Watch for numbness, pale/blue skin, or extreme pain below the injury.',
    ],
    seekHelp: 'Dial 112 for suspected spine, neck, hip, or pelvis injuries, or if bone pierces the skin.',
  },
  {
    id: 'choking',
    title: 'Choking Awareness',
    category: 'Airway',
    icon: Wind,
    tone: 'red',
    steps: [
      'If the person can cough forcefully or speak, encourage them to keep coughing and stay close.',
      'If they cannot breathe, speak, or cough, call 112 immediately.',
      'For a conscious adult/child, trained responders alternate up to 5 firm back blows between the shoulder blades and 5 abdominal thrusts (Heimlich maneuver).',
      'If the person becomes unresponsive, lower them gently to the floor and begin CPR if trained.',
    ],
    seekHelp: 'Always seek medical evaluation after abdominal thrusts, even once the airway clears.',
  },
  {
    id: 'cpr-awareness',
    title: 'CPR Awareness',
    category: 'Cardiac',
    icon: HeartPulse,
    tone: 'red',
    steps: [
      'Check scene safety first, then tap the person’s shoulder and shout to check responsiveness.',
      'If unresponsive and not breathing normally, call 112 on speakerphone and ask someone to locate an AED if available.',
      'Hands-only CPR (for untrained bystanders): push hard and fast in the center of the chest at 100–120 compressions per minute, allowing full chest recoil.',
      'Continue until emergency personnel take over or an AED instructs otherwise.',
    ],
    seekHelp: 'Formal certified CPR training from recognized health organizations is strongly recommended for hands-on proficiency.',
  },
  {
    id: 'electric-shock',
    title: 'Electric Shock',
    category: 'Electrical Hazard',
    icon: Zap,
    tone: 'amber',
    steps: [
      'Do NOT touch the injured person while they are still in contact with the electrical source.',
      'Switch off the main power supply or circuit breaker if safe, or call emergency services for high-voltage lines.',
      'Call 112 immediately once the area is safe.',
      'Check breathing and responsiveness; treat visible burns with a dry sterile dressing without applying ointments.',
    ],
    seekHelp: 'Every electric shock involving loss of consciousness, chest discomfort, or high voltage requires urgent hospital assessment.',
  },
  {
    id: 'basic-emergency-response',
    title: 'Basic Emergency Response (DRSABCD)',
    category: 'Preparedness',
    icon: Activity,
    tone: 'green',
    steps: [
      'Danger: Check surroundings for fire, traffic, water, or electrical hazards before approaching.',
      'Response: Speak clearly and gently tap the shoulders to verify alertness.',
      'Send for help: Dial 112 early and clearly state location and condition.',
      'Airway & Breathing: Ensure the airway is open and observe normal chest rise while awaiting professional medical care.',
    ],
    seekHelp: 'Never move a person with suspected head, neck, or spinal trauma unless they face immediate environmental danger.',
  },
];

export default function FirstAidPage() {
  const [queryText, setQueryText] = useState('');
  const [selectedId, setSelectedId] = useState(FIRST_AID_TOPICS[0].id);

  const filteredTopics = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return FIRST_AID_TOPICS;
    return FIRST_AID_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.steps.some((s) => s.toLowerCase().includes(q))
    );
  }, [queryText]);

  const activeTopic =
    filteredTopics.find((t) => t.id === selectedId) || filteredTopics[0] || null;

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>First Aid Educational Guide</h1>
          <p>
            Practical, easy-to-follow first-aid awareness steps for common injuries and urgent situations.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="alert alert-info" style={{ marginBottom: '1.75rem' }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Educational Content Disclaimer:</strong> These guides provide general first-aid
              awareness only and do not constitute professional medical advice, diagnosis, or training.
              In any serious or life-threatening emergency, call{' '}
              <a href="tel:112" style={{ fontWeight: 700 }}>112</a> immediately or visit our{' '}
              <Link to="/emergency" style={{ fontWeight: 700 }}>Emergency Assistance</Link> page.
            </div>
          </div>

          <div className="card" style={{ marginBottom: '1.75rem' }}>
            <div className="card-body" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: 440 }}>
                <Search
                  size={16}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
                />
                <input
                  type="text"
                  aria-label="Search first aid topics"
                  className="form-control"
                  style={{ paddingLeft: '2.3rem' }}
                  placeholder="Search topics (burns, bleeding, CPR, fractures)..."
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                />
                {queryText && (
                  <button type="button" onClick={() => setQueryText('')} aria-label="Clear first aid search"
                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 0, background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer' }}>
                    <X size={16} />
                  </button>
                )}
              </div>
              <span aria-live="polite" style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                {filteredTopics.length} {filteredTopics.length === 1 ? 'topic' : 'topics'} found
              </span>

              <a href="tel:112" className="btn btn-danger btn-sm">
                <PhoneCall size={15} /> Emergency: Dial 112
              </a>
            </div>
          </div>

          <div className="grid-2" style={{ gridTemplateColumns: '0.9fr 1.4fr', alignItems: 'start' }}>
            {/* Topic Selector List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {filteredTopics.map((topic) => {
                const Icon = topic.icon;
                const isSelected = activeTopic?.id === topic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedId(topic.id)}
                    className="card"
                    style={{
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: '1rem 1.1rem',
                      borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                      background: isSelected ? 'var(--color-primary-soft)' : 'var(--color-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 10,
                        background: '#FFFFFF',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <strong style={{ display: 'block', color: 'var(--color-text)' }}>{topic.title}</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>{topic.category}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Topic Detail */}
            {activeTopic ? (
              <div className="card">
                <div className="card-body" style={{ padding: '2rem' }}>
                  <span className={`badge badge-${activeTopic.tone === 'red' ? 'red' : activeTopic.tone === 'amber' ? 'amber' : activeTopic.tone === 'green' ? 'green' : 'blue'}`}>
                    {activeTopic.category}
                  </span>
                  <h2 style={{ fontSize: '1.6rem', marginTop: '0.6rem', marginBottom: '1.25rem' }}>
                    {activeTopic.title}
                  </h2>

                  <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Recommended Awareness Steps</h3>
                  <ol style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.7rem', marginBottom: '1.5rem' }}>
                    {activeTopic.steps.map((step) => (
                      <li key={step} style={{ color: 'var(--color-text-secondary)' }}>
                        {step}
                      </li>
                    ))}
                  </ol>

                  <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>When to Seek Professional Medical Help:</strong> {activeTopic.seekHelp}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-body">No matching first-aid topics found.</div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
