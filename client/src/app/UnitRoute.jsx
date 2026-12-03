import { useParams } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { findUnit } from '../config/units';
import { EmptyState } from '../components/ui';
import { UnitSpecPage } from '../components/UnitSpecPage';
import { getFeatureElement } from './featureRegistry';

/** Decides what /:slug shows: the team's real page, or the spec page if not built yet. */
export function UnitRoute({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug ?? params.slug;
  const featureElement = getFeatureElement(slug);

  if (featureElement) {
    return featureElement;
  }

  const unit = findUnit(slug);
  if (unit) {
    return <UnitSpecPage unit={unit} />;
  }

  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description={`There is no unit called "${slug}".`}
    />
  );
}
