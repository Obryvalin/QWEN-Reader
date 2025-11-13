# Qwen Chat Reader

A modern, responsive web application for viewing Qwen chat JSON files with no external dependencies.

## Features

- **Fully Offline**: No external dependencies - works completely offline
- **Local Font System**: Uses system fonts with Inter fallbacks
- **SVG Icons**: Custom SVG-based icon system replacing Font Awesome
- **Responsive Design**: Mobile-friendly interface
- **Drag & Drop**: Support for dragging JSON files directly onto the page
- **Multiple JSON Formats**: Handles various JSON chat structures
- **Modern UI**: Clean, professional interface with smooth animations

## Files Structure

```
QWEN-Reader/
├── Qwen-reader.html      # Main HTML file
├── qwen-reader.css       # Main stylesheet
├── qwen-reader.js        # JavaScript functionality
├── icons.css             # Local icon system (replaces Font Awesome)
├── fonts/
│   └── inter.css         # Local font definitions (replaces Google Fonts)
└── README.md             # This file
```

## Local Dependencies

### Fonts (`fonts/inter.css`)
- Replaces Google Fonts Inter
- Uses system font fallbacks for better performance
- Supports multiple font weights (300, 400, 500, 600, 700)
- Falls back to system fonts like SF Pro Display, Segoe UI, Roboto

### Icons (`icons.css`)
- Replaces Font Awesome icons
- Uses SVG-based icons encoded as data URIs
- Includes all icons used in the application:
  - Comments/Chat icons
  - Upload icons
  - File upload icons
  - Eye (view) icons
  - Search icons
  - Mobile/responsive icons
  - Trash/delete icons
  - Arrow up icons

## Usage

1. Open `Qwen-reader.html` in any modern web browser
2. Click "Choose JSON File" or drag and drop a JSON file onto the page
3. View your chat messages in a clean, readable format
4. Use the controls to clear chat or scroll to top

## Supported JSON Formats

The application automatically detects and handles various JSON structures:

- `[{chat: {messages: [...]}}]`
- `{messages: [...]}`
- `{chat: {messages: [...]}}`
- Direct message arrays `[{role: "user", content: "..."}, ...]`

## Browser Compatibility

- Chrome/Chromium 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance

- No external network requests
- Optimized for large chat files
- Smooth animations and transitions
- Efficient memory usage

## Customization

The application uses CSS custom properties (variables) for easy theming:

```css
:root {
    --primary-color: #2563eb;
    --background-color: #f8fafc;
    --surface-color: #ffffff;
    /* ... more variables */
}
```

## Development

All dependencies are local, making development and deployment simple:

1. No build process required
2. No package managers needed
3. Works directly from file system
4. Easy to customize and extend