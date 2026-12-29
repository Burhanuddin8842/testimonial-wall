'use client';
import { submitForm } from "./action";
import Radio from "./Radio";

const label = "mb-2 block text-label font-semibold text-ink";

const field =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-base text-ink placeholder:text-gray-400 transition-[border-color,background-color,box-shadow] duration-150 ease-out hover:border-gray-300 focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-600/15";

const ratings = [1, 2, 3, 4, 5];

const Form = () => {
  
  return (
    <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] sm:p-8">
      <form action={submitForm} className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="your_name" className={label}>
            Your name
          </label>
          <input
            type="text"
            name="name"
            id="your_name"
            autoComplete="name"
            required
            className={field}
          />
        </div>

        <div>
          <label htmlFor="role_or_company" className={label}>
            Role or company
          </label>
          <input
            type="text"
            name="role"
            id="role_or_company"
            autoComplete="organization-title"
            className={field}
          />
        </div>

        <fieldset className="sm:col-span-2">
          <legend className={label}>Rating</legend>
          <div className="grid grid-cols-5 gap-2">
            {ratings.map((n) => (
              <Radio
                key={n}
                label_text={`${n}`}
                radio_id={`${n}-star-rating`}
                value={n}
              />
            ))}
          </div>
        </fieldset>

        <div className="sm:col-span-2">
          <label htmlFor="review" className={label}>
            Your review
          </label>
          <textarea
            name="review"
            id="review"
            rows={5}
            required
            className={`${field} resize-y`}
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-ink py-3 text-base font-semibold text-white transition-[background-color,transform] duration-150 ease-out hover:bg-black/80 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:col-span-2"
        >
          Submit your review
        </button>
      </form>
    </div>
  );
};

export default Form;
