import axios, { AxiosInstance } from 'axios';
import { config } from './config';

const UNSPLASH_API_BASE = 'https://api.unsplash.com';

// Create axios instance with proxy support
const createAxiosInstance = (): AxiosInstance => {
  const axiosConfig: any = {};

  // Configure proxy from environment variables
  // const httpProxy = process.env.http_proxy || process.env.HTTP_PROXY;
  // const httpsProxy = process.env.https_proxy || process.env.HTTPS_PROXY;
  const httpProxy = null;
  const httpsProxy = null;

  if (httpProxy || httpsProxy) {
    const proxyUrl = httpsProxy || httpProxy;
    console.log(`Using proxy: ${proxyUrl}`);

    // Parse proxy URL
    const url = new URL(proxyUrl!);
    axiosConfig.proxy = {
      host: url.hostname,
      port: parseInt(url.port),
      protocol: url.protocol.replace(':', ''),
    };
  }

  return axios.create(axiosConfig);
};

const axiosInstance = createAxiosInstance();

export async function fetchRandomImage(): Promise<Buffer> {
  try {
    console.log('Fetching random image from Unsplash...');

    // Validate API key
    const accessKey = config.unsplash.accessKey.trim();
    if (!accessKey || accessKey.length < 10) {
      throw new Error('Invalid Unsplash API key: key is too short or empty');
    }
    console.log(`Using Unsplash API key: ${accessKey.substring(0, 8)}...`);

    // Get a random photo URL from Unsplash
    // Using query parameter method as recommended by Unsplash
    const response = await axiosInstance.get(`${UNSPLASH_API_BASE}/photos/random`, {
      params: {
        client_id: accessKey,
        orientation: 'landscape', // Prefer landscape for better aspect ratio
      },
      timeout: 30000, // 30 second timeout
    });

    // Use 'small' size (400px wide) instead of 'regular' (1080px) for faster download
    // Since we're resizing to 296x152, we don't need the full resolution
    const imageUrl = response.data.urls.small;
    console.log(`Downloading image from: ${imageUrl}`);

    // Download the actual image
    const imageResponse = await axiosInstance.get(imageUrl, {
      responseType: 'arraybuffer',
      timeout: 120000, // 120 second timeout for image download (increased for slow connections)
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    });

    return Buffer.from(imageResponse.data);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      // Check for timeout
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        throw new Error(`Image download timed out: ${error.message}`);
      }
      // Check for stream/connection errors
      if (error.message.includes('aborted') || error.message.includes('stream')) {
        throw new Error(`Connection interrupted during download: ${error.message}`);
      }
      const errorDetails = error.response?.data
        ? JSON.stringify(error.response.data)
        : error.message;
      const statusCode = error.response?.status || 'unknown';
      throw new Error(`Failed to fetch image from Unsplash (Status ${statusCode}): ${errorDetails}`);
    }
    throw error;
  }
}
