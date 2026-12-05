import type { Registry } from "shadcn/schema";

export const components: Registry["items"] = [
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
    name: "action-row",
    type: "registry:component",
    registryDependencies: ["@ui/skeleton"],
    files: [{ path: "components/action-row.tsx", type: "registry:component" }],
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
    name: "admin-embedded-table",
    type: "registry:component",
    registryDependencies: [
      "@ui/admin-empty-state",
      "@ui/data-table",
      "@ui/table-columns",
      "@ui/use-table-row-selection",
    ],
    files: [
      {
        path: "components/admin-embedded-table.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "admin-empty-state",
    type: "registry:component",
    files: [
      { path: "components/admin-empty-state.tsx", type: "registry:component" },
    ],
  },
  {
    name: "admin-page",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/alert"],
    files: [{ path: "components/admin-page.tsx", type: "registry:component" }],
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
    name: "app-shell-kit",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/hint",
      "@ui/icon-button",
      "@ui/section-nav-logic",
      "@ui/sheet",
    ],
    files: [
      { path: "components/app-shell-kit.tsx", type: "registry:component" },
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
      "@ui/select-all-bar",
      "@ui/use-range-select",
      "@ui/view-state",
      "@ui/view-toggle",
    ],
    files: [
      { path: "components/asset-grid.tsx", type: "registry:component" },
      { path: "components/asset-grid-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "async-combobox",
    type: "registry:component",
    dependencies: ["@tanstack/react-query", "lucide-react"],
    registryDependencies: ["@ui/command", "@ui/input", "@ui/popover"],
    files: [
      { path: "components/async-combobox.tsx", type: "registry:component" },
    ],
  },
  {
    name: "audience-logic",
    type: "registry:component",
    files: [
      { path: "components/audience-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "audience-selector-preview",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/audience-logic",
      "@ui/callout",
      "@ui/copy-button",
      "@ui/loading-button",
      "@ui/select-field",
    ],
    files: [
      {
        path: "components/audience-selector-preview.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "audit-event-logic",
    type: "registry:component",
    registryDependencies: ["@ui/filter-bar", "@ui/status-badge"],
    files: [
      { path: "components/audit-event-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "audit-event-table",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/audit-event-logic",
      "@ui/change-diff",
      "@ui/empty-state",
      "@ui/filter-bar",
      "@ui/hint",
      "@ui/item-pager",
      "@ui/loading-button",
      "@ui/local-time",
      "@ui/meta-list",
      "@ui/pagination-bar",
      "@ui/sheet",
      "@ui/status-badge",
      "@ui/table",
      "@ui/view-state",
    ],
    files: [
      { path: "components/audit-event-table.tsx", type: "registry:component" },
    ],
  },
  {
    name: "auth-form-page",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/card",
      "@ui/progress-bar",
    ],
    files: [
      { path: "components/auth-form-page.tsx", type: "registry:component" },
      {
        path: "components/auth-form-page-logic.ts",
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
    name: "bid-ticker",
    type: "registry:component",
    registryDependencies: ["@ui/empty-state"],
    files: [{ path: "components/bid-ticker.tsx", type: "registry:component" }],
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
    name: "browse-filter-bar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/browse-filter-logic",
      "@ui/button",
      "@ui/collapse",
      "@ui/filter-bar",
    ],
    files: [
      { path: "components/browse-filter-bar.tsx", type: "registry:component" },
    ],
  },
  {
    name: "browse-filter-logic",
    type: "registry:component",
    registryDependencies: ["@ui/filter-bar"],
    files: [
      { path: "components/browse-filter-logic.ts", type: "registry:component" },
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
    name: "change-plan-review",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/copy-button",
      "@ui/empty-state",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/section-card",
      "@ui/stat-tile",
      "@ui/status-badge",
      "@ui/view-state",
    ],
    files: [
      { path: "components/change-plan-review.tsx", type: "registry:component" },
      {
        path: "components/change-plan-review-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "chat-timeline",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/chat-types",
      "@ui/format-bytes",
      "@ui/icon-button",
      "@ui/local-time",
      "@ui/spinner",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/chat-timeline.tsx", type: "registry:component" },
      { path: "components/chat-timeline-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "check-answers",
    type: "registry:component",
    registryDependencies: [
      "@ui/action-row",
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/disabled-reason",
      "@ui/readiness-checklist",
      "@ui/section-card",
    ],
    files: [
      { path: "components/check-answers.tsx", type: "registry:component" },
      { path: "components/check-answers-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "checkbox-list",
    type: "registry:component",
    registryDependencies: ["@ui/checkbox", "@ui/use-range-select"],
    files: [
      { path: "components/checkbox-list.tsx", type: "registry:component" },
      { path: "components/checkbox-list-logic.ts", type: "registry:component" },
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
    name: "code-editor-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/code-editor",
      "@ui/form-field",
      "@ui/workbench-dialog",
    ],
    files: [
      { path: "components/code-editor-field.tsx", type: "registry:component" },
      {
        path: "components/code-editor-field-logic.ts",
        type: "registry:component",
      },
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
    name: "column-match-table",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/column-mapper",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/select-field",
      "@ui/status-badge",
      "@ui/table",
    ],
    files: [
      { path: "components/column-match-table.tsx", type: "registry:component" },
      {
        path: "components/column-match-table-logic.ts",
        type: "registry:component",
      },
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
      "@ui/reason-presets",
      "@ui/textarea",
      "@ui/use-outcome-flow",
    ],
    files: [
      { path: "components/confirm-dialog.tsx", type: "registry:component" },
    ],
  },
  {
    name: "content-preview-pane",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/empty-state",
      "@ui/loading-button",
      "@ui/meta-list",
      "@ui/skeleton",
      "@ui/text-field",
      "@ui/toggle-group",
    ],
    files: [
      {
        path: "components/content-preview-pane.tsx",
        type: "registry:component",
      },
      {
        path: "components/content-preview-pane-logic.ts",
        type: "registry:component",
      },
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
    name: "copy-link-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/copy-button",
      "@ui/hint",
      "@ui/icon-button",
      "@ui/view-state",
    ],
    files: [
      { path: "components/copy-link-list.tsx", type: "registry:component" },
    ],
  },
  {
    name: "create-page-shell",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/error-summary",
      "@ui/loading-button",
      "@ui/use-inline-save",
      "@ui/use-unsaved-leave-guard",
    ],
    files: [
      { path: "components/create-page-shell.tsx", type: "registry:component" },
    ],
  },
  {
    name: "credential-field",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/copy-button",
      "@ui/credential-logic",
      "@ui/form-field",
      "@ui/icon-button",
      "@ui/masked-value",
    ],
    files: [
      { path: "components/credential-field.tsx", type: "registry:component" },
    ],
  },
  {
    name: "credential-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-row",
      "@ui/badge",
      "@ui/button",
      "@ui/confirm-dialog",
      "@ui/empty-state",
      "@ui/relative-time",
      "@ui/section-card",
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
    name: "credential-logic",
    type: "registry:component",
    files: [
      { path: "components/credential-logic.ts", type: "registry:component" },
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
    name: "danger-zone",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/confirm-dialog",
      "@ui/disabled-reason",
      "@ui/section-card",
    ],
    files: [{ path: "components/danger-zone.tsx", type: "registry:component" }],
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
      "@ui/datetime-field",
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
    name: "detail-header",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/action-menu", "@ui/button", "@ui/skeleton"],
    files: [
      { path: "components/detail-header.tsx", type: "registry:component" },
    ],
  },
  {
    name: "detail-page-logic",
    type: "registry:component",
    files: [
      { path: "components/detail-page-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "detail-page-scaffold",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/detail-header",
      "@ui/detail-page-logic",
      "@ui/empty-state",
      "@ui/loading-button",
      "@ui/record-page",
    ],
    files: [
      {
        path: "components/detail-page-scaffold.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "disabled-reason",
    type: "registry:component",
    registryDependencies: [
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/field-shell",
      "@ui/hint",
    ],
    files: [
      { path: "components/disabled-reason.tsx", type: "registry:component" },
    ],
  },
  {
    name: "dns-records-table",
    type: "registry:component",
    registryDependencies: [
      "@ui/records-table",
      "@ui/status-badge",
      "@ui/verification-logic",
    ],
    files: [
      { path: "components/dns-records-table.tsx", type: "registry:component" },
    ],
  },
  {
    name: "draft-logic",
    type: "registry:component",
    files: [{ path: "components/draft-logic.ts", type: "registry:component" }],
  },
  {
    name: "email-snapshot-logic",
    type: "registry:component",
    files: [
      {
        path: "components/email-snapshot-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "email-snapshot-viewer",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/code-block",
      "@ui/email-snapshot-logic",
      "@ui/empty-state",
      "@ui/meta-list",
      "@ui/segmented-control",
      "@ui/toggle-group",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/email-snapshot-viewer.tsx",
        type: "registry:component",
      },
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
    name: "entity-cells-logic",
    type: "registry:component",
    files: [
      { path: "components/entity-cells-logic.ts", type: "registry:component" },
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
    name: "entity-picker",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/combobox",
      "@ui/form-field",
      "@ui/option-card",
    ],
    files: [
      { path: "components/entity-picker.tsx", type: "registry:component" },
      { path: "components/entity-picker-logic.ts", type: "registry:component" },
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
    name: "evidence-stage",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/evidence-viewer",
      "@ui/evidence-zoom-logic",
      "@ui/resolved-src-cache",
      "@ui/use-zoom-pan",
      "@ui/zoom-controls",
    ],
    files: [
      { path: "components/evidence-stage.tsx", type: "registry:component" },
    ],
  },
  {
    name: "evidence-viewer",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/empty-state",
      "@ui/evidence-stage",
      "@ui/format-bytes",
      "@ui/image-lightbox",
      "@ui/view-state",
    ],
    files: [
      { path: "components/evidence-viewer.tsx", type: "registry:component" },
      {
        path: "components/evidence-viewer-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "evidence-zoom-logic",
    type: "registry:component",
    files: [
      { path: "components/evidence-zoom-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "export-job-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/empty-state",
      "@ui/format-bytes",
      "@ui/hint",
      "@ui/loading-button",
      "@ui/progress-bar",
      "@ui/relative-time",
      "@ui/status-badge",
      "@ui/view-state",
    ],
    files: [
      { path: "components/export-job-list.tsx", type: "registry:component" },
      {
        path: "components/export-job-list-logic.ts",
        type: "registry:component",
      },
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
    name: "flow-bracket",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/checkbox", "@ui/hint", "@ui/use-range-select"],
    files: [
      { path: "components/flow-bracket.tsx", type: "registry:component" },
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
    name: "form-panel",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/collapse",
      "@ui/loading-button",
      "@ui/use-inline-save",
    ],
    files: [{ path: "components/form-panel.tsx", type: "registry:component" }],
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
    name: "game-profile-dialog",
    type: "registry:component",
    registryDependencies: ["@ui/form-overlay", "@ui/text-field"],
    files: [
      {
        path: "components/game-profile-dialog.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "header-row-picker",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/column-mapping-types",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/status-badge",
      "@ui/switch-field",
      "@ui/table",
    ],
    files: [
      { path: "components/header-row-picker.tsx", type: "registry:component" },
      {
        path: "components/header-row-picker-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "hint",
    type: "registry:component",
    registryDependencies: ["@ui/tooltip"],
    files: [{ path: "components/hint.tsx", type: "registry:component" }],
  },
  {
    name: "hostname-manager",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/dns-records-table",
      "@ui/loading-button",
      "@ui/membership-editor",
      "@ui/text-field",
      "@ui/verification-logic",
      "@ui/verification-status-panel",
      "@ui/view-state",
    ],
    files: [
      { path: "components/hostname-manager.tsx", type: "registry:component" },
      {
        path: "components/hostname-manager-logic.ts",
        type: "registry:component",
      },
    ],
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
      "@ui/evidence-stage",
      "@ui/evidence-viewer",
      "@ui/hint",
      "@ui/image-preview-context",
      "@ui/meta-list",
      "@ui/relative-time",
      "@ui/use-editor-shortcuts",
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
    name: "import-fix-grid",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/empty-state",
      "@ui/field-shell",
      "@ui/hint",
      "@ui/import-review-logic",
      "@ui/load-more",
      "@ui/segmented-control",
      "@ui/status-badge",
      "@ui/table",
      "@ui/view-state",
    ],
    files: [
      { path: "components/import-fix-grid.tsx", type: "registry:component" },
    ],
  },
  {
    name: "import-fix-paged-grid",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/empty-state",
      "@ui/field-shell",
      "@ui/filter-bar",
      "@ui/hint",
      "@ui/import-fix-grid",
      "@ui/import-review-logic",
      "@ui/pagination-bar",
      "@ui/segmented-control",
      "@ui/status-badge",
      "@ui/table",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/import-fix-paged-grid.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "import-review-logic",
    type: "registry:component",
    files: [
      { path: "components/import-review-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "import-review-table",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/empty-state",
      "@ui/hint",
      "@ui/import-review-logic",
      "@ui/segmented-control",
      "@ui/status-badge",
      "@ui/table",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/import-review-table.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "info-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/copy-button",
      "@ui/meta-list",
      "@ui/section-card",
      "@ui/skeleton",
    ],
    files: [{ path: "components/info-panel.tsx", type: "registry:component" }],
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
    name: "item-list",
    type: "registry:component",
    registryDependencies: ["@ui/skeleton", "@ui/view-state"],
    files: [
      { path: "components/item-list.tsx", type: "registry:component" },
      { path: "components/item-list-logic.ts", type: "registry:component" },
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
    name: "lifecycle-board",
    type: "registry:component",
    registryDependencies: [
      "@ui/badge",
      "@ui/empty-state",
      "@ui/skeleton",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/lifecycle-board.tsx", type: "registry:component" },
      {
        path: "components/lifecycle-board-logic.ts",
        type: "registry:component",
      },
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
    name: "list-with-edit-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/selectable-list",
      "@ui/split-pane",
    ],
    files: [
      {
        path: "components/list-with-edit-panel.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "live-fault-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/icon-button",
      "@ui/loading-button",
      "@ui/relative-time",
      "@ui/status-badge",
      "@ui/view-state",
    ],
    files: [
      { path: "components/live-fault-list.tsx", type: "registry:component" },
    ],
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
    name: "lot-hero",
    type: "registry:component",
    registryDependencies: ["@ui/entity-avatar"],
    files: [{ path: "components/lot-hero.tsx", type: "registry:component" }],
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
    name: "member-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-menu",
      "@ui/action-row",
      "@ui/badge",
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/empty-state",
      "@ui/entity-identity",
      "@ui/hint",
      "@ui/relative-time",
      "@ui/section-card",
      "@ui/select",
      "@ui/status-badge",
      "@ui/status-registry",
      "@ui/tabs",
      "@ui/use-focus-after-removal",
      "@ui/view-state",
    ],
    files: [
      { path: "components/member-list.tsx", type: "registry:component" },
      { path: "components/member-list-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "membership-editor",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/entity-identity",
      "@ui/entity-picker",
      "@ui/icon-button",
      "@ui/loading-button",
      "@ui/option-card",
      "@ui/outcome-flow-logic",
      "@ui/select-field",
      "@ui/view-state",
    ],
    files: [
      { path: "components/membership-editor.tsx", type: "registry:component" },
      {
        path: "components/membership-editor-logic.ts",
        type: "registry:component",
      },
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
    name: "multi-select-popover",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/combobox",
      "@ui/form-field",
      "@ui/option-card",
    ],
    files: [
      {
        path: "components/multi-select-popover.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "no-access",
    type: "registry:component",
    registryDependencies: ["@ui/status-page"],
    files: [{ path: "components/no-access.tsx", type: "registry:component" }],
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
    name: "page-loader",
    type: "registry:component",
    dependencies: ["lucide-react"],
    files: [{ path: "components/page-loader.tsx", type: "registry:component" }],
  },
  {
    name: "page-templates",
    type: "registry:component",
    registryDependencies: ["@ui/admin-page", "@ui/rail-layout"],
    files: [
      { path: "components/page-templates.tsx", type: "registry:component" },
    ],
  },
  {
    name: "page-templates-more",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/admin-page",
      "@ui/button",
      "@ui/rail-layout",
      "@ui/split-pane",
    ],
    files: [
      {
        path: "components/page-templates-more.tsx",
        type: "registry:component",
      },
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
    name: "payload-logic",
    type: "registry:component",
    files: [
      { path: "components/payload-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "permissioned-nav-logic",
    type: "registry:component",
    registryDependencies: ["@ui/section-nav-logic"],
    files: [
      {
        path: "components/permissioned-nav-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "permissioned-section-nav",
    type: "registry:component",
    registryDependencies: [
      "@ui/permissioned-nav-logic",
      "@ui/section-tabs-nav",
    ],
    files: [
      {
        path: "components/permissioned-section-nav.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "person-cells",
    type: "registry:component",
    registryDependencies: ["@ui/entity-cells-logic", "@ui/entity-identity"],
    files: [
      { path: "components/person-cells.tsx", type: "registry:component" },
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
      "@ui/selectable-list",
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
    name: "player-id-card",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/copy-button",
      "@ui/entity-avatar",
      "@ui/entity-cells-logic",
    ],
    files: [
      { path: "components/player-id-card.tsx", type: "registry:component" },
    ],
  },
  {
    name: "players-can-see",
    type: "registry:component",
    registryDependencies: [
      "@ui/action-row",
      "@ui/section-card",
      "@ui/status-badge",
      "@ui/status-registry",
    ],
    files: [
      { path: "components/players-can-see.tsx", type: "registry:component" },
    ],
  },
  {
    name: "preview-apply-panel",
    type: "registry:component",
    registryDependencies: [
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/empty-state",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/progress-bar",
      "@ui/proposal-lifecycle-logic",
      "@ui/reasoned-action-dialog",
      "@ui/section-card",
      "@ui/stat-tile",
      "@ui/status-badge",
      "@ui/step-rail",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/preview-apply-panel.tsx",
        type: "registry:component",
      },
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
    name: "proposal-lifecycle-logic",
    type: "registry:component",
    registryDependencies: ["@ui/outcome-flow-logic", "@ui/step-rail"],
    files: [
      {
        path: "components/proposal-lifecycle-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "proposal-lifecycle-panel",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/confirm-dialog",
      "@ui/loading-button",
      "@ui/outcome-flow-logic",
      "@ui/proposal-lifecycle-logic",
      "@ui/reasoned-action-dialog",
      "@ui/section-card",
      "@ui/step-rail",
      "@ui/use-inline-save",
    ],
    files: [
      {
        path: "components/proposal-lifecycle-panel.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "provider-payload-viewer",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/callout",
      "@ui/code-block",
      "@ui/copy-button",
      "@ui/loading-button",
      "@ui/payload-logic",
      "@ui/reason-field",
      "@ui/segmented-control",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/provider-payload-viewer.tsx",
        type: "registry:component",
      },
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
    name: "query-boundary",
    type: "registry:component",
    registryDependencies: ["@ui/view-state"],
    files: [
      { path: "components/query-boundary.tsx", type: "registry:component" },
      {
        path: "components/query-boundary-logic.ts",
        type: "registry:component",
      },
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
    name: "rail-layout",
    type: "registry:component",
    files: [{ path: "components/rail-layout.tsx", type: "registry:component" }],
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
    name: "reason-field",
    type: "registry:component",
    registryDependencies: [
      "@ui/reasoned-action-dialog",
      "@ui/text-field",
      "@ui/textarea-field",
    ],
    files: [
      { path: "components/reason-field.tsx", type: "registry:component" },
      { path: "components/reason-field-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "reason-presets",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/toggle"],
    files: [
      { path: "components/reason-presets.tsx", type: "registry:component" },
      {
        path: "components/reason-presets-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "reasoned-action-dialog",
    type: "registry:component",
    registryDependencies: [
      "@ui/confirm-dialog",
      "@ui/label",
      "@ui/radio-group",
    ],
    files: [
      {
        path: "components/reasoned-action-dialog.tsx",
        type: "registry:component",
      },
      {
        path: "components/reasoned-action-dialog-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "receipt-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/local-time",
      "@ui/segmented-control",
      "@ui/status-badge",
      "@ui/text-field",
      "@ui/view-state",
    ],
    files: [
      { path: "components/receipt-list.tsx", type: "registry:component" },
      { path: "components/receipt-list-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "recent-activity-panel",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/entity-avatar",
      "@ui/relative-time",
      "@ui/section-card",
      "@ui/tabs",
      "@ui/view-state",
    ],
    files: [
      {
        path: "components/recent-activity-panel.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "record-page",
    type: "registry:component",
    registryDependencies: ["@ui/detail-header", "@ui/skeleton"],
    files: [{ path: "components/record-page.tsx", type: "registry:component" }],
  },
  {
    name: "record-preview-dialog",
    type: "registry:component",
    registryDependencies: ["@ui/dialog", "@ui/view-state"],
    files: [
      {
        path: "components/record-preview-dialog.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "record-sheet",
    type: "registry:component",
    registryDependencies: ["@ui/sheet", "@ui/tabs"],
    files: [
      { path: "components/record-sheet.tsx", type: "registry:component" },
    ],
  },
  {
    name: "records-table",
    type: "registry:component",
    registryDependencies: ["@ui/copy-button", "@ui/empty-state", "@ui/hint"],
    files: [
      { path: "components/records-table.tsx", type: "registry:component" },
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
    name: "release-list",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/collapsible",
      "@ui/copy-button",
      "@ui/local-time",
      "@ui/release-feed",
      "@ui/status-badge",
      "@ui/view-state",
    ],
    files: [
      { path: "components/release-list.tsx", type: "registry:component" },
      { path: "components/release-list-logic.ts", type: "registry:component" },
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
    name: "resolved-src-cache",
    type: "registry:component",
    files: [
      { path: "components/resolved-src-cache.ts", type: "registry:component" },
    ],
  },
  {
    name: "resource-list",
    type: "registry:component",
    registryDependencies: [
      "@ui/list-row",
      "@ui/resource-list-state",
      "@ui/resource-rows-logic",
      "@ui/resource-view",
      "@ui/select-all-bar",
      "@ui/sort-header-button",
      "@ui/use-range-select",
      "@ui/use-resource-rows",
    ],
    files: [
      { path: "components/resource-list.tsx", type: "registry:component" },
    ],
  },
  {
    name: "resource-list-state",
    type: "registry:component",
    registryDependencies: ["@ui/filter-bar"],
    files: [
      { path: "components/resource-list-state.ts", type: "registry:component" },
    ],
  },
  {
    name: "resource-rows-logic",
    type: "registry:component",
    files: [
      { path: "components/resource-rows-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "resource-table",
    type: "registry:component",
    registryDependencies: [
      "@ui/data-table",
      "@ui/resource-view",
      "@ui/skeleton",
      "@ui/table",
      "@ui/table-columns",
      "@ui/use-resource-rows",
    ],
    files: [
      { path: "components/resource-table.tsx", type: "registry:component" },
    ],
  },
  {
    name: "resource-view",
    type: "registry:component",
    registryDependencies: [
      "@ui/empty-state",
      "@ui/filter-bar",
      "@ui/list-row",
      "@ui/pagination-bar",
      "@ui/resource-rows-logic",
      "@ui/view-state",
    ],
    files: [
      { path: "components/resource-view.tsx", type: "registry:component" },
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
    name: "review-decision-logic",
    type: "registry:component",
    registryDependencies: ["@ui/reason-presets"],
    files: [
      {
        path: "components/review-decision-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "review-decision-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/collapse",
      "@ui/confirm-dialog",
      "@ui/item-pager",
      "@ui/loading-button",
      "@ui/local-time",
      "@ui/reasoned-action-dialog",
      "@ui/review-decision-logic",
      "@ui/section-card",
    ],
    files: [
      {
        path: "components/review-decision-panel.tsx",
        type: "registry:component",
      },
    ],
  },
  {
    name: "role-icon",
    type: "registry:component",
    registryDependencies: ["@ui/free-fire-role-glyphs"],
    files: [{ path: "components/role-icon.tsx", type: "registry:component" }],
  },
  {
    name: "roster-editor",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/collapse",
      "@ui/empty-state",
      "@ui/entity-avatar",
      "@ui/icon-button",
      "@ui/option-card",
      "@ui/progress-bar",
      "@ui/select-field",
      "@ui/status-badge",
      "@ui/use-flip",
      "@ui/view-state",
    ],
    files: [
      { path: "components/roster-editor.tsx", type: "registry:component" },
      { path: "components/roster-editor-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "route-error",
    type: "registry:component",
    registryDependencies: ["@ui/admin-empty-state", "@ui/button"],
    files: [{ path: "components/route-error.tsx", type: "registry:component" }],
  },
  {
    name: "row-actions",
    type: "registry:component",
    registryDependencies: [
      "@ui/action-menu",
      "@ui/button",
      "@ui/confirm-dialog",
      "@ui/hint",
      "@ui/outcome-flow-logic",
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
    name: "schedule-strip",
    type: "registry:component",
    registryDependencies: ["@ui/schedule-timeline"],
    files: [
      { path: "components/schedule-strip.tsx", type: "registry:component" },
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
    name: "scope-selector",
    type: "registry:component",
    registryDependencies: ["@ui/segmented-control", "@ui/select-field"],
    files: [
      { path: "components/scope-selector.tsx", type: "registry:component" },
      {
        path: "components/scope-selector-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "scoped-page-header",
    type: "registry:component",
    registryDependencies: ["@ui/breadcrumb-trail", "@ui/detail-header"],
    files: [
      { path: "components/scoped-page-header.tsx", type: "registry:component" },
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
    name: "searchable-select",
    type: "registry:component",
    registryDependencies: ["@ui/select-field"],
    files: [
      { path: "components/searchable-select.tsx", type: "registry:component" },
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
    files: [
      { path: "components/section-card.tsx", type: "registry:component" },
    ],
  },
  {
    name: "section-nav-logic",
    type: "registry:component",
    files: [
      { path: "components/section-nav-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "section-save-card",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/disabled-reason",
      "@ui/error-summary",
      "@ui/leave-guard-logic",
      "@ui/loading-button",
      "@ui/section-card",
      "@ui/use-inline-save",
    ],
    files: [
      { path: "components/section-save-card.tsx", type: "registry:component" },
    ],
  },
  {
    name: "section-tabs-nav",
    type: "registry:component",
    registryDependencies: [
      "@ui/hint",
      "@ui/scroll-area-x",
      "@ui/section-nav-logic",
    ],
    files: [
      { path: "components/section-tabs-nav.tsx", type: "registry:component" },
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
    name: "settings-layout",
    type: "registry:component",
    registryDependencies: ["@ui/section-tabs-nav"],
    files: [
      { path: "components/settings-layout.tsx", type: "registry:component" },
    ],
  },
  {
    name: "settings-row",
    type: "registry:component",
    files: [
      { path: "components/settings-row.tsx", type: "registry:component" },
    ],
  },
  {
    name: "settings-section",
    type: "registry:component",
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/loading-button",
      "@ui/section-card",
    ],
    files: [
      { path: "components/settings-section.tsx", type: "registry:component" },
      {
        path: "components/settings-section-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "shell-skeleton",
    type: "registry:component",
    registryDependencies: ["@ui/skeleton"],
    files: [
      { path: "components/shell-skeleton.tsx", type: "registry:component" },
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
    name: "sla-badge",
    type: "registry:component",
    registryDependencies: ["@ui/sla-logic", "@ui/status-badge"],
    files: [{ path: "components/sla-badge.tsx", type: "registry:component" }],
  },
  {
    name: "sla-logic",
    type: "registry:component",
    registryDependencies: ["@ui/status-tone-logic"],
    files: [{ path: "components/sla-logic.ts", type: "registry:component" }],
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
    registryDependencies: [
      "@ui/button",
      "@ui/empty-state",
      "@ui/use-fill-height",
    ],
    files: [
      { path: "components/split-pane.tsx", type: "registry:component" },
      { path: "components/split-pane-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "standings-table",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/callout",
      "@ui/empty-state",
      "@ui/status-badge",
      "@ui/table",
      "@ui/value-bar",
      "@ui/view-state",
    ],
    files: [
      { path: "components/standings-table.tsx", type: "registry:component" },
      {
        path: "components/standings-table-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "stat-tile",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge", "@ui/segment-bar", "@ui/skeleton"],
    files: [{ path: "components/stat-tile.tsx", type: "registry:component" }],
  },
  {
    name: "stats-overview",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/label",
      "@ui/select",
      "@ui/skeleton",
      "@ui/stat-tile",
      "@ui/view-state",
    ],
    files: [
      { path: "components/stats-overview.tsx", type: "registry:component" },
    ],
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
    name: "status-page",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/copy-button", "@ui/empty-state"],
    files: [
      { path: "components/status-page.tsx", type: "registry:component" },
      { path: "components/status-page-logic.ts", type: "registry:component" },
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
    name: "studio-logic",
    type: "registry:component",
    files: [{ path: "components/studio-logic.ts", type: "registry:component" }],
  },
  {
    name: "studio-shell",
    type: "registry:component",
    dependencies: ["react-resizable-panels"],
    registryDependencies: [
      "@ui/resizable",
      "@ui/segmented-control",
      "@ui/shared-computer",
      "@ui/use-fill-height",
    ],
    files: [
      { path: "components/studio-shell.tsx", type: "registry:component" },
    ],
  },
  {
    name: "studio-toolbar",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/hint",
      "@ui/icon-button",
      "@ui/kbd",
      "@ui/loading-button",
      "@ui/query-boundary",
      "@ui/skeleton",
      "@ui/status-badge",
      "@ui/studio-logic",
    ],
    files: [
      { path: "components/studio-toolbar.tsx", type: "registry:component" },
    ],
  },
  {
    name: "switch-field",
    type: "registry:component",
    registryDependencies: ["@ui/field", "@ui/form-field", "@ui/switch"],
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
    name: "table-selection",
    type: "registry:component",
    files: [
      { path: "components/table-selection.ts", type: "registry:component" },
    ],
  },
  {
    name: "task-callout",
    type: "registry:component",
    registryDependencies: ["@ui/button", "@ui/callout"],
    files: [
      { path: "components/task-callout.tsx", type: "registry:component" },
    ],
  },
  {
    name: "team-cells",
    type: "registry:component",
    registryDependencies: ["@ui/entity-cells-logic", "@ui/entity-identity"],
    files: [{ path: "components/team-cells.tsx", type: "registry:component" }],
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
    name: "use-inline-save",
    type: "registry:component",
    registryDependencies: ["@ui/use-outcome-flow"],
    files: [
      { path: "components/use-inline-save.ts", type: "registry:component" },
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
    name: "use-resource-rows",
    type: "registry:component",
    registryDependencies: ["@ui/resource-rows-logic"],
    files: [
      { path: "components/use-resource-rows.ts", type: "registry:component" },
    ],
  },
  {
    name: "use-table-row-selection",
    type: "registry:component",
    registryDependencies: ["@ui/table-selection"],
    files: [
      {
        path: "components/use-table-row-selection.ts",
        type: "registry:component",
      },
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
    registryDependencies: ["@ui/canvas-viewport", "@ui/evidence-zoom-logic"],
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
    name: "verification-logic",
    type: "registry:component",
    registryDependencies: ["@ui/readiness-checklist", "@ui/status-badge"],
    files: [
      { path: "components/verification-logic.ts", type: "registry:component" },
    ],
  },
  {
    name: "verification-status-panel",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/action-menu",
      "@ui/callout",
      "@ui/dns-records-table",
      "@ui/loading-button",
      "@ui/readiness-checklist",
      "@ui/relative-time",
      "@ui/section-card",
      "@ui/status-badge",
      "@ui/verification-logic",
    ],
    files: [
      {
        path: "components/verification-status-panel.tsx",
        type: "registry:component",
      },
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
    name: "view-toggle",
    type: "registry:component",
    registryDependencies: ["@ui/hint", "@ui/toggle-group"],
    files: [{ path: "components/view-toggle.tsx", type: "registry:component" }],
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
    name: "wizard-logic",
    type: "registry:component",
    files: [{ path: "components/wizard-logic.ts", type: "registry:component" }],
  },
  {
    name: "work-queue-card",
    type: "registry:component",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/badge",
      "@ui/button",
      "@ui/loading-button",
      "@ui/relative-time",
      "@ui/skeleton",
      "@ui/stat-tile",
      "@ui/status-badge",
    ],
    files: [
      { path: "components/work-queue-card.tsx", type: "registry:component" },
      {
        path: "components/work-queue-card-logic.ts",
        type: "registry:component",
      },
    ],
  },
  {
    name: "workbench-dialog",
    type: "registry:component",
    registryDependencies: [
      "@ui/callout",
      "@ui/dialog",
      "@ui/form-overlay",
      "@ui/view-state",
    ],
    files: [
      { path: "components/workbench-dialog.tsx", type: "registry:component" },
      {
        path: "components/workbench-dialog-logic.ts",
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
];
