import { AiFillStar } from "react-icons/ai";

const Radio = ({
  label_text,
  radio_id,
  value,
  defaultChecked = false,
}: {
  label_text: string;
  radio_id: string;
  value: number;
  defaultChecked?: boolean;
}) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 transition-[border-color,box-shadow,background-color,transform] duration-150 ease-out hover:border-gray-300 active:scale-[0.97] has-checked:border-green-500 has-checked:bg-white has-checked:shadow-md has-checked:shadow-green-200 has-checked:hover:border-green-500 has-focus-visible:ring-4 has-focus-visible:ring-purple-600/20 dark:border-white/11 dark:bg-[#11131a] dark:hover:border-white/22 dark:has-checked:border-emerald-400/80 dark:has-checked:bg-[#172420] dark:has-checked:shadow-[0_6px_20px_-6px_rgba(52,211,153,0.3)] dark:has-checked:hover:border-emerald-400/80 dark:has-focus-visible:ring-accent/25">
      <input
        type="radio"
        name="rating"
        id={radio_id}
        value={value}
        defaultChecked={defaultChecked}
        className="sr-only"
      />
      <label
        htmlFor={radio_id}
        className="flex cursor-pointer items-center justify-center gap-1.5 py-3 text-base font-semibold tabular-nums text-ink"
      >
        <AiFillStar aria-hidden className="text-lg text-amber-400" />
        {label_text}
        <span className="sr-only"> stars</span>
      </label>
    </div>
  );
};

export default Radio;
