import { memo } from "react";
import { motion } from "framer-motion";

interface ProgressBarProps {
  current: number;
  total: number;
}

const SECTION_LABELS = ["Understanding You", "Your Eating Rhythm", "Building Your Plan"];

const ProgressBar = ({ current, total }: ProgressBarProps) => {
  const safeTotal = Math.max(total, 1);
  const ratio = Math.min(Math.max(current / safeTotal, 0), 1);
  // Determine the current section index (0, 1, or 2)
  const sectionIndex = Math.min(Math.floor(ratio * 3), 2);

  // For each of the 3 segments, calculate fill percentage (0-100)
  const segmentFills = [0, 1, 2].map((i) => {
    const segStart = i / 3;
    const segEnd = (i + 1) / 3;
    if (ratio <= segStart) return 0;
    if (ratio >= segEnd) return 100;
    return ((ratio - segStart) / (segEnd - segStart)) * 100;
  });

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex items-center gap-1.5">
        {segmentFills.map((fill, i) => (
          <div key={i} className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-hero"
              initial={false}
              animate={{ width: `${fill}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs font-body text-muted-foreground text-left">
        {SECTION_LABELS[sectionIndex]}
      </p>
    </div>
  );
};

export default memo(ProgressBar);
