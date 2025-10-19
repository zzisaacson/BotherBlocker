/**
 * BotherBlocker - Shared TypeScript Types
 */

export interface ExtensionSettings {
  enabled: boolean;
  delaySeconds: number;
  blockingLevel: BlockingLevel;
  whitelistedDomains: string[];
}

export enum BlockingLevel {
  MILD = 'mild',
  MEDIUM = 'medium',
  AGGRESSIVE = 'aggressive',
  MAXIMUM = 'maximum'
}

export interface SiteStatus {
  domain: string;
  enabled: boolean;
  scriptsBlocked: number;
  activatedAt?: number;
}

export interface StorageData {
  settings: ExtensionSettings;
  siteStatuses: Record<string, SiteStatus>;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  delaySeconds: 0.1,
  blockingLevel: BlockingLevel.AGGRESSIVE,
  whitelistedDomains: []
};

export interface Message {
  type: MessageType;
  payload?: any;
}

export enum MessageType {
  GET_SETTINGS = 'GET_SETTINGS',
  UPDATE_SETTINGS = 'UPDATE_SETTINGS',
  TOGGLE_SITE = 'TOGGLE_SITE',
  GET_SITE_STATUS = 'GET_SITE_STATUS',
  SCRIPTS_BLOCKED = 'SCRIPTS_BLOCKED'
}
