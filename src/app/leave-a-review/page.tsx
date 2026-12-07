import Form from "@/components/leave-a-review/Form";
import Header from "@/components/leave-a-review/Header";


const page = () => {
  return (
    <>
      <div className={`p-3 m-3 flex-1 grid grid-cols-2`}>
        <header className={`col-span-1 flex flex-col justify-center`}>
          <Header />
        </header>
        <main className={`col-span-1 flex flex-col justify-center`}>
          <Form />
        </main>
      </div>
    </>
  );
};

export default page;
