'use client';

import { BiErrorAlt } from "react-icons/bi";
import { useActionState, useEffect } from "react";
import { submitForm } from "./action";
import Radio from "./Radio";
import type { prevState } from "@/lib/types";
import { toast } from "@/components/ui/toast";

const label = "mb-2 block text-label font-semibold text-ink";

const field =
  "w-full rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-base text-ink placeholder:text-gray-400 transition-[border-color,background-color,box-shadow] duration-150 ease-out hover:border-gray-300 focus:border-accent focus:bg-white focus:outline-none focus:ring-4 focus:ring-purple-600/15 dark:border-white/11 dark:bg-[#11131a] dark:placeholder:text-[#8589a0] dark:hover:border-white/22 dark:focus:border-accent dark:focus:bg-[#1a1d28] dark:focus:ring-accent/22";

const ratings = [1, 2, 3, 4, 5];

const Form = () => {
  const iniState: prevState = {
    errType: null,
    state: false,
    message: '',
    data: null
  };
  const [state, action] = useActionState(submitForm, iniState);

  useEffect(() => {
    if (state.errType === "validation") {
      toast.add({
        title: "Validation Error",
        description: state.message,
        type: "error",
      });
    }
    if (state.errType === "dbFailure") {
      toast.add({
        title: "Database Error",
        description: state.message,
        type: "error",
      });
    }
    if (state.errType === "dbSuccess") {
      toast.add({
        title: "Success",
        description: state.message,
        type: "success",
      });
    }
  }, [state]);

  return (
    <div className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] dark:border-white/8 dark:bg-[#161821] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_18px_48px_-16px_rgba(0,0,0,0.65)] sm:p-8">
      <form action={action} className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="your_name" className={label}>
            Your name
          </label>
          <input
            type="text"
            name="name"
            id="your_name"
            autoComplete="name"
            defaultValue={state.values?.name ?? ""}
            className={field}
          />
          <p className="mt-1 text-sm text-red-600 dark:text-red-500 min-h-3.5 p-1 flex items-center justify-start">
            {state.fieldErrors?.name?.[0] && (
              <span className="inline-flex items-center gap-1">
                <BiErrorAlt aria-hidden />
                {state.fieldErrors.name[0]}
              </span>
            )}
          </p>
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
            defaultValue={state.values?.role ?? ""}
            className={field}
          />
          <p className="mt-1 text-sm text-red-600 dark:text-red-500 min-h-3.5 p-1 flex items-center justify-start">
            {state.fieldErrors?.role?.[0] && (
              <span className="inline-flex items-center gap-1">
                <BiErrorAlt aria-hidden />
                {state.fieldErrors.role[0]}
              </span>
            )}
          </p>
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
                defaultChecked={state.values?.rating === String(n)}
              />
            ))}
          </div>
          <p className="mt-1 text-sm text-red-600 dark:text-red-500 min-h-3.5 p-1 flex items-center justify-start">
            {state.fieldErrors?.rating?.[0] && (
              <span className="inline-flex items-center gap-1">
                <BiErrorAlt aria-hidden />
                {state.fieldErrors.rating[0]}
              </span>
            )}
          </p>
        </fieldset>

        <div className="sm:col-span-2">
          <label htmlFor="review" className={label}>
            Your review
          </label>
          <textarea
            name="review"
            id="review"
            rows={5}
            defaultValue={state.values?.review ?? ""}
            className={`${field} resize-y`}
          />
          <p className="mt-1 text-sm text-red-600 dark:text-red-500 min-h-3.5 p-1 flex items-center justify-start">
            {state.fieldErrors?.review?.[0] && (
              <span className="inline-flex items-center gap-1">
                <BiErrorAlt aria-hidden />
                {state.fieldErrors.review[0]}
              </span>
            )}
          </p>
        </div>

        <button
          type="submit"
          className="rounded-lg bg-ink py-3 text-base font-semibold text-ink-inverse transition-[background-color,transform] duration-150 ease-out hover:bg-ink/82 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:col-span-2"
        >
          Submit your review
        </button>
      </form>
    </div>
  );
};

export default Form;
