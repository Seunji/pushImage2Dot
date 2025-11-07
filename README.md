# Unsplash to Dot Image Service

A Node.js/TypeScript service that periodically fetches random images from Unsplash, processes them to the required dimensions (296x152px), and pushes them to your Dot device.

## Features

- Fetches random landscape images from Unsplash API
- Automatically resizes and converts images to 296x152px PNG format
- Encodes images to Base64 for Dot API
- Runs on a configurable schedule (default: every 10 minutes)
- Dockerized for easy deployment
- Comprehensive error handling and logging

## Prerequisites

- [Unsplash API Access Key](https://unsplash.com/developers)
- Dot device API credentials (Bearer token and device ID)
- Docker and Docker Compose (for containerized deployment)
- OR Node.js 20+ (for local development)

## Setup

### 1. Clone and Configure

```bash
# Copy the environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Required environment variables:
- `UNSPLASH_ACCESS_KEY`: Your Unsplash API access key
- `DOT_API_KEY`: Your Dot API bearer token
- `DOT_DEVICE_ID`: Your Dot device serial number

### 2. Docker Deployment (Recommended)

```bash
# Build and start the service
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the service
docker-compose down
```

### 3. Local Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Or build and run production build
npm run build
npm start
```

## Configuration

All configuration is managed through environment variables in `.env`:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `UNSPLASH_ACCESS_KEY` | Yes | - | Unsplash API access key |
| `DOT_API_KEY` | Yes | - | Dot API bearer token |
| `DOT_DEVICE_ID` | Yes | - | Dot device serial number |
| `DOT_API_URL` | No | `https://dot.mindreset.tech/api/open/image` | Dot API base endpoint (device ID appended automatically) |
| `REFRESH_NOW` | No | `true` | Display image immediately on device |
| `BORDER` | No | `0` | Border color (0=white, 1=black) |
| `DITHER_TYPE` | No | `DIFFUSION` | Dithering algorithm |
| `SCHEDULE_CRON` | No | `*/10 * * * *` | Cron schedule (every 10 min) |

### Schedule Configuration

The `SCHEDULE_CRON` variable uses cron syntax:

```
*/10 * * * *  = Every 10 minutes
0 */1 * * *   = Every hour
0 0 * * *     = Daily at midnight
0 9,12,15 * * * = At 9am, 12pm, and 3pm
```

## How It Works

1. **Fetch**: Service requests a random landscape image from Unsplash API
2. **Process**: Image is resized to 296x152px and converted to PNG format
3. **Encode**: PNG is encoded to Base64 string
4. **Push**: Base64 image is sent to Dot device via API
   - Endpoint: `POST {DOT_API_URL}/{DOT_DEVICE_ID}`
   - Example: `POST https://dot.mindreset.tech/api/open/image/9C9E6E3B8D00`
5. **Schedule**: Process repeats based on cron schedule

## API Rate Limits

- **Unsplash**: 50 requests/hour (demo), 5000 requests/hour (production)
- **Dot API**: 1 request/second

The default 10-minute schedule stays well within these limits.

## Troubleshooting

### Check service status
```bash
docker-compose ps
```

### View logs
```bash
docker-compose logs -f
```

### Restart service
```bash
docker-compose restart
```

### Common Issues

**"Missing required environment variable"**
- Ensure all required variables are set in `.env`

**"Failed to fetch image from Unsplash"**
- Verify your Unsplash API key is valid
- Check if you've exceeded rate limits

**"Failed to push image to Dot"**
- Verify Dot API credentials
- Ensure device is powered on and connected to network
- Check device ID is correct

## Development

```bash
# Install dependencies
npm install

# Run in watch mode
npm run watch

# Run with ts-node
npm run dev

# Build TypeScript
npm run build
```

## Project Structure

```
.
├── src/
│   ├── index.ts           # Main entry point with scheduler
│   ├── config.ts          # Configuration management
│   ├── unsplashService.ts # Unsplash API integration
│   ├── imageProcessor.ts  # Image resizing and encoding
│   └── dotService.ts      # Dot API integration
├── Dockerfile             # Docker image definition
├── docker-compose.yml     # Docker Compose configuration
├── package.json           # Node.js dependencies
├── tsconfig.json          # TypeScript configuration
└── .env.example           # Environment template
```

## License

MIT
