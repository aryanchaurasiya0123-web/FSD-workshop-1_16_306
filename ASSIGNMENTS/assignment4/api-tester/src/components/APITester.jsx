import { useState } from "react";
import "./api-tester.css";

const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
const BODY_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);

function APITester() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState(
    "https://jsonplaceholder.typicode.com/users"
  );
  const [body, setBody] = useState("");
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendRequest = async () => {
    let requestUrl;
    try {
      requestUrl = new URL(url.trim());
      if (!["http:", "https:"].includes(requestUrl.protocol)) {
        throw new Error();
      }
    } catch {
      setError("Enter a valid HTTP or HTTPS URL.");
      setResponse("");
      setStatus("");
      return;
    }

    setLoading(true);
    setResponse("");
    setStatus("");
    setError("");

    try {
      const options = {
        method: method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      if (BODY_METHODS.has(method)) {
        if (body.trim() !== "") {
          try {
            JSON.parse(body);
          } catch {
            setError("Invalid JSON in request body.");
            setLoading(false);
            return;
          }

          options.body = body;
        }
      }

      const res = await fetch(requestUrl, options);

      setStatus(`${res.status} ${res.statusText}`);

      const contentType = res.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();

        setResponse(JSON.stringify(data, null, 2));
      } else {
        const data = await res.text();

        setResponse(data);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setResponse("");
    setStatus("");
    setError("");
    setBody("");
  };

  return (
    <main className="app-shell">
      <section className="api-card" aria-labelledby="page-title">
        <header className="page-header">
          <p className="eyebrow">REQUEST WORKBENCH</p>
          <h1 id="page-title">API Tester</h1>

          <p className="subtitle">Test APIs directly from your browser.</p>
        </header>

        <div className="request-row">
          <label className="field method-field">
            <span>Method</span>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="text-control method-control"
            >
              {METHODS.map((httpMethod) => (
                <option key={httpMethod} value={httpMethod}>
                  {httpMethod}
                </option>
              ))}
            </select>
          </label>

          <label className="field url-field">
            <span>Request URL</span>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/resource"
              className="text-control"
            />
          </label>
        </div>

        {BODY_METHODS.has(method) && (
          <div className="section">
            <label className="field" htmlFor="request-body">
              <span>Request body</span>
            </label>
            <textarea
              id="request-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={`{
  "name": "John",
  "email": "john@example.com"
}`}
              className="text-control request-body"
            />
          </div>
        )}

        <div className="button-row">
          <button
            onClick={sendRequest}
            disabled={loading}
            className="button button-primary"
          >
            {loading ? "Sending..." : "Send Request"}
          </button>

          <button onClick={clearAll} className="button button-secondary">
            Clear
          </button>
        </div>

        {status && (
          <div className="section">
            <h2 className="section-title">Status</h2>
            <div className="status-panel">{status}</div>
          </div>
        )}

        {error && (
          <div className="section" role="alert">
            <h2 className="section-title">Request error</h2>
            <div className="error-panel">{error}</div>
          </div>
        )}

        {response && (
          <div className="section">
            <h2 className="section-title">Response</h2>
            <pre className="response-panel">{response}</pre>
          </div>
        )}
      </section>
    </main>
  );
}

export default APITester;