"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react";

import {
  DEFAULT_ENV_STORE,
  getDefaultEnvStore,
  getEnvStoreSnapshot,
  interpolateTemplate,
  parseDotEnv,
  saveEnvStore,
  serializeDotEnv,
  subscribeEnvStore,
} from "@/lib/tools/env-manager";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { CopyButton } from "@/components/tools/copy-button";

export function EnvironmentManagerTool() {
  const store = useSyncExternalStore(
    subscribeEnvStore,
    getEnvStoreSnapshot,
    getDefaultEnvStore
  );
  const [revealSecrets, setRevealSecrets] = useState(false);
  const [newEnvName, setNewEnvName] = useState("");
  const [templateInput, setTemplateInput] = useState(
    "{{baseUrl}}/{{apiVersion}}/users?token={{apiToken}}"
  );

  const activeEnv =
    store.environments.find((e) => e.id === store.activeId) ??
    store.environments[0]!;

  const dotEnvText = useMemo(
    () => serializeDotEnv(activeEnv.variables),
    [activeEnv.variables]
  );

  const interpolated = useMemo(
    () => interpolateTemplate(templateInput, activeEnv.variables),
    [templateInput, activeEnv.variables]
  );

  function updateActiveVariables(
    updater: (vars: typeof activeEnv.variables) => typeof activeEnv.variables
  ) {
    saveEnvStore({
      ...store,
      environments: store.environments.map((env) =>
        env.id === activeEnv.id
          ? { ...env, variables: updater(env.variables) }
          : env
      ),
    });
  }

  function handleAddEnvironment() {
    const trimmed = newEnvName.trim();
    if (!trimmed) return;
    const id = `${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    saveEnvStore({
      activeId: id,
      environments: [
        ...store.environments,
        { id, name: trimmed, variables: [{ key: "baseUrl", value: "", secret: false }] },
      ],
    });
    setNewEnvName("");
  }

  function handleImportDotEnv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const parsed = parseDotEnv(reader.result);
        if (parsed.length > 0) {
          updateActiveVariables(() => parsed);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {store.environments.map((env) => (
              <Button
                key={env.id}
                size="sm"
                variant={env.id === activeEnv.id ? "default" : "outline"}
                onClick={() => saveEnvStore({ ...store, activeId: env.id })}
              >
                {env.name} ({env.variables.length})
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Input
              value={newEnvName}
              onChange={(e) => setNewEnvName(e.target.value)}
              placeholder="New env name..."
              className="h-8 w-36 text-xs"
            />
            <Button size="sm" variant="outline" onClick={handleAddEnvironment}>
              <Plus className="h-3.5 w-3.5" />
              Add Env
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => saveEnvStore(DEFAULT_ENV_STORE)}
            >
              Reset Defaults
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <CardTitle className="text-sm font-medium">
              {activeEnv.name} Variables
            </CardTitle>
            <Badge variant="secondary">Saved in localStorage</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setRevealSecrets((v) => !v)}
            >
              {revealSecrets ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Mask Secrets
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal Secrets
                </>
              )}
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
              <Upload className="h-3.5 w-3.5" />
              Import .env
              <input
                type="file"
                accept=".env,.txt"
                className="sr-only"
                onChange={handleImportDotEnv}
              />
            </label>
            <CopyButton value={dotEnvText} label="Copy .env" />
            <Button
              size="sm"
              onClick={() =>
                updateActiveVariables((vars) => [
                  ...vars,
                  { key: "", value: "", secret: false },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Variable
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {activeEnv.variables.map((v, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 sm:grid-cols-[200px_1fr_auto_auto]"
            >
              <Input
                value={v.key}
                onChange={(e) =>
                  updateActiveVariables((vars) =>
                    vars.map((item, i) =>
                      i === idx ? { ...item, key: e.target.value } : item
                    )
                  )
                }
                placeholder="KEY"
                className="font-mono text-xs"
              />
              <Input
                type={v.secret && !revealSecrets ? "password" : "text"}
                value={v.value}
                onChange={(e) =>
                  updateActiveVariables((vars) =>
                    vars.map((item, i) =>
                      i === idx ? { ...item, value: e.target.value } : item
                    )
                  )
                }
                placeholder="value"
                className="font-mono text-xs"
              />
              <Button
                size="sm"
                variant={v.secret ? "default" : "outline"}
                onClick={() =>
                  updateActiveVariables((vars) =>
                    vars.map((item, i) =>
                      i === idx ? { ...item, secret: !item.secret } : item
                    )
                  )
                }
              >
                Secret
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() =>
                  updateActiveVariables((vars) =>
                    vars.filter((_, i) => i !== idx)
                  )
                }
                aria-label="Delete variable"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-sm font-medium">
            Template Interpolation Preview (Synced with HTTP Request Builder)
          </CardTitle>
          <CopyButton value={interpolated.output} label="Copy Resolved" />
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          <Input
            value={templateInput}
            onChange={(e) => setTemplateInput(e.target.value)}
            className="font-mono"
          />
          <div className="rounded-lg border bg-muted/20 p-3 font-mono break-all">
            {interpolated.output}
          </div>
          {interpolated.missingKeys.length > 0 && (
            <div className="text-amber-600 dark:text-amber-400">
              Unresolved keys: {interpolated.missingKeys.join(", ")}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
