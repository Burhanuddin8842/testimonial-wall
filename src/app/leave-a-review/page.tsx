import Form from "@/components/leave-a-review/Form";
import Header from "@/components/leave-a-review/Header";

const page = () => {
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:gap-16">
      <Header />
      <Form />
    </main>
  );
};

export default page;
