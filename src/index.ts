import cron from 'node-cron';
import { config } from './config';
import { fetchRandomImage } from './unsplashService';
import { processImage } from './imageProcessor';
import { pushImageToDot } from './dotService';

async function updateDotImage(): Promise<void> {
  const startTime = Date.now();
  console.log('\n' + '='.repeat(60));
  console.log(`[${new Date().toISOString()}] Starting image update process...`);
  console.log('='.repeat(60));

  try {
    // Step 1: Fetch random image from Unsplash
    const imageBuffer = await fetchRandomImage();

    // Step 2: Process the image (resize and convert to base64 PNG)
    const base64Image = await processImage(imageBuffer);

    // Step 3: Push to Dot device
    await pushImageToDot(base64Image);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('='.repeat(60));
    console.log(`SUCCESS: Image update completed in ${duration}s`);
    console.log('='.repeat(60));
  } catch (error) {
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.error('='.repeat(60));
    console.error(`ERROR: Image update failed after ${duration}s`);
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    } else {
      console.error('Unknown error occurred:', error);
    }
    console.error('='.repeat(60));
  }
}

async function main(): Promise<void> {
  console.log('Unsplash to Dot Image Service');
  console.log('==============================');
  console.log(`Schedule: ${config.schedule.cron} (every 10 minutes)`);
  console.log(`Dot Device ID: ${config.dot.deviceId}`);
  console.log(`Dot API URL: ${config.dot.apiUrl}`);
  console.log('');

  // Validate cron expression
  if (!cron.validate(config.schedule.cron)) {
    console.error(`Invalid cron expression: ${config.schedule.cron}`);
    process.exit(1);
  }

  // Run immediately on startup
  console.log('Running initial update...');
  await updateDotImage();

  // Schedule periodic updates
  console.log(`\nScheduling updates with cron: ${config.schedule.cron}`);
  cron.schedule(config.schedule.cron, () => {
    updateDotImage();
  });

  console.log('Service is running. Press Ctrl+C to stop.\n');
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM. Shutting down gracefully...');
  process.exit(0);
});

// Start the service
main().catch((error) => {
  console.error('Fatal error starting service:', error);
  process.exit(1);
});
