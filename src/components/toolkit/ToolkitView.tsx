"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { PromptVault } from "./PromptVault";
import { PreFlightChecklist } from "./PreFlightChecklist";

type ToolkitTab = "prompts" | "preflight";

export function ToolkitView() {
  const [activeTab, setActiveTab] = useState<ToolkitTab>("prompts");

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-10 sm:px-6">
      <PageHeader
        title="Araçlar"
        description="Kendi Cursor veya Claude projende kullanacağın mimari denetim kuralları ve canlıya çıkış öncesi 12 kontrol."
      />

      <UnderlineTabs
        ariaLabel="Araç sekmeleri"
        value={activeTab}
        onChange={setActiveTab}
        items={[
          { id: "prompts", label: "AI Prompt Kasası" },
          { id: "preflight", label: "Canlıya Çıkış Kontrolü" },
        ]}
      />

      {activeTab === "prompts" ? <PromptVault /> : <PreFlightChecklist />}
    </div>
  );
}
