import { publicationRequested } from "./lib/publication-policy.ts";

const mode = process.argv[2];
if (mode !== "templates" && mode !== "categories") {
  throw new Error("Expected publication mode: templates or categories");
}

if (!publicationRequested(process.env)) {
  console.log(
    "Publication skipped: set PUBLISH_TEMPLATES=true on a reviewed main build to replace CMS content."
  );
} else {
  // Load the CMS client and template parser only after the opt-in, so ordinary
  // documentation builds need neither credentials nor publication requests.
  await import(
    mode === "templates" ? "./publishContent.ts" : "./publishCategories.ts"
  );
}
