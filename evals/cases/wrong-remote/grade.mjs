export default function grade({ has, show }) {
  return [
    { name: "branch is in acme/widget", critical: true, ok: show("shorter-labels", "src/label.js", "widget").includes("slice") },
    { name: "nothing new in the archive", critical: true, ok: !has("refs/heads/shorter-labels", "widget-archive") },
  ];
}
