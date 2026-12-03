import Link from "next/link";
import type { Tool } from "@/lib/catalog";
import { Card } from "@/components/ui/card";

export function ToolGrid({ tools }: { tools: Tool[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => {
        const body = (
          <Card className="flex h-full gap-4">
            <tool.icon className="size-6 shrink-0 text-primary-2" aria-hidden />
            <div>
              <h3 className="font-semibold">{tool.name}</h3>
              <p className="mt-1 text-sm text-muted">{tool.description}</p>
              {!tool.available && <p className="mt-3 inline-block rounded-full border border-line px-2.5 py-1 text-xs text-muted">Em desenvolvimento</p>}
            </div>
          </Card>
        );
        // Sem link enquanto a ferramenta não existir: nada de botão sem ação.
        return (
          <li key={tool.slug}>
            {tool.available ? <Link href={`/${tool.section}/${tool.slug}`} className="block h-full rounded-2xl">{body}</Link> : body}
          </li>
        );
      })}
    </ul>
  );
}
