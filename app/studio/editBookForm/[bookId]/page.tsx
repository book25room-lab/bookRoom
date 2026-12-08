import AddBookFormPage from "../../addBookForm/page";

interface EditBookFormProps {
  params: Promise<{
    bookId: string;
  }>;
}

const EditBookForm = async ({ params }: EditBookFormProps) => {
  const { bookId } = await params;

  console.log(bookId);

  return (
    <main>
      <AddBookFormPage />
    </main>
  );
};

export default EditBookForm;
