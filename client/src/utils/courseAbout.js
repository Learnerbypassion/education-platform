import { getCategoryLabel } from './helpers.js';

/**
 * Domain-level focus descriptions keyed by course category slug.
 * Used only as context when a course lacks a substantive custom description.
 */
const DOMAIN_FOCUS = {
  'web-development':
    'modern frontend interfaces, backend services, API integration, and full-stack web application development',
  'mobile-development':
    'mobile application architecture, responsive interface patterns, and end-to-end mobile app workflows',
  'data-science':
    'data analysis, data processing, exploratory visualization, statistical methods, and analytical tooling',
  'machine-learning':
    'machine learning concepts, predictive algorithms, model training and evaluation, and practical applications',
  'artificial-intelligence':
    'artificial intelligence principles, applied model workflows, and intelligent system design',
  devops:
    'development operations, workflow automation, CI/CD pipelines, deployment practices, and infrastructure reliability',
  cybersecurity:
    'security fundamentals, threat analysis, defensive architecture, and risk mitigation practices',
  'cloud-computing':
    'cloud infrastructure, scalable service deployment, distributed architectures, and cloud operations',
  'programming-languages':
    'core language syntax, data structures, problem-solving patterns, and structured software construction',
  database:
    'data modeling, schema design, querying, indexing, and reliable database management',
  'software-engineering':
    'system design, maintainable code architecture, testing practices, and structured software delivery',
  'ui-ux-design':
    'user experience research, interface hierarchy, layout systems, and accessible interaction design',
  'digital-marketing':
    'audience strategy, digital campaign execution, content positioning, and performance analytics',
  business:
    'strategic planning, operational decision-making, organizational workflows, and measurable outcomes',
};

const DIFFICULTY_PHRASES = {
  beginner: 'a beginner-level',
  intermediate: 'an intermediate-level',
  advanced: 'an advanced',
  expert: 'an expert-level',
};

/**
 * Checks whether a course description is too short, repetitive, or generic placeholder text.
 */
const isLowQualityDescription = (text) => {
  const cleaned = (text || '').trim();
  if (cleaned.length < 45) return true;

  if (/^this is (a |the )?(full |complete )?(test )?description/i.test(cleaned)) {
    return true;
  }

  if (/lorem ipsum/i.test(cleaned)) {
    return true;
  }

  // Detect repeated concatenated phrases (e.g., "devOps full coursedevOps full course...")
  const half = Math.floor(cleaned.length / 2);
  for (let len = 8; len <= Math.min(40, half); len += 1) {
    const sample = cleaned.slice(0, len);
    const occurrences = cleaned.split(sample).length - 1;
    if (occurrences >= 3 && occurrences * len >= cleaned.length * 0.7) {
      return true;
    }
  }

  return false;
};

/**
 * Builds dynamic, course-specific "About this course" paragraphs and optional metadata lists
 * strictly from the selected course's actual data.
 */
export const buildCourseAbout = (course) => {
  if (!course) {
    return { paragraphs: [], learningOutcomes: [], prerequisites: [], tags: [] };
  }

  const title = (course.title || 'This course').trim();
  const categoryLabel = getCategoryLabel(course.category) || 'General';
  const domainFocus =
    DOMAIN_FOCUS[course.category] ||
    'core concepts, structured workflows, and practical skills in this discipline';
  const difficultyPhrase =
    DIFFICULTY_PHRASES[(course.difficulty || '').toLowerCase()] || 'a structured';

  const rawDescription = (course.description || '').trim();
  const rawShort = (course.shortDescription || '').trim();
  const paragraphs = [];

  if (!isLowQualityDescription(rawDescription)) {
    paragraphs.push(rawDescription);
  } else {
    let overview = `${title} is ${difficultyPhrase} ${categoryLabel} course focused on ${domainFocus}.`;
    if (
      rawShort &&
      !isLowQualityDescription(rawShort) &&
      rawShort.toLowerCase() !== title.toLowerCase()
    ) {
      overview += ` ${rawShort.endsWith('.') ? rawShort : `${rawShort}.`}`;
    }
    paragraphs.push(overview);
  }

  // Add syllabus structure context only from actual course modules/lessons
  const modules = Array.isArray(course.modules) ? course.modules : [];
  const moduleCount = modules.length;
  const totalLessons = modules.reduce(
    (sum, mod) => sum + (Array.isArray(mod.lessons) ? mod.lessons.length : 0),
    0
  );

  if (moduleCount > 0 || course.estimatedDuration) {
    const parts = [];
    if (moduleCount > 0) {
      const moduleWord = moduleCount === 1 ? 'module' : 'modules';
      const lessonPart =
        totalLessons > 0
          ? ` (${totalLessons} ${totalLessons === 1 ? 'lesson' : 'lessons'})`
          : '';
      const namedTopics = modules
        .map((m) => (m.title || '').trim())
        .filter((t) => t && t.toLowerCase() !== title.toLowerCase())
        .slice(0, 3);
      const topicsSuffix =
        namedTopics.length > 0 ? ` covering ${namedTopics.join(', ')}` : '';
      parts.push(
        `The curriculum is organized into ${moduleCount} ${moduleWord}${lessonPart}${topicsSuffix}`
      );
    }

    if (course.estimatedDuration) {
      parts.push(
        moduleCount > 0
          ? `with an estimated duration of ${course.estimatedDuration}`
          : `Estimated duration: ${course.estimatedDuration}`
      );
    }

    if (parts.length > 0) {
      paragraphs.push(`${parts.join(', ')}.`);
    }
  }

  const learningOutcomes = Array.isArray(course.learningOutcomes)
    ? course.learningOutcomes.map((item) => item.trim()).filter(Boolean)
    : [];

  const prerequisites = Array.isArray(course.prerequisites)
    ? course.prerequisites.map((item) => item.trim()).filter(Boolean)
    : [];

  const tags = Array.isArray(course.tags)
    ? course.tags.map((item) => item.trim()).filter(Boolean)
    : [];

  return {
    paragraphs,
    learningOutcomes,
    prerequisites,
    tags,
  };
};
