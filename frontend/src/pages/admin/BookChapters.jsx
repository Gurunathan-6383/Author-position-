import CategoryContentListPage from '../../components/admin/CategoryContentListPage';
import { CATEGORIES } from '../../lib/constants';

export default function AdminBookChapters() {
  return <CategoryContentListPage category={CATEGORIES.book_chapter_scopus} />;
}
