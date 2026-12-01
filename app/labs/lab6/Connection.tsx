"use client";

import { useState } from "react";
import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Connection() {
  const [status, setStatus] = useState<unknown>(null);

  const readStatus = async () => {
    try {
      const response = await axios.get(`${HTTP_SERVER}/lab6/connection`);
      setStatus(response.data);
    } catch {
      setStatus({ error: "Could not reach the server." });
    }
  };

  return (
    <div id="wd-lab6-connection">
      <h3>MongoDB connection</h3>
      <p>
        Students set <code>DATABASE_CONNECTION_STRING</code> on Express. This demo checks the
        server&apos;s database connection status.
      </p>
      <button
        type="button"
        id="wd-read-connection-status"
        onClick={() => void readStatus()}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Read connection status
      </button>
      {status !== null && <pre>{JSON.stringify(status, null, 2)}</pre>}
    </div>
  );
}
