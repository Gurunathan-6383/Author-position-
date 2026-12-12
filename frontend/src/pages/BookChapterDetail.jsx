import ListingDetail from '../components/public/ListingDetail';

export default function BookChapterDetail() {
  return (
    <ListingDetail
      type="book_chapter"
      categoryConfig={{
        label: 'Book Chapter (Scopus Index)',
        plural: 'Book Chapter (Scopus Index)',
        publicListPath: '/book-chapter',
        publicApi: '/public/book-chapters',
      }}
    />
  );
}
