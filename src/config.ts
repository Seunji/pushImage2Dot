import * as dotenv from 'dotenv';

dotenv.config();

export interface Config {
  unsplash: {
    accessKey: string;
  };
  dot: {
    apiKey: string;
    deviceId: string;
    apiUrl: string;
    refreshNow: boolean;
    border: number;
    ditherType: string;
  };
  schedule: {
    cron: string;
  };
}

function getEnvOrThrow(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const config: Config = {
  unsplash: {
    accessKey: getEnvOrThrow('UNSPLASH_ACCESS_KEY'),
  },
  dot: {
    apiKey: getEnvOrThrow('DOT_API_KEY'),
    deviceId: getEnvOrThrow('DOT_DEVICE_ID'),
    apiUrl: process.env.DOT_API_URL || 'https://dot.mindreset.tech/api/open/image',
    refreshNow: process.env.REFRESH_NOW === 'true',
    border: parseInt(process.env.BORDER || '0', 10),
    ditherType: process.env.DITHER_TYPE || 'DIFFUSION',
  },
  schedule: {
    cron: process.env.SCHEDULE_CRON || '*/10 * * * *',
  },
};
