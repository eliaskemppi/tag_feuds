"use client";

import { useEffect } from "react";

export default function DebugDB() {
  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/debug-db");
      const data = await res.json();
      console.log("DB data:", data);
    };

    fetchData();
  }, []);

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold">Check the console to see DB contents</h1>
    </div>
  );
}