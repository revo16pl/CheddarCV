# Page snapshot

```yaml
- generic [ref=e2]:
  - heading "Unexpected Application Error!" [level=2] [ref=e3]
  - heading "Cannot read properties of undefined (reading 'matchScore')" [level=3] [ref=e4]
  - generic [ref=e5]: "TypeError: Cannot read properties of undefined (reading 'matchScore') at AiAssistant (http://localhost:5173/src/components/Editor/AiAssistant.tsx?t=1769524284263:298:31) at Object.react_stack_bottom_frame (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:18509:20) at renderWithHooks (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:5654:24) at updateFunctionComponent (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:7475:21) at beginWork (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:8525:20) at runWithFiberInDEV (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:997:72) at performUnitOfWork (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:12561:98) at workLoopSync (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:12424:43) at renderRootSync (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:12408:13) at performWorkOnRoot (http://localhost:5173/node_modules/.vite/deps/react-dom_client.js?v=46b77aab:11827:37)"
  - paragraph [ref=e6]: 💿 Hey developer 👋
  - paragraph [ref=e7]:
    - text: You can provide a way better UX than this when your app throws errors by providing your own
    - code [ref=e8]: ErrorBoundary
    - text: or
    - code [ref=e9]: errorElement
    - text: prop on your route.
  - region "Notifications alt+T"
```