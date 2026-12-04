import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroBackground from '../components/background/heroBackground';
import {
  ArrowRight as HiOutlineArrowRight,
  ChevronDown as HiOutlineChevronDown,
  BookOpen,
  Timer,
  ShieldCheck,
  UserPlus,
  ClipboardCheck,
  Award
} from 'lucide-react';
import './Home.css';

// Educational Platform Architecture Pillars (3 Concise Highlights)
const platformPillars = [
  {
    index: '01',
    icon: BookOpen,
    image: '/images/capability-curriculum.jpg',
    imageAlt: 'Student studying online with a laptop, textbooks, and study planner',
    imageClass: 'object-center',
    title: 'Curriculum & Course Delivery',
    desc: 'Structured modules supporting sequential lesson flows, high-definition video streaming, supplemental reading materials, and real-time curriculum progress tracking.',
    href: '/courses',
    actionText: 'Browse Course Catalog',
  },
  {
    index: '02',
    icon: Timer,
    image: '/images/capability-assessment.jpg',
    imageAlt: 'Student completing a technical assessment on a desktop computer',
    imageClass: 'object-top',
    title: 'Timed Assessment & Examination Engine',
    desc: 'Rigorous online evaluations featuring configurable countdown timers, multi-format question pools, automatic instant scoring, and instructor retake governance.',
    href: '/courses',
    actionText: 'Explore Assessments',
  },
  {
    index: '03',
    icon: ShieldCheck,
    image: '/images/capability-credential.jpg',
    imageAlt: 'University graduation diploma certificate with graduation cap and official seal',
    imageClass: 'object-center',
    title: 'Public Credential Verification Registry',
    desc: 'Official completion certificates equipped with unique verification IDs that universities, employers, and students can independently authenticate without logging in.',
    href: '/verify',
    actionText: 'Open Verification Portal',
  },
];

// Academic Progression Lifecycle (4 Steps)
const academicSteps = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Enrollment',
    desc: 'Browse published courses across technical domains and register for immediate curriculum workspace access.',
  },
  {
    step: '02',
    icon: BookOpen,
    title: 'Curriculum Study',
    desc: 'Work through structured lessons, follow technical video lectures, and submit coursework assignments for review.',
  },
  {
    step: '03',
    icon: ClipboardCheck,
    title: 'Timed Assessment',
    desc: 'Complete proctored examinations under strict time limits with automatic scoring and detailed question reviews.',
  },
  {
    step: '04',
    icon: Award,
    title: 'Verified Credential',
    desc: 'Generate an official completion certificate with a persistent verification ID shareable on professional portfolios.',
  },
];

// Authentic Platform FAQ
const faqList = [
  {
    q: 'How does digital certificate verification work on EduPlatform?',
    a: 'Every student who completes all required course modules and passes the final assessment receives an official digital certificate with a unique alphanumeric credential ID. Anyone—such as an employer, recruiter, or academic institution—can visit the public verification portal (/verify), enter the ID, and instantly confirm recipient identity, course title, and completion date directly from our database.',
  },
  {
    q: 'How are online exams structured and timed?',
    a: 'Instructors configure exams with precise time limits, passing thresholds, and question pools. When a student begins an exam, a synchronized countdown timer starts. Upon submission, automated questions are scored immediately, with full scorecards and attempt history preserved in the student dashboard.',
  },
  {
    q: 'How do instructors manage assignments and grade submissions?',
    a: 'Instructors attach project briefs, rubric guidelines, and deadlines to specific course modules. Enrolled students submit their work through file uploads or external repository links. Instructors then evaluate submissions, award marks, and provide written feedback through the grading dashboard.',
  },
  {
    q: 'What role permissions exist within the platform?',
    a: 'EduPlatform enforces role-based access control for Students, Instructors, and Administrators. Students enroll in coursework and take exams. Instructors author courses, build examinations, and grade submissions. Administrators oversee platform health, user moderation, and system records.',
  },
];

const Home = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const heroVisualRef = useRef(null);
  const dotRefs = useRef([]);

  useEffect(() => {
    const wrapper = heroVisualRef.current;
    if (!wrapper) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotionQuery.matches) return;

    const state = {
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      tProx: 0,
      cProx: 0,
      pointerX: -9999,
      pointerY: -9999,
      active: false,
    };

    let rafId = null;

    const tick = () => {
      state.cx += (state.tx - state.cx) * 0.1;
      state.cy += (state.ty - state.cy) * 0.1;
      state.cProx += (state.tProx - state.cProx) * 0.1;

      wrapper.style.setProperty('--mx', state.cx.toFixed(4));
      wrapper.style.setProperty('--my', state.cy.toFixed(4));
      wrapper.style.setProperty('--m-prox', state.cProx.toFixed(4));

      // Individual reactive scaling & glow for the 4x4 dot matrix
      for (let i = 0; i < dotRefs.current.length; i++) {
        const dot = dotRefs.current[i];
        if (!dot) continue;
        if (!state.active) {
          dot.style.transform = '';
          dot.style.backgroundColor = '';
          continue;
        }
        const rect = dot.getBoundingClientRect();
        const dx = state.pointerX - (rect.left + rect.width * 0.5);
        const dy = state.pointerY - (rect.top + rect.height * 0.5);
        const dist = Math.hypot(dx, dy);
        const radius = 120;
        if (dist < radius) {
          const p = 1 - dist / radius;
          const ease = p * p * (3 - 2 * p);
          const scale = 1 + ease * 1.15;
          const pull = ease * 4;
          const inv = dist > 0.001 ? 1 / dist : 0;
          dot.style.transform = `translate3d(${(dx * inv * pull).toFixed(2)}px, ${(dy * inv * pull).toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
          dot.style.backgroundColor = ease > 0.25 ? '#FBBF24' : '';
        } else {
          dot.style.transform = '';
          dot.style.backgroundColor = '';
        }
      }

      const settled =
        Math.abs(state.tx - state.cx) < 0.0005 &&
        Math.abs(state.ty - state.cy) < 0.0005 &&
        Math.abs(state.tProx - state.cProx) < 0.0005;

      if (!settled || state.active) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      state.tx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      state.ty = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
      state.pointerX = e.clientX;
      state.pointerY = e.clientY;
      state.active = true;

      const rect = wrapper.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;
      const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);
      const maxDist = Math.max(rect.width, rect.height) * 0.9;
      const p = Math.max(0, 1 - dist / maxDist);
      state.tProx = p * p * (3 - 2 * p);

      startLoop();
    };

    const handlePointerLeave = () => {
      state.tx = 0;
      state.ty = 0;
      state.tProx = 0;
      state.active = false;
      startLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
    };
  }, []);

  return (
    <div className="home-root min-h-screen text-slate-900 dark:text-white relative">
      <HeroBackground />

      <div className="relative z-10 max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-6 sm:pt-12 md:pt-16 pb-20 sm:pb-32">

        {/* ══════════════════════════════════════════════════
           1. REFERENCE-MATCHED EDITORIAL HERO SECTION
           ══════════════════════════════════════════════════ */}
        <section className="hero-card-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">

            {/* Left Column: Headline & CTA */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8 relative z-10">

              {/* Editorial Headline */}
              <h1 className="anim-hero-title hero-heading text-[1.65rem] xs:text-2xl sm:text-3xl md:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight leading-[1.18] text-slate-900 dark:text-white break-words">
                A deliberate system for structured learning and verified mastery.
              </h1>

              {/* Action CTA Buttons */}
              <div className="anim-hero-ctas flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to="/courses"
                  className="hero-btn-primary px-6 py-3.5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 text-center shadow-sm"
                >
                  <span>Explore Course Catalog</span>
                  <HiOutlineArrowRight size={16} />
                </Link>
              </div>

            </div>

            {/* Right Column: Genuine Student Photograph with Organic Yellow Shape */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end relative">
              <div ref={heroVisualRef} className="hero-student-wrapper">

                {/* Decorative Yellow Squiggle (Top-Left) */}
                <svg
                  className="hero-deco-squiggle"
                  viewBox="0 0 52 14"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M2 7C6 2 10 2 14 7C18 12 22 12 26 7C30 2 34 2 38 7C42 12 46 12 50 7"
                    stroke="#F59E0B"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Large Organic Yellow/Amber Backdrop Blob */}
                <div className="hero-organic-blob" aria-hidden="true" />

                {/* Decorative Dot Matrix Pattern (Bottom-Right) */}
                <div className="hero-deco-dots" aria-hidden="true">
                  <div className="grid grid-cols-4 gap-2">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <span
                        key={i}
                        ref={(el) => {
                          dotRefs.current[i] = el;
                        }}
                        className="hero-deco-dot-item w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700"
                      />
                    ))}
                  </div>
                </div>

                {/* Decorative Accent Ring */}
                <div className="hero-deco-accent" aria-hidden="true" />

                {/* Student Photo Card Frame */}
                <div className="hero-student-frame">
                  <img
                    src="/images/student-hero-portrait.jpg"
                    alt="Student holding study literature on campus"
                    className="hero-student-image"
                    loading="eager"
                    width="600"
                    height="827"
                  />
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* ══════════════════════════════════════════════════
           2. THREE CONCISE FEATURE HIGHLIGHTS
           ══════════════════════════════════════════════════ */}
        <section className="mt-10 sm:mt-14 pt-8 border-t border-slate-200 dark:border-slate-800">

          <div className="max-w-xl mb-10">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">Core Capabilities</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              Engineered for genuine academic rigor.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {platformPillars.map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
              <div key={pillar.index} className="pillar-card group flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="mb-4 aspect-[16/10] w-full overflow-hidden rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                    <img
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      width={600}
                      height={375}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover ${pillar.imageClass} transition-transform duration-300 group-hover:scale-[1.02]`}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white flex items-center justify-center">
                      <PillarIcon size={18} strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-400">{pillar.index}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
                <div className="pt-6">
                  <Link
                    to={pillar.href}
                    className="text-xs font-semibold text-slate-900 dark:text-white hover:underline flex items-center gap-1.5 group"
                  >
                    <span>{pillar.actionText}</span>
                    <HiOutlineArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
              );
            })}
          </div>

        </section>

        {/* ══════════════════════════════════════════════════
           3. SIMPLE ACADEMIC WORKFLOW (4 STEPS)
           ══════════════════════════════════════════════════ */}
        <section className="mt-20 sm:mt-28 pt-10 border-t border-slate-200 dark:border-slate-800">

          <div className="max-w-xl mb-10">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">Academic Process</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              How coursework leads to verified certification.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {academicSteps.map((s) => {
              const StepIcon = s.icon;
              return (
              <div key={s.step} className="workflow-step-card space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white flex items-center justify-center">
                    <StepIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400">Step {s.step}</span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{s.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
              );
            })}
          </div>

        </section>

        {/* ══════════════════════════════════════════════════
           4. FREQUENTLY ASKED QUESTIONS (CENTERED)
           ══════════════════════════════════════════════════ */}
        <section className="mt-20 sm:mt-28 pt-10 border-t border-slate-200 dark:border-slate-800 flex flex-col items-center">

          <div className="max-w-xl mb-10 text-center">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">Platform Information</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
              Frequently asked questions.
            </h2>
          </div>

          <div className="space-y-3 w-full max-w-3xl mx-auto">
            {faqList.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="faq-item">
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <HiOutlineChevronDown
                      size={18}
                      className={`text-slate-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-0 border-t border-slate-100 dark:border-slate-800">
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-3">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </section>

      </div>
    </div>
  );
};

export default Home;
