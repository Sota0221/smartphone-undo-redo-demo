"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Member } from "@/lib/lottery";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface LotteryMachineProps {
  members: Member[];
  onComplete: (results: Member[]) => void;
  isShuffling: boolean;
}

export function LotteryMachine({ members, onComplete, isShuffling }: LotteryMachineProps) {
  const [displayMember, setDisplayMember] = useState<Member | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isShuffling && members.length > 0) {
      interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * members.length);
        setDisplayMember(members[randomIndex]);
      }, 80);
    } else {
      setDisplayMember(null);
    }

    return () => clearInterval(interval);
  }, [isShuffling, members]);

  return (
    <div className="relative w-full max-w-2xl mx-auto py-12">
      <AnimatePresence mode="wait">
        {isShuffling ? (
          <motion.div
            key="shuffling"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="flex flex-col items-center justify-center space-y-6"
          >
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-widest animate-pulse">
              Shuffling...
            </div>
            {displayMember && (
              <Card className="glass-card w-full p-12 flex flex-col items-center justify-center space-y-4">
                <div className="text-6xl font-bold presentation-text text-gradient">
                  {displayMember.name}
                </div>
                <Badge variant="secondary" className="text-xl px-4 py-1">
                  {displayMember.grade}
                </Badge>
              </Card>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <div className="text-muted-foreground text-lg italic">
              Ready to determine the future.
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
