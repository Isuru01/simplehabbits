const sharp = require("sharp");
const path = require("path");

async function createIconWithPadding() {
  const inputPath = path.join(__dirname, "../assets/images/icon.png");
  const outputForeground = path.join(
    __dirname,
    "../assets/images/android-icon-foreground.png",
  );

  try {
    // Get original image dimensions
    const metadata = await sharp(inputPath).metadata();
    console.log(`Original image: ${metadata.width}x${metadata.height}`);

    // Create a 1024x1024 image with the logo centered and 15% padding on each side
    // This means the logo will take up 70% of the space (leaving 15% padding on each side)
    const targetSize = 1024;
    const logoSize = Math.floor(targetSize * 0.7); // 70% of total size
    const padding = Math.floor((targetSize - logoSize) / 2);

    await sharp(inputPath)
      .resize(logoSize, logoSize, {
        fit: "contain",
        background: { r: 0, g: 0, b: 0, alpha: 0 }, // transparent background
      })
      .extend({
        top: padding,
        bottom: padding,
        left: padding,
        right: padding,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png()
      .toFile(outputForeground);

    console.log(`✓ Created Android icon with padding: ${outputForeground}`);
    console.log(
      `✓ Logo size: ${logoSize}x${logoSize} with ${padding}px padding on each side`,
    );
  } catch (error) {
    console.error("Error creating icon:", error);
    process.exit(1);
  }
}

createIconWithPadding();
