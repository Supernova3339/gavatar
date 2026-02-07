/**
 * GDClient - Avatar provider client for fetching player data from GD servers
 */

import type {
  RGB,
  FormName,
  PlayerData,
  PlayerIcons,
  Avatar,
  AvatarSet,
  GDClientOptions,
} from './types.js';
import { getColorRGB, rgbToDecimal } from './utils/colorUtils.js';
import { ALL_FORMS } from './utils/iconUtils.js';

const GD_ENDPOINT = 'https://www.boomlings.com/database';
const SECRET = 'Wmfd2893gb7';

/**
 * Player profile class with icon and color data
 */
export class Player implements PlayerData {
  username: string;
  playerID: number;
  accountID: number;
  stars: number;
  moons: number;
  demons: number;
  diamonds: number;
  coins: number;
  userCoins: number;
  cp: number;
  rank: number;
  icon: number;
  ship: number;
  ball: number;
  ufo: number;
  wave: number;
  robot: number;
  spider: number;
  swing: number;
  jetpack: number;
  trail: number;
  deathEffect: number;
  col1: number;
  col2: number;
  /** Glow color index (2.2+ feature, separate from col1/col2) */
  col3: number;
  glow: boolean;
  displayIcon: number;
  col1RGB: RGB;
  col2RGB: RGB;
  /** Glow color RGB (2.2+ feature) */
  glowColorRGB?: RGB;

  constructor(data: Partial<PlayerData>) {
    this.username = data.username || '';
    this.playerID = data.playerID || 0;
    this.accountID = data.accountID || 0;
    this.stars = data.stars || 0;
    this.moons = data.moons || 0;
    this.demons = data.demons || 0;
    this.diamonds = data.diamonds || 0;
    this.coins = data.coins || 0;
    this.userCoins = data.userCoins || 0;
    this.cp = data.cp || 0;
    this.rank = data.rank || 0;
    this.icon = data.icon || 1;
    this.ship = data.ship || 1;
    this.ball = data.ball || 1;
    this.ufo = data.ufo || 1;
    this.wave = data.wave || 1;
    this.robot = data.robot || 1;
    this.spider = data.spider || 1;
    this.swing = data.swing || 1;
    this.jetpack = data.jetpack || 1;
    this.trail = data.trail || 1;
    this.deathEffect = data.deathEffect || 1;
    this.col1 = data.col1 || 0;
    this.col2 = data.col2 || 3;
    this.col3 = data.col3 || 0;
    this.glow = data.glow || false;
    this.displayIcon = data.displayIcon || 0;
    this.col1RGB = getColorRGB(this.col1) || { r: 125, g: 255, b: 0 };
    this.col2RGB = getColorRGB(this.col2) || { r: 0, g: 255, b: 255 };
    // col3 is the glow color in 2.2+
    if (this.col3) {
      this.glowColorRGB = getColorRGB(this.col3) || undefined;
    }
  }

  /**
   * Get the effective glow color (col3 if set, otherwise calculated from col1/col2)
   */
  getGlowColor(): number {
    if (this.col3) return this.col3;
    // Default: col2 unless it's black, then col1
    return this.col2 === 15 ? this.col1 : this.col2;
  }

  /**
   * Get all icon IDs as an object
   */
  getIcons(): PlayerIcons {
    return {
      cube: this.icon,
      ship: this.ship,
      ball: this.ball,
      ufo: this.ufo,
      wave: this.wave,
      robot: this.robot,
      spider: this.spider,
      swing: this.swing,
      jetpack: this.jetpack,
    };
  }

  /**
   * Get icon ID for a specific form
   */
  getIcon(form: FormName): number {
    const icons = this.getIcons();
    // Handle 'icon' as alias for 'cube'
    const normalizedForm = form === 'icon' ? 'cube' : form;
    return icons[normalizedForm as keyof PlayerIcons] || 1;
  }

  /**
   * Get the player's currently selected display icon form
   */
  getDisplayIconForm(): FormName {
    const formIndex = this.displayIcon;
    const formOrder: FormName[] = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider', 'swing', 'jetpack'];
    return formOrder[formIndex] || 'cube';
  }

  /**
   * Get avatar data for a specific form
   */
  getAvatar(form: FormName): Avatar {
    return {
      form,
      iconID: this.getIcon(form),
      col1: this.col1,
      col2: this.col2,
      glowColor: this.col3 || undefined,
      glow: this.glow,
      col1RGB: this.col1RGB,
      col2RGB: this.col2RGB,
      glowColorRGB: this.glowColorRGB,
    };
  }

  /**
   * Get all avatars for this player
   */
  getAllAvatars(): AvatarSet {
    const avatars = {} as Record<FormName, Avatar>;
    for (const form of ALL_FORMS) {
      avatars[form] = this.getAvatar(form);
    }

    return {
      username: this.username,
      accountID: this.accountID,
      playerID: this.playerID,
      col1: this.col1,
      col2: this.col2,
      glowColor: this.col3 || undefined,
      col1RGB: this.col1RGB,
      col2RGB: this.col2RGB,
      glowColorRGB: this.glowColorRGB,
      glow: this.glow,
      displayIcon: this.getDisplayIconForm(),
      avatars,
    };
  }

  /**
   * Get data formatted for IconRenderer
   */
  getRenderData(): {
    cube: number;
    ship: number;
    ball: number;
    ufo: number;
    wave: number;
    robot: number;
    spider: number;
    swing: number;
    jetpack: number;
    col1: number;
    col2: number;
    glowColor?: number;
    glow: boolean;
  } {
    return {
      ...this.getIcons(),
      col1: this.col1,
      col2: this.col2,
      glowColor: this.col3 || undefined,
      glow: this.glow,
    };
  }
}

/**
 * GD API Client for fetching player profiles
 */
export class GDClient {
  private endpoint: string;
  private cache: Map<string, { data: Player; timestamp: number }>;
  private cacheEnabled: boolean;
  private cacheTTL: number;

  constructor(options: GDClientOptions = {}) {
    this.endpoint = options.endpoint || GD_ENDPOINT;
    this.cacheEnabled = options.cache !== false;
    this.cacheTTL = options.cacheTTL || 300000; // 5 minutes
    this.cache = new Map();
  }

  /**
   * Parse GD response format (key:value:key:value)
   */
  private parseResponse(response: string): Record<string, string> {
    const parts = response.split(':');
    const result: Record<string, string> = {};
    for (let i = 0; i < parts.length; i += 2) {
      if (parts[i] && parts[i + 1] !== undefined) {
        result[parts[i]] = parts[i + 1];
      }
    }
    return result;
  }

  /**
   * Make a request to the GD servers
   */
  private async request(endpoint: string, data: Record<string, string>): Promise<string> {
    const formData = new URLSearchParams();
    for (const [key, value] of Object.entries(data)) {
      formData.append(key, value);
    }
    formData.append('secret', SECRET);

    const response = await fetch(`${this.endpoint}/${endpoint}.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      throw new Error(`GD API request failed: ${response.status}`);
    }

    return response.text();
  }

  /**
   * Get player profile by username or account ID
   */
  async getPlayer(identifier: string | number): Promise<Player> {
    const cacheKey = String(identifier).toLowerCase();

    // Check cache
    if (this.cacheEnabled) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
        return cached.data;
      }
    }

    let accountID: number;

    // If string, search for user first
    if (typeof identifier === 'string') {
      const searchResult = await this.request('getGJUsers20', { str: identifier });
      if (searchResult === '-1' || !searchResult) {
        throw new Error(`Player not found: ${identifier}`);
      }
      const searchData = this.parseResponse(searchResult.split('|')[0]);
      accountID = parseInt(searchData['16'], 10);
    } else {
      accountID = identifier;
    }

    // Get full profile
    const profileResult = await this.request('getGJUserInfo20', {
      targetAccountID: String(accountID),
    });

    if (profileResult === '-1' || !profileResult) {
      throw new Error(`Failed to get profile for account ID: ${accountID}`);
    }

    const data = this.parseResponse(profileResult);
    const player = new Player({
      username: data['1'] || '',
      playerID: parseInt(data['2'], 10) || 0,
      accountID: parseInt(data['16'], 10) || accountID,
      stars: parseInt(data['3'], 10) || 0,
      moons: parseInt(data['52'], 10) || 0,
      demons: parseInt(data['4'], 10) || 0,
      diamonds: parseInt(data['46'], 10) || 0,
      coins: parseInt(data['13'], 10) || 0,
      userCoins: parseInt(data['17'], 10) || 0,
      cp: parseInt(data['8'], 10) || 0,
      rank: parseInt(data['30'], 10) || 0,
      icon: parseInt(data['21'], 10) || 1,
      ship: parseInt(data['22'], 10) || 1,
      ball: parseInt(data['23'], 10) || 1,
      ufo: parseInt(data['24'], 10) || 1,
      wave: parseInt(data['25'], 10) || 1,
      robot: parseInt(data['26'], 10) || 1,
      spider: parseInt(data['43'], 10) || 1,
      swing: parseInt(data['53'], 10) || 1,
      jetpack: parseInt(data['54'], 10) || 1,
      trail: parseInt(data['27'], 10) || 1,
      deathEffect: parseInt(data['48'], 10) || 1,
      col1: parseInt(data['10'], 10) || 0,
      col2: parseInt(data['11'], 10) || 3,
      col3: parseInt(data['51'], 10) || 0,
      glow: data['28'] === '1',
      displayIcon: parseInt(data['14'], 10) || 0,
    });

    // Cache result
    if (this.cacheEnabled) {
      this.cache.set(cacheKey, { data: player, timestamp: Date.now() });
      // Also cache by account ID
      this.cache.set(String(player.accountID), { data: player, timestamp: Date.now() });
    }

    return player;
  }

  /**
   * Get avatar data for a player
   */
  async getAvatar(identifier: string | number, form?: FormName): Promise<Avatar> {
    const player = await this.getPlayer(identifier);
    return player.getAvatar(form || player.getDisplayIconForm());
  }

  /**
   * Get all avatars for a player
   */
  async getAllAvatars(identifier: string | number): Promise<AvatarSet> {
    const player = await this.getPlayer(identifier);
    return player.getAllAvatars();
  }

  /**
   * Clear the profile cache
   */
  clearCache(): void {
    this.cache.clear();
  }
}

/**
 * Convenience function to get a player profile
 */
export async function getPlayer(identifier: string | number): Promise<Player> {
  const client = new GDClient();
  return client.getPlayer(identifier);
}

/**
 * Convenience function to get avatar data
 */
export async function getAvatar(identifier: string | number, form?: FormName): Promise<Avatar> {
  const client = new GDClient();
  return client.getAvatar(identifier, form);
}

/**
 * Convenience function to get all avatars
 */
export async function getAllAvatars(identifier: string | number): Promise<AvatarSet> {
  const client = new GDClient();
  return client.getAllAvatars(identifier);
}

export default GDClient;
