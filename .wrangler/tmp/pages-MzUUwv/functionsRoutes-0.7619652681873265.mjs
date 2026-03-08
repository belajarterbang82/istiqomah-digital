import { onRequestOptions as __api_claude_js_onRequestOptions } from "D:\\Project Adt82\\Project Istiqomah\\functions\\api\\claude.js"
import { onRequestPost as __api_claude_js_onRequestPost } from "D:\\Project Adt82\\Project Istiqomah\\functions\\api\\claude.js"

export const routes = [
    {
      routePath: "/api/claude",
      mountPath: "/api",
      method: "OPTIONS",
      middlewares: [],
      modules: [__api_claude_js_onRequestOptions],
    },
  {
      routePath: "/api/claude",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_claude_js_onRequestPost],
    },
  ]