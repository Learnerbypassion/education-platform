import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, ArrowUpRight, BookOpen } from 'lucide-react';
import { searchCourses, getCourses } from '../../api/courseApi';
import { useDebounce } from '../../hooks/useDebounce';
import { getCategoryLabel, getCourseThumbnail } from '../../utils/helpers';

/**
 * Matches a course against a normalized query across title, category/discipline,
 * instructor name, tags/keywords, difficulty, and descriptions.
 */
function scoreCourseMatch(course, normalizedQuery) {
  if (!course || !normalizedQuery) return -1;

  const title = (course.title || '').toLowerCase();
  const category = (course.category || '').toLowerCase();
  const categoryLabel = (getCategoryLabel(course.category) || '').toLowerCase();
  const instructor = (course.creatorId?.name || '').toLowerCase();
  const tags = Array.isArray(course.tags) ? course.tags.join(' ').toLowerCase() : '';
  const difficulty = (course.difficulty || '').toLowerCase();
  const shortDesc = (course.shortDescription || '').toLowerCase();
  const desc = (course.description || '').toLowerCase();

  if (title.startsWith(normalizedQuery)) return 4;
  if (title.includes(normalizedQuery)) return 3;
  if (
    category.includes(normalizedQuery) ||
    categoryLabel.includes(normalizedQuery) ||
    instructor.includes(normalizedQuery) ||
    tags.includes(normalizedQuery)
  ) {
    return 2;
  }
  if (difficulty.includes(normalizedQuery) || shortDesc.includes(normalizedQuery) || desc.includes(normalizedQuery)) {
    return 1;
  }
  return -1;
}

const SuggestionThumbnail = ({ course }) => {
  const [imgError, setImgError] = useState(false);
  const src = imgError
    ? getCourseThumbnail({ ...course, thumbnail: null })
    : getCourseThumbnail(course);

  return (
    <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
      <BookOpen size={14} aria-hidden="true" />
      <img
        src={src}
        alt=""
        width={48}
        height={36}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        onError={(e) => {
          if (!imgError) {
            setImgError(true);
          } else {
            e.currentTarget.style.display = 'none';
          }
        }}
      />
    </div>
  );
};

const CourseSearchBar = ({ idPrefix = 'nav', className = '' }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const catalogCacheRef = useRef(null);
  const requestSeqRef = useRef(0);

  const debouncedQuery = useDebounce(query.trim(), 220);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Immediately clear and close when input is emptied
  useEffect(() => {
    if (!query.trim()) {
      requestSeqRef.current += 1;
      setSuggestions([]);
      setLoading(false);
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }, [query]);

  // Fetch suggestions from existing APIs when debounced query updates
  useEffect(() => {
    if (!debouncedQuery) return;

    const currentSeq = ++requestSeqRef.current;
    let cancelled = false;

    const runSearch = async () => {
      setLoading(true);
      try {
        const searchPromise = searchCourses({ q: debouncedQuery, limit: 8 }).catch(() => null);
        const poolPromise = catalogCacheRef.current
          ? Promise.resolve(null)
          : getCourses({ limit: 50 }).catch(() => null);

        const [searchRes, poolRes] = await Promise.all([searchPromise, poolPromise]);
        if (cancelled || currentSeq !== requestSeqRef.current) return;

        if (poolRes?.data?.data && Array.isArray(poolRes.data.data)) {
          catalogCacheRef.current = poolRes.data.data;
        }

        const apiCourses = Array.isArray(searchRes?.data?.data) ? searchRes.data.data : [];
        const poolCourses = Array.isArray(catalogCacheRef.current) ? catalogCacheRef.current : [];

        const normalized = debouncedQuery.toLowerCase();
        const mergedMap = new Map();

        for (const course of apiCourses) {
          if (course?._id) {
            const rank = Math.max(2, scoreCourseMatch(course, normalized));
            mergedMap.set(course._id, { course, rank });
          }
        }

        for (const course of poolCourses) {
          if (!course?._id) continue;
          const rank = scoreCourseMatch(course, normalized);
          if (rank > 0) {
            const existing = mergedMap.get(course._id);
            if (!existing || rank > existing.rank) {
              mergedMap.set(course._id, { course, rank });
            }
          }
        }

        const rankedResults = Array.from(mergedMap.values())
          .sort((a, b) => b.rank - a.rank)
          .slice(0, 6)
          .map((item) => item.course);

        setSuggestions(rankedResults);
        setActiveIndex(-1);
      } finally {
        if (!cancelled && currentSeq === requestSeqRef.current) {
          setLoading(false);
        }
      }
    };

    runSearch();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const handleSelectCourse = (courseId) => {
    if (!courseId) return;
    setIsOpen(false);
    setActiveIndex(-1);
    navigate(`/courses/${courseId}`);
  };

  const handleNavigateAllResults = () => {
    const trimmed = query.trim();
    setIsOpen(false);
    setActiveIndex(-1);
    if (trimmed) {
      navigate(`/courses?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/courses');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (e.key === 'ArrowDown') {
      if (!query.trim()) return;
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      if (suggestions.length > 0) {
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!query.trim() || suggestions.length === 0) return;
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        handleSelectCourse(suggestions[activeIndex]._id);
      } else if (query.trim()) {
        handleNavigateAllResults();
      }
    }
  };

  const inputId = `${idPrefix}-course-search-input`;
  const listboxId = `${idPrefix}-course-search-listbox`;
  const hasQuery = query.trim().length > 0;
  const isWaitingDebounce = hasQuery && debouncedQuery !== query.trim();
  const isFetching = loading || isWaitingDebounce;
  const showDropdown = isOpen && hasQuery;

  return (
    <div ref={containerRef} className={`navbar-search-container ${className}`}>
      <div className="navbar-search-input-wrap">
        <Search
          size={15}
          strokeWidth={2}
          className="navbar-search-icon"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={
            activeIndex >= 0 && suggestions[activeIndex]
              ? `${idPrefix}-search-opt-${suggestions[activeIndex]._id}`
              : undefined
          }
          aria-label="Search for anything"
          placeholder="Search for anything"
          value={query}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (val.trim()) {
              setIsOpen(true);
            } else {
              setIsOpen(false);
            }
          }}
          onFocus={() => {
            if (query.trim()) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className="navbar-search-input"
        />
        {isFetching ? (
          <Loader2
            size={14}
            className="navbar-search-spinner animate-spin"
            aria-label="Searching courses"
          />
        ) : hasQuery ? (
          <button
            type="button"
            className="navbar-search-clear-btn"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
          >
            <X size={14} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Course search suggestions"
          className="navbar-search-dropdown dropdown-enter"
        >
          {isFetching && suggestions.length === 0 ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Loader2 size={15} className="animate-spin text-slate-400" aria-hidden="true" />
              <span>Searching courses...</span>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-6 text-center">
              <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
                <BookOpen size={15} aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                No matching courses found
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Try searching by course title, discipline, or instructor.
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {suggestions.map((course, idx) => {
                  const isActive = idx === activeIndex;
                  const categoryLabel = getCategoryLabel(course.category);
                  const instructorName = course.creatorId?.name;

                  return (
                    <button
                      key={course._id}
                      id={`${idPrefix}-search-opt-${course._id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectCourse(course._id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-slate-100 dark:bg-slate-800/85'
                          : 'bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <SuggestionThumbnail course={course} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                          {course.title}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {categoryLabel && (
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {categoryLabel}
                            </span>
                          )}
                          {course.difficulty && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span className="capitalize">{course.difficulty}</span>
                            </>
                          )}
                          {instructorName && (
                            <>
                              <span aria-hidden="true">•</span>
                              <span className="truncate max-w-[140px]">{instructorName}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ArrowUpRight
                        size={14}
                        className="shrink-0 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={handleNavigateAllResults}
                className="w-full flex items-center justify-between border-t border-slate-100 dark:border-slate-800 px-3.5 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                <span className="text-slate-400 font-mono">Enter ↵</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default CourseSearchBar;
