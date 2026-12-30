"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { altFromName, describeUploadError, uploadImage } from "./upload-image";

/** Puts Markdown at a position in the text and returns the length it added. */
type Insert = (position: number, markdown: string) => number;
type Job = { file: File; position: number; insert: Insert; controller: AbortController };
type Jobs = { current: Job[] };

function abortAll(jobs: Jobs) {
  for (const job of jobs.current) job.controller.abort();
  jobs.current = [];
}

/** Where a place in the text ends up after an edit: typing above it moves it along. */
function movePosition(position: number, before: string, after: string): number {
  const shortest = Math.min(before.length, after.length);
  let same = 0;
  while (same < shortest && before[same] === after[same]) same++;
  if (position <= same) return position;
  return Math.max(same, position + after.length - before.length);
}

/**
 * Uploads pictures one after another while the author keeps writing.
 */
export function useImageUploads() {
  const jobs = useRef<Job[]>([]);
  const running = useRef(false);
  const [current, setCurrent] = useState<{ name: string; percent: number; waiting: number } | null>(null);

  useEffect(() => () => abortAll(jobs), []);

  const run = async () => {
    if (running.current) return;
    running.current = true;
    for (let job = jobs.current[0]; job; job = jobs.current[0]) {
      const { file, controller, insert } = job;
      const show = (percent: number) => {
        if (!controller.signal.aborted) {
          setCurrent({ name: file.name, percent, waiting: jobs.current.length - 1 });
        }
      };
      show(0);
      try {
        const url = await uploadImage(file, controller.signal, show);
        if (controller.signal.aborted) continue;
        const { position } = job;
        const waiting = jobs.current.slice(1).map((next) => ({ next, from: next.position }));
        const added = insert(position, `![${altFromName(file.name)}](${url})`);
        // Pictures added together keep their order.
        for (const { next, from } of waiting) next.position = from >= position ? from + added : from;
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(`${file.name}: ${describeUploadError(error)}`, { duration: 8000 });
        }
      } finally {
        jobs.current = jobs.current.filter((other) => other !== job);
      }
    }
    running.current = false;
    setCurrent(null);
  };

  return {
    current,
    add(files: File[], position: number, insert: Insert) {
      if (!files.length) return;
      jobs.current.push(...files.map((file) => ({ file, position, insert, controller: new AbortController() })));
      setCurrent((shown) => shown ?? { name: files[0].name, percent: 0, waiting: jobs.current.length - 1 });
      void run();
    },
    cancel() {
      abortAll(jobs);
      setCurrent(null);
    },
    /** Call on every change of the text, so pictures land where the author wanted them. */
    followEdit(before: string, after: string) {
      for (const job of jobs.current) job.position = movePosition(job.position, before, after);
    },
  };
}
