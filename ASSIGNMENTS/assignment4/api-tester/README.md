# API Tester

A browser-based HTTP request workbench built with React and Vite.

## Features

- Send `GET`, `HEAD`, `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS` requests.
- Add query parameters as a JSON object. Values replace matching parameters in the URL.
- Configure request headers as a JSON object whose values are strings.
- Send request bodies as written. Bodies with a JSON content type are validated as JSON.
- Set a request timeout from 1 to 300 seconds, or cancel an in-progress request.
- Inspect the response status, elapsed time, body size, content type, and browser-visible headers.
- Switch valid JSON responses between formatted and raw views, and copy the displayed response.

## Run locally

From this directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To check the project or create a production build:

```sh
npm run lint
npm run build
```

## Browser and security notes

Requests are sent directly from your browser to the selected endpoint. The endpoint must allow the request origin through its CORS policy; this app does not proxy or bypass CORS restrictions. Browsers may also hide response headers unless the server exposes them.

Request headers and bodies stay in the current page and are not saved by this app. Use care with credentials: requests go directly to the endpoint, and browser extensions or the target service may still access them.
