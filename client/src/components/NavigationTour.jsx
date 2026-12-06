import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TOUR_STEPS = [
  {
    path: "/",
    title: "Your dashboard",
    description:
      "Start here for business health, sales, stock alerts, and quick actions. The active section is highlighted in the sidebar; on a phone, use the menu button to open it.",
  },
  {
    path: "/products",
    title: "Manage your products",
    description:
      "Add and update inventory in Products. Use Import Products to add many items at once, and watch for low-stock alerts.",
  },
  {
    path: "/sales",
    title: "Record a sale",
    description:
      "Use Sales to record customer purchases. Completing a sale keeps your inventory up to date.",
  },
  {
    path: "/sales-history",
    title: "Review your activity",
    description:
      "Sales History shows previous transactions. Orders, Suppliers, and Activity are also available from the navigation menu.",
  },
];

function getTourStorageKey(user) {
  const accountId = user?.id || user?.email;
  return accountId ? `stockroom_navigation_tour:${accountId}` : null;
}

function getLocationPath(location) {
  return `${location.pathname}${location.search}${location.hash}`;
}

export default function NavigationTour() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const storageKey = getTourStorageKey(user);
  const [isOpen, setIsOpen] = useState(() => {
    if (!storageKey) return false;

    try {
      return localStorage.getItem(storageKey) !== "complete";
    } catch (error) {
      console.error("Unable to read the navigation tour preference.", error);
      return true;
    }
  });
  const [stepIndex, setStepIndex] = useState(0);
  const startLocation = useRef(getLocationPath(location));

  useEffect(() => {
    if (!isOpen) return;

    const stepPath = TOUR_STEPS[stepIndex].path;
    if (location.pathname !== stepPath) {
      navigate(stepPath, { replace: true });
    }
  }, [isOpen, location.pathname, navigate, stepIndex]);

  const closeTour = useCallback(() => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, "complete");
      } catch (error) {
        console.error("Unable to save the navigation tour preference.", error);
      }
    }

    setIsOpen(false);
    setStepIndex(0);
    if (getLocationPath(location) !== startLocation.current) {
      navigate(startLocation.current, { replace: true });
    }
  }, [location, navigate, storageKey]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeTour();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeTour, isOpen]);

  if (!isOpen) return null;

  const step = TOUR_STEPS[stepIndex];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="navigation-tour-title"
        aria-describedby="navigation-tour-description"
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 text-white shadow-2xl sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-cyan-400">
              Quick tour · {stepIndex + 1} of {TOUR_STEPS.length}
            </p>
            <h2 id="navigation-tour-title" className="mt-2 text-2xl font-bold">
              {step.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeTour}
            className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            Skip tour
          </button>
        </div>

        <p
          id="navigation-tour-description"
          className="min-h-16 leading-7 text-slate-300"
        >
          {step.description}
        </p>

        <div className="mt-6 flex gap-2" aria-hidden="true">
          {TOUR_STEPS.map((tourStep, index) => (
            <span
              key={tourStep.path}
              className={`h-1.5 flex-1 rounded-full ${
                index <= stepIndex ? "bg-cyan-400" : "bg-slate-700"
              }`}
            />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStepIndex((current) => current - 1)}
            disabled={stepIndex === 0}
            className="rounded-lg px-4 py-2 font-semibold text-slate-300 hover:bg-slate-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIndex === TOUR_STEPS.length - 1) {
                closeTour();
              } else {
                setStepIndex((current) => current + 1);
              }
            }}
            className="rounded-lg bg-cyan-400 px-5 py-2 font-bold text-slate-950 hover:bg-cyan-300 focus:outline-none focus:ring-2 focus:ring-white"
          >
            {stepIndex === TOUR_STEPS.length - 1 ? "Finish tour" : "Next"}
          </button>
        </div>
      </section>
    </div>
  );
}
