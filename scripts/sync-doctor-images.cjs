/**
 * Синхронизация загруженных картинок: корневой public → standalone/public
 * Вызывается из server.js перед стартом Next (Beget + Passenger).
 */
const fs = require("fs");
const path = require("path");

const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

function syncImageSubdir(projectRoot, subdir) {
  const src = path.join(projectRoot, "public", "images", subdir);
  const dest = path.join(
    projectRoot,
    ".next",
    "standalone",
    "public",
    "images",
    subdir,
  );

  if (!fs.existsSync(src)) return 0;
  fs.mkdirSync(dest, { recursive: true });

  let count = 0;
  for (const name of fs.readdirSync(src)) {
    if (!IMAGE_EXT.test(name)) continue;
    fs.copyFileSync(path.join(src, name), path.join(dest, name));
    count += 1;
  }
  return count;
}

function syncUploadedImages(projectRoot) {
  return (
    syncImageSubdir(projectRoot, "doctors") +
    syncImageSubdir(projectRoot, "blog")
  );
}

module.exports = { syncUploadedImages, syncDoctorImages: syncUploadedImages };
