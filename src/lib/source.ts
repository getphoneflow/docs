import { loader } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { createOpenAPI } from "fumadocs-openapi/server";
import { docs } from "./collections";
import { docsRoute } from "./shared";

export const openapi = createOpenAPI({
  input: [import.meta.env.VITE_OPENAPI_URL],
});

export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    openapi: await openapi.staticSource({
      baseDir: "api-reference",
      groupBy: "tag",
    }),
  },
  {
    baseUrl: docsRoute,
    plugins: [openapi.loaderPlugin(), lucideIconsPlugin()],
  },
);

export async function getLLMText(page: (typeof source)["$inferPage"]) {
  if (page.type === "openapi") {
    const { bundled } = page.data.getSchema();
    const { operations = [] } = page.data.getOpenAPIPageProps();
    const paths = Object.fromEntries(
      operations.map(({ path, method }) => [
        path,
        { [method]: bundled.paths?.[path]?.[method] },
      ]),
    );

    return `# ${page.data.title} (${page.url})

\`\`\`json
${JSON.stringify({ ...bundled, paths }, null, 2)}
\`\`\``;
  }

  const processed = await page.data.getText("processed");

  return `# ${page.data.title} (${page.url})

${processed}`;
}
