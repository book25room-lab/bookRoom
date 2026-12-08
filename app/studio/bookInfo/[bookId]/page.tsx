interface BookInfoProps {
  params: Promise<{
    bookId: string;
  }>;
}

const BookInfo = async ({ params }: BookInfoProps) => {
  const { bookId } = await params;

  console.log(bookId);

  return <main>{bookId}</main>;
};

export default BookInfo;
