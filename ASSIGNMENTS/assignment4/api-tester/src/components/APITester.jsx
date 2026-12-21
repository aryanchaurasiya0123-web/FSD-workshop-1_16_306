import { useRef, useState } from "react";
import "./api-tester.css";

const METHODS = ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"];
const BODY_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);

function APITester() {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState(
    "https://jsonplaceholder.typicode.com/users"
  );
  const [queryParams, setQueryParams] = useState("{}");
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}');
  const [body, setBody] = useState("");
  const [timeoutSeconds, setTimeoutSeconds] = useState(30);
  const [response, setResponse] = useState("");
  const [rawResponse, setRawResponse] = useState("");
  const [isJsonResponse, setIsJsonResponse] = useState(false);
  const [showRawResponse, setShowRawResponse] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const [responseMetrics, setResponseMetrics] = useState(null);
  const [responseHeaders, setResponseHeaders] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const controllerRef = useRef(null);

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
      setRawResponse("");
      setIsJsonResponse(false);
      setResponseMetrics(null);
      setResponseHeaders([]);
      setStatus("");
      return;
    }

    let parsedQueryParams;
    try {
      parsedQueryParams = JSON.parse(queryParams);
      if (
        !parsedQueryParams ||
        typeof parsedQueryParams !== "object" ||
        Array.isArray(parsedQueryParams) ||
        Object.values(parsedQueryParams).some(
          (value) => !["string", "number", "boolean"].includes(typeof value),
        )
      ) {
        throw new Error();
      }
    } catch {
      setError("Query parameters must be a JSON object with string, number, or boolean values.");
      setResponse("");
      setRawResponse("");
      setIsJsonResponse(false);
      setResponseMetrics(null);
      setResponseHeaders([]);
      setStatus("");
      return;
    }

    Object.entries(parsedQueryParams).forEach(([key, value]) => {
      requestUrl.searchParams.set(key, String(value));
    });

    let requestHeaders;
    try {
      const parsedHeaders = JSON.parse(headers);
      if (
        !parsedHeaders ||
        typeof parsedHeaders !== "object" ||
        Array.isArray(parsedHeaders) ||
        Object.values(parsedHeaders).some((value) => typeof value !== "string")
      ) {
        throw new Error();
      }

      requestHeaders = new Headers(parsedHeaders);
    } catch {
      setError("Headers must be a JSON object with string values and valid header names.");
      setResponse("");
      setRawResponse("");
      setIsJsonResponse(false);
      setResponseMetrics(null);
      setResponseHeaders([]);
      setStatus("");
      return;
    }

    if (!Number.isInteger(timeoutSeconds) || timeoutSeconds < 1 || timeoutSeconds > 300) {
      setError("Timeout must be between 1 and 300 seconds.");
      setResponse("");
      setRawResponse("");
      setIsJsonResponse(false);
      setResponseMetrics(null);
      setResponseHeaders([]);
      setStatus("");
      return;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutSeconds * 1000);

    setLoading(true);
    setResponse("");
    setRawResponse("");
    setIsJsonResponse(false);
    setShowRawResponse(false);
    setCopyMessage("");
    setResponseMetrics(null);
    setResponseHeaders([]);
    setStatus("");
    setError("");

    try {
      const options = {
        method: method,
        headers: requestHeaders,
      };

      if (BODY_METHODS.has(method)) {
        if (body.trim() !== "") {
          const contentType = requestHeaders.get("content-type") ?? "";
          const isJson = contentType.includes("application/json") || contentType.includes("+json");

          if (isJson) {
            try {
              JSON.parse(body);
            } catch {
              setError("The request body must be valid JSON for this Content-Type.");
              setLoading(false);
              return;
            }
          }

          options.body = body;
        }
      }

      const requestStartedAt = performance.now();
      const res = await fetch(requestUrl, {
        ...options,
        signal: controller.signal,
      });

      setStatus(`${res.status} ${res.statusText}`);
      const contentType = res.headers.get("content-type");
      setResponseHeaders(Array.from(res.headers.entries()));
      const responseText = method === "HEAD" || res.status === 204
        ? ""
        : await res.text();
      let formattedResponse = responseText;
      let canFormatJson = false;

      if (responseText && contentType?.toLowerCase().includes("json")) {
        try {
          formattedResponse = JSON.stringify(JSON.parse(responseText), null, 2);
          canFormatJson = true;
        } catch {
          formattedResponse = responseText;
        }
      }

      setResponse(formattedResponse);
      setRawResponse(responseText);
      setIsJsonResponse(canFormatJson);
      setResponseMetrics({
        durationMs: Math.round(performance.now() - requestStartedAt),
        sizeBytes: new TextEncoder().encode(responseText).length,
        contentType: contentType || "Not provided",
      });
    } catch (err) {
      if (err.name === "AbortError") {
        setError(timedOut ? `Request timed out after ${timeoutSeconds} seconds.` : "Request cancelled.");
      } else {
        setError(err.message);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
      setLoading(false);
    }
  };

  const clearAll = () => {
    setResponse("");
    setRawResponse("");
    setIsJsonResponse(false);
    setShowRawResponse(false);
    setCopyMessage("");
    setResponseMetrics(null);
    setResponseHeaders([]);
    setStatus("");
    setError("");
    setBody("");
  };

  const copyResponse = async () => {
    try {
      await navigator.clipboard.writeText(showRawResponse ? rawResponse : response);
      setCopyMessage("Response copied to clipboard.");
    } catch {
      setCopyMessage("Clipboard is unavailable or access was denied by the browser.");
    }
  };

  const displayedResponse = showRawResponse ? rawResponse : response;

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

        <div className="section">
          <label className="field" htmlFor="query-params">
            <span>Query parameters (JSON object)</span>
          </label>
          <textarea
            id="query-params"
            value={queryParams}
            onChange={(e) => setQueryParams(e.target.value)}
            placeholder={'{\n  "page": "1"\n}'}
            className="text-control code-editor"
            spellCheck="false"
          />
          <p className="field-hint">Values replace matching parameters already in the URL.</p>
        </div>

        <div className="section">
          <label className="field" htmlFor="request-headers">
            <span>Request headers (JSON object)</span>
          </label>
          <textarea
            id="request-headers"
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            placeholder={'{\n  "Authorization": "Bearer token"\n}'}
            className="text-control code-editor"
            spellCheck="false"
          />
        </div>

        {BODY_METHODS.has(method) && (
          <div className="section">
            <label className="field" htmlFor="request-body">
                <span>Request body (sent as written)</span>
            </label>
            <textarea
              id="request-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={`{
  "name": "John",
  "email": "john@example.com"
}`}
              className="text-control code-editor request-body"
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

          {loading && (
            <button
              onClick={() => controllerRef.current?.abort()}
              className="button button-secondary"
            >
              Cancel request
            </button>
          )}

          <button onClick={clearAll} className="button button-secondary" disabled={loading}>
            Clear
          </button>
        </div>

        <div className="timeout-control">
          <label className="field" htmlFor="request-timeout">
            <span>Timeout (seconds)</span>
            <input
              id="request-timeout"
              type="number"
              min="1"
              max="300"
              value={timeoutSeconds}
              onChange={(e) => setTimeoutSeconds(Number(e.target.value))}
              className="text-control"
            />
          </label>
        </div>

        {status && (
          <div className="section">
            <h2 className="section-title">Status</h2>
            <div className="status-panel">{status}</div>
            {responseMetrics && (
              <dl className="response-meta">
                <div>
                  <dt>Time</dt>
                  <dd>{responseMetrics.durationMs} ms</dd>
                </div>
                <div>
                  <dt>Size</dt>
                  <dd>{responseMetrics.sizeBytes} B</dd>
                </div>
                <div>
                  <dt>Content type</dt>
                  <dd>{responseMetrics.contentType}</dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {status && (
          <details className="response-headers">
            <summary>Response headers ({responseHeaders.length})</summary>
            {responseHeaders.length > 0 ? (
              <dl className="header-list">
                {responseHeaders.map(([name, value]) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="field-hint">No response headers were exposed by the browser.</p>
            )}
          </details>
        )}

        {error && (
          <div className="section" role="alert">
            <h2 className="section-title">Request error</h2>
            <div className="error-panel">{error}</div>
          </div>
        )}

        {response && (
          <div className="section">
            <div className="response-heading">
              <h2 className="section-title">Response</h2>
              <div className="response-actions">
                {isJsonResponse && (
                  <button
                    className="button button-secondary"
                    onClick={() => setShowRawResponse((current) => !current)}
                  >
                    {showRawResponse ? "Pretty view" : "Raw view"}
                  </button>
                )}
                <button className="button button-secondary" onClick={copyResponse}>
                  Copy response
                </button>
              </div>
            </div>
            <pre className="response-panel">{displayedResponse}</pre>
            <p className="field-hint" aria-live="polite">{copyMessage}</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default APITester;