'use client'
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const Tabs = ({ items = [], defaultKey = items[0]?.key, className }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initial = searchParams?.get('tab') || defaultKey;
  const [activeKey, setActiveKey] = useState(initial);

  const navRef = useRef(null);
  const btnRefs = useRef({});
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const tabFromUrl = searchParams?.get('tab');
    if (tabFromUrl && tabFromUrl !== activeKey) {
      setActiveKey(tabFromUrl);
    }
    if (!tabFromUrl && defaultKey && defaultKey !== activeKey) {
      setActiveKey(defaultKey);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams?.toString(), defaultKey]);

  const updateIndicator = () => {
    const btn = btnRefs.current[activeKey];
    const nav = navRef.current;
    if (!btn || !nav) {
      setIndicator({ left: 0, width: 0 });
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const rect = btn.getBoundingClientRect();
    setIndicator({ left: rect.left - navRect.left, width: rect.width });
  };

  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => updateIndicator());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, items]);

  useEffect(() => {
    const onResize = () => updateIndicator();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const setTab = (key) => {
    if (key === activeKey) return;
    setActiveKey(key);
    const params = new URLSearchParams(Array.from(searchParams?.entries() || []));
    params.set('tab', key);
    const q = params.toString();
    router.replace(`${pathname}${q ? `?${q}` : ''}`);
  };

  const onKeyDown = (e) => {
    const idx = items.findIndex((it) => it.key === activeKey);
    if (e.key === 'ArrowRight') {
      const next = items[(idx + 1) % items.length];
      setTab(next.key);
      btnRefs.current[next.key]?.focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = items[(idx - 1 + items.length) % items.length];
      setTab(prev.key);
      btnRefs.current[prev.key]?.focus();
    }
  };

  const activeItem = items.find((it) => it.key === activeKey) || items[0];

  return (
    <div className={clsx('w-full', className)}>
      <nav
        className="relative overflow-hidden"
        role="tablist"
        aria-label="Form type tabs"
        onKeyDown={onKeyDown}
        ref={navRef}
      >
        <div className="flex items-center gap-4 px-1">
          {items.map((it) => (
            <button
              key={it.key}
              ref={(el) => (btnRefs.current[it.key] = el)}
              id={`tab-${it.key}`}
              aria-controls={`panel-${it.key}`}
              type="button"
              role="tab"
              aria-selected={it.key === activeKey}
              className={clsx(
                'relative px-3 py-2 rounded-md text-sm font-medium transition-colors select-none',
                it.key === activeKey ? 'text-primary' : 'text-gray-600 hover:text-gray-800'
              )}
              onClick={() => setTab(it.key)}
            >
              {it.label}
            </button>
          ))}
        </div>

        <motion.div
          className="absolute bottom-0 left-0 h-0.5 bg-primary"
          animate={{ x: indicator.left, width: indicator.width }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ transform: 'translateX(0px)' }}
          aria-hidden="true"
        />
      </nav>

      <div className="mt-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeKey}
            id={`panel-${activeKey}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeKey}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            {activeItem?.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

Tabs.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.node.isRequired,
      content: PropTypes.node
    })
  ).isRequired,
  defaultKey: PropTypes.string,
  className: PropTypes.string
};

export default Tabs;