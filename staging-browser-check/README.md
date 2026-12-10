---
title: Check a staging deployment in Chrome
description: Confirm that a staging page renders the expected release marker before promoting a deployment.
author: "StaticBox"
use_cases: ["CD", "Web"]
languages: []
platforms: ["StaticBox"]
tools: ["Chrome"]
primary_emojis: [":buildkite:"]
---

# Check a staging deployment in Chrome

Run a browser smoke check before promoting a deployment. This template opens a sample staging page in Chrome and fails the Buildkite step if the page fails to load or the expected release marker is missing.

## How it works

The [StaticBox staging check plugin](https://github.com/staticbox-co/staticbox-staging-check-buildkite-plugin/tree/1d7764c79537d8dbfcb98aadd65912f2a7161afc) runs after the command succeeds. It opens the HTTPS page, checks the response status, and looks for a case-sensitive marker in the visible page text. The job log reports the status and check result.

## Next steps

After you select **Use template**:

1. Choose a repository and an agent queue with Node.js 22 or later and Buildkite agent 3.106.0 or later.
2. Create a browser API key under **Connect agent** in a [StaticBox trial](https://staticbox.co/start?ref=buildkite_gallery). Save it as `STATICBOX_API_KEY` in [Buildkite Secrets](https://buildkite.com/docs/pipelines/security/secrets/buildkite-secrets) for that queue.
3. Run the pipeline against the sample. The log should show a passing check and HTTP 200. To exercise the failure path, change `expected-text` to a marker that does not appear on the sample page and run it again.
4. Set `allowed-host` to the exact hostname of your staging site, set `page-url` to a public HTTPS page on that host, and set `expected-text` to a marker for the release.
5. In your deployment pipeline, make the check step depend on your staging deployment step. Make the promotion step depend on `staging-check`.
