import React from "react";

export default function NextLinkStub({ href, children, ...props }) {
  return React.createElement("a", { href: String(href), ...props }, children);
}
