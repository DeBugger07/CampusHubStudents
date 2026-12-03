import { lazy } from 'react';

/**
 * Finds every page at src/features/<slug>/index.jsx at build time.
 * A team adds its folder and the page appears: no router or menu edits, no merge conflicts.
 */
const pageModules = import.meta.glob('../features/*/index.jsx');

// Built once at start-up (never during render), so React keeps each page's state stable.
const featureElements = Object.fromEntries(
  Object.entries(pageModules).map(([path, loadPage]) => {
    const slug = path.split('/').at(-2);
    const FeaturePage = lazy(loadPage);
    return [slug, <FeaturePage key={slug} />];
  }),
);

export function getFeatureElement(slug) {
  return featureElements[slug];
}

export function isUnitLive(slug) {
  return slug in featureElements;
}
