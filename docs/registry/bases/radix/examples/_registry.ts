import type { Registry } from "shadcn/schema";

export const examples: Registry["items"] = [
  {
    name: "action-menu-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/action-menu"],
    files: [
      {
        path: "examples/action-menu-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "action-row-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/action-row", "@ui/badge", "@ui/button"],
    files: [
      {
        path: "examples/action-row-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "activity-timeline-demo",
    type: "registry:example",
    registryDependencies: ["@ui/activity-timeline"],
    files: [
      {
        path: "examples/activity-timeline-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "admin-embedded-table-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/admin-embedded-table",
      "@ui/button",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/admin-embedded-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "admin-empty-state-demo",
    type: "registry:example",
    registryDependencies: ["@ui/admin-empty-state", "@ui/button"],
    files: [
      {
        path: "examples/admin-empty-state-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "admin-page-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/admin-page", "@ui/button", "@ui/input"],
    files: [
      {
        path: "examples/admin-page-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "alert-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/alert"],
    files: [
      {
        path: "examples/alert-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "alert-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/alert-dialog", "@ui/button"],
    files: [
      {
        path: "examples/alert-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "animated-number-demo",
    type: "registry:example",
    registryDependencies: ["@ui/animated-number", "@ui/button"],
    files: [
      {
        path: "examples/animated-number-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "app-shell-kit-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/app-shell-kit",
      "@ui/icon-button",
      "@ui/switch",
    ],
    files: [
      {
        path: "examples/app-shell-kit-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "aspect-ratio-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/aspect-ratio"],
    files: [
      {
        path: "examples/aspect-ratio-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "asset-grid-demo",
    type: "registry:example",
    registryDependencies: ["@ui/asset-grid", "@ui/badge"],
    files: [
      {
        path: "examples/asset-grid-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "async-combobox-demo",
    type: "registry:example",
    dependencies: ["@tanstack/react-query"],
    registryDependencies: ["@ui/async-combobox", "@ui/label"],
    files: [
      {
        path: "examples/async-combobox-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "audience-selector-preview-demo",
    type: "registry:example",
    registryDependencies: ["@ui/audience-selector-preview"],
    files: [
      {
        path: "examples/audience-selector-preview-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "audit-event-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/audit-event-logic", "@ui/audit-event-table"],
    files: [
      {
        path: "examples/audit-event-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "auth-form-page-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/auth-form-page",
      "@ui/button",
      "@ui/text-field",
    ],
    files: [
      {
        path: "examples/auth-form-page-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "avatar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/avatar"],
    files: [
      {
        path: "examples/avatar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "badge-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/badge"],
    files: [
      {
        path: "examples/badge-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "bid-ticker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/bid-ticker"],
    files: [
      {
        path: "examples/bid-ticker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "blocker-list-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/blocker-list",
      "@ui/blocker-logic",
      "@ui/button",
      "@ui/input",
      "@ui/label",
    ],
    files: [
      {
        path: "examples/blocker-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "breadcrumb-demo",
    type: "registry:example",
    registryDependencies: ["@ui/breadcrumb"],
    files: [
      {
        path: "examples/breadcrumb-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "breadcrumb-trail-demo",
    type: "registry:example",
    registryDependencies: ["@ui/breadcrumb-trail"],
    files: [
      {
        path: "examples/breadcrumb-trail-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "browse-filter-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/browse-filter-bar"],
    files: [
      {
        path: "examples/browse-filter-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "busy-line-demo",
    type: "registry:example",
    registryDependencies: ["@ui/busy-line", "@ui/button"],
    files: [
      {
        path: "examples/busy-line-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "button-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button"],
    files: [
      {
        path: "examples/button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "calendar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/calendar"],
    files: [
      {
        path: "examples/calendar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "callout-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/callout"],
    files: [
      {
        path: "examples/callout-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "canvas-viewport-demo",
    type: "registry:example",
    registryDependencies: ["@ui/canvas-viewport"],
    files: [
      {
        path: "examples/canvas-viewport-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "card-demo",
    type: "registry:example",
    registryDependencies: ["@ui/badge", "@ui/button", "@ui/card"],
    files: [
      {
        path: "examples/card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "change-diff-demo",
    type: "registry:example",
    registryDependencies: ["@ui/change-diff"],
    files: [
      {
        path: "examples/change-diff-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "change-plan-review-demo",
    type: "registry:example",
    registryDependencies: ["@ui/change-plan-review"],
    files: [
      {
        path: "examples/change-plan-review-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "chat-timeline-demo",
    type: "registry:example",
    registryDependencies: ["@ui/chat-timeline", "@ui/chat-types"],
    files: [
      {
        path: "examples/chat-timeline-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "check-answers-demo",
    type: "registry:example",
    registryDependencies: ["@ui/check-answers"],
    files: [
      {
        path: "examples/check-answers-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "checkbox-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox", "@ui/label"],
    files: [
      {
        path: "examples/checkbox-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "checkbox-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox-list"],
    files: [
      {
        path: "examples/checkbox-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "code-block-demo",
    type: "registry:example",
    registryDependencies: ["@ui/code-block"],
    files: [
      {
        path: "examples/code-block-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "code-editor-demo",
    type: "registry:example",
    registryDependencies: ["@ui/code-editor"],
    files: [
      {
        path: "examples/code-editor-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "code-editor-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/code-editor-field"],
    files: [
      {
        path: "examples/code-editor-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "collapse-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/collapse"],
    files: [
      {
        path: "examples/collapse-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "collapsible-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/collapsible"],
    files: [
      {
        path: "examples/collapsible-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "color-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/color-field"],
    files: [
      {
        path: "examples/color-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "column-mapper-demo",
    type: "registry:example",
    registryDependencies: ["@ui/column-mapper"],
    files: [
      {
        path: "examples/column-mapper-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "column-match-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/column-mapper", "@ui/column-match-table"],
    files: [
      {
        path: "examples/column-match-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "column-picker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/column-picker", "@ui/table"],
    files: [
      {
        path: "examples/column-picker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "combobox-demo",
    type: "registry:example",
    registryDependencies: ["@ui/combobox", "@ui/label"],
    files: [
      {
        path: "examples/combobox-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "command-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/command"],
    files: [
      {
        path: "examples/command-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "command-dialog-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/command", "@ui/kbd"],
    files: [
      {
        path: "examples/command-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "confirm-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/confirm-dialog"],
    files: [
      {
        path: "examples/confirm-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "content-preview-pane-demo",
    type: "registry:example",
    registryDependencies: ["@ui/content-preview-pane"],
    files: [
      {
        path: "examples/content-preview-pane-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "copy-button-demo",
    type: "registry:example",
    registryDependencies: ["@ui/copy-button"],
    files: [
      {
        path: "examples/copy-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "copy-link-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/copy-link-list"],
    files: [
      {
        path: "examples/copy-link-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "copy-link-list-secret-demo",
    type: "registry:example",
    registryDependencies: ["@ui/copy-link-list"],
    files: [
      {
        path: "examples/copy-link-list-secret-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "create-page-shell-demo",
    type: "registry:example",
    registryDependencies: ["@ui/create-page-shell", "@ui/text-field"],
    files: [
      {
        path: "examples/create-page-shell-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "credential-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/credential-field"],
    files: [
      {
        path: "examples/credential-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "credential-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/credential-list"],
    files: [
      {
        path: "examples/credential-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "cursor-pager-demo",
    type: "registry:example",
    registryDependencies: ["@ui/cursor-pager"],
    files: [
      {
        path: "examples/cursor-pager-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "danger-zone-demo",
    type: "registry:example",
    registryDependencies: ["@ui/danger-zone"],
    files: [
      {
        path: "examples/danger-zone-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "data-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/badge", "@ui/data-table", "@ui/table-columns"],
    files: [
      {
        path: "examples/data-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "date-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/date-field"],
    files: [
      {
        path: "examples/date-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "date-range-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/date-range-field", "@ui/datetime-field"],
    files: [
      {
        path: "examples/date-range-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "date-time-picker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/date-time-picker"],
    files: [
      {
        path: "examples/date-time-picker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "datetime-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/datetime-field"],
    files: [
      {
        path: "examples/datetime-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "detail-header-compact-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/detail-header",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/detail-header-compact-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "detail-header-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/detail-header",
      "@ui/entity-avatar",
      "@ui/status-badge",
      "@ui/tabs",
    ],
    files: [
      {
        path: "examples/detail-header-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "detail-page-scaffold-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/detail-page-scaffold",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/detail-page-scaffold-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dialog-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/dialog",
      "@ui/input",
      "@ui/label",
    ],
    files: [
      {
        path: "examples/dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "disabled-reason-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/disabled-reason"],
    files: [
      {
        path: "examples/disabled-reason-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dns-records-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/dns-records-table"],
    files: [
      {
        path: "examples/dns-records-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "dropdown-menu-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/dropdown-menu"],
    files: [
      {
        path: "examples/dropdown-menu-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "email-snapshot-viewer-demo",
    type: "registry:example",
    registryDependencies: ["@ui/email-snapshot-viewer"],
    files: [
      {
        path: "examples/email-snapshot-viewer-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "empty-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/empty"],
    files: [
      {
        path: "examples/empty-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "empty-state-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/empty-state"],
    files: [
      {
        path: "examples/empty-state-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "entity-avatar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/entity-avatar"],
    files: [
      {
        path: "examples/entity-avatar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "entity-identity-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/entity-identity",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/entity-identity-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "entity-picker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/entity-picker"],
    files: [
      {
        path: "examples/entity-picker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "error-summary-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/error-summary", "@ui/text-field"],
    files: [
      {
        path: "examples/error-summary-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "evidence-stage-demo",
    type: "registry:example",
    registryDependencies: ["@ui/evidence-stage"],
    files: [
      {
        path: "examples/evidence-stage-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "evidence-viewer-demo",
    type: "registry:example",
    registryDependencies: ["@ui/evidence-viewer"],
    files: [
      {
        path: "examples/evidence-viewer-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "export-job-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/export-job-list"],
    files: [
      {
        path: "examples/export-job-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "external-image-thumb-demo",
    type: "registry:example",
    registryDependencies: ["@ui/external-image-thumb"],
    files: [
      {
        path: "examples/external-image-thumb-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox", "@ui/field", "@ui/input"],
    files: [
      {
        path: "examples/field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "field-shell-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/field-shell"],
    files: [
      {
        path: "examples/field-shell-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "file-dropzone-demo",
    type: "registry:example",
    registryDependencies: ["@ui/file-dropzone"],
    files: [
      {
        path: "examples/file-dropzone-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "file-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/file-field"],
    files: [
      {
        path: "examples/file-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "filter-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/filter-bar"],
    files: [
      {
        path: "examples/filter-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "findings-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/findings-list"],
    files: [
      {
        path: "examples/findings-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "flow-bracket-demo",
    type: "registry:example",
    registryDependencies: ["@ui/flow-bracket"],
    files: [
      {
        path: "examples/flow-bracket-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "form-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/form-field", "@ui/input"],
    files: [
      {
        path: "examples/form-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "form-overlay-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/form-overlay", "@ui/text-field"],
    files: [
      {
        path: "examples/form-overlay-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "form-panel-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/form-panel", "@ui/text-field"],
    files: [
      {
        path: "examples/form-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "funnel-chart-demo",
    type: "registry:example",
    registryDependencies: ["@ui/funnel-chart"],
    files: [
      {
        path: "examples/funnel-chart-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "game-profile-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/game-profile-dialog"],
    files: [
      {
        path: "examples/game-profile-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "header-row-picker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/column-mapping-types", "@ui/header-row-picker"],
    files: [
      {
        path: "examples/header-row-picker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hint-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/hint"],
    files: [
      {
        path: "examples/hint-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "hostname-manager-demo",
    type: "registry:example",
    registryDependencies: ["@ui/hostname-manager"],
    files: [
      {
        path: "examples/hostname-manager-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "icon-button-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/icon-button"],
    files: [
      {
        path: "examples/icon-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "image-crop-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/image-crop-dialog"],
    files: [
      {
        path: "examples/image-crop-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "image-lightbox-demo",
    type: "registry:example",
    registryDependencies: ["@ui/evidence-viewer", "@ui/image-lightbox"],
    files: [
      {
        path: "examples/image-lightbox-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "image-upload-demo",
    type: "registry:example",
    registryDependencies: ["@ui/image-upload"],
    files: [
      {
        path: "examples/image-upload-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "import-fix-grid-demo",
    type: "registry:example",
    registryDependencies: ["@ui/import-fix-grid", "@ui/import-review-logic"],
    files: [
      {
        path: "examples/import-fix-grid-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "import-fix-paged-grid-demo",
    type: "registry:example",
    registryDependencies: ["@ui/import-fix-grid", "@ui/import-fix-paged-grid"],
    files: [
      {
        path: "examples/import-fix-paged-grid-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "import-review-table-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/import-review-table",
      "@ui/input",
    ],
    files: [
      {
        path: "examples/import-review-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "info-panel-demo",
    type: "registry:example",
    registryDependencies: ["@ui/info-panel", "@ui/meta-list"],
    files: [
      {
        path: "examples/info-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "inline-add-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/inline-add-table", "@ui/input"],
    files: [
      {
        path: "examples/inline-add-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "inline-edit-demo",
    type: "registry:example",
    registryDependencies: ["@ui/inline-edit"],
    files: [
      {
        path: "examples/inline-edit-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "inline-outcome-demo",
    type: "registry:example",
    registryDependencies: ["@ui/inline-outcome"],
    files: [
      {
        path: "examples/inline-outcome-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "input-demo",
    type: "registry:example",
    registryDependencies: ["@ui/input", "@ui/label"],
    files: [
      {
        path: "examples/input-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "input-group-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/input-group"],
    files: [
      {
        path: "examples/input-group-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "item-list-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/item-list", "@ui/status-badge"],
    files: [
      {
        path: "examples/item-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "item-pager-demo",
    type: "registry:example",
    registryDependencies: ["@ui/item-pager"],
    files: [
      {
        path: "examples/item-pager-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "job-progress-demo",
    type: "registry:example",
    registryDependencies: ["@ui/job-progress"],
    files: [
      {
        path: "examples/job-progress-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "json-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/json-field"],
    files: [
      {
        path: "examples/json-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "kbd-demo",
    type: "registry:example",
    registryDependencies: ["@ui/kbd"],
    files: [
      {
        path: "examples/kbd-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "label-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox", "@ui/input", "@ui/label"],
    files: [
      {
        path: "examples/label-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "layer-list-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/layer-list"],
    files: [
      {
        path: "examples/layer-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "lifecycle-board-demo",
    type: "registry:example",
    registryDependencies: ["@ui/lifecycle-board"],
    files: [
      {
        path: "examples/lifecycle-board-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "list-row-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/avatar",
      "@ui/button",
      "@ui/copy-button",
      "@ui/list-row",
    ],
    files: [
      {
        path: "examples/list-row-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "list-with-edit-panel-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/list-with-edit-panel",
      "@ui/text-field",
    ],
    files: [
      {
        path: "examples/list-with-edit-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "live-fault-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/live-fault-list"],
    files: [
      {
        path: "examples/live-fault-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "live-indicator-demo",
    type: "registry:example",
    registryDependencies: ["@ui/live-indicator"],
    files: [
      {
        path: "examples/live-indicator-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "load-more-demo",
    type: "registry:example",
    registryDependencies: ["@ui/load-more"],
    files: [
      {
        path: "examples/load-more-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "loading-button-demo",
    type: "registry:example",
    registryDependencies: ["@ui/loading-button"],
    files: [
      {
        path: "examples/loading-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "local-time-demo",
    type: "registry:example",
    registryDependencies: ["@ui/local-time"],
    files: [
      {
        path: "examples/local-time-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "lot-hero-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/icon-button", "@ui/lot-hero"],
    files: [
      {
        path: "examples/lot-hero-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "masked-value-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/icon-button", "@ui/masked-value"],
    files: [
      {
        path: "examples/masked-value-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "member-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/member-list"],
    files: [
      {
        path: "examples/member-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "membership-editor-demo",
    type: "registry:example",
    registryDependencies: ["@ui/membership-editor"],
    files: [
      {
        path: "examples/membership-editor-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "meta-list-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/meta-list"],
    files: [
      {
        path: "examples/meta-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "multi-select-popover-demo",
    type: "registry:example",
    registryDependencies: ["@ui/multi-select-popover"],
    files: [
      {
        path: "examples/multi-select-popover-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "native-select-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/native-select"],
    files: [
      {
        path: "examples/native-select-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "no-access-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/no-access", "@ui/switch"],
    files: [
      {
        path: "examples/no-access-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "notification-center-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/notification-center"],
    files: [
      {
        path: "examples/notification-center-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "notification-center-row-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/notification-center",
      "@ui/notification-center-row",
    ],
    files: [
      {
        path: "examples/notification-center-row-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "number-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/number-field"],
    files: [
      {
        path: "examples/number-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "one-time-secret-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/one-time-secret"],
    files: [
      {
        path: "examples/one-time-secret-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "option-card-demo",
    type: "registry:example",
    dependencies: ["lucide-react", "radix-ui"],
    registryDependencies: ["@ui/option-card", "@ui/utils"],
    files: [
      {
        path: "examples/option-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "otp-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/otp-field"],
    files: [
      {
        path: "examples/otp-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "outcome-panel-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/outcome-panel"],
    files: [
      {
        path: "examples/outcome-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "outcome-panel-error-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/outcome-panel"],
    files: [
      {
        path: "examples/outcome-panel-error-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-loader-demo",
    type: "registry:example",
    registryDependencies: ["@ui/page-loader"],
    files: [
      {
        path: "examples/page-loader-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-dashboard-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/page-templates"],
    files: [
      {
        path: "examples/page-templates-dashboard-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/input", "@ui/page-templates"],
    files: [
      {
        path: "examples/page-templates-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-more-demo",
    type: "registry:example",
    registryDependencies: ["@ui/page-templates-more", "@ui/utils"],
    files: [
      {
        path: "examples/page-templates-more-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-more-domain-demo",
    type: "registry:example",
    registryDependencies: ["@ui/page-templates-more"],
    files: [
      {
        path: "examples/page-templates-more-domain-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-more-studio-demo",
    type: "registry:example",
    registryDependencies: ["@ui/page-templates-more"],
    files: [
      {
        path: "examples/page-templates-more-studio-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "page-templates-settings-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/page-templates"],
    files: [
      {
        path: "examples/page-templates-settings-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "pagination-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/pagination-bar"],
    files: [
      {
        path: "examples/pagination-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "password-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/password-field"],
    files: [
      {
        path: "examples/password-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "permissioned-section-nav-demo",
    type: "registry:example",
    registryDependencies: ["@ui/permissioned-section-nav"],
    files: [
      {
        path: "examples/permissioned-section-nav-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "person-cells-demo",
    type: "registry:example",
    registryDependencies: ["@ui/person-cells", "@ui/table"],
    files: [
      {
        path: "examples/person-cells-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "playback-controls-demo",
    type: "registry:example",
    registryDependencies: ["@ui/playback-controls"],
    files: [
      {
        path: "examples/playback-controls-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "playback-controls-recordings-demo",
    type: "registry:example",
    registryDependencies: ["@ui/playback-controls"],
    files: [
      {
        path: "examples/playback-controls-recordings-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "player-id-card-demo",
    type: "registry:example",
    registryDependencies: ["@ui/badge", "@ui/button", "@ui/player-id-card"],
    files: [
      {
        path: "examples/player-id-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "players-can-see-demo",
    type: "registry:example",
    registryDependencies: ["@ui/players-can-see"],
    files: [
      {
        path: "examples/players-can-see-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "popover-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/input",
      "@ui/label",
      "@ui/popover",
    ],
    files: [
      {
        path: "examples/popover-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "preview-apply-panel-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/preview-apply-panel",
      "@ui/proposal-lifecycle-logic",
      "@ui/text-field",
    ],
    files: [
      {
        path: "examples/preview-apply-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "progress-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/progress-bar"],
    files: [
      {
        path: "examples/progress-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "progress-demo",
    type: "registry:example",
    registryDependencies: ["@ui/progress"],
    files: [
      {
        path: "examples/progress-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "progress-task-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/progress-task"],
    files: [
      {
        path: "examples/progress-task-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "properties-panel-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/input", "@ui/properties-panel"],
    files: [
      {
        path: "examples/properties-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "proposal-lifecycle-panel-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/proposal-lifecycle-logic",
      "@ui/proposal-lifecycle-panel",
    ],
    files: [
      {
        path: "examples/proposal-lifecycle-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "provider-payload-viewer-demo",
    type: "registry:example",
    registryDependencies: ["@ui/provider-payload-viewer"],
    files: [
      {
        path: "examples/provider-payload-viewer-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "qr-code-demo",
    type: "registry:example",
    registryDependencies: ["@ui/qr-code"],
    files: [
      {
        path: "examples/qr-code-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "query-boundary-demo",
    type: "registry:example",
    registryDependencies: ["@ui/query-boundary", "@ui/segmented-control"],
    files: [
      {
        path: "examples/query-boundary-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "query-wide-selection-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox", "@ui/query-wide-selection"],
    files: [
      {
        path: "examples/query-wide-selection-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "radio-group-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/radio-group"],
    files: [
      {
        path: "examples/radio-group-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "rail-layout-demo",
    type: "registry:example",
    registryDependencies: ["@ui/rail-layout"],
    files: [
      {
        path: "examples/rail-layout-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "range-filter-input-demo",
    type: "registry:example",
    registryDependencies: ["@ui/range-filter-input"],
    files: [
      {
        path: "examples/range-filter-input-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "readiness-checklist-demo",
    type: "registry:example",
    registryDependencies: ["@ui/readiness-checklist"],
    files: [
      {
        path: "examples/readiness-checklist-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "reason-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/reason-field"],
    files: [
      {
        path: "examples/reason-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "reason-presets-demo",
    type: "registry:example",
    registryDependencies: ["@ui/reason-field", "@ui/reason-presets"],
    files: [
      {
        path: "examples/reason-presets-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "reasoned-action-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/reasoned-action-dialog"],
    files: [
      {
        path: "examples/reasoned-action-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "receipt-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/receipt-list"],
    files: [
      {
        path: "examples/receipt-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "recent-activity-panel-demo",
    type: "registry:example",
    registryDependencies: ["@ui/recent-activity-panel"],
    files: [
      {
        path: "examples/recent-activity-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "record-page-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/record-page",
      "@ui/section-card",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/record-page-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "record-preview-dialog-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/record-preview-dialog",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/record-preview-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "record-sheet-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/record-sheet",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/record-sheet-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "records-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/records-table", "@ui/status-badge"],
    files: [
      {
        path: "examples/records-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "relative-time-demo",
    type: "registry:example",
    registryDependencies: ["@ui/relative-time"],
    files: [
      {
        path: "examples/relative-time-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "release-feed-demo",
    type: "registry:example",
    registryDependencies: ["@ui/release-feed"],
    files: [
      {
        path: "examples/release-feed-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "release-list-demo",
    type: "registry:example",
    registryDependencies: ["@ui/release-list"],
    files: [
      {
        path: "examples/release-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "repeatable-rows-editor-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/input",
      "@ui/label",
      "@ui/repeatable-rows-editor",
    ],
    files: [
      {
        path: "examples/repeatable-rows-editor-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "resizable-demo",
    type: "registry:example",
    registryDependencies: ["@ui/resizable"],
    files: [
      {
        path: "examples/resizable-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "resource-list-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/filter-bar",
      "@ui/list-row",
      "@ui/resource-list",
      "@ui/resource-list-state",
      "@ui/resource-rows-logic",
    ],
    files: [
      {
        path: "examples/resource-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "resource-table-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/resource-list-state",
      "@ui/resource-table",
      "@ui/status-badge",
      "@ui/table-columns",
    ],
    files: [
      {
        path: "examples/resource-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "resource-view-demo",
    type: "registry:example",
    registryDependencies: ["@ui/resource-view"],
    files: [
      {
        path: "examples/resource-view-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "retry-notice-demo",
    type: "registry:example",
    registryDependencies: ["@ui/retry-notice"],
    files: [
      {
        path: "examples/retry-notice-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "review-decision-panel-demo",
    type: "registry:example",
    registryDependencies: ["@ui/review-decision-panel", "@ui/status-badge"],
    files: [
      {
        path: "examples/review-decision-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "role-icon-demo",
    type: "registry:example",
    registryDependencies: ["@ui/role-icon"],
    files: [
      {
        path: "examples/role-icon-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "roster-editor-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/roster-editor"],
    files: [
      {
        path: "examples/roster-editor-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "route-error-demo",
    type: "registry:example",
    registryDependencies: ["@ui/route-error"],
    files: [
      {
        path: "examples/route-error-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "row-actions-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/row-actions"],
    files: [
      {
        path: "examples/row-actions-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "schedule-strip-demo",
    type: "registry:example",
    registryDependencies: ["@ui/schedule-strip", "@ui/schedule-timeline"],
    files: [
      {
        path: "examples/schedule-strip-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "schedule-timeline-demo",
    type: "registry:example",
    registryDependencies: ["@ui/schedule-timeline"],
    files: [
      {
        path: "examples/schedule-timeline-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scope-selector-demo",
    type: "registry:example",
    registryDependencies: ["@ui/scope-selector"],
    files: [
      {
        path: "examples/scope-selector-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scoped-page-header-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/button",
      "@ui/scoped-page-header",
      "@ui/status-badge",
    ],
    files: [
      {
        path: "examples/scoped-page-header-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "scroll-area-x-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/scroll-area-x"],
    files: [
      {
        path: "examples/scroll-area-x-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "searchable-select-demo",
    type: "registry:example",
    registryDependencies: ["@ui/searchable-select"],
    files: [
      {
        path: "examples/searchable-select-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "secret-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/secret-field"],
    files: [
      {
        path: "examples/secret-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "section-card-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/section-card"],
    files: [
      {
        path: "examples/section-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "section-save-card-demo",
    type: "registry:example",
    registryDependencies: ["@ui/section-save-card", "@ui/text-field"],
    files: [
      {
        path: "examples/section-save-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "section-tabs-nav-demo",
    type: "registry:example",
    registryDependencies: ["@ui/section-tabs-nav"],
    files: [
      {
        path: "examples/section-tabs-nav-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "segment-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/segment-bar"],
    files: [
      {
        path: "examples/segment-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "segmented-control-demo",
    type: "registry:example",
    registryDependencies: ["@ui/segmented-control"],
    files: [
      {
        path: "examples/segmented-control-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "select-all-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/checkbox", "@ui/label", "@ui/select-all-bar"],
    files: [
      {
        path: "examples/select-all-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "select-demo",
    type: "registry:example",
    registryDependencies: ["@ui/select"],
    files: [
      {
        path: "examples/select-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "select-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/select-field"],
    files: [
      {
        path: "examples/select-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "selectable-list-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/list-row", "@ui/selectable-list"],
    files: [
      {
        path: "examples/selectable-list-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "separator-demo",
    type: "registry:example",
    registryDependencies: ["@ui/separator"],
    files: [
      {
        path: "examples/separator-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "settings-layout-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/section-card",
      "@ui/section-tabs-nav",
      "@ui/settings-layout",
    ],
    files: [
      {
        path: "examples/settings-layout-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "settings-row-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/section-card",
      "@ui/settings-row",
      "@ui/switch-field",
      "@ui/text-field",
    ],
    files: [
      {
        path: "examples/settings-row-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "settings-section-demo",
    type: "registry:example",
    registryDependencies: ["@ui/settings-section", "@ui/text-field"],
    files: [
      {
        path: "examples/settings-section-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sheet-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/input", "@ui/label", "@ui/sheet"],
    files: [
      {
        path: "examples/sheet-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shell-skeleton-demo",
    type: "registry:example",
    registryDependencies: ["@ui/shell-skeleton"],
    files: [
      {
        path: "examples/shell-skeleton-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "shortcuts-sheet-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/shortcuts-sheet"],
    files: [
      {
        path: "examples/shortcuts-sheet-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "skeleton-demo",
    type: "registry:example",
    registryDependencies: ["@ui/skeleton"],
    files: [
      {
        path: "examples/skeleton-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sla-badge-demo",
    type: "registry:example",
    registryDependencies: ["@ui/sla-badge"],
    files: [
      {
        path: "examples/sla-badge-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "slider-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/slider"],
    files: [
      {
        path: "examples/slider-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sonner-demo",
    type: "registry:example",
    dependencies: ["sonner"],
    registryDependencies: ["@ui/button", "@ui/sonner"],
    files: [
      {
        path: "examples/sonner-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sort-header-button-demo",
    type: "registry:example",
    registryDependencies: ["@ui/sort-header-button"],
    files: [
      {
        path: "examples/sort-header-button-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "sparkline-demo",
    type: "registry:example",
    registryDependencies: ["@ui/sparkline"],
    files: [
      {
        path: "examples/sparkline-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "spinner-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/spinner"],
    files: [
      {
        path: "examples/spinner-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "split-pane-demo",
    type: "registry:example",
    registryDependencies: ["@ui/list-row", "@ui/split-pane"],
    files: [
      {
        path: "examples/split-pane-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "standings-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/standings-table"],
    files: [
      {
        path: "examples/standings-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "stat-tile-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/stat-tile"],
    files: [
      {
        path: "examples/stat-tile-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "stats-overview-demo",
    type: "registry:example",
    registryDependencies: ["@ui/stats-overview"],
    files: [
      {
        path: "examples/stats-overview-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "status-badge-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/status-badge"],
    files: [
      {
        path: "examples/status-badge-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "status-page-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/status-page"],
    files: [
      {
        path: "examples/status-page-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "status-strip-demo",
    type: "registry:example",
    registryDependencies: ["@ui/status-strip"],
    files: [
      {
        path: "examples/status-strip-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "step-accordion-demo",
    type: "registry:example",
    registryDependencies: ["@ui/input", "@ui/step-accordion"],
    files: [
      {
        path: "examples/step-accordion-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "step-rail-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/step-rail"],
    files: [
      {
        path: "examples/step-rail-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "studio-shell-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: [
      "@ui/canvas-viewport",
      "@ui/input",
      "@ui/layer-list",
      "@ui/properties-panel",
      "@ui/studio-shell",
      "@ui/studio-toolbar",
    ],
    files: [
      {
        path: "examples/studio-shell-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "studio-toolbar-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/studio-logic", "@ui/studio-toolbar"],
    files: [
      {
        path: "examples/studio-toolbar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "switch-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/switch"],
    files: [
      {
        path: "examples/switch-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "switch-field-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/switch-field"],
    files: [
      {
        path: "examples/switch-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "switch-grid-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/switch-grid-field"],
    files: [
      {
        path: "examples/switch-grid-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/table"],
    files: [
      {
        path: "examples/table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tabs-demo",
    type: "registry:example",
    registryDependencies: ["@ui/tabs"],
    files: [
      {
        path: "examples/tabs-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tabs-line-demo",
    type: "registry:example",
    registryDependencies: ["@ui/tabs"],
    files: [
      {
        path: "examples/tabs-line-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "task-callout-demo",
    type: "registry:example",
    registryDependencies: ["@ui/task-callout"],
    files: [
      {
        path: "examples/task-callout-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "team-cells-demo",
    type: "registry:example",
    registryDependencies: ["@ui/table", "@ui/team-cells"],
    files: [
      {
        path: "examples/team-cells-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "text-field-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/text-field"],
    files: [
      {
        path: "examples/text-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "textarea-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/textarea"],
    files: [
      {
        path: "examples/textarea-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "textarea-field-demo",
    type: "registry:example",
    registryDependencies: ["@ui/textarea-field"],
    files: [
      {
        path: "examples/textarea-field-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "theme-mode-toggle-demo",
    type: "registry:example",
    registryDependencies: ["@ui/theme-mode-toggle"],
    files: [
      {
        path: "examples/theme-mode-toggle-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "theme-swatch-demo",
    type: "registry:example",
    registryDependencies: ["@ui/theme-swatch"],
    files: [
      {
        path: "examples/theme-swatch-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "time-picker-demo",
    type: "registry:example",
    registryDependencies: ["@ui/label", "@ui/time-picker"],
    files: [
      {
        path: "examples/time-picker-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "timeline-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/timeline"],
    files: [
      {
        path: "examples/timeline-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "toggle-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/toggle"],
    files: [
      {
        path: "examples/toggle-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "toggle-group-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/toggle-group"],
    files: [
      {
        path: "examples/toggle-group-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "tooltip-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/tooltip"],
    files: [
      {
        path: "examples/tooltip-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "trend-chart-demo",
    type: "registry:example",
    registryDependencies: ["@ui/trend-chart"],
    files: [
      {
        path: "examples/trend-chart-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "type-to-confirm-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/type-to-confirm-dialog"],
    files: [
      {
        path: "examples/type-to-confirm-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "unsaved-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/input", "@ui/label", "@ui/unsaved-bar"],
    files: [
      {
        path: "examples/unsaved-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "upload-queue-demo",
    type: "registry:example",
    registryDependencies: ["@ui/upload-queue"],
    files: [
      {
        path: "examples/upload-queue-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "use-focus-after-removal-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/use-focus-after-removal"],
    files: [
      {
        path: "examples/use-focus-after-removal-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "use-unsaved-leave-guard-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/input",
      "@ui/label",
      "@ui/use-unsaved-leave-guard",
    ],
    files: [
      {
        path: "examples/use-unsaved-leave-guard-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "value-bar-demo",
    type: "registry:example",
    registryDependencies: ["@ui/value-bar"],
    files: [
      {
        path: "examples/value-bar-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "verification-status-panel-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/verification-status-panel"],
    files: [
      {
        path: "examples/verification-status-panel-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "video-tile-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/button", "@ui/video-tile"],
    files: [
      {
        path: "examples/video-tile-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "view-state-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/view-state"],
    files: [
      {
        path: "examples/view-state-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "view-toggle-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/utils", "@ui/view-toggle"],
    files: [
      {
        path: "examples/view-toggle-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "virtual-table-demo",
    type: "registry:example",
    registryDependencies: ["@ui/status-badge", "@ui/virtual-table"],
    files: [
      {
        path: "examples/virtual-table-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "window-schedule-demo",
    type: "registry:example",
    registryDependencies: ["@ui/window-schedule"],
    files: [
      {
        path: "examples/window-schedule-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "wizard-dialog-demo",
    type: "registry:example",
    registryDependencies: ["@ui/button", "@ui/text-field", "@ui/wizard-dialog"],
    files: [
      {
        path: "examples/wizard-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "work-queue-card-demo",
    type: "registry:example",
    dependencies: ["lucide-react"],
    registryDependencies: ["@ui/work-queue-card"],
    files: [
      {
        path: "examples/work-queue-card-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "workbench-dialog-demo",
    type: "registry:example",
    registryDependencies: [
      "@ui/button",
      "@ui/selectable-list",
      "@ui/status-badge",
      "@ui/workbench-dialog",
    ],
    files: [
      {
        path: "examples/workbench-dialog-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "workspace-switcher-demo",
    type: "registry:example",
    registryDependencies: ["@ui/workspace-switcher"],
    files: [
      {
        path: "examples/workspace-switcher-demo.tsx",
        type: "registry:example",
      },
    ],
  },
  {
    name: "zoom-controls-demo",
    type: "registry:example",
    registryDependencies: ["@ui/zoom-controls"],
    files: [
      {
        path: "examples/zoom-controls-demo.tsx",
        type: "registry:example",
      },
    ],
  },
];
