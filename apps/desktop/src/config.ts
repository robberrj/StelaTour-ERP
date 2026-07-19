// =============================================================================
// StelaTour ERP - Desktop Config
// =============================================================================

import * as fs from 'fs';
import * as path from 'path';
import { app } from 'electron';

const CONFIG_PATH = path.join(app?.getPath?.('userData') || '.', 'stelatour-config.json');

interface DesktopConfig {
  mode: 'server' | 'client';
  serverIp: string;
  serverPort: number;
  webPort: number;
  firstRun: boolean;
  [key: string]: any;
}

const DEFAULT_CONFIG: DesktopConfig = {
  mode: 'server',
  serverIp: 'localhost',
  serverPort: 3000,
  webPort: 5173,
  firstRun: true,
};

let configCache: DesktopConfig | null = null;

function loadConfig(): DesktopConfig {
  if (configCache) return configCache;
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
      configCache = { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    } else {
      configCache = { ...DEFAULT_CONFIG };
      saveConfig(configCache);
    }
  } catch {
    configCache = { ...DEFAULT_CONFIG };
  }
  return configCache!;
}

function saveConfig(config: DesktopConfig): void {
  try {
    const dir = path.dirname(CONFIG_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
    configCache = config;
  } catch (err) {
    console.error('Failed to save config:', err);
  }
}

export function getConfig(key: keyof DesktopConfig): any {
  const config = loadConfig();
  return config[key];
}

export function setConfig(key: string, value: any): void {
  const config = loadConfig();
  config[key] = value;
  saveConfig(config);
}

export function getAllConfig(): DesktopConfig {
  return { ...loadConfig() };
}

export function resetConfig(): void {
  configCache = null;
  saveConfig({ ...DEFAULT_CONFIG });
}

export type { DesktopConfig };
