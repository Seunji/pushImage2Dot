import axios, { AxiosInstance } from 'axios';
import { config } from './config';

// Create axios instance with proxy support
const createAxiosInstance = (): AxiosInstance => {
  const axiosConfig: any = {};

  // Configure proxy from environment variables
  // const httpProxy = process.env.http_proxy || process.env.HTTP_PROXY;
  // const httpsProxy = process.env.https_proxy || process.env.HTTPS_PROXY;
  const httpProxy = null
  const httpsProxy = null

  if (httpProxy || httpsProxy) {
    const proxyUrl = httpsProxy || httpProxy;
    console.log(`Dot API using proxy: ${proxyUrl}`);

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

export interface DotImageRequest {
  deviceId: string;
  image: string;
  refreshNow?: boolean;
  border?: number;
  ditherType?: string;
}

export interface DotApiResponse {
  code: number;
  message: string;
  result?: any;
}

export async function pushImageToDot(base64Image: string): Promise<void> {
  try {
    console.log('Pushing image to Dot device...');

    // Build the URL with device ID in the path
    // Try format: /api/open/image/{deviceId}
    const baseUrl = config.dot.apiUrl.replace(/\/+$/, ''); // Remove trailing slash
    const url = `${baseUrl}`;

    console.log(`Posting to URL: ${url}`);

    const requestData: DotImageRequest = {
      deviceId: config.dot.deviceId,
      image: base64Image,
      refreshNow: config.dot.refreshNow,
      border: config.dot.border,
      ditherType: config.dot.ditherType,
    };

    const response = await axiosInstance.post<DotApiResponse>(
      url,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${config.dot.apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      }
    );

    console.debug(`dot image api response data: ${JSON.stringify(response.data)}`)

    if (response.status === 200) {
      console.log('Image successfully pushed to Dot device:', response.data.message);
    } else {
      throw new Error(`Dot API returned error code ${response.status}: result: ${response.data.result}, message: ${response.data.message}`);
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const statusCode = error.response?.status;
      const errorData = error.response?.data;
      const errorMsg = errorData?.message || error.message;

      console.error('Dot API Error Details:');
      console.error(`  Status: ${statusCode}`);
      console.error(`  URL: ${config.dot.apiUrl}`);
      console.error(`  Response:`, errorData);

      throw new Error(`Failed to push image to Dot: ${errorMsg}`);
    }
    throw error;
  }
}
