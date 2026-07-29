"use client";

import { motion } from "framer-motion";
import { MessageCircle, Sparkles, CalendarCheck } from "lucide-react";

const bubbles = [
  { from: "patient", text: "Hi, do you have anything for a cleaning this week?" },
  {
    from: "ai",
    text: "Dr. Mehta has Thursday 4:30 PM or Friday 11:00 AM open. Which works better?",
  },
  { from: "patient", text: "Friday 11 works" },
  { from: "ai", text: "Booked — Friday 11:00 AM with Dr. Mehta. See you then!" },
];

export function HeroChatMockup() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative mx-auto w-full max-w-sm"
    >
      <div className="border-border bg-card overflow-hidden rounded-2xl border shadow-xl">
        <div className="border-border flex items-center gap-2.5 border-b px-4 py-3">
          <div className="bg-primary/10 flex size-8 items-center justify-center rounded-full">
            <MessageCircle className="text-primary size-4" />
          </div>
          <div>
            <p className="text-foreground text-sm font-medium">Patient · WhatsApp</p>
            <p className="text-muted-foreground flex items-center gap-1 text-xs">
              <Sparkles className="size-3" /> AI Receptionist active
            </p>
          </div>
        </div>

        <div className="bg-muted/30 flex flex-col gap-2.5 px-4 py-5">
          {bubbles.map((bubble, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.15, ease: "easeOut" }}
              className={
                bubble.from === "ai"
                  ? "bg-primary text-primary-foreground ml-6 rounded-2xl rounded-tl-sm px-3.5 py-2 text-sm"
                  : "bg-card text-foreground mr-6 self-end rounded-2xl rounded-tr-sm px-3.5 py-2 text-sm shadow-xs"
              }
            >
              {bubble.text}
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 1.1 }}
          className="border-border bg-card flex items-center gap-2 border-t px-4 py-3"
        >
          <CalendarCheck className="text-success size-4" />
          <p className="text-foreground text-xs font-medium">
            Added to Dr. Mehta&apos;s calendar — no receptionist involved
          </p>
        </motion.div>
      </div>

      <p className="text-muted-foreground mt-3 text-center text-xs">
        Illustrative preview — AI Receptionist ships in a later phase.
      </p>
    </motion.div>
  );
}
