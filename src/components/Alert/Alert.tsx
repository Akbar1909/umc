import toast from "react-hot-toast";
import { twMerge } from "tailwind-merge";

import Show from "../Show";
import {
  AlertCircleIcon,
  CheckIcon,
  ClosedCaption,
  FileWarning,
  MagnetIcon,
  XIcon,
} from "lucide-react";

type AlertType = "error" | "warning" | "success" | "info" | "neutral";

interface AlertProps {
  message: string;
  description?: string;
  type: AlertType;
  soft?: boolean;
  id: string;
  onUpgrade?: () => void;
  onLearnMore?: () => void;
}

/**
 * Alert component used internally by notify() to render custom toast messages.
 *
 * @component
 *
 * @param {Object} props
 * @param {string} props.message - Main alert message.
 * @param {string} [props.description] - Optional longer description text.
 * @param {'error' | 'warning' | 'success' | 'info' | 'neutral'} props.type - Alert type.
 * @param {boolean} [props.soft] - Whether to render a soft version of the alert.
 * @param {string} props.id - Toast ID passed by react-hot-toast.
 * @param {() => void} [props.onUpgrade] - Optional handler for "Upgrade" CTA.
 * @param {() => void} [props.onLearnMore] - Optional handler for "Learn more" CTA.
 *
 * @returns {JSX.Element}
 */
const Alert = ({ message, description, type, soft, onUpgrade }: AlertProps) => {
  const configs = {
    error: {
      solid: "bg-red-500 text-white",
      soft: "bg-red-100 text-red-900",
      icon: <FileWarning color="white" width={16} height={16} />,
    },
    warning: {
      solid: "bg-orange-500 text-white",
      soft: "bg-orange-100 text-orange-900",
      icon: <AlertCircleIcon width={16} height={16} />,
    },
    success: {
      solid: "bg-green-500 text-white",
      soft: "bg-green-100 text-green-900",
      icon: <CheckIcon color="white" width={16} height={16} />,
    },
    info: {
      solid: "bg-blue-500 text-white",
      soft: "bg-blue-100 text-blue-900",
      icon: <FileWarning width={16} height={16} />,
    },
    neutral: {
      solid: "bg-gray-500 text-white",
      soft: "bg-gray-100 text-gray-900",
      icon: (
        <MagnetIcon
          width={16}
          height={16}
          className={soft ? "text-gray-500" : ""}
        />
      ),
    },
  };

  const config = configs[type];

  const withMessage = typeof message === "string";
  const withDescription = typeof description === "string";

  const withOnUpgrade = typeof onUpgrade === "function";

  return (
    <div
      className={twMerge(
        "rounded-8 py-2 px-2.5 min-w-[320px] max-w-md",
        type === "success" && "bg-green-500",
        type === "error" && "bg-red-500",
        type === "warning" && "bg-warning-base",
        type === "info" && "bg-information-base",
        type === "neutral" && "bg-faded-base"
      )}
    >
      <Show when={!withDescription}>
        <div className="flex items-center gap-x-2">
          {config.icon}

          <p className="text-white font-medium text-sm mb-0">{message}</p>

          {/* <Show when={withOnUpgrade}></Show> */}

          <button
            type="button"
            className={twMerge(!withOnUpgrade && "ml-auto")}
          >
            <XIcon color="white" />
          </button>
        </div>
      </Show>
      <Show when={withMessage && withDescription}>
        <div className="flex flex-col gap-y-1">
          <div className="flex items-center gap-x-2">
            {config.icon}

            <p className="text-white font-medium">{message}</p>

            {/* <Show when={withOnUpgrade}></Show> */}

            <button
              type="button"
              className={twMerge(!withOnUpgrade && "ml-auto")}
            >
              <XIcon className="[&_path]:fill-static-white" />
            </button>
          </div>

          <p className="text-white font-medium">{description}</p>
        </div>
      </Show>
    </div>
  );
};

export default Alert;

/**
 * Main notify API.
 *
 * @property {NotifyFunction} error    - Show an error alert.
 * @property {NotifyFunction} warning  - Show a warning alert.
 * @property {NotifyFunction} success  - Show a success alert.
 * @property {NotifyFunction} info     - Show an informational alert.
 * @property {NotifyFunction} neutral  - Show a neutral gray alert.
 */
export const notify = {
  error: (
    msg: string,
    desc?: string,
    onUpgrade?: () => void,
    onLearnMore?: () => void
  ) =>
    toast.custom((t) => (
      <Alert
        type="error"
        message={msg}
        description={desc}
        onUpgrade={onUpgrade}
        onLearnMore={onLearnMore}
        id={t.id}
      />
    )),

  warning: (
    msg: string,
    desc?: string,
    onUpgrade?: () => void,
    onLearnMore?: () => void
  ) =>
    toast.custom((t) => (
      <Alert
        type="warning"
        message={msg}
        description={desc}
        onUpgrade={onUpgrade}
        onLearnMore={onLearnMore}
        id={t.id}
      />
    )),

  success: (
    msg: string,
    desc?: string,
    onUpgrade?: () => void,
    onLearnMore?: () => void
  ) =>
    toast.custom((t) => (
      <Alert
        type="success"
        message={msg}
        description={desc}
        onUpgrade={onUpgrade}
        onLearnMore={onLearnMore}
        id={t.id}
      />
    )),

  info: (
    msg: string,
    desc?: string,
    onUpgrade?: () => void,
    onLearnMore?: () => void
  ) =>
    toast.custom((t) => (
      <Alert
        type="info"
        message={msg}
        description={desc}
        onUpgrade={onUpgrade}
        onLearnMore={onLearnMore}
        id={t.id}
      />
    )),

  neutral: (
    msg: string,
    desc?: string,
    onUpgrade?: () => void,
    onLearnMore?: () => void
  ) =>
    toast.custom((t) => (
      <Alert
        type="neutral"
        message={msg}
        description={desc}
        onUpgrade={onUpgrade}
        onLearnMore={onLearnMore}
        id={t.id}
      />
    )),
};
