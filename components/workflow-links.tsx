import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n";
import { workflows, workflowsForTool } from "@/lib/workflows";

export function WorkflowLinks({ locale, toolSlug }: { locale: Locale; toolSlug?: string }) {
  const items = toolSlug ? workflowsForTool(toolSlug) : workflows;
  if (!items.length) return null;
  const title = toolSlug
    ? (locale === "zh" ? "接下來可以怎麼查？" : "Put this tool into a workflow")
    : (locale === "zh" ? "不知道用哪個工具？從問題開始。" : "Start with the problem, not the tool.");
  return (
    <section className="container workflow-discovery" id="workflows" aria-labelledby="workflows-title">
      <div className="section-heading">
        <div><span className="section-kicker">{locale === "zh" ? "快速開始" : "QUICK START"}</span><h2 id="workflows-title">{title}</h2></div>
        {!toolSlug && <p>{locale === "zh" ? "選一個情境，跟著步驟完成第一次分析。" : "Choose a task and follow the steps to your first result."}</p>}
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
