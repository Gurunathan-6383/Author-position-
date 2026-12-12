import CategoryContentListPage from '../../components/admin/CategoryContentListPage';
import { CATEGORIES } from '../../lib/constants';

export default function CategoryPublications({ categoryKey }) {
  const category = CATEGORIES[categoryKey];
  return <CategoryContentListPage category={category} />;
}
