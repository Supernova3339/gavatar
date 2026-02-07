import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Player, GDClient } from '../src/client.js';

describe('Player', () => {
  const mockPlayerData = {
    username: 'TestPlayer',
    playerID: 12345,
    accountID: 67890,
    stars: 1000,
    moons: 50,
    demons: 25,
    diamonds: 500,
    coins: 100,
    userCoins: 200,
    cp: 10,
    rank: 500,
    icon: 5,
    ship: 10,
    ball: 3,
    ufo: 7,
    wave: 2,
    robot: 8,
    spider: 4,
    swing: 1,
    jetpack: 2,
    trail: 1,
    deathEffect: 1,
    col1: 0,
    col2: 3,
    col3: 12, // Separate glow color
    glow: true,
    displayIcon: 0,
  };

  describe('constructor', () => {
    it('should create player with provided data', () => {
      const player = new Player(mockPlayerData);
      expect(player.username).toBe('TestPlayer');
      expect(player.accountID).toBe(67890);
      expect(player.stars).toBe(1000);
      expect(player.demons).toBe(25);
    });

    it('should default missing values', () => {
      const player = new Player({});
      expect(player.username).toBe('');
      expect(player.accountID).toBe(0);
      expect(player.stars).toBe(0);
      expect(player.icon).toBe(1);
      expect(player.col1).toBe(0);
      expect(player.col2).toBe(3);
      expect(player.glow).toBe(false);
    });

    it('should calculate col1RGB and col2RGB', () => {
      const player = new Player(mockPlayerData);
      expect(player.col1RGB).toEqual({ r: 125, g: 255, b: 0 }); // lime
      expect(player.col2RGB).toEqual({ r: 0, g: 255, b: 255 }); // cyan
    });

    it('should calculate glowColorRGB when col3 is set', () => {
      const player = new Player(mockPlayerData);
      expect(player.glowColorRGB).toEqual({ r: 255, g: 255, b: 255 }); // white (col3=12)
    });
  });

  describe('getIcons', () => {
    it('should return all icon IDs', () => {
      const player = new Player(mockPlayerData);
      const icons = player.getIcons();
      expect(icons).toEqual({
        cube: 5,
        ship: 10,
        ball: 3,
        ufo: 7,
        wave: 2,
        robot: 8,
        spider: 4,
        swing: 1,
        jetpack: 2,
      });
    });
  });

  describe('getIcon', () => {
    it('should return icon ID for specific form', () => {
      const player = new Player(mockPlayerData);
      expect(player.getIcon('cube')).toBe(5);
      expect(player.getIcon('ship')).toBe(10);
      expect(player.getIcon('robot')).toBe(8);
    });
  });

  describe('getDisplayIconForm', () => {
    it('should return correct display form', () => {
      const player = new Player({ ...mockPlayerData, displayIcon: 0 });
      expect(player.getDisplayIconForm()).toBe('cube');

      const player2 = new Player({ ...mockPlayerData, displayIcon: 1 });
      expect(player2.getDisplayIconForm()).toBe('ship');

      const player3 = new Player({ ...mockPlayerData, displayIcon: 5 });
      expect(player3.getDisplayIconForm()).toBe('robot');
    });
  });

  describe('getAvatar', () => {
    it('should return avatar data for a form', () => {
      const player = new Player(mockPlayerData);
      const avatar = player.getAvatar('cube');

      expect(avatar.form).toBe('cube');
      expect(avatar.iconID).toBe(5);
      expect(avatar.col1).toBe(0);
      expect(avatar.col2).toBe(3);
      expect(avatar.glowColor).toBe(12);
      expect(avatar.glow).toBe(true);
      expect(avatar.col1RGB).toEqual({ r: 125, g: 255, b: 0 });
      expect(avatar.col2RGB).toEqual({ r: 0, g: 255, b: 255 });
      expect(avatar.glowColorRGB).toEqual({ r: 255, g: 255, b: 255 });
    });
  });

  describe('getAllAvatars', () => {
    it('should return complete avatar set', () => {
      const player = new Player(mockPlayerData);
      const avatarSet = player.getAllAvatars();

      expect(avatarSet.username).toBe('TestPlayer');
      expect(avatarSet.accountID).toBe(67890);
      expect(avatarSet.col1).toBe(0);
      expect(avatarSet.col2).toBe(3);
      expect(avatarSet.glowColor).toBe(12);
      expect(avatarSet.glow).toBe(true);
      expect(avatarSet.displayIcon).toBe('cube');
      expect(avatarSet.avatars.cube).toBeDefined();
      expect(avatarSet.avatars.ship).toBeDefined();
      expect(avatarSet.avatars.robot).toBeDefined();
    });
  });

  describe('getRenderData', () => {
    it('should return data formatted for IconRenderer', () => {
      const player = new Player(mockPlayerData);
      const renderData = player.getRenderData();

      expect(renderData).toEqual({
        cube: 5,
        ship: 10,
        ball: 3,
        ufo: 7,
        wave: 2,
        robot: 8,
        spider: 4,
        swing: 1,
        jetpack: 2,
        col1: 0,
        col2: 3,
        glowColor: 12,
        glow: true,
      });
    });
  });

  describe('getGlowColor', () => {
    it('should return col3 when set', () => {
      const player = new Player(mockPlayerData);
      expect(player.getGlowColor()).toBe(12);
    });

    it('should calculate glow color when col3 is not set', () => {
      const player = new Player({ ...mockPlayerData, col3: 0 });
      // col2 is 3, which is not black (15), so return col2
      expect(player.getGlowColor()).toBe(3);
    });

    it('should use col1 when col2 is black', () => {
      const player = new Player({ ...mockPlayerData, col3: 0, col2: 15 });
      expect(player.getGlowColor()).toBe(0); // col1
    });
  });
});

describe('GDClient', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('constructor', () => {
    it('should create client with default options', () => {
      const client = new GDClient();
      expect(client).toBeDefined();
    });

    it('should accept custom options', () => {
      const client = new GDClient({
        endpoint: 'http://custom.endpoint.com',
        cache: false,
        cacheTTL: 60000,
      });
      expect(client).toBeDefined();
    });
  });

  describe('clearCache', () => {
    it('should clear the cache', () => {
      const client = new GDClient();
      // Just verify it doesn't throw
      expect(() => client.clearCache()).not.toThrow();
    });
  });

  // Note: Actual API tests would require mocking fetch
  // These tests verify the client structure works correctly
});
