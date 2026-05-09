#!/bin/sh
set -e

: "${FIXED_WORKDAYS:=Thu,Fri,Sat}"
: "${ALTERNATING_WORKDAYS:=Wed}"
: "${ANCHOR_DATE:=2026-05-13}"
: "${WEEK_START:=Sun}"

cat > /usr/share/nginx/html/config.js <<EOF
window.SCHEDULE_CONFIG = {
  fixedWorkdays: "${FIXED_WORKDAYS}",
  alternatingWorkdays: "${ALTERNATING_WORKDAYS}",
  anchorDate: "${ANCHOR_DATE}",
  weekStart: "${WEEK_START}"
};
EOF
