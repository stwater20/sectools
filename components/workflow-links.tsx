import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n";
import { workflows, workflowsForTool } from "@/lib/workflows";

export function WorkflowLinks({ locale, toolSlug }: { locale: Locale; toolSlug?: string }) {
  const items = toolSlug ? workflowsForTool(toolSlug) : workflows;
  if (!items.length) return null;
  const title = toolSlug
    ? (locale === "zh" ? "相關操作教學" : "Related workflows")
    : (locale === "zh" ? "操作教學" : "Workflows");
  return (
    <section className="container workflow-discovery" id="workflows" aria-labelledby="workflows-title">
      <div className="section-heading">
        <h2 id="workflows-title">{title}</h2>
      </div>
      <div className="workflow-grid">
        {items.map((item) => (
          <Link className="workflow-card" key={item.slug} href={localePath(locale, `/workflows/${item.slug}/`)}>
            <span className="workflow-card__icon" aria-hidden="true">{item.icon}</span>
            <h3>{item[locale].name}</h3>
            <p>{item[locale].outcome}</p>
            <span className="workflow-card__action">{locale === "zh" ? "查看操作流程" : "Explore workflow"}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
