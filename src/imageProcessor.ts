import sharp from 'sharp';

const TARGET_WIDTH = 296;
const TARGET_HEIGHT = 152;

export async function processImage(inputBuffer: Buffer): Promise<string> {
  try {
    console.log(`Processing image: resizing to ${TARGET_WIDTH}x${TARGET_HEIGHT} and converting to PNG...`);

    // Resize image to exact dimensions and convert to PNG
    const processedBuffer = await sharp(inputBuffer)
      .resize(TARGET_WIDTH, TARGET_HEIGHT, {
        fit: 'cover', // Crop to fill the exact dimensions
        position: 'center',
      })
      .png()
      .toBuffer();

    // Convert to base64
    const base64Image = processedBuffer.toString('base64');

    console.log(`Image processed successfully (${base64Image.length} characters in base64)`);

    return base64Image;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to process image: ${error.message}`);
    }
    throw error;
  }
}
