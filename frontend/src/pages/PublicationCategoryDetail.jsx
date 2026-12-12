import ListingDetail from '../components/public/ListingDetail';
import { CATEGORIES } from '../lib/constants';

export default function PublicationCategoryDetail({ categoryKey }) {
  const category = CATEGORIES[categoryKey];
  const config = {
    label: category.label,
    plural: category.label,
    publicListPath: category.publicDetailBase,
    publicApi: `/public/publications/${category.key}`,
  };
  return <ListingDetail type="research_paper" categoryConfig={config} />;
}
