## Application rules

- Keep task validation and filtering in a browser-safe pure module and the workspace in a focused component, so domain behavior can be tested independently.
- Load browser storage after hydration and gate writes until loading finishes; this preserves existing tasks and avoids server/client markup mismatches.
- Persist this single-user app only in localStorage; no backend is needed for its intentionally browser-local scope.
