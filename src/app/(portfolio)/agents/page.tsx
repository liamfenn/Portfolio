import type { Metadata } from "next";
import { AGENT_READING_INTRO } from "@/lib/agent-portfolio";
export const metadata: Metadata = { title: "Liam Fennell.md", description: AGENT_READING_INTRO, alternates: { canonical: "/agents", types: { "text/markdown": "/llms-full.txt", "application/json": "/profile.json" } } };
export default function AgentPage() { return null; }
