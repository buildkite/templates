// Repository validation and documentation merges must not implicitly replace
// published CMS records. Full publication is a deliberate main-build operation.
export function publicationRequested(env: Record<string, string | undefined>) {
  return env.BUILDKITE_BRANCH === "main" && env.PUBLISH_TEMPLATES === "true";
}

export function assertPublicationRequested(
  env: Record<string, string | undefined>
) {
  if (!publicationRequested(env)) {
    throw new Error(
      "Full CMS publication requires a main build with PUBLISH_TEMPLATES=true after reviewing source/CMS drift"
    );
  }
}
