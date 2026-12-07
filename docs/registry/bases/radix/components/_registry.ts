import type { Registry } from "shadcn/schema";

export const components: Registry["items"] = [
  {
    name: "access-gate",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/copy-button",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/access-gate.tsx", type: "registry:component" },
      { path: "components/access-gate-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "action-menu",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/dropdown-menu"],
    files: [
      { path: "components/action-menu.tsx", type: "registry:component" },
      { path: "components/action-menu-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "activity-timeline",
    type: "registry:component",
    registryDependencies: [
      "@ui/empty-state",
      "@ui/local-time",
      "@ui/timeline",
      "@ui/view-state",
    ],
    files: [
      { path: "components/activity-timeline.tsx", type: "registry:component" },
      {
        path: "components/activity-timeline-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "amount",
    type: "registry:component",
    registryDependencies: ["@ui/money-core", "@ui/skeleton"],
    files: [
      { path: "components/amount.tsx", type: "registry:component" },
      { path: "components/amount-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "animated-number",
    type: "registry:component",
    dependencies: ["@number-flow/react"],
    files: [
      { path: "components/animated-number.tsx", type: "registry:component" },
      {
        path: "components/animated-number-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "app-shell",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/app-sidebar",
      "@ui/button",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/app-shell.tsx", type: "registry:component" },
      { path: "components/app-shell-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "app-sidebar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/hint",
      "@ui/icon-button",
      "@ui/input",
      "@ui/sheet",
      "@ui/skeleton",
      "@ui/use-mobile",
    ],
    files: [
      { path: "components/app-sidebar.tsx", type: "registry:component" },
      { path: "components/app-sidebar-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "asset-grid",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-menu",
      "@ui/checkbox",
      "@ui/format-bytes",
      "@ui/segmented-control",
      "@ui/select-all-bar",
      "@ui/use-range-select",
      "@ui/view-state",
    ],
    files: [
      { path: "components/asset-grid.tsx", type: "registry:component" },
      { path: "components/asset-grid-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "auth-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/retry-notice",
      "@ui/view-state",
    ],
    files: [
      { path: "components/auth-layout.tsx", type: "registry:component" },
      { path: "components/auth-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "badge-overflow",
    type: "registry:component",
    registryDependencies: ["@ui/badge", "@ui/popover"],
    files: [
      { path: "components/badge-overflow.tsx", type: "registry:component" },
      {
        path: "components/badge-overflow-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "batch-run-logic",
    type: "registry:component",
    files: [
      { path: "components/batch-run-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "blocker-list",
    type: "registry:component",
    registryDependencies: ["@ui/blocker-logic"],
    files: [
      { path: "components/blocker-list.tsx", type: "registry:component" },
    ],
  },
  {
    name: "blocker-logic",
    type: "registry:component",
    files: [
      { path: "components/blocker-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "breadcrumb-trail",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/breadcrumb",
      "@ui/button",
      "@ui/dropdown-menu",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/breadcrumb-trail.tsx", type: "registry:component" },
      {
        path: "components/breadcrumb-trail-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "breakdown-list",
    type: "registry:component",
    registryDependencies: [
      "@ui/empty-state",
      "@ui/hint",
      "@ui/percent-text",
      "@ui/segment-bar",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/breakdown-list.tsx", type: "registry:component" },
      {
        path: "components/breakdown-list-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "busy-line",
    type: "registry:component",
    files: [{ path: "components/busy-line.tsx", type: "registry:component" }],
  },
  {
    name: "callout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge"],
    files: [{ path: "components/callout.tsx", type: "registry:component" }],
  },
  {
    name: "canvas-viewport",
    type: "registry:component",
    registryDependencies: [
      "@ui/use-editor-shortcuts",
      "@ui/use-zoom-pan",
      "@ui/zoom-controls",
    ],
    files: [
      { path: "components/canvas-viewport.tsx", type: "registry:component" },
      {
        path: "components/canvas-viewport-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "change-diff",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button"],
    files: [
      { path: "components/change-diff.tsx", type: "registry:component" },
      { path: "components/change-diff-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "chat-timeline",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/format-bytes",
      "@ui/icon-button",
      "@ui/local-time",
      "@ui/spinner",
    ],
    files: [
      { path: "components/chat-timeline.tsx", type: "registry:component" },
      { path: "components/chat-timeline-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "checkbox-list",
    type: "registry:component",
    registryDependencies: ["@ui/checkbox", "@ui/use-range-select"],
    files: [
      { path: "components/checkbox-list.tsx", type: "registry:component" },
    ],
  },
  {
    name: "checkbox-tree",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/checkbox",
      "@ui/input",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/checkbox-tree.tsx", type: "registry:component" },
      { path: "components/checkbox-tree-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "code-block",
    type: "registry:component",
    registryDependencies: ["@ui/copy-button"],
    files: [{ path: "components/code-block.tsx", type: "registry:component" }],
  },
  {
    name: "code-editor",
    type: "registry:component",
    dependencies: [
      "@codemirror/lang-javascript",
      "@codemirror/lang-json",
      "@codemirror/language",
      "@codemirror/view",
      "@lezer/highlight",
      "@uiw/react-codemirror",
      "next-themes",
    ],
    registryDependencies: [
      "@ui/button",
      "@ui/code-editor-aria",
      "@ui/dialog",
      "@ui/label",
    ],
    files: [{ path: "components/code-editor.tsx", type: "registry:component" }],
  },
  {
    name: "code-editor-aria",
    type: "registry:component",
    files: [
      { path: "components/code-editor-aria.ts", type: "registry:component" },
    ],
  },
  {
    name: "collapse",
    type: "registry:component",
    files: [{ path: "components/collapse.tsx", type: "registry:component" }],
  },
  {
    name: "color-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/color-logic",
      "@ui/field",
      "@ui/hint",
      "@ui/number-field",
      "@ui/text-field",
    ],
    files: [{ path: "components/color-field.tsx", type: "registry:component" }],
  },
  {
    name: "color-logic",
    type: "registry:component",
    files: [{ path: "components/color-logic.ts", type: "registry:component" }],
  },
  {
    name: "column-mapper",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/select-field",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/column-mapper.tsx", type: "registry:component" },
      { path: "components/column-mapper-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "column-picker",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/dropdown-menu"],
    files: [
      { path: "components/column-picker.tsx", type: "registry:component" },
      { path: "components/column-picker-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "combobox",
    type: "registry:component",
    dependencies: ["cmdk", "lucide-react"],
    registryDependencies: [
      "@ui/command",
      "@ui/hint",
      "@ui/option-card",
      "@ui/popover",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/combobox.tsx", type: "registry:component" },
      { path: "components/combobox-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "confirm-dialog",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/alert-dialog",
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/field-shell",
      "@ui/input",
      "@ui/label",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/outcome-panel",
      "@ui/text-presets",
      "@ui/textarea",
      "@ui/use-outcome-flow",
    ],
    files: [
      { path: "components/confirm-dialog.tsx", type: "registry:component" },
    ],
  },
  {
    name: "copy-button",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/icon-button", "@ui/tooltip"],
    files: [{ path: "components/copy-button.tsx", type: "registry:component" }],
  },
  {
    name: "countdown",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge", "@ui/relative-time"],
    files: [
      { path: "components/countdown.tsx", type: "registry:component" },
      { path: "components/countdown-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "credential-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/card",
      "@ui/confirm-dialog",
      "@ui/empty-state",
      "@ui/list-row",
      "@ui/relative-time",
      "@ui/use-focus-after-removal",
      "@ui/view-state",
    ],
    files: [
      { path: "components/credential-list.tsx", type: "registry:component" },
      {
        path: "components/credential-list-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "cursor-pager",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/select"],
    files: [
      { path: "components/cursor-pager.tsx", type: "registry:component" },
    ],
  },
  {
    name: "dashboard-layout",
    type: "registry:component",
    dependencies: [" : ", "lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/app-sidebar",
      "@ui/busy-line",
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/live-indicator",
      "@ui/page-header",
      "@ui/relative-time",
      "@ui/retry-notice",
      "@ui/scroll-spy-nav",
      "@ui/section-card",
      "@ui/skeleton",
      "@ui/stat-tile",
      "@ui/view-state",
    ],
    files: [
      { path: "components/dashboard-layout.tsx", type: "registry:component" },
      {
        path: "components/dashboard-layout-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "data-table",
    type: "registry:component",
    dependencies: ["@tanstack/react-table", "lucide-react"],
    registryDependencies: [
      "@ui/checkbox",
      "@ui/hint",
      "@ui/query-wide-selection",
      "@ui/table",
      "@ui/table-columns",
      "@ui/use-range-select",
    ],
    files: [
      { path: "components/data-table.tsx", type: "registry:component" },
      { path: "components/data-table-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "date-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/calendar",
      "@ui/field-shell",
      "@ui/form-field",
      "@ui/icon-button",
      "@ui/popover",
    ],
    files: [
      { path: "components/date-field.tsx", type: "registry:component" },
      { path: "components/date-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "date-range-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/date-range-logic",
      "@ui/date-time-picker",
      "@ui/form-field",
      "@ui/segmented-control",
    ],
    files: [
      { path: "components/date-range-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "date-range-logic",
    type: "registry:component",
    files: [
      { path: "components/date-range-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "date-time-picker",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/calendar",
      "@ui/datetime-math",
      "@ui/hint",
      "@ui/popover",
      "@ui/time-picker",
    ],
    files: [
      { path: "components/date-time-picker.tsx", type: "registry:component" },
    ],
  },
  {
    name: "datetime-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/date-time-picker",
      "@ui/form-field",
      "@ui/time-picker",
    ],
    files: [
      { path: "components/datetime-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "datetime-math",
    type: "registry:component",
    registryDependencies: ["@ui/zoned-datetime"],
    files: [
      { path: "components/datetime-math.ts", type: "registry:component" },
    ],
  },
  {
    name: "delta-badge",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge", "@ui/money-core", "@ui/skeleton"],
    files: [
      { path: "components/delta-badge.tsx", type: "registry:component" },
      { path: "components/delta-badge-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "detail-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/button",
      "@ui/callout",
      "@ui/disabled-reason",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/page-header",
      "@ui/section-tabs-nav",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/detail-layout.tsx", type: "registry:component" },
      { path: "components/detail-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "disabled-reason",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/hint"],
    files: [
      { path: "components/disabled-reason.tsx", type: "registry:component" },
    ],
  },
  {
    name: "donut-chart",
    type: "registry:component",
    registryDependencies: ["@ui/hint", "@ui/percent-text", "@ui/skeleton"],
    files: [
      { path: "components/donut-chart.tsx", type: "registry:component" },
      { path: "components/donut-chart-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "draft-logic",
    type: "registry:component",
    files: [{ path: "components/draft-logic.ts", type: "registry:component" }],
  },
  {
    name: "editor-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/error-summary",
      "@ui/layout-tokens",
      "@ui/leave-guard-logic",
      "@ui/loading-button",
      "@ui/page-header",
      "@ui/scroll-spy-nav",
      "@ui/section-card",
      "@ui/skeleton",
      "@ui/unsaved-bar",
      "@ui/use-unsaved-leave-guard",
      "@ui/view-state",
    ],
    files: [
      { path: "components/editor-layout.tsx", type: "registry:component" },
      { path: "components/editor-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "email-preview",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/code-block",
      "@ui/empty-state",
      "@ui/meta-list",
      "@ui/segmented-control",
      "@ui/toggle-group",
      "@ui/view-state",
    ],
    files: [
      { path: "components/email-preview.tsx", type: "registry:component" },
      { path: "components/email-preview-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "empty-state",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge", "@ui/button"],
    files: [{ path: "components/empty-state.tsx", type: "registry:component" }],
  },
  {
    name: "entity-avatar",
    type: "registry:component",
    registryDependencies: ["@ui/avatar", "@ui/image-preview-context"],
    files: [
      { path: "components/entity-avatar.tsx", type: "registry:component" },
      { path: "components/entity-avatar-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "entity-identity",
    type: "registry:component",
    registryDependencies: ["@ui/copy-button", "@ui/entity-avatar", "@ui/hint"],
    files: [
      { path: "components/entity-identity.tsx", type: "registry:component" },
    ],
  },
  {
    name: "error-summary",
    type: "registry:component",
    registryDependencies: ["@ui/callout"],
    files: [
      { path: "components/error-summary.tsx", type: "registry:component" },
      { path: "components/error-summary-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "external-image-thumb",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/skeleton"],
    files: [
      {
        path: "components/external-image-thumb.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "field-shell",
    type: "registry:component",
    dependencies: ["lucide-react"],
    files: [{ path: "components/field-shell.tsx", type: "registry:component" }],
  },
  {
    name: "file-dropzone",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button"],
    files: [
      { path: "components/file-dropzone.tsx", type: "registry:component" },
      { path: "components/file-dropzone-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "file-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/file-dropzone",
      "@ui/form-field",
      "@ui/format-bytes",
      "@ui/icon-button",
      "@ui/progress-bar",
    ],
    files: [
      { path: "components/file-field.tsx", type: "registry:component" },
      { path: "components/file-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "filter-bar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/combobox",
      "@ui/disabled-reason",
      "@ui/input-group",
      "@ui/kbd",
      "@ui/label",
    ],
    files: [{ path: "components/filter-bar.tsx", type: "registry:component" }],
  },
  {
    name: "findings-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/collapse",
      "@ui/status-badge",
      "@ui/view-state",
    ],
    files: [
      { path: "components/findings-list.tsx", type: "registry:component" },
      { path: "components/findings-list-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "focus-after-removal-logic",
    type: "registry:component",
    files: [
      {
        path: "components/focus-after-removal-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "form-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/field", "@ui/popover"],
    files: [{ path: "components/form-field.tsx", type: "registry:component" }],
  },
  {
    name: "form-layout",
    type: "registry:component",
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/error-summary",
      "@ui/layout-tokens",
      "@ui/leave-guard-logic",
      "@ui/loading-button",
      "@ui/outcome-panel",
      "@ui/page-header",
      "@ui/retry-notice",
      "@ui/skeleton",
      "@ui/use-mobile",
      "@ui/use-unsaved-leave-guard",
    ],
    files: [
      { path: "components/form-layout.tsx", type: "registry:component" },
      { path: "components/form-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "form-overlay",
    type: "registry:component",
    registryDependencies: [
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/dialog",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/outcome-panel",
      "@ui/sheet",
      "@ui/use-outcome-flow",
    ],
    files: [
      { path: "components/form-overlay.tsx", type: "registry:component" },
      { path: "components/form-overlay-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "funnel-chart",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/animated-number",
      "@ui/hint",
      "@ui/percent-text",
      "@ui/status-badge",
      "@ui/use-tweened-values",
    ],
    files: [
      { path: "components/funnel-chart.tsx", type: "registry:component" },
      { path: "components/funnel-chart-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "hint",
    type: "registry:component",
    registryDependencies: ["@ui/tooltip"],
    files: [{ path: "components/hint.tsx", type: "registry:component" }],
  },
  {
    name: "icon-button",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/field-shell", "@ui/tooltip"],
    files: [{ path: "components/icon-button.tsx", type: "registry:component" }],
  },
  {
    name: "image-crop-dialog",
    type: "registry:component",
    dependencies: ["lucide-react", "react-easy-crop"],
    registryDependencies: [
      "@ui/form-overlay",
      "@ui/icon-button",
      "@ui/image-crop-logic",
      "@ui/slider",
    ],
    files: [
      { path: "components/image-crop-dialog.tsx", type: "registry:component" },
    ],
  },
  {
    name: "image-crop-logic",
    type: "registry:component",
    files: [
      { path: "components/image-crop-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "image-crop-render",
    type: "registry:component",
    registryDependencies: ["@ui/image-crop-logic"],
    files: [
      { path: "components/image-crop-render.ts", type: "registry:component" },
    ],
  },
  {
    name: "image-lightbox",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/dialog",
      "@ui/hint",
      "@ui/image-preview-context",
      "@ui/use-editor-shortcuts",
      "@ui/use-zoom-pan",
      "@ui/zoom-controls",
      "@ui/zoom-pan-logic",
    ],
    files: [
      { path: "components/image-lightbox.tsx", type: "registry:component" },
    ],
  },
  {
    name: "image-preview-context",
    type: "registry:component",
    files: [
      {
        path: "components/image-preview-context.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "image-upload",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/file-dropzone",
      "@ui/file-field",
      "@ui/format-bytes",
      "@ui/progress-bar",
    ],
    files: [
      { path: "components/image-upload.tsx", type: "registry:component" },
      { path: "components/image-upload-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "inline-add-table",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/empty-state",
      "@ui/icon-button",
      "@ui/repeatable-rows-logic",
      "@ui/table",
      "@ui/use-focus-after-removal",
    ],
    files: [
      { path: "components/inline-add-table.tsx", type: "registry:component" },
    ],
  },
  {
    name: "inline-edit",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/icon-button", "@ui/input", "@ui/spinner"],
    files: [
      { path: "components/inline-edit.tsx", type: "registry:component" },
      { path: "components/inline-edit-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "inline-outcome",
    type: "registry:component",
    dependencies: ["lucide-react"],
    files: [
      { path: "components/inline-outcome.tsx", type: "registry:component" },
    ],
  },
  {
    name: "item-pager",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/icon-button"],
    files: [
      { path: "components/item-pager.tsx", type: "registry:component" },
      { path: "components/item-pager-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "job-progress",
    type: "registry:component",
    registryDependencies: ["@ui/status-badge"],
    files: [
      { path: "components/job-progress.tsx", type: "registry:component" },
      { path: "components/job-progress-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "json-field",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/field-shell", "@ui/form-field"],
    files: [
      { path: "components/json-field.tsx", type: "registry:component" },
      { path: "components/json-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "layer-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/icon-button",
      "@ui/input",
      "@ui/use-flip",
      "@ui/view-state",
    ],
    files: [
      { path: "components/layer-list.tsx", type: "registry:component" },
      { path: "components/layer-list-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "leave-guard-logic",
    type: "registry:component",
    files: [
      { path: "components/leave-guard-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "ledger-feed",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/activity-timeline",
      "@ui/amount",
      "@ui/badge",
      "@ui/load-more",
      "@ui/local-time",
      "@ui/segmented-control",
      "@ui/status-tone-logic",
      "@ui/view-state",
    ],
    files: [
      { path: "components/ledger-feed.tsx", type: "registry:component" },
      { path: "components/ledger-feed-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "list-intake",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/form-field",
      "@ui/loading-button",
      "@ui/switch",
      "@ui/text-field",
      "@ui/textarea",
    ],
    files: [
      { path: "components/list-intake.tsx", type: "registry:component" },
      { path: "components/list-intake-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "list-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/page-header",
      "@ui/section-tabs-nav",
      "@ui/selection-toolbar",
      "@ui/skeleton",
      "@ui/view-state",
    ],
    files: [
      { path: "components/list-layout.tsx", type: "registry:component" },
      { path: "components/list-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "list-nav-logic",
    type: "registry:component",
    files: [
      { path: "components/list-nav-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "list-row",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/checkbox",
      "@ui/skeleton",
      "@ui/status-badge",
    ],
    files: [{ path: "components/list-row.tsx", type: "registry:component" }],
  },
  {
    name: "live-indicator",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/hint",
      "@ui/icon-button",
      "@ui/live-logic",
      "@ui/relative-time",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/live-indicator.tsx", type: "registry:component" },
    ],
  },
  {
    name: "live-logic",
    type: "registry:component",
    registryDependencies: ["@ui/status-tone-logic"],
    files: [{ path: "components/live-logic.ts", type: "registry:component" }],
  },
  {
    name: "load-more",
    type: "registry:component",
    registryDependencies: ["@ui/loading-button"],
    files: [{ path: "components/load-more.tsx", type: "registry:component" }],
  },
  {
    name: "loading-button",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/field-shell",
      "@ui/use-delayed-pending",
    ],
    files: [
      { path: "components/loading-button.tsx", type: "registry:component" },
    ],
  },
  {
    name: "local-time",
    type: "registry:component",
    files: [{ path: "components/local-time.tsx", type: "registry:component" }],
  },
  {
    name: "lookup-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/entity-identity",
      "@ui/field-shell",
      "@ui/form-field",
      "@ui/popover",
      "@ui/select",
      "@ui/skeleton",
      "@ui/spinner",
      "@ui/text-field",
      "@ui/use-delayed-pending",
    ],
    files: [
      { path: "components/lookup-field.tsx", type: "registry:component" },
      { path: "components/lookup-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "masked-value",
    type: "registry:component",
    files: [
      { path: "components/masked-value.tsx", type: "registry:component" },
      { path: "components/masked-value-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "meta-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/copy-button"],
    files: [{ path: "components/meta-list.tsx", type: "registry:component" }],
  },
  {
    name: "money-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/field-shell",
      "@ui/form-field",
      "@ui/money-core",
    ],
    files: [
      { path: "components/money-field.tsx", type: "registry:component" },
      { path: "components/money-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "notification-center",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/activity-timeline",
      "@ui/button",
      "@ui/empty-state",
      "@ui/icon-button",
      "@ui/local-time",
      "@ui/notification-center-motion",
      "@ui/notification-center-row",
      "@ui/popover",
      "@ui/sheet",
      "@ui/tabs",
      "@ui/use-flip",
      "@ui/view-state",
      "@ui/zone-math",
    ],
    files: [
      {
        path: "components/notification-center.tsx",
        type: "registry:component",
      },
      {
        path: "components/notification-center-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "notification-center-motion",
    type: "registry:component",
    files: [
      {
        path: "components/notification-center-motion.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "notification-center-row",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/dropdown-menu",
      "@ui/icon-button",
      "@ui/notification-center",
      "@ui/notification-center-motion",
      "@ui/relative-time",
    ],
    files: [
      {
        path: "components/notification-center-row.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "number-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/field-shell", "@ui/form-field"],
    files: [
      { path: "components/number-field.tsx", type: "registry:component" },
      { path: "components/number-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "one-time-secret",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/checkbox",
      "@ui/copy-button",
      "@ui/disabled-reason",
      "@ui/icon-button",
      "@ui/label",
      "@ui/masked-value",
    ],
    files: [
      { path: "components/one-time-secret.tsx", type: "registry:component" },
      {
        path: "components/one-time-secret-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "option-card",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/avatar", "@ui/hint"],
    files: [{ path: "components/option-card.tsx", type: "registry:component" }],
  },
  {
    name: "otp-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/field-shell",
      "@ui/form-field",
      "@ui/text-field",
    ],
    files: [
      { path: "components/otp-field.tsx", type: "registry:component" },
      { path: "components/otp-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "outcome-flow-logic",
    type: "registry:component",
    registryDependencies: ["@ui/outcome-panel"],
    files: [
      { path: "components/outcome-flow-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "outcome-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/disabled-reason",
    ],
    files: [
      { path: "components/outcome-panel.tsx", type: "registry:component" },
    ],
  },
  {
    name: "page-header",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-menu",
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/item-pager",
      "@ui/skeleton",
      "@ui/status-badge",
      "@ui/use-mobile",
    ],
    files: [
      { path: "components/page-header.tsx", type: "registry:component" },
      { path: "components/page-header-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "pagination-bar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/select"],
    files: [
      { path: "components/pagination-bar.tsx", type: "registry:component" },
    ],
  },
  {
    name: "password-field",
    type: "registry:component",
    registryDependencies: ["@ui/text-field"],
    files: [
      { path: "components/password-field.tsx", type: "registry:component" },
      {
        path: "components/password-field-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "playback-controls",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/icon-button",
      "@ui/playback-logic",
      "@ui/slider",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/playback-controls.tsx", type: "registry:component" },
    ],
  },
  {
    name: "playback-logic",
    type: "registry:component",
    files: [
      { path: "components/playback-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "progress-bar",
    type: "registry:component",
    registryDependencies: ["@ui/progress"],
    files: [
      { path: "components/progress-bar.tsx", type: "registry:component" },
      { path: "components/progress-bar-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "progress-task",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/progress-bar", "@ui/status-badge"],
    files: [
      { path: "components/progress-task.tsx", type: "registry:component" },
      { path: "components/progress-task-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "properties-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/collapse", "@ui/hint", "@ui/toggle-group"],
    files: [
      { path: "components/properties-panel.tsx", type: "registry:component" },
    ],
  },
  {
    name: "qr-code",
    type: "registry:component",
    dependencies: ["qrcode-generator"],
    files: [
      { path: "components/qr-code.tsx", type: "registry:component" },
      { path: "components/qr-code-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "query-wide-selection",
    type: "registry:component",
    registryDependencies: ["@ui/button"],
    files: [
      {
        path: "components/query-wide-selection.tsx",
        type: "registry:component",
      },
      {
        path: "components/query-wide-selection-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "range-filter-input",
    type: "registry:component",
    registryDependencies: ["@ui/range-filter-logic", "@ui/text-field"],
    files: [
      { path: "components/range-filter-input.tsx", type: "registry:component" },
    ],
  },
  {
    name: "range-filter-logic",
    type: "registry:component",
    files: [
      { path: "components/range-filter-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "rating",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/skeleton"],
    files: [
      { path: "components/rating.tsx", type: "registry:component" },
      { path: "components/rating-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "readiness-checklist",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/collapse",
      "@ui/progress-bar",
      "@ui/skeleton",
    ],
    files: [
      {
        path: "components/readiness-checklist.tsx",
        type: "registry:component",
      },
      {
        path: "components/readiness-checklist-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "relative-time",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/local-time", "@ui/tooltip"],
    files: [
      { path: "components/relative-time.tsx", type: "registry:component" },
      { path: "components/relative-time-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "release-feed",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/collapsible",
      "@ui/empty-state",
      "@ui/input",
      "@ui/local-time",
      "@ui/status-badge",
      "@ui/toggle-group",
      "@ui/view-state",
    ],
    files: [
      { path: "components/release-feed.tsx", type: "registry:component" },
      { path: "components/release-feed-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "repeatable-rows-editor",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/empty-state",
      "@ui/icon-button",
      "@ui/repeatable-rows-logic",
      "@ui/use-flip",
      "@ui/use-focus-after-removal",
    ],
    files: [
      {
        path: "components/repeatable-rows-editor.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "repeatable-rows-logic",
    type: "registry:component",
    files: [
      {
        path: "components/repeatable-rows-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "report-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/page-header",
      "@ui/section-card",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/report-layout.tsx", type: "registry:component" },
      { path: "components/report-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "responsive-filters",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/filter-bar",
      "@ui/sheet",
    ],
    files: [
      { path: "components/responsive-filters.tsx", type: "registry:component" },
      {
        path: "components/responsive-filters-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "responsive-popover",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/drawer", "@ui/popover"],
    files: [
      { path: "components/responsive-popover.tsx", type: "registry:component" },
      {
        path: "components/responsive-popover-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "responsive-table",
    type: "registry:component",
    registryDependencies: [
      "@ui/checkbox",
      "@ui/data-table",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/skeleton",
      "@ui/sort-control",
      "@ui/table",
      "@ui/table-columns",
    ],
    files: [
      { path: "components/responsive-table.tsx", type: "registry:component" },
      {
        path: "components/responsive-table-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "retry-notice",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/callout", "@ui/loading-button"],
    files: [
      { path: "components/retry-notice.tsx", type: "registry:component" },
    ],
  },
  {
    name: "row-actions",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/confirm-dialog",
      "@ui/dropdown-menu",
    ],
    files: [{ path: "components/row-actions.tsx", type: "registry:component" }],
  },
  {
    name: "schedule-logic",
    type: "registry:component",
    registryDependencies: ["@ui/zone-math"],
    files: [
      { path: "components/schedule-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "schedule-timeline",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/hint",
      "@ui/local-time",
      "@ui/schedule-logic",
      "@ui/status-badge",
      "@ui/tooltip",
    ],
    files: [
      { path: "components/schedule-timeline.tsx", type: "registry:component" },
    ],
  },
  {
    name: "scroll-area-x",
    type: "registry:component",
    dependencies: ["lucide-react"],
    files: [
      { path: "components/scroll-area-x.tsx", type: "registry:component" },
      { path: "components/scroll-area-x-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "scroll-spy-nav",
    type: "registry:component",
    registryDependencies: ["@ui/select"],
    files: [
      { path: "components/scroll-spy-nav.tsx", type: "registry:component" },
      {
        path: "components/scroll-spy-nav-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "secret-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/copy-button",
      "@ui/icon-button",
      "@ui/loading-button",
      "@ui/masked-value",
    ],
    files: [
      { path: "components/secret-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "section-card",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/skeleton"],
    files: [
      { path: "components/section-card.tsx", type: "registry:component" },
      { path: "components/section-card-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "section-tabs-nav",
    type: "registry:component",
    registryDependencies: ["@ui/hint", "@ui/scroll-area-x"],
    files: [
      { path: "components/section-tabs-nav.tsx", type: "registry:component" },
      {
        path: "components/section-tabs-nav-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "segment-bar",
    type: "registry:component",
    registryDependencies: [
      "@ui/animated-number",
      "@ui/hint",
      "@ui/percent-text",
    ],
    files: [
      { path: "components/segment-bar.tsx", type: "registry:component" },
      { path: "components/segment-bar-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "segmented-control",
    type: "registry:component",
    registryDependencies: ["@ui/button"],
    files: [
      { path: "components/segmented-control.tsx", type: "registry:component" },
      {
        path: "components/segmented-control-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "select-all-bar",
    type: "registry:component",
    registryDependencies: ["@ui/checkbox", "@ui/hint", "@ui/label"],
    files: [
      { path: "components/select-all-bar.tsx", type: "registry:component" },
    ],
  },
  {
    name: "select-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/combobox",
      "@ui/form-field",
      "@ui/option-card",
      "@ui/select",
    ],
    files: [
      { path: "components/select-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "selectable-list",
    type: "registry:component",
    registryDependencies: [
      "@ui/empty-state",
      "@ui/filter-bar",
      "@ui/list-row",
      "@ui/view-state",
    ],
    files: [
      { path: "components/selectable-list.tsx", type: "registry:component" },
      {
        path: "components/selectable-list-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "selection-toolbar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-menu",
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/kbd",
      "@ui/spinner",
      "@ui/use-mobile",
    ],
    files: [
      { path: "components/selection-toolbar.tsx", type: "registry:component" },
      {
        path: "components/selection-toolbar-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "settings-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/button",
      "@ui/empty-state",
      "@ui/input",
      "@ui/layout-tokens",
      "@ui/page-header",
      "@ui/scroll-spy-nav",
      "@ui/section-tabs-nav",
      "@ui/sheet",
      "@ui/skeleton",
      "@ui/unsaved-bar",
      "@ui/use-unsaved-leave-guard",
      "@ui/view-state",
    ],
    files: [
      { path: "components/settings-layout.tsx", type: "registry:component" },
      {
        path: "components/settings-layout-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "shortcuts-sheet",
    type: "registry:component",
    registryDependencies: ["@ui/dialog", "@ui/kbd"],
    files: [
      { path: "components/shortcuts-sheet.tsx", type: "registry:component" },
    ],
  },
  {
    name: "sort-control",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/hint", "@ui/select"],
    files: [
      { path: "components/sort-control.tsx", type: "registry:component" },
      { path: "components/sort-control-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "sort-header-button",
    type: "registry:component",
    dependencies: ["lucide-react"],
    files: [
      { path: "components/sort-header-button.tsx", type: "registry:component" },
    ],
  },
  {
    name: "sparkline",
    type: "registry:component",
    registryDependencies: ["@ui/hint"],
    files: [
      { path: "components/sparkline.tsx", type: "registry:component" },
      { path: "components/sparkline-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "split-pane",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button"],
    files: [
      { path: "components/split-pane.tsx", type: "registry:component" },
      { path: "components/split-pane-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "stat-tile",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/segment-bar",
      "@ui/skeleton",
      "@ui/sparkline",
    ],
    files: [{ path: "components/stat-tile.tsx", type: "registry:component" }],
  },
  {
    name: "status-badge",
    type: "registry:component",
    registryDependencies: ["@ui/badge", "@ui/status-tone-logic"],
    files: [
      { path: "components/status-badge.tsx", type: "registry:component" },
    ],
  },
  {
    name: "status-board",
    type: "registry:component",
    registryDependencies: [
      "@ui/badge",
      "@ui/empty-state",
      "@ui/skeleton",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/status-board.tsx", type: "registry:component" },
      { path: "components/status-board-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "status-strip",
    type: "registry:component",
    registryDependencies: ["@ui/badge", "@ui/hint", "@ui/status-tone-logic"],
    files: [
      { path: "components/status-strip.tsx", type: "registry:component" },
    ],
  },
  {
    name: "status-tone-logic",
    type: "registry:component",
    files: [
      { path: "components/status-tone-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "step-accordion",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/collapse",
      "@ui/loading-button",
      "@ui/step-rail",
    ],
    files: [
      { path: "components/step-accordion.tsx", type: "registry:component" },
      {
        path: "components/step-accordion-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "step-rail",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/progress-bar", "@ui/wizard-logic"],
    files: [
      { path: "components/step-rail.tsx", type: "registry:component" },
      { path: "components/step-rail-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "step-up-dialog",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/dialog",
      "@ui/drawer",
      "@ui/loading-button",
      "@ui/otp-field",
      "@ui/password-field",
      "@ui/use-mobile",
      "@ui/use-now",
    ],
    files: [
      { path: "components/step-up-dialog.tsx", type: "registry:component" },
      {
        path: "components/step-up-dialog-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "switch-field",
    type: "registry:component",
    registryDependencies: ["@ui/field", "@ui/switch"],
    files: [
      { path: "components/switch-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "switch-grid-field",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/switch", "@ui/switch-grid-logic"],
    files: [
      { path: "components/switch-grid-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "switch-grid-logic",
    type: "registry:component",
    files: [
      { path: "components/switch-grid-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "table-columns",
    type: "registry:component",
    files: [
      { path: "components/table-columns.ts", type: "registry:component" },
    ],
  },
  {
    name: "tag-input",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/field-shell",
      "@ui/focus-after-removal-logic",
      "@ui/form-field",
      "@ui/text-field",
    ],
    files: [
      { path: "components/tag-input.tsx", type: "registry:component" },
      { path: "components/tag-input-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "text-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/field-shell", "@ui/form-field", "@ui/spinner"],
    files: [
      { path: "components/text-field.tsx", type: "registry:component" },
      { path: "components/text-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "text-presets",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/toggle"],
    files: [
      { path: "components/text-presets.tsx", type: "registry:component" },
      { path: "components/text-presets-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "textarea-field",
    type: "registry:component",
    registryDependencies: ["@ui/field-shell", "@ui/form-field"],
    files: [
      { path: "components/textarea-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "theme-mode-toggle",
    type: "registry:component",
    dependencies: ["lucide-react", "next-themes"],
    registryDependencies: ["@ui/button", "@ui/dropdown-menu"],
    files: [
      { path: "components/theme-mode-toggle.tsx", type: "registry:component" },
    ],
  },
  {
    name: "theme-swatch",
    type: "registry:component",
    files: [
      { path: "components/theme-swatch.tsx", type: "registry:component" },
    ],
  },
  {
    name: "time-picker",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/time-segments-logic"],
    files: [{ path: "components/time-picker.tsx", type: "registry:component" }],
  },
  {
    name: "time-segments-logic",
    type: "registry:component",
    files: [
      { path: "components/time-segments-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "timeline",
    type: "registry:component",
    registryDependencies: ["@ui/badge", "@ui/status-badge"],
    files: [{ path: "components/timeline.tsx", type: "registry:component" }],
  },
  {
    name: "totals-summary",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/amount",
      "@ui/hint",
      "@ui/money-core",
      "@ui/separator",
      "@ui/skeleton",
      "@ui/status-tone-logic",
    ],
    files: [
      { path: "components/totals-summary.tsx", type: "registry:component" },
      {
        path: "components/totals-summary-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "trend-chart",
    type: "registry:component",
    registryDependencies: ["@ui/status-badge"],
    files: [
      { path: "components/trend-chart.tsx", type: "registry:component" },
      { path: "components/trend-chart-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "type-to-confirm-dialog",
    type: "registry:component",
    registryDependencies: ["@ui/confirm-dialog", "@ui/type-to-confirm-logic"],
    files: [
      {
        path: "components/type-to-confirm-dialog.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "type-to-confirm-logic",
    type: "registry:component",
    files: [
      {
        path: "components/type-to-confirm-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "unsaved-bar",
    type: "registry:component",
    registryDependencies: [
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/collapse",
      "@ui/leave-guard-logic",
      "@ui/loading-button",
    ],
    files: [{ path: "components/unsaved-bar.tsx", type: "registry:component" }],
  },
  {
    name: "upload-queue",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/file-dropzone",
      "@ui/format-bytes",
      "@ui/hint",
      "@ui/icon-button",
      "@ui/progress-bar",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/upload-queue.tsx", type: "registry:component" },
      { path: "components/upload-queue-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "usage-meter",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/progress",
      "@ui/progress-bar",
      "@ui/segment-bar",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/usage-meter.tsx", type: "registry:component" },
      { path: "components/usage-meter-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-baseline-draft",
    type: "registry:component",
    registryDependencies: ["@ui/draft-logic"],
    files: [
      { path: "components/use-baseline-draft.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-batch-run",
    type: "registry:component",
    registryDependencies: ["@ui/batch-run-logic", "@ui/copy-button"],
    files: [
      { path: "components/use-batch-run.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-editor-shortcuts",
    type: "registry:component",
    files: [
      {
        path: "components/use-editor-shortcuts.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "use-fill-height",
    type: "registry:component",
    files: [
      { path: "components/use-fill-height.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-focus-after-removal",
    type: "registry:component",
    registryDependencies: ["@ui/focus-after-removal-logic"],
    files: [
      {
        path: "components/use-focus-after-removal.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "use-local-draft",
    type: "registry:component",
    files: [
      { path: "components/use-local-draft.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-outcome-flow",
    type: "registry:component",
    registryDependencies: ["@ui/outcome-flow-logic"],
    files: [
      { path: "components/use-outcome-flow.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-range-select",
    type: "registry:component",
    registryDependencies: ["@ui/query-wide-selection"],
    files: [
      { path: "components/use-range-select.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-tweened-values",
    type: "registry:component",
    registryDependencies: ["@ui/animated-number"],
    files: [
      { path: "components/use-tweened-values.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-undo-history",
    type: "registry:component",
    files: [
      { path: "components/use-undo-history.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-unsaved-leave-guard",
    type: "registry:component",
    registryDependencies: ["@ui/confirm-dialog", "@ui/leave-guard-logic"],
    files: [
      {
        path: "components/use-unsaved-leave-guard.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "use-zoom-pan",
    type: "registry:component",
    registryDependencies: ["@ui/canvas-viewport", "@ui/zoom-pan-logic"],
    files: [{ path: "components/use-zoom-pan.ts", type: "registry:component" }],
  },
  {
    name: "value-bar",
    type: "registry:component",
    registryDependencies: ["@ui/progress-bar"],
    files: [
      { path: "components/value-bar.tsx", type: "registry:component" },
      { path: "components/value-bar-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "video-tile",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/status-badge"],
    files: [
      { path: "components/video-tile.tsx", type: "registry:component" },
      { path: "components/video-tile-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "view-state",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/busy-line",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/retry-notice",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/view-state.tsx", type: "registry:component" },
      { path: "components/view-state-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "virtual-table",
    type: "registry:component",
    registryDependencies: ["@ui/skeleton", "@ui/table"],
    files: [
      { path: "components/virtual-table.tsx", type: "registry:component" },
      { path: "components/virtual-table-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "window-schedule",
    type: "registry:component",
    registryDependencies: [
      "@ui/datetime-field",
      "@ui/select-field",
      "@ui/status-badge",
      "@ui/switch-field",
    ],
    files: [
      { path: "components/window-schedule.tsx", type: "registry:component" },
      {
        path: "components/window-schedule-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "wizard-dialog",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/dialog",
      "@ui/form-overlay",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/outcome-panel",
      "@ui/step-rail",
      "@ui/wizard-logic",
    ],
    files: [
      { path: "components/wizard-dialog.tsx", type: "registry:component" },
    ],
  },
  {
    name: "wizard-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/access-gate",
      "@ui/app-shell",
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/error-summary",
      "@ui/layout-tokens",
      "@ui/page-header",
      "@ui/skeleton",
      "@ui/step-rail",
      "@ui/use-unsaved-leave-guard",
      "@ui/view-state",
      "@ui/wizard-logic",
    ],
    files: [
      { path: "components/wizard-layout.tsx", type: "registry:component" },
      { path: "components/wizard-layout-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "wizard-logic",
    type: "registry:component",
    files: [{ path: "components/wizard-logic.ts", type: "registry:component" }],
  },
  {
    name: "workspace-layout",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/app-shell",
      "@ui/button",
      "@ui/empty-state",
      "@ui/layout-tokens",
      "@ui/list-nav-logic",
      "@ui/retry-notice",
      "@ui/skeleton",
      "@ui/split-pane",
    ],
    files: [
      { path: "components/workspace-layout.tsx", type: "registry:component" },
      {
        path: "components/workspace-layout-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "workspace-switcher",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/option-card",
      "@ui/select-field",
      "@ui/skeleton",
    ],
    files: [
      { path: "components/workspace-switcher.tsx", type: "registry:component" },
      {
        path: "components/workspace-switcher-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "zone-math",
    type: "registry:component",
    files: [{ path: "components/zone-math.ts", type: "registry:component" }],
  },
  {
    name: "zoom-controls",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/icon-button"],
    files: [
      { path: "components/zoom-controls.tsx", type: "registry:component" },
      { path: "components/zoom-controls-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "zoom-pan-logic",
    type: "registry:component",
    files: [
      { path: "components/zoom-pan-logic.ts", type: "registry:component" },
    ],
  },
];
