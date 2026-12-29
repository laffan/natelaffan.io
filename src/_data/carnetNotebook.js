// The pages of the notebook on the Carnet page: every picture in
// src/carnet/notebook/, in file-name order, with the size of the first,
// which sets the notebook's shape. Also whether the how-to video is there.
import fs from "node:fs";
import path from "node:path";

const DIR = "src/carnet/notebook";
const PICTURE = /\.(jpe?g|png|webp)$/i;

// Width and height from a PNG or JPEG header; null for anything else.
function size(file) {
  const b = fs.readFileSync(file);
  if (b.length > 24 && b.toString("ascii", 1, 4) === "PNG") {
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const length = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      }
      i += 2 + length;
    }
  }
  return null;
}

export default function () {
  const files = fs.existsSync(DIR)
    ? fs.readdirSync(DIR).filter((f) => PICTURE.test(f))
        .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    : [];
  const first = files.length ? size(path.join(DIR, files[0])) : null;
  return {
    pages: files.map((f) => `/carnet/notebook/${f}`),
    // Width over height of one page; an A5-like page until there are pages.
    aspect: first ? first.width / first.height : 0.7,
    video: fs.existsSync("src/carnet/how-to.mp4"),
    poster: fs.existsSync("src/carnet/how-to.jpg"),
  };
}
