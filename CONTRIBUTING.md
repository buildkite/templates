# How to contribute a pipeline template

You can add a new pipeline template to this repository by using the following structure:

```
.
└── your-template-name/
    ├── pipeline.yaml
    ├── README.md
    └── example-project
        └── ...
```

## `pipeline.yaml`

The Buildkite [pipeline definition](https://buildkite.com/docs/pipelines/defining-steps) for the template.

## `README.md`

A high-level description of your template definition and how it works.

Use the [`EXAMPLE_README.md`](./EXAMPLE_README.md) file in the root directory of this repository to get started. It contains example text, a key to the required front matter, and a content guide.

## `example-project` (optional)

An example project with relevant boilerplate code to test the pipeline definition in isolation.

> [!TIP]
> You can use the [Buildkite CLI](https://github.com/buildkite/cli) to run the pipeline locally from the `example-project` directory with the following command:
>
> ```sh
> bk local run ../pipeline.yaml
> ```

# Publication on Buildkite.com

Merges validate template YAML, README metadata and publication safety. They do
not automatically replace published DatoCMS content. Full publication (including
images and category updates) requires an explicitly requested build of `main`
with `PUBLISH_TEMPLATES=true`. The same guard protects the npm publication
commands, and feature branches cannot opt in.

Before requesting that build, compare **all** source template payloads with the
current CMS: the existing publisher replaces the full library, including
executable pipeline YAML, and regenerates preview uploads. Review source/CMS
drift and reconcile intentional CMS-only edits first. A green PR build validates
source; it does not approve a full CMS overwrite. For a narrow copy correction,
update the reviewed CMS field separately and mirror it in the README; a regular
documentation merge then leaves published records unchanged.

For CON-49/50, the Vercel typo and 11 prior category/copy corrections are already
published. Merge this documentation sync normally, without the opt-in, so the
CMS Bazel command `bazel build //src:bazel` is preserved even though its older
source file still says `bazel build //...`.

```mermaid

sequenceDiagram
User->>templates: Merge template pull request
templates->>Buildkite: Validate source (no CMS publication)
User->>Buildkite: Request reviewed main build with PUBLISH_TEMPLATES=true
Buildkite->>DatoCMS: Parse and publish templates to DatoCMS
User->>site: Visit buildkite.com/platform/pipelines/templates/
site->>DatoCMS: Fetch templates from DatoCMS
```
