
const Form = () => {
  return (
    <>
    <div className={`flex justify-center items-center`}>
      <div className={`p-3 rounded-xl border border-gray-300 bg-white shadow min-w-[98%] p-3`}>
        <form action="" className={`grid grid-cols-2`}>
          <div className={`col-span-1`}>
            <label htmlFor="your_name" className={`font-bold text-lg`}>
              Your name
            </label>
            <br />
            <input type="text" name="" id="your_name" className={`w-[98%] p-3 bg-gray-50 rounded border border-gray-200`} />
          </div>



          <div className={`col-span-1`}>
            <label htmlFor="role_or_company" className={`font-bold text-lg`}>
              Role or Company
            </label>
            <br />
            <input type="text" name="" id="role_or_company" className={`w-[98%] p-3 bg-gray-50 rounded border border-gray-200`} />
          </div>
        </form>
      </div>
    </div>
    </>
  )
}

export default Form